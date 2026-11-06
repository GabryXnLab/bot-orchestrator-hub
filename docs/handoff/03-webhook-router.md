# Phase 03 — Webhook and router

Recommended model: sonnet. Size: about 80 calls; if longer, split in 03a (normalize, dedupe,
allow, match, `function` targets) and 03b (`http` targets, reply application, ackFirst, `/help`).

## Goal

Receive Telegram updates, authorize and route them, call the target, and apply its answer in
Telegram in the fewest possible round trips.

## Read first

`CLAUDE.md`, `docs/DESIGN.md` sections: Platform constraints, Performance, Configuration
(`match`, deny by default), Telegram webhook. Phases 01 and 02 merged.

## Files to touch

- `src/webapp/webhook.ts`:
  - `handleWebhook(bot, secret, body)`: constant-time check of `s` against
    `BO_WEBHOOK_SECRET__<bot>`; mismatch or unknown bot -> drop silently (the caller returns
    200 anyway); parse body; dedupe; normalize; route. Wrap everything in try/catch so Telegram
    always gets 200; log errors without secrets.
  - `normalizeUpdate`: `message` (command if the first entity is a `bot_command` at offset 0 ->
    `command` lowercased with the `@botname` suffix stripped, `args` the rest; else `message`),
    `callback_query` (kind `callback`, `callbackData`, `callbackId`, `messageId`, chat from the
    carrying message), `message_thread_id` -> `threadId`; other update kinds -> undefined.
    Chat ids are strings.
  - `isDuplicateUpdate`: `CacheService` only, key `upd:<bot>:<id>`, TTL 6 h. NO `LockService`
    (DESIGN performance rule).
- `src/webapp/router.ts`:
  - `findRoute`: first match in array order among routes of the event's bot. `command`
    case-insensitive; `callbackPrefix`; `text` (regex source, only for kind `message`); `any`.
  - `isAllowed`: route `allow` if present, else `allow[bot]`; neither -> refused and logged
    (user id and chat id only); allowed if `userIds` contains the user id or `chatIds` contains
    the chat id.
  - `callTarget`: `function` -> `globalThis[name](event)`, result may be an object or JSON
    string; `http` -> POST of `{source:'bot-orchestrator', ts, nonce, payload: JSON(event), sig}`
    signed with `BO_TARGET_SECRET__<target>` (reuse `signEnvelope`), `followRedirects: true`,
    `muteHttpExceptions: true`; non-200 or invalid JSON -> undefined and logged (status and
    target name only).
  - `applyReply`: build every Bot API request from `reply` (same chat + thread), `edit`
    (carrying message; `buttons: []` removes the keyboard), `delete`, `answer` and the
    mandatory callback answer; send them in ONE `fetchAll` via `callBotApiBatch`. Target failure
    or invalid JSON: callbacks get an alert "temporarily unavailable", commands a short reply.
  - `ackFirst` (default `true`): for callbacks with an `http` target, send the empty
    `answerCallbackQuery` in the same `fetchAll` as the target call (build the target request
    manually and use `fetchAll` for both); with `ackFirst: false` the target's `answer` text is
    used. For `function` targets there is no gain: answer with the reply batch.
  - No route matched: `unknownCommandText` for commands (silence when absent); built-in `/help`
    lists commands of routes the user may use with `description`.
  - `handlePost` webhook branch (query `webhook=<bot>`): returns
    `HtmlService.createHtmlOutput('ok')`, never a `ContentService` output.
- `src/index.ts` / `src/entry.js` unchanged unless needed.

## Test cases required (tests/webhook.test.ts, tests/router.test.ts)

1. Wrong or missing secret: no Telegram call, no target call, response still `ok` HTML.
2. Normalization: plain command, command with `@botname` and args, callback in a thread, plain
   text, unsupported update (ignored), chat id as string.
3. Duplicate `update_id` processed once; dedupe does not call `LockService` (spy on the mock).
4. `allow`: user allowed by route, by bot-level list, by chat; no list -> refused and no target
   call; refused user gets no reply.
5. Matching: first match wins in order, command case-insensitive, `callbackPrefix`, `text`
   regex, `any` fallback; routes of another bot ignored.
6. `function` target returning a reply object and a JSON string; thrown error handled.
7. `http` target: request is a valid envelope (verify with `verifyEnvelope`), follows redirects,
   non-200 and invalid JSON handled (callback alert, command short reply).
8. Reply application issues exactly ONE `fetchAll` containing reply + edit + answer (assert
   `fetchAllCalls === 1` and the request set); `buttons: []` clears the keyboard; `delete`.
9. Callback without target answer is still answered; `ackFirst: true` puts the ack in the same
   `fetchAll` as the target call; `ackFirst: false` uses the target's answer text.
10. Unknown command with and without `unknownCommandText`; `/help` shows only permitted routes
    with descriptions.
11. The webhook branch of `handlePost` returns an HtmlService output (never ContentService).

## Acceptance

```bash
pnpm typecheck && pnpm test && pnpm build
```

## Performance constraints

Our code <= 300 ms for `function` targets: one memoized `getProperties()`, one cache get + put
for dedupe, one `fetchAll` for all Bot API calls, no `LockService`, no per-key property reads.
`http` target is the documented slow path; do not add retries to it.
