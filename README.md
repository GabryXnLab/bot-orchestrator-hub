# Bot Orchestrator

A self-hosted Telegram bot orchestrator that runs entirely on **Google Apps Script**. No server,
no container, no cost beyond Apps Script quotas.

> **Status: architecture ready, implementation in progress.** The repository contains the
> contract ([`docs/DESIGN.md`](docs/DESIGN.md)), a compiling TypeScript scaffold with typed
> stubs, test mocks and a build pipeline. The functions are not implemented yet: follow the
> phases in [`docs/handoff/`](docs/handoff/README.md).

## What it does

One Apps Script project, used in two ways:

- **As a library** for your other Apps Script projects: `BotOrchestrator.send('hello')`. Bot
  tokens and destinations live in one place, and there is no HTTP hop at all.
- **As a web app**:
  - a **signed HTTP API** (HMAC-SHA256) so any service, inside or outside Apps Script, can send
    messages through it;
  - the **Telegram webhook** of one or more bots: commands, callback buttons and messages are
    routed to configured targets (HTTP endpoints, other Apps Script web apps, or functions of
    this project) and the target's answer is applied in Telegram.

Nothing in the code knows about a specific user, chat or automation: everything is configuration.

## Why Apps Script

Free hosting, a managed HTTPS endpoint, secrets in Script Properties, and a library mechanism
that lets every script of your Google account share one bot configuration. The price is a set of
platform constraints (no request headers in `doPost`, a 302 on JSON responses, synchronous
execution) that shape the design; they are listed in [`docs/DESIGN.md`](docs/DESIGN.md).

## Library or web app?

| | Library | Web app |
| :--- | :--- | :--- |
| Caller | Apps Script projects | Anything that can sign an HTTP request; Telegram itself |
| Extra HTTP hop | none | yes (~0.7-1.0 s platform overhead per `doPost`) |
| Authentication | Google account access to the library | HMAC envelope per client |
| Best for | Scripts you own | Services outside Apps Script, the Telegram webhook |

## Performance

Measured on 2026-11-06 with a minimal web app (Europe, V8, anonymous access, 6-8 runs):

| Step | Time |
| :--- | :--- |
| Platform overhead of one `doPost` | ~0.7-1.0 s |
| Extra hop when a `ContentService` (JSON) answer is fetched through its 302 redirect | ~+0.25 s |
| `PropertiesService.getProperties()` (one call, all properties) | 10-50 ms |
| `CacheService` get + put | 40-110 ms |
| One `UrlFetchApp.fetch` to the Bot API | 140-175 ms |
| Two Bot API calls with `UrlFetchApp.fetchAll` (parallel) | 160-270 ms |

The design budget is the platform overhead plus at most 300 ms of our own code for `function`
targets. An `http` target that is itself an Apps Script web app adds a full second round trip
(~1.1-1.5 s): use `function` targets or fast HTTP services when latency matters.

## Quickstart

Requirements: Node.js 22+, [pnpm](https://pnpm.io), and [clasp](https://github.com/google/clasp)
installed globally (`npm i -g @google/clasp`; it is intentionally not a dependency).

```bash
pnpm install
pnpm typecheck && pnpm test && pnpm build   # works today
```

Deploying and configuring will be possible once the phases in
[`docs/handoff/`](docs/handoff/README.md) are done. The intended flow:

1. `clasp create`, copy `.clasp.json.example` to `.clasp.json` (git-ignored) and set the script id.
2. `pnpm push`, then deploy a web app and, optionally, a library version.
3. From the editor run `setupBot('main', '<token>')`, `setWebhook('main')`, `addClient(...)`.

## Configuration

Everything lives in the **Script Properties** of the orchestrator project:

- secrets, one property each: `BO_BOT_TOKEN__<bot>`, `BO_WEBHOOK_SECRET__<bot>`,
  `BO_CLIENT_SECRET__<client>`, `BO_TARGET_SECRET__<target>`;
- structure: `BO_CONFIG`, a JSON document (bots, destinations, clients, targets, routes, allow
  lists) validated at load.

The full schema and an example are in [`docs/DESIGN.md`](docs/DESIGN.md#configuration). A library
shares the script properties of the library project with every including script, so configuration
is set once.

The manifest requests only two OAuth scopes: `script.external_request` (`UrlFetchApp`, to reach
the Bot API and targets) and `script.scriptapp` (`ScriptApp.getService().getUrl()`, to register
the webhook).

## Security

- Inbound Telegram updates are **deny by default**: only allow-listed users or chats are served.
- Webhook calls carry a secret in the URL; API calls and `http` targets use signed envelopes with
  a timestamp window and nonce replay protection.
- Secrets are never logged and never returned by any API.
- Report vulnerabilities as described in [`SECURITY.md`](SECURITY.md).

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). The previous Python/Cloud Run implementation is kept
in the git tag `python-cloudrun-final`.

## License

[MIT](LICENSE)
