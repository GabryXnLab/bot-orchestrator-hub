# Contributing

Thanks for helping. The contract of the project is [`docs/DESIGN.md`](docs/DESIGN.md); the
implementation plan is split into phases in [`docs/handoff/`](docs/handoff/README.md). Pick a
phase whose dependencies are done.

## Setup

```bash
pnpm install
pnpm typecheck && pnpm test && pnpm build
```

`clasp` is used only for deployment and is installed globally, not as a dependency.

## Rules

- TypeScript strict; no runtime dependencies in the bundle.
- Code, comments and docs in English. Comment only the non-obvious *why*.
- Performance rules in DESIGN.md are mandatory (one `getProperties()`, single `fetchAll` per
  update, no work at module load).
- Add tests for every behaviour; Apps Script services are faked in `tests/gas-mocks.ts`.
- Never commit secrets, real chat ids, script ids or deployment URLs.
- Keep commits small and focused; open a pull request against `master`. CI runs typecheck,
  tests and build.
