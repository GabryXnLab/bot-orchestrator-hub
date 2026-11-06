# Changelog

All notable changes to this project are documented here. Format based on
[Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Changed

- The project is rewritten as a Google Apps Script orchestrator (library and web app) in
  TypeScript. Architecture, typed stubs, build, test mocks and CI are in place; the logic is
  being implemented following `docs/handoff/`.

### Removed

- The Python/Cloud Run implementation. Its last version is the git tag `python-cloudrun-final`.
