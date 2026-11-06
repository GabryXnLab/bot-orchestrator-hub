# Handoff — implementation phases

The contract is [`../DESIGN.md`](../DESIGN.md). The scaffold compiles and every function is a
typed stub throwing `Not implemented: see docs/handoff/0X-...md`. Each phase below is
self-contained: an agent starting from zero needs only `CLAUDE.md`, `docs/DESIGN.md` and the
phase file.

Common rules for every phase:

- Replace the stubs of the listed files only; keep exported signatures (change them only if
  DESIGN.md demands it, and update `src/entry.js` JSDoc if so).
- Every new export used by `src/entry.js` must be exported from `src/index.ts`.
- Tests with vitest and `tests/gas-mocks.ts`; extend the mocks when a phase needs more.
- Performance rules of DESIGN.md are mandatory.
- Acceptance always includes `pnpm typecheck && pnpm test && pnpm build` green.
- Commits in Italian, atomic, one per coherent step; code and comments in English.
- Public repository: no secrets, real chat ids, script ids or deployment URLs anywhere.

| # | Phase | Depends on | Status |
| :--- | :--- | :--- | :--- |
| 01 | [Core and library API](01-core.md) | scaffold | todo |
| 02 | [Signed HTTP API](02-signed-api.md) | 01 | todo |
| 03 | [Webhook and router](03-webhook-router.md) | 01, 02 (signing) | todo |
| 04 | [Admin functions](04-admin.md) | 01 (02 for `rotateSecret` semantics) | todo |
| 05 | [Release, benchmarks, examples, open-source publication](05-release.md) | 01-04 | todo |
| 06 | [Migrating an existing Apps Script spoke](06-migrate-spoke.md) | 05 (library published) | todo |

Order: 01 -> 02 -> 03 -> 04 -> 05 -> 06. Phases 02 and 04 can run in parallel after 01;
03 needs the `signing` module from 02. Update the Status column when a phase is merged.
Recommended model for all phases: sonnet; size at most ~80 tool calls per run, split the phase
otherwise (each file suggests where).
