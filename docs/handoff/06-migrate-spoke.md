# Phase 06 — Migrating an existing Apps Script project to the library

Recommended model: sonnet. Size: about 40 calls per project. Runs inside the *other* project's
repository (the "spoke"), not in this one. Requires phase 05 (a published library version).

## Goal

Replace a spoke's own Telegram integration (calls to a self-hosted HTTP service) with the
orchestrator library, keeping behaviour and removing one network hop.

## Prerequisites (owner)

- A deployed orchestrator with a library version, its script id, a bot configured, a
  destination for the spoke and, if the spoke must receive commands/buttons, a route whose
  target is a `function` of the spoke's web app or an `http` target (see below).
- The spoke's code uses a helper that POSTs a message/command to an HTTP service.

## Steps

1. **Inventory** every place the spoke talks to the old service (`grep -rn UrlFetchApp`, the
   helper names, the secrets it reads). List the message kinds sent (text, buttons, edits,
   documents).
2. **Add the library to the manifest** (`appsscript.json`):
   ```json
   "dependencies": {
     "libraries": [
       { "userSymbol": "BotOrchestrator", "libraryId": "<ORCHESTRATOR_SCRIPT_ID>",
         "version": "<N>", "developmentMode": false }
     ]
   }
   ```
   Pin an explicit version; bump it deliberately. The spoke's user must have access to the
   orchestrator project.
3. **TypeScript declarations** (if the spoke is TypeScript): add a `src/botorchestrator.d.ts`
   declaring `BotOrchestrator` with the signatures in DESIGN.md "Library API" (types `Button`,
   `Buttons`, `Target`, `SendOptions`, `Result`). Do not copy implementation code.
4. **Replace the calls** one by one: old HTTP helper -> `BotOrchestrator.send(text, { to:
   '<destination>', buttons })`, edits -> `BotOrchestrator.edit(ref, text)`, files ->
   `BotOrchestrator.sendDocument(blob, { caption })`. Keep the helper's signature when possible
   and change only its body, so callers stay untouched. Handle `Result.ok === false` as the old
   helper handled errors (library functions do not throw for Telegram failures).
5. **Inbound commands/buttons** (only if the spoke had them): in the orchestrator config add a
   target `{ "type": "http", "url": "<spoke web app /exec URL>" }` with `addTarget`, give the
   spoke's `doPost` the receiver helper from `examples/receiver-apps-script/` to verify the
   signed envelope with the target secret (stored in the spoke's Script Properties), and return
   the reply JSON of DESIGN.md. Note the extra ~1.1-1.5 s round trip of this path.
6. **Secrets**: remove the old service's credentials from the spoke's properties once nothing
   uses them. Never copy the bot token into the spoke: the library owns it.
7. **Verify**: run a function that sends a test message; check the destination in Telegram;
   confirm the old service receives no traffic (its logs) before decommissioning it.

## Test cases required

- Unit tests of the spoke's helper with `BotOrchestrator` replaced by a fake global: correct
  destination, `Result.ok:false` handled, buttons passed through.
- If inbound: a test that a valid signed envelope is accepted and a tampered one rejected.

## Acceptance

The spoke's own test/build commands green; a manual test message arrives; no remaining
reference to the old service URL (`git grep` empty).

## Constraints

Do not modify the orchestrator repository in this phase. If the library lacks a needed feature,
open an issue there instead of working around it.
