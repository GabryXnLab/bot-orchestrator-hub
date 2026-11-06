# Bot Orchestrator — design (contract)

A self-hosted Telegram bot orchestrator that runs entirely on **Google Apps Script**. One
Apps Script project, used two ways:

- **as a library** by other Apps Script projects (`BotOrchestrator.send(...)`), so bot tokens
  and destinations live in one place;
- **as a web app** (`doPost`/`doGet`):
  - an authenticated **HTTP API** so any service (outside Apps Script too) can send through it;
  - the **Telegram webhook** of one or more bots: commands, callback buttons and messages are
    routed to configured targets (HTTP endpoints, other Apps Script web apps, or functions of
    this project) and the target's answer is applied in Telegram.

No server to run, no cost beyond Apps Script quotas. Everything general-purpose: nothing in the
code knows about a specific user, chat or automation.

## Constraints of the platform (they shape the design)

- `doPost(e)` **cannot read request headers**: every authentication travels in the body or in
  the query string.
- Web app responses built with `ContentService` answer with a **302 redirect** to
  `script.googleusercontent.com`. API clients must follow redirects (`curl -L`). Telegram does
  not follow them and treats the webhook as failing, so the webhook branch returns
  `HtmlService.createHtmlOutput('ok')` (HTTP 200, no redirect).
- Execution is synchronous: Telegram waits for the whole routing; slow targets cause Telegram
  retries. Every update is de-duplicated by `update_id` (`CacheService`, 6 h) under
  `LockService`.
- `UrlFetchApp` has no per-request timeout; targets must answer fast (document ≤ 10 s).
- A library shares the **script properties of the library project** with every including
  script: configuration is set once, in the orchestrator project.
- Only top-level functions are callable as `Library.fn()` / runnable from the editor or
  `clasp run`: the bundle is an IIFE and `src/entry.js` declares thin top-level stubs.

## Performance (primary requirement: near-instant request/response)

Measured on 2026-11-06 with a minimal web app (Europe, V8, anonymous access, 6–8 runs):

| Step | Time |
| :--- | :--- |
| Platform overhead of one `doPost` (HTTP round trip minus script time) | ~0.7–1.0 s |
| Extra hop when a `ContentService` (JSON) answer is fetched through its 302 redirect | ~+0.25 s |
| `PropertiesService.getProperties()` (one call, all properties) | 10–50 ms |
| `CacheService` get + put | 40–110 ms |
| One `UrlFetchApp.fetch` to the Bot API | 140–175 ms |
| Two Bot API calls with `UrlFetchApp.fetchAll` (parallel) | 160–270 ms |

Consequences, all mandatory:

- Budget: Telegram update → reply visible ≈ platform overhead + **≤ 300 ms of our code** for
  `function` targets. An `http` target that is itself an Apps Script web app adds a full second
  round trip (~1.1–1.5 s): documented as the slow path; prefer `function` targets or fast HTTP
  services.
- One `getProperties()` per execution, parsed config memoized in a module variable; never one
  `getProperty` per key.
- De-duplication with `CacheService` only (no `LockService`); the cache check and the target
  call are not serialized behind a lock.
