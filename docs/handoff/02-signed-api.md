# Phase 02 — Signed HTTP API

Recommended model: sonnet. Size: about 60 calls.

## Goal

Let any HTTP client send through the orchestrator with an HMAC-signed envelope, and provide the
signing primitives reused by phase 03.

## Read first

`CLAUDE.md`, `docs/DESIGN.md` sections: Platform constraints, `doPost` dispatch, HTTP API
(signed envelope), Performance. Phase 01 must be merged.

## Files to touch

- `src/core/signing.ts`: `hmacHex` (via `Utilities.computeHmacSha256Signature`; convert signed
  bytes to hex), `safeEqual` (constant time over equal-length strings, length mismatch false),
  `signEnvelope(secret, payload, ts?, nonce?)` signing `ts + '.' + nonce + '.' + payload`,
  `verifyEnvelope(envelope, secret)`: `ts` within +-300 s, nonce not seen in the last 10 min
  (`CacheService` key `nonce:<client>:<nonce>`, put with 600 s TTL), nonce at least 16 chars,
  signature constant-time. Verification order: structure, ts, signature, then nonce put (so an
  invalid signature cannot burn nonces).
- `src/webapp/api.ts`: `handleApiRequest(body, timing)`: parse JSON (invalid -> `unauthorized`),
  find the client in config, load its secret, verify, parse `payload` string, check `action` in
  the client's `actions`, resolve `to` (must be in the client's `destinations`; explicit chat ids
  refused; `to` omitted -> default destination only if the client may use it), decode
  `{file:{base64,name,mimeType}}` into a Blob via `Utilities`, call the library function, return
  the `Result`. `dryRun: true` validates everything and returns `{ ok: true, messageIds: [],
  dryRun: true }` without calling Telegram. `timing: true` adds `timing: { totalMs, configMs,
  verifyMs, sendMs }` and only for authenticated calls.
- `src/webapp/router.ts`: `handlePost` API branch (when no `webhook` query) and `handleGet`
  (`?health` -> `{ ok:true, name:'bot-orchestrator', version }`, else `{ ok:false, error:'not
  found' }`); the webhook branch is phase 03: dispatch to `handleWebhook` already, keep it
  stubbed. Responses use `ContentService.createTextOutput(JSON.stringify(x)).setMimeType(JSON)`.
  The query `timing=1` is honored only after authentication.
- Version string: read from a constant in `src/core/types.ts` or a new `src/version.ts` kept in
  sync with `package.json` (add a test that compares them).

## Test cases required (tests/signing.test.ts, tests/api.test.ts)

1. `hmacHex` matches a known vector (RFC 4231 case 2); `safeEqual` true/false/length mismatch.
2. Valid envelope accepted; tampered payload, wrong secret, unknown client, ts 301 s old, ts 301
   s in the future, nonce too short -> all return exactly `{ ok:false, error:'unauthorized' }`.
3. Replay of the same nonce rejected; nonce not consumed by an invalid signature.
4. Action not in client's `actions` -> detailed error for a valid client only.
5. Destination not allowed; explicit chat id refused; default destination rules.
6. `send`, `sendDocument` (base64 file), `edit`, `remove`, `answerCallback` end to end against
   the fake `UrlFetchApp` (request shape asserted).
7. `dryRun` performs zero Telegram requests.
8. `timing` present for an authenticated call, absent for an unauthenticated one; `?health`
   answer; unknown GET -> not found; no configuration details in any response.
9. Auth failures never include secrets or the client list.

## Acceptance

```bash
pnpm typecheck && pnpm test && pnpm build
```

## Performance constraints

Verification path: one `getProperties()` (already memoized), one `CacheService` get + put for
the nonce, no `LockService`. Budget for our code on the `send` path: <= 300 ms plus the Bot API
call. Do not read the config twice.
