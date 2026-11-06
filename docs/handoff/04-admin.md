# Phase 04 — Admin functions

Recommended model: sonnet. Size: about 60 calls.

## Goal

Make the project operable from the Apps Script editor or `clasp run`: create bots, webhooks,
clients, targets, rotate secrets, validate and self-test.

## Read first

`CLAUDE.md`, `docs/DESIGN.md` sections: Configuration, Admin functions. Phase 01 merged
(02 for the signing secrets semantics).

## Files to touch

- `src/admin.ts` and, where needed, `src/core/config.ts` (`saveConfig`) and
  `src/core/properties.ts` (`setProperty`).
  - `setupBot(name, token)`: validate the name (`[a-z0-9_-]+`), call `getMe` with the token
    before storing anything, store `BO_BOT_TOKEN__<name>`, generate `BO_WEBHOOK_SECRET__<name>`
    only if absent, add the bot to `BO_CONFIG` if missing (create the document when absent, set
    `defaultBot` if first). Log the bot username, never the token.
  - `setWebhook(bot)`: URL `ScriptApp.getService().getUrl()` + `?webhook=<bot>&s=<secret>`,
    `allowed_updates` from the bot config, `drop_pending_updates: false`. Log the URL with the
    secret masked. `deleteWebhook(bot)`, `webhookInfo(bot)` (returns Telegram's info with any
    secret in `url` masked).
  - `addClient(name, destinations, actions)` / `addTarget(name, url)`: reject duplicates and
    unknown destinations/actions, generate a 32-byte random secret (hex), store it, print it
    **once** in the execution log (`console.log`), update `BO_CONFIG`.
  - `rotateSecret(kind, name)`: `kind` in `bot | webhook | client | target`. `bot` requires a new
    token (document that the function takes it via the Script Property edited by the owner, or
    adds an optional third argument); `webhook`, `client`, `target` generate and print a new
    secret once; `webhook` also tells the owner to run `setWebhook` again.
  - `validateConfig()`: runs `validateConfigDocument` plus checks that each referenced secret
    exists (without ever printing values); logs every problem or a success line.
  - `selfTest(destination?)`: sends "self-test" through the library to the destination and logs
    the `Result`.
- `src/entry.js`: adjust JSDoc if a signature changes.

## Test cases required (tests/admin.test.ts)

1. `setupBot`: verifies with `getMe` before storing; invalid token stores nothing; creates the
   config document; second bot keeps `defaultBot`; secret generated once and kept on rerun.
2. `setWebhook`: request contains the `?webhook=<bot>&s=` URL from the fake `ScriptApp`,
   `allowed_updates`, `drop_pending_updates: false`; logs never contain the secret or token.
3. `webhookInfo` masks the secret.
4. `addClient` / `addTarget`: secret printed exactly once, stored, config updated; duplicates and
   unknown references rejected; the secret does not appear in `BO_CONFIG`.
5. `rotateSecret` for each kind changes the stored value and prints it once; unknown name errors.
6. `validateConfig` lists all problems, including a missing secret, and prints no secret value.
7. `selfTest` sends to the named and to the default destination.
8. Logs: capture `console.log` and assert no token/secret substring appears except the single
   intended one-time print.

## Acceptance

```bash
pnpm typecheck && pnpm test && pnpm build
```

## Performance constraints

Admin functions are not on a hot path; still avoid repeated `getProperties()` calls and keep the
memo coherent after writes (`setProperty` updates it, `resetConfigCache` after `saveConfig`).
