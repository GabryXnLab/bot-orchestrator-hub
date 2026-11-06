# Security Policy

## Supported versions

Only the latest release is supported.

## Reporting a vulnerability

Please do not open a public issue. Use GitHub's private vulnerability reporting
(Security tab, "Report a vulnerability") with a description and reproduction steps. You will get
an answer within a few days.

## Scope notes

- Secrets (bot tokens, webhook, client and target secrets) live only in Script Properties and must
  never appear in logs, responses or commits.
- Authentication failures return a generic `unauthorized`; report anything that leaks more.
- Inbound Telegram updates are deny-by-default; report any path that bypasses the allow lists.
