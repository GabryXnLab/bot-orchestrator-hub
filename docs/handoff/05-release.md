# Phase 05 — Release, benchmarks, examples, open-source publication

Recommended model: sonnet. Size: about 80 calls; split in 05a (examples, bench) and 05b
(deploy docs, publication) if needed. Steps that touch a real Google account or GitHub settings
need the owner: prepare everything, do not guess credentials, never commit script ids.

## Goal

Make the project deployable by a stranger, measurable, and published as open source.

## Read first

`CLAUDE.md`, `docs/DESIGN.md` (all), phases 01-04 merged.

## Tasks

1. **Deployment guide** in `README.md` (replace the "intended flow" with real steps):
   `clasp create --type standalone --rootDir dist` (or `clasp clone`), `.clasp.json` from the
   example, `pnpm push`, creating a web app deployment (execute as me, anyone anonymous) and a
   library version (`clasp version`, `clasp deploy`), adding the library by script id with the
   identifier `BotOrchestrator`. Document that `pnpm deploy` creates a new deployment each time
   and how to update an existing one in place (`clasp deploy --deploymentId`). Document why each
   OAuth scope is requested and the 302 note (`curl -L`).
2. **`scripts/bench.mjs`**: Node script, no dependencies (global `fetch`). Environment variables
   `BO_URL`, `BO_CLIENT`, `BO_CLIENT_SECRET`, `BO_BOT`, `BO_WEBHOOK_SECRET`, optional `RUNS`
   (default 8). Measures p50/p95 of: `GET ?health`; signed API `send` with `"dryRun": true`
   (follow redirects, signing as in DESIGN); a simulated webhook update (fixed synthetic update,
   `dryRun`-safe route required: document the route to configure); prints the in-script timings
   returned with `?timing=1`. Output is a table; reads no secret from files.
3. **`examples/`**: `curl/send.sh` (bash + openssl, `curl -L`), `node/send.mjs`,
   `python/send.py` (standard library only), `apps-script/client.gs` (UrlFetchApp), and
   `receiver-apps-script/` (+ `receiver-node/`, `receiver-python/`): helper verifying the
   target envelope (`source`, ts window, signature) and returning the reply JSON. Each with a
   short README line; only placeholder values (`https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec`).
   Add `examples/` smoke tests that sign with the example code and verify with `signing.ts`
   (cross-language vectors, fixed ts/nonce).
4. **Versioning**: set version in `package.json` and the version constant, update
   `CHANGELOG.md`, tag `v0.1.0` (the tag is created by the owner after review).
5. **Open-source publication** (propose, owner confirms): final project name (the current
   repository name is a placeholder), repository description, GitHub topics (`telegram-bot`,
   `google-apps-script`, `typescript`, `clasp`, `webhook`, `serverless`), enable private
   vulnerability reporting, issue templates optional, first GitHub release from the tag.
   Final leak check: `git grep -nEi "(token|secret|chat_?id).{0,20}[0-9]{6,}"` and review of
   history-visible files for personal data.

## Test cases required

- bench.mjs: unit test of its percentile function and argument validation (no network).
- examples: cross-language signature vectors reproduced by `signing.ts`.

## Acceptance

```bash
pnpm typecheck && pnpm test && pnpm build
node scripts/bench.mjs   # without env vars prints usage and exits non-zero
```

Manual (owner): a deployed instance answers `?health`, a signed `send` from each example
reaches Telegram, the benchmark prints p50/p95 within the DESIGN budget.

## Performance constraints

The benchmark is the verification of the DESIGN budget: record the measured numbers in the
README table with the date.