- Every independent Bot API call of one update goes out in a **single `fetchAll`**
  (`answerCallbackQuery` + `editMessageText` + `sendMessage`). For callbacks the empty answer is
  sent in the same `fetchAll` as the HTTP target call when the route has `ackFirst: true`
  (default `true`; a route needing the target's answer text sets it to `false`).
- No work at module load besides function definitions; no runtime dependencies in the bundle.
- `scripts/bench.mjs` measures p50/p95 of `doGet ?health`, a signed API `send` (dry-run flag
  `"dryRun": true` that skips Telegram) and a simulated webhook update, and prints the
  in-script timings returned with `?timing=1` (only for authenticated API calls).

## Configuration

All in **Script Properties** of the orchestrator project. Secrets and structure are separated.

Secrets (one property each, never logged, never returned by any API):

| Property | Content |
| :--- | :--- |
| `BO_BOT_TOKEN__<bot>` | Bot API token of bot `<bot>` |
| `BO_WEBHOOK_SECRET__<bot>` | random secret expected in the webhook URL of `<bot>` |
| `BO_CLIENT_SECRET__<client>` | HMAC secret of API client `<client>` |
| `BO_TARGET_SECRET__<target>` | HMAC secret used to sign requests to route target `<target>` |

Structure: `BO_CONFIG`, a JSON document validated at load (clear error listing every problem):

```jsonc
{
  "defaultBot": "main",
  "bots": {
    "main": { "apiBase": "https://api.telegram.org", "parseMode": "HTML",
              "allowedUpdates": ["message", "callback_query"] }
  },
  "defaultDestination": "alerts",
  "destinations": {
    "alerts":  { "bot": "main", "chatId": "-1001234567890", "threadId": 42 },
    "me":      { "bot": "main", "chatId": "123456789" }
  },
  "clients": {
    "billing-service": { "destinations": ["alerts"], "actions": ["send", "sendDocument"] }
  },
  "targets": {
    "expenses": { "type": "http", "url": "https://script.google.com/macros/s/.../exec" },
    "local":    { "type": "function", "name": "handleLocal" }
  },
  "routes": [
    { "bot": "main", "match": { "command": "/report" }, "target": "expenses",
      "allow": { "userIds": [123456789] } },
    { "bot": "main", "match": { "callbackPrefix": "exp:" }, "target": "expenses" }
  ],
  "allow": { "main": { "userIds": [123456789], "chatIds": ["-1001234567890"] } }
}
```

- `apiBase` lets a bot use a local Bot API server; default `https://api.telegram.org`.
- `match` is exactly one of: `command` (case-insensitive, `@botname` suffix stripped),
  `callbackPrefix`, `text` (JavaScript regex source, for plain messages), `any: true` (fallback).
  First matching route wins, in array order.
- Inbound authorization is **deny by default**: an update is processed only if its user or chat
  is in the route's `allow` or, when the route has none, in the bot's entry of top-level
  `allow`. Neither present → refused and logged (user id and chat id only).
- `threadId` is optional; when set it is always sent as `message_thread_id`.

## Library API (top-level functions, JSDoc on each for editor autocomplete)

```ts
type Button = { text: string; url?: string; callbackData?: string };
type Buttons = Button[] | Button[][];               // one row, or rows
type Target = string /* destination name */ | { bot?: string; chatId: string | number; threadId?: number };
type SendOptions = { to?: Target; parseMode?: 'HTML' | 'MarkdownV2' | 'Markdown' | 'none';
                     buttons?: Buttons; silent?: boolean; replyTo?: number; disablePreview?: boolean };
type Result = { ok: boolean; messageIds: number[]; chatId?: string; error?: string;
                errorCode?: number; retryAfter?: number };

send(text: string, options?: SendOptions): Result
sendDocument(blob: Blob, options?: SendOptions & { caption?: string }): Result
sendPhoto(blob: Blob, options?: SendOptions & { caption?: string }): Result
edit(ref: { chatId: string|number; messageId: number; bot?: string }, text: string,
     options?: Pick<SendOptions,'parseMode'|'buttons'|'disablePreview'>): Result
remove(ref: { chatId: string|number; messageId: number; bot?: string }): Result
answerCallback(callbackId: string, text?: string, options?: { showAlert?: boolean; bot?: string }): Result
callApi(method: string, params: object, bot?: string): object        // raw Bot API passthrough
escapeHtml(text: string): string
escapeMarkdownV2(text: string): string
```

Behaviour:

- `to` omitted → `defaultDestination`. Unknown destination → `{ ok: false, error }`, no throw.
  Library functions **never throw** for Telegram/API failures; they throw only for invalid
  configuration (programming error at the caller).
- Text over 4096 characters is split on line boundaries (hard split for single long lines);
  buttons go on the last chunk; `messageIds` lists every chunk.
- Retries: HTTP 429 waits `parameters.retry_after` (cap 30 s total wait) then retries; 5xx and
  network exceptions retry with backoff 1 s, 2 s (3 attempts); other 4xx do not retry.
- `parseMode: 'none'` sends without `parse_mode`. Default: the bot's `parseMode`.
- Never log a token or a URL containing it.

## Web app

### `doGet(e)`

`?health` → JSON `{ ok: true, name: "bot-orchestrator", version }`. Anything else → 404-style
JSON `{ ok: false, error: "not found" }`. No configuration details are ever exposed.

### `doPost(e)` — dispatch

1. Query has `webhook=<bot>` → Telegram webhook branch.
2. Otherwise → HTTP API branch (body must be a signed envelope).

### HTTP API (signed envelope)

Request body (JSON):

```json
{ "client": "billing-service", "ts": 1767225600, "nonce": "random-16+",
  "payload": "{\"action\":\"send\",\"to\":\"alerts\",\"text\":\"hello\"}",
  "sig": "hex(HMAC_SHA256(clientSecret, ts + '.' + nonce + '.' + payload))" }
```

- `payload` is a **string** (signed bytes are unambiguous). `ts` within ±300 s; `nonce` not seen
  in the last 10 min (`CacheService`); signature compared in constant time.
- `payload.action` ∈ `send | sendDocument | sendPhoto | edit | remove | answerCallback`, and must
  be in the client's `actions`; `to` must be in the client's `destinations` (explicit chat ids are
  refused for clients). Files are `{ "file": { "base64": "...", "name": "...", "mimeType": "..." } }`.
- Response: the same `Result` as the library, as JSON. Errors: `{ ok: false, error }` with a
  generic message for auth failures (`"unauthorized"`), detailed only for valid clients.
- Reference clients in `examples/`: `curl` + `openssl`, Node.js, Python, Apps Script.

### Telegram webhook

URL registered by `setWebhook(bot)`: `<web app /exec URL>?webhook=<bot>&s=<BO_WEBHOOK_SECRET__bot>`.

1. Check `s` (constant time); mismatch → return 200 and drop (never tell Telegram an error).
2. Lock + de-duplicate `update_id`.
3. Normalize the update to an **event**:

```json
{ "v": 1, "bot": "main", "updateId": 1, "kind": "command|callback|message",
  "command": "/report", "args": "march", "text": "/report march",
  "callbackData": "exp:yes:42", "callbackId": "…",
  "chat": { "id": "-100…", "type": "supergroup" }, "threadId": 42, "messageId": 7,
  "user": { "id": 123456789, "username": "…", "languageCode": "it" }, "date": 1767225600 }
```

4. Authorize (allow lists), pick the route, call the target:
   - `type: "function"` → global function of this project `name(event)` returning a reply;
   - `type: "http"` → POST of the signed envelope `{ "source": "bot-orchestrator", ts, nonce,
     payload: JSON(event), sig }` signed with `BO_TARGET_SECRET__<target>`, following
     redirects (so another Apps Script web app works as a target). Receivers verify with the
     helper in `examples/receiver-apps-script/` (and Node/Python equivalents).
5. Apply the **reply** (JSON from the target, every field optional):

```json
{ "reply":  { "text": "…", "parseMode": "HTML", "buttons": [[{"text":"Open","url":"…"}]] },
  "edit":   { "text": "…", "buttons": [] },
  "answer": { "text": "Done", "showAlert": false },
  "delete": true }
```

   `reply` goes to the same chat and thread; `edit` and `delete` act on the message that carried
   the button (callbacks) — `buttons: []` removes the keyboard; callbacks are always answered
   (empty answer if the target gave none) so the client spinner stops. Target failure or invalid
   JSON → for callbacks an alert "temporarily unavailable", for commands a short reply; details
   only in the logs.
6. No route matched: commands get a configurable `unknownCommandText` (top-level config key,
   default none = silence); built-in `/help` lists the commands of the routes the user is allowed
   to use, using an optional `description` field on routes.

## Admin functions (top-level; run from the editor or `clasp run`)

- `setupBot(name, token)` — stores the token, generates the webhook secret, adds the bot to
  `BO_CONFIG` if missing, verifies with `getMe`.
- `setWebhook(bot)`, `deleteWebhook(bot)`, `webhookInfo(bot)` — `setWebhook` uses
  `ScriptApp.getService().getUrl()`, the bot's `allowedUpdates`, `drop_pending_updates: false`.
- `addClient(name, destinations, actions)` / `addTarget(name, url)` — generate and store a
  secret, print it **once** in the execution log, update `BO_CONFIG`.
- `rotateSecret(kind, name)`, `validateConfig()` (prints problems), `selfTest(destination)`.

## Code layout

```text
src/core/        config (load+validate), telegram (Bot API client), signing (HMAC, nonce, ts),
                 format (escaping, chunking, buttons), properties (secrets access), types
src/library.ts   public library API (implementation of the top-level functions)
src/webapp/      api.ts (signed API), webhook.ts (normalize, dedupe), router.ts (match, allow,
                 targets, apply reply)
src/admin.ts     admin functions
src/entry.js     top-level stubs (doGet, doPost, library and admin functions) calling the bundle
scripts/build.mjs  esbuild → dist/Code.js (IIFE, global `__BO`) + entry stubs + appsscript.json
tests/           vitest; tests/gas-mocks.ts fakes UrlFetchApp, PropertiesService, CacheService,
                 LockService, Utilities, ContentService, HtmlService, ScriptApp
examples/        API clients and target receivers
```

Stack: TypeScript (strict), `@types/google-apps-script`, esbuild, vitest, pnpm, clasp.
Code, comments and docs in English; commits in Italian.
