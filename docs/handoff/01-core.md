# Phase 01 — Core and library API

Recommended model: sonnet. Size: about 80 calls. If it runs long, split in 01a (properties,
config, format) and 01b (telegram, library).

## Goal

Implement the foundations and the public library API so that `BotOrchestrator.send(...)` works
against the Bot API with correct retries, chunking and button handling.

## Read first

`CLAUDE.md`, `docs/DESIGN.md` sections: Configuration, Library API (Behaviour), Performance.

## Files to touch

- `src/core/properties.ts`: `allProperties()` calls `getProperties()` once per execution and
  memoizes; `secretKey(kind, name)` builds `BO_BOT_TOKEN__<bot>`, `BO_WEBHOOK_SECRET__<bot>`,
  `BO_CLIENT_SECRET__<client>`, `BO_TARGET_SECRET__<target>`; `getSecret`; `setProperty` (writes
  and updates the memo); `resetPropertiesCache` for tests.
- `src/core/config.ts`: `loadConfig()` parses `BO_CONFIG` once (memo in a module variable),
  fills defaults (empty maps, `routes: []`, `allow: {}`), validates with
  `validateConfigDocument()` which returns every problem (unknown bot in a destination, unknown
  destination in a client, unknown target in a route, invalid regex in `match.text`, `match` not
  exactly one key, duplicate names, non-string chat ids...) and throws one error listing all of
  them. `saveConfig` (used by phase 04) serializes and stores. No work at module load.
- `src/core/format.ts`: `escapeHtml` (`& < >`), `escapeMarkdownV2` (all reserved characters),
  `chunkText` (4096 limit, line boundaries, hard split of single long lines, never an empty
  chunk), `toInlineKeyboard` (one row or rows -> `inline_keyboard`; `callbackData` ->
  `callback_data`; reject buttons with neither or both of `url`/`callbackData`; callback data
  max 64 bytes), `validateButton`.
- `src/core/telegram.ts`: `callBotApi` (URL `<apiBase>/bot<token>/<method>`, JSON payload,
  `muteHttpExceptions: true`), `callBotApiBatch` (one `fetchAll`; retries only the failed
  items), retry policy of DESIGN.md (429 waits `retry_after`, total wait cap 30 s; 5xx and
  network exceptions backoff 1 s, 2 s, 3 attempts; other 4xx no retry), `toResult`. The token
  must never appear in logs or error messages (redact the URL).
- `src/library.ts`: all functions. Destination resolution (`to` omitted -> `defaultDestination`;
  string -> destination name; object -> explicit chat, `bot` defaults to `defaultBot`),
  `threadId` always sent as `message_thread_id` when set, `parseMode` default from the bot,
  `'none'` omits `parse_mode`, chunking with buttons on the last chunk and every `message_id`
  in `messageIds`, `sendDocument`/`sendPhoto` with multipart (`UrlFetchApp` blob payload),
  `edit`, `remove`, `answerCallback`, `callApi` passthrough. Telegram/API failures return
  `{ ok: false, error, errorCode?, retryAfter? }` and never throw; invalid configuration throws.
- `src/entry.js` only if a signature changes.

## Test cases required (tests/core.test.ts, tests/library.test.ts)

1. `allProperties` calls `getProperties` exactly once across many `getSecret` calls.
2. `loadConfig`: valid document ok; memoized (one parse); each class of problem listed; all
   problems reported together in one error; missing `BO_CONFIG` gives a clear error.
3. `escapeHtml` / `escapeMarkdownV2` on every reserved character.
4. `chunkText`: below limit unchanged; split on newline; single 10 000-char line hard split; all
   chunks <= 4096; joined content equals input (modulo the split newlines).
5. `toInlineKeyboard`: flat row, rows, url vs callback, invalid button rejected.
6. Telegram client: 429 with `retry_after` sleeps then succeeds (sleep is a no-op mock; assert
   requested wait); wait over the 30 s cap stops and returns the error; 500 retried 3 times then
   fails; 400 not retried; network exception retried; token absent from every error string.
7. `send`: default destination; unknown destination returns `ok:false` without throwing; explicit
   chat object; thread id sent; `parseMode: 'none'`; 5000-char text produces 2 requests, buttons
   only on the second, `messageIds` has 2 entries.
8. `sendDocument`/`sendPhoto` build a multipart request with the caption.
9. `edit`, `remove`, `answerCallback`, `callApi` request shapes.
10. Invalid configuration (destination pointing to a missing bot) throws.

## Acceptance

```bash
pnpm typecheck && pnpm test && pnpm build
```

No `Not implemented` left in the files above (`grep -rn "Not implemented: see docs/handoff/01"
src` empty; stubs of other phases may remain).

## Performance constraints

One `getProperties()` per execution; config memoized; one `fetch` per single call; multiple
chunks of one message are sequential by necessity (order), but independent calls use
`fetchAll`. Nothing executed at module load besides definitions.
