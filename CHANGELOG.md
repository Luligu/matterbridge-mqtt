# <img src="https://matterbridge.io/assets/matterbridge.svg" alt="Matterbridge Logo" width="64px" height="64px">&nbsp;&nbsp;&nbsp;Matterbridge mqtt plugin changelog

[![npm version](https://img.shields.io/npm/v/matterbridge-mqtt.svg)](https://www.npmjs.com/package/matterbridge-mqtt)
[![npm downloads](https://img.shields.io/endpoint?url=https://gist.githubusercontent.com/Luligu/b21088ab9c9f2b119b42c33f0fef218d/raw/npm-matterbridge-mqtt.json)](https://www.npmjs.com/package/matterbridge-mqtt)
[![Docker Version](https://img.shields.io/docker/v/luligu/matterbridge/latest?label=docker%20version)](https://hub.docker.com/r/luligu/matterbridge)
[![Docker Pulls](https://img.shields.io/endpoint?url=https://gist.githubusercontent.com/Luligu/b21088ab9c9f2b119b42c33f0fef218d/raw/docker.json)](https://hub.docker.com/r/luligu/matterbridge)
![Node.js CI](https://github.com/Luligu/matterbridge-mqtt/actions/workflows/build.yml/badge.svg)
![CodeQL](https://github.com/Luligu/matterbridge-mqtt/actions/workflows/codeql.yml/badge.svg)
[![codecov](https://codecov.io/gh/Luligu/matterbridge-mqtt/branch/main/graph/badge.svg)](https://codecov.io/gh/Luligu/matterbridge-mqtt)
[![tested with Vitest](https://img.shields.io/badge/tested_with-Vitest-6E9F18.svg?logo=vitest&logoColor=white)](https://vitest.dev)
[![styled with Oxc](https://img.shields.io/badge/styled_with-Oxc-9BE4E0.svg?logo=oxc&logoColor=white)](https://oxc.rs/docs/guide/usage/formatter.html)
[![linted with Oxc](https://img.shields.io/badge/linted_with-Oxc-9BE4E0.svg?logo=oxc&logoColor=white)](https://oxc.rs/docs/guide/usage/linter.html)
[![TypeScript Native](https://img.shields.io/badge/TypeScript_Native-3178C6?logo=typescript&logoColor=white)](https://github.com/microsoft/typescript-go)
[![ESM](https://img.shields.io/badge/ESM-Node.js-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![matterbridge.io](https://img.shields.io/badge/matterbridge.io-online-brightgreen)](https://matterbridge.io)

[![powered by](https://img.shields.io/badge/powered%20by-matterbridge-blue)](https://www.npmjs.com/package/matterbridge)
[![powered by](https://img.shields.io/badge/powered%20by-matter--history-blue)](https://www.npmjs.com/package/matter-history)
[![powered by](https://img.shields.io/badge/powered%20by-node--ansi--logger-blue)](https://www.npmjs.com/package/node-ansi-logger)
[![powered by](https://img.shields.io/badge/powered%20by-node--persist--manager-blue)](https://www.npmjs.com/package/node-persist-manager)

---

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

If you like this project and find it useful, please consider giving it a star on [GitHub](https://github.com/Luligu/matterbridge-mqtt) and sponsoring it.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="120"></a>

---

## [1.0.4] - Dev branch

### Changed

- [agents]: Update `.agents/README.md` to v.1.0.9.
- [config]: Update `.github/agents/matterbridge-no-delegate.agent.md` to v.1.0.1.
- [config]: Update `.github/agents/matterbridge-orchestrator.agent.md` to v.1.0.2.
- [agents]: Remove `.github/copilot-instructions.md`.
- [vscode]: Update `.vscode/extensions.json` to v.1.0.6.
- [agents]: Remove `CLAUDE.md`.
- [agents]: Remove `GEMINI.md`.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.3.
- [scripts]: Update `scripts/badges.mjs` to v.1.0.2.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.3] - 2026-12-22

### Changed

- [package]: Bump frontend `@types/react` to v.19.3.4.
- [package]: Bump frontend `@vitejs/plugin-react` to v.6.4.0.
- [package]: Bump frontend `vite` to v.8.4.5.
- [package]: Bump `mqtt` to v.5.18.1.
- [package]: Bump `oxfmt` to v.0.84.0.
- [package]: Bump `oxlint` to v.1.99.0.
- [package]: Bump `oxlint-tsgolint` to v.7.1.2000.
- [package]: Bump `typescript` to v.7.1.2.
- [agents]: Update `.agents/rules/testing.instructions.md`, `.claude/rules/testing/testing.instructions.md` and `.github/instructions/testing/testing.instructions.md` to v.1.0.9.
- [agents]: Update `.claude/settings.json` to v.1.0.13.
- [codex]: Update `.codex/config.toml` to v.1.0.10.
- [vscode]: Update `.vscode/settings.json` to v.1.0.23.

### Fixed

- [subscribe]: Prevent duplicate `write/root` messages after repeated subscriptions ([#19](https://github.com/Luligu/matterbridge-mqtt/issues/19)).

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.2] - 2026-12-14

### Changed

- [package]: Bump `mqtt` to v.5.17.0.
- [package]: Bump `@types/node` to v.26.6.12.
- [package]: Bump `jsdom` to v.31.3.0.
- [package]: Bump `oxfmt` to v.0.82.0.
- [package]: Bump `oxlint` to v.1.97.0.
- [package]: Bump frontend `@mui/icons-material` to v.9.6.0.
- [package]: Bump frontend `@mui/material` to v.9.6.0.
- [package]: Bump frontend `@types/react` to v.19.3.3.
- [package]: Bump frontend `@vitejs/plugin-react` to v.6.3.1.
- [package]: Bump frontend `vite` to v.8.4.2.
- [agents]: Update `.agents/README.md` to v.1.0.8.
- [agents]: Update `.agents/rules/chip-tests.instructions.md`, `.claude/rules/chip-tests/chip-tests.instructions.md` and `.github/instructions/chip-tests/chip-tests.instructions.md` to v.1.0.2.
- [vscode]: Update `.vscode/settings.json` to v.1.0.22.
- [agents]: Update `AGENTS.md` to v.1.0.16.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.2.
- [scripts]: Update `scripts/downloads.mjs` to v.2.3.0.
- [config]: Update `src/mqtt.ts`.
- [agents]: Add `.agents/skills/chip-tool/SKILL.md`, `.claude/skills/chip-tool/SKILL.md` and `.github/skills/chip-tool/SKILL.md` v.1.0.0.
- [agents]: Add `.agents/skills/chip-tool/scripts/preflight.mjs`.
- [workflows]: Add `.github/workflows/badges.yml`.
- [scripts]: Add `scripts/badges.mjs` v.1.0.1.
- [codex]: Update `.codex/config.toml` to v.1.0.9.
- [styleguide]: Update `STYLEGUIDE.md` to v.1.2.0.

### Fixed

- [security]: Resolve the Dependabot vulnerabilities below: the affected transitive development dependencies are no longer part of the dependency tree.
  - `cross-spawn` (high): Command injection on Windows when the command is not a plain program name or path ([CVE-2026-137197](https://github.com/advisories/GHSA-w3gc-668g-rf8f), fixed in v.7.1.1, [alert #30](https://github.com/Luligu/matterbridge-mqtt/security/dependabot/30)).
  - `glob` (medium): Absolute `ignore` pattern silently bypassed when `root`/`cwd` path contains braces ([CVE-2026-144291](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), fixed in v.14.0.6, [alert #29](https://github.com/Luligu/matterbridge-mqtt/security/dependabot/29)).
  - `minimatch` (medium): `minimatch.escape()` output matches more or less than the literal input ([CVE-2026-140006](https://github.com/advisories/GHSA-c859-jr93-m5j4), fixed in v.11.0.8, [alert #28](https://github.com/Luligu/matterbridge-mqtt/security/dependabot/28)).
  - `brace-expansion` (medium): Quadratic-time expansion of the `{a},b}` rewrite causes CPU denial of service ([CVE-2026-102277](https://github.com/advisories/GHSA-q2hr-2g5m-vwhr), fixed in v.1.1.21 and v.2.1.7, [alerts #23](https://github.com/Luligu/matterbridge-mqtt/security/dependabot/23) and [#22](https://github.com/Luligu/matterbridge-mqtt/security/dependabot/22)).

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.1] - 2026-11-28

### Changed

- [package]: Bump `@vitest/coverage-v8` to v.5.1.2.
- [package]: Bump `oxfmt` to v.0.80.0.
- [package]: Bump `oxlint` to v.1.95.0.
- [package]: Bump `vitest` to v.5.1.2.
- [agents]: Update `.agents/rules/chip-tests.instructions.md`, `.claude/rules/chip-tests/chip-tests.instructions.md` and `.github/instructions/chip-tests/chip-tests.instructions.md` to v.1.0.1.
- [agents]: Update `AGENTS.md` to v.1.0.12.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.0.
- [package]: Bump `node-ansi-logger` to v.3.3.3.
- [package]: Bump `node-persist-manager` to v.2.1.3.
- [package]: Bump `@types/node` to v.26.6.11.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2009.
- [config]: Remove `.github/agents/matterbridge.agent.md`.
- [config]: Update `.oxlintrc.json` to v.1.2.1.
- [scripts]: Update `scripts/downloads.mjs`.
- [scripts]: Update `scripts/prepublish-clean.mjs`.
- [config]: Add `.github/agents/matterbridge-no-delegate.agent.md` v.1.0.0.
- [config]: Add `.github/agents/matterbridge-orchestrator.agent.md` v.1.0.1.

### Fixed

- [mqtt]: Propagate the platform log level to the MQTT service.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [1.0.0] - 2026-11-14

### Changed

- [platform]: Propagate logger level changes to all registered devices.
- [platform]: Uniform the constructor, onStart, onConfigure and onShutdown log messages.
- [frontend]: Update plugin-frontend agents instructions to v.1.0.2: build API URLs from `import.meta.env.BASE_URL` for Home Assistant Ingress and open the frontend with a trailing slash.
- [codex]: Update `.codex/config.toml` to v.1.0.8.
- [vscode]: Pack tasks in `.vscode/tasks.json` use `mb-run --pack local`; Docker install tasks download the install script before running it.
- [scripts]: Update `git-sync-dev.mjs` to v.2.1.0: stop when origin/dev has commits the local dev lacks.
- [scripts]: Update `prepublish-clean.mjs` to v.2.2.0: also delete the devDependencies, scripts and automator fields from package.json, replacing `npm pkg delete` in `prepublishOnly`.
- [package]: Use `npm-check-updates@latest` in the frontend `checkDependencies` and `updateDependencies` scripts.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2007.
- [package]: Bump frontend `vite` to v.8.3.5.
- [package]: Bump `@types/node` to v.26.6.6.
- [agents]: Update `.github/commit-message-instructions.md` to v.1.0.1.
- [vscode]: Update `.vscode/settings.json` to v.1.0.21.
- [agents]: Update `AGENTS.md` to v.1.0.12.
- [config]: Update `CODE_OF_CONDUCT.md` to v.1.0.0.
- [config]: Update `CONTRIBUTING.md` to v.1.0.1.
- [scripts]: Update `scripts/downloads.mjs`.
- [config]: Update `SHARED-AGENTS.md` to v.1.0.0.
- [config]: Add `TOOLCHAIN.md` v.1.0.1.
- [package]: Bump `node-ansi-logger` to v.3.3.2.
- [package]: Bump `node-persist-manager` to v.2.1.2.
- [package]: Bump `@vitest/coverage-v8` to v.5.1.0.
- [package]: Bump `jsdom` to v.31.0.1.
- [package]: Bump `oxfmt` to v.0.78.0.
- [package]: Bump `oxlint` to v.1.93.0.
- [package]: Bump `vitest` to v.5.1.0.
- [agents]: Update `.agents/README.md` to v.1.0.6.
- [agents]: Update `.agents/rules/chip-tests.instructions.md`, `.claude/rules/chip-tests/chip-tests.instructions.md` and `.github/instructions/chip-tests/chip-tests.instructions.md` to v.1.0.1.
- [agents]: Update `.agents/rules/matterbridge.instructions.md`, `.claude/rules/matterbridge/matterbridge.instructions.md` and `.github/instructions/matterbridge/matterbridge.instructions.md` to v.1.0.4.
- [agents]: Update `.agents/rules/plugin-frontend.instructions.md`, `.claude/rules/plugin-frontend/plugin-frontend.instructions.md` and `.github/instructions/plugin-frontend/plugin-frontend.instructions.md` to v.1.0.3.
- [agents]: Update `.agents/rules/testing.instructions.md`, `.claude/rules/testing/testing.instructions.md` and `.github/instructions/testing/testing.instructions.md` to v.1.0.8.
- [agents]: Update `.agents/skills/verify-agent-context/SKILL.md`, `.claude/skills/verify-agent-context/SKILL.md` and `.github/skills/verify-agent-context/SKILL.md` to v.1.0.6.
- [agents]: Update `.antigravity/settings.json` to v.1.0.6.
- [agents]: Update `.claude/settings.json` to v.1.0.12.
- [codex]: Update `.codex/rules/default.rules` to v.1.0.8.
- [workflows]: Update `.github/workflows/build.yml` to v.2.0.8.
- [workflows]: Update `.github/workflows/codecov.yml` to v.2.0.8.
- [workflows]: Update `.github/workflows/codeql.yml` to v.2.0.0.
- [workflows]: Update `.github/workflows/publish.yml` to v.2.0.7.
- [config]: Update `.gitignore` to v.1.0.5.
- [config]: Update `.oxfmtrc.json` to v.1.2.0.
- [config]: Update `.oxlintrc.json` to v.1.2.0.
- [vscode]: Update `.vscode/extensions.json` to v.1.0.6.
- [styleguide]: Update `STYLEGUIDE.md` to v.1.1.1.
- [config]: Update `vitest.config.ts` to v.2.0.9.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.1.0] - 2026-10-23

### Breaking changes

- [matterbridge]: Require matterbridge v.3.11.0 with matter v.1.6.1.
- [node]: Drop Node.js 20 support, matching matterbridge v.3.11.0. Supported versions are Node.js 22.13, 24 and 26.

### Added

- [devcontainer]: Add [`Dev Container`](.devcontainer/README.md) v.2.2.0 with dual Node and Bun runtime support.
- [agents]: Add a [`shared setup`](.agents/README.md) for all agents: OpenAI Codex, Claude Code, GitHub Copilot and Google Gemini / Antigravity.
- [chip]: Add chip-test toolchain agents instruction.
- [frontend]: Add plugin-frontend agents instructions.
- [agents]: Add [`commit message instructions`](.github/commit-message-instructions.md) v.1.0.0 for the VS Code Copilot "Generate Commit Message" button (Conventional Commits).
- [agents]: Add the Copilot `Matterbridge` custom agent (`.github/agents/matterbridge.agent.md`) that works without subagents.

### Changed

- [test]: Migrate tests from `matterbridge/vitest-utils` to the unified `matterbridge/test-utils`.
- [styleguide]: Update [`STYLEGUIDE.md`](STYLEGUIDE.md) to v.1.1.0: align it with the lint and format config and add the Commit Messages and Changelog sections.
- [vscode]: Update `.vscode/settings.json` to v.1.0.16: configure commit message instructions, exclude templates from Vitest discovery and refine terminal command approvals.
- [vscode]: Add Bundle, Minify, Obfuscate, Pack and Docker install tasks to `.vscode/tasks.json`.
- [agents]: Update `.claude/settings.json` to v.1.0.9, `.antigravity/settings.json` to v.1.0.6 and `.codex/rules/default.rules` to v.1.0.7.
- [gitignore]: Update `.gitignore` to v.1.0.5: ignore `tmp/`, `.DS_Store` and Windows `Zone.Identifier` files.
- [lint]: Update `.oxlintrc.json` and `.oxfmtrc.json` to v.1.2.0: align shared ignore patterns.
- [vitest]: Replace `vite.config.ts` with `vitest.config.ts` v.2.0.9 and update test and coverage exclusions.
- [scripts]: Update `scripts/clean.mjs` and `scripts/deep-clean.mjs` to v.2.0.0: log removed paths, add dry-run support and expose importable entry points.
- [scripts]: Update release, download, Git status, Git sync, prepublish, pruning, workflow cleanup and version helpers to v.2.0.0 with CLI previews and importable entry points.
- [scripts]: Update `scripts/deep-clean.mjs` and `scripts/prepublish-clean.mjs` to v.2.1.0: also remove `tmp/` and `bun.lock`.
- [package]: Run `checkDependencies` and `updateDependencies` with `npx npm-check-updates@latest`.
- [package]: Remove unsupported npm flags from `bun link` in `softReset:bun`.
- [package]: Upgrade package.
- [package]: Bump `node-ansi-logger` to v.3.3.1.
- [package]: Bump `node-persist-manager` to v.2.1.1.
- [package]: Bump `oxfmt` to v.0.74.0.
- [package]: Bump `oxlint` to v.1.89.0.
- [package]: Bump `oxlint-tsgolint` to v.7.0.2004.
- [package]: Bump `vitest` to v.5.0.5.
- [package]: Bump `@vitest/coverage-v8` to v.5.0.5.
- [package]: Bump `@types/node` to v.26.6.5.
- [package]: Bump `typescript` to v.7.0.2.
- [package]: Bump `mqtt` to v.5.16.1.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.11] - 2026-07-17

### Breaking changes

- [matterbridge]: Require matterbridge v.3.9.0.

### Changed

- [package]: Apply uniform style.
- [package]: Upgrade package.
- [package]: Update dependencies.
- [toolchain]: Migrate to the native toolchain (tsgo + oxlint + oxfmt + vitest). Replace ESLint/Prettier with Oxc, migrate the unit tests from Jest to Vitest, and move them from `src/` to `vitest/`.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.10] - 2026-06-22

### Added

- [platform]: Add snackbar messages.

### Changed

- [package]: Update dependencies.
- [package]: Bump `node-ansi-logger` to v.3.3.0.
- [package]: Bump `node-persist-manager` to v.2.1.0.
- [package]: Bump `@typescript/native-preview` to v.7.0.0-dev.20260621.1.

### Fixed

- [frontend]: Set base to `./` for production. This allows connection from Ingress.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.9] - 2026-06-20

### Changed

- [platform]: Require Matterbridge 3.9.1.
- [package]: Update dependencies.
- [package]: Bump `@typescript/native-preview` to v.7.0.0-dev.20260620.1.
- [oxlint]: Bump `oxlint` config to v.1.0.13.
- [oxfmt]: Bump `oxfmt` config to v.1.0.4.
- [devcontainer]: Bump `.devcontainer/devcontainer.json` config to v.1.0.4.
- [package]: Bump `.vscode/extensions.json` config to v.1.0.4.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.8] - 2026-06-18

### Added

- [codex]: Add `AGENTS.md` for Codex.
- [codex]: Add `.codex\config.toml` configuration for Codex.
- [codex]: Add `.codex\rules\default.rules` rules (sandbox) for Codex.

### Changed

- [package]: Update dependencies.
- [package]: Bump package to `automator` v.3.1.12 and the new toolchain.
- [package]: Bump `.devcontainer/devcontainer.json` config to v.1.0.3.
- [package]: Bump `.vscode/settings.json` config to v.1.0.3.
- [package]: Bump `.vscode/extensions.json` config to v.1.0.3.
- [package]: Bump `.vscode/tasks.json` config to v.1.0.3.
- [workflows]: Bump `build.yml` workflow to v.2.0.5.
- [workflows]: Bump `codecov.yml` workflow to v.2.0.6.
- [workflows]: Bump `publish.yml` workflow to v.2.0.5.
- [workflows]: Bump `codeql.yml` workflow to v.2.0.0.
- [oxlint]: Bump `oxlint` config to v.1.0.10.
- [oxfmt]: Bump `oxfmt` config to v.1.0.3.

### Fixed

- [subscribe]: Defer subscribe to configure phase. Thanks Dischi (https://github.com/Luligu/matterbridge-mqtt/issues/6).

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.7] - 2026-06-12

### Added

- Refactor `test-publish` to allow also state update.
- Add plugin frontend (it uses the new Matterbridge api).

### Changed

- Bump `@types/node` to v.25.9.3.
- Bump `@typescript/native-preview` to v.7.0.0-dev.20260611.2.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.6] - 2026-06-10

### Added

- Require Matterbridge 3.9.0.
- Add subscribe topic **matterbridge/deviceid/subscribe/root**.
- Remove Jest and add Vitest.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.5] - 2026-06-09

### Added

- Require Matterbridge 3.8.1.
- Add handler to create all device types.
- Add MQTT packet metadata forwarding to message handlers.
- Add retained MQTT message logging.
- Add explicit MQTT 5 retained message replay on subscribe.
- Add `destroyDevice()` support when a config topic receives an empty payload.
- Add handling for empty state payloads without JSON parse errors.
- Add validation against white/black list selections when creating devices.
- Add tests for `mqttMessageHandler()`, `createDevice()`, `destroyDevice()`, and `updateHandler()`.

### Changed

- Publish test config and state messages with QoS 2 and retain enabled.
- Subscribe to MQTT topics with QoS 2.
- Bump `@typescript/native-preview` to v.7.0.0-dev.20260608.1.
- Bump `@typescript/native-preview` to v.7.0.0-dev.20260609.1.
- Bump `oxlint` to v.1.69.0.
- Bump `oxfmt` to v.0.54.0.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.4] - 2026-06-08

### Added

- Add `Power Source` device type.
- Add `Soil Sensor` device type.

### Changed

- Update `README.md`.

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>

## [0.0.3] - 2026-06-07

- Initial commit (repository reset).

<a href="https://www.buymeacoffee.com/luligugithub"><img src="https://matterbridge.io/assets/bmc-button.svg" alt="Buy me a coffee" width="80"></a>
