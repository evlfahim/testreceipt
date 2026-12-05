# TestReceipt

**A local-first CLI that turns a failing test into a one-line, actionable receipt — command, environment, expected vs actual, owner, and the single next command to run — instead of a wall of logs.**

![TestReceipt receipt](docs/screenshots/receipt.svg)

No network, no paid services. Works offline.

## Why it is better

| Tool | What it gives you | What it misses |
| --- | --- | --- |
| Raw CI logs | The full output | Owner, next action, env context, structure |
| Kalvados / EscPosEmulator | Receipt-style output | Failure diagnosis (expected vs actual, owner, next step) |
| metabrite-receipt-tests | Receipt image generation | Failure triage |
| Generic test runners | Verbose, unstructured output | A human/agent-friendly summary ending in one command |
| **TestReceipt** | One-line receipt: command, env, expected/actual, owner, next action | — |

## Features

- Parse failing test output (vitest / jest / pytest / go test) into structured fields
- Capture an env snapshot (node/python/go versions, OS/arch, git branch/commit) at failure time
- Extract the expected vs actual diff from assertion output
- Resolve the owner via CODEOWNERS, with git-blame fallback
- Emit a one-line receipt plus JSON and Markdown reports
- Suggest the single next action (e.g. `npx vitest run path/to/test`)
- Local-first: no network, no paid services, works offline
- VS Code extension wrapper reading the same JSON receipt

## Install

Requires Node.js >= 18.

```sh
npm install
npm run build
```

This builds the CLI and core library into `dist/`. The `testreceipt` bin is wired up via `package.json` (`npm link` or `npm install -g .` to put it on your PATH).

## Run

```sh
# Run a test command and print the receipt
node dist/cli/main.js run "npm test"

# Or, once linked/installed globally:
testreceipt run "npm test"

# Machine-readable output
testreceipt run "npm test" --json
```

`run` executes the command, captures its output, parses the failure, snapshots the environment, resolves an owner, suggests the next action, and saves the receipt to `.testreceipt/receipt.json`. It prints a Markdown receipt and exits with the test command's exit code.

## View a saved receipt

```sh
testreceipt show                 # renders .testreceipt/receipt.json
testreceipt show path/to/receipt.json
testreceipt show --json          # raw JSON
```

## Receipt contents

- `command` — the test command that ran
- `status` / `summary` — pass/fail and the failing test
- `runner` — detected runner (vitest/jest/pytest/go test)
- `testFile` / `testName` — failing test location
- `expected` / `actual` — assertion diff
- `env` — node/python/go versions, OS/arch, git branch/commit
- `owner` / `ownerSource` — CODEOWNERS or git-blame attribution
- `nextAction` — the single next command to run
- `timestamp` — when the receipt was built

## Tests

```sh
npm test          # run the test suite (vitest)
npm run build     # compile TypeScript
npm run typecheck # type-check without emitting
```

## VS Code plugin

The `vscode-extension/` directory contains a VS Code extension that reuses the same core lib and renders the saved receipt in a webview.

```sh
cd vscode-extension
npm install
npm run build
```

Open the `vscode-extension/` folder in VS Code and press `F5` (Run Extension), then run **TestReceipt: Show Receipt** from the Command Palette. It reads `.testreceipt/receipt.json` from the workspace and shows the receipt in a webview panel (with a graceful "No receipt found" fallback).

### Packaging / publishing

```sh
cd vscode-extension
npm install
npm run build           # bundles src/extension.ts + the core lib into dist/extension.js (esbuild)
npx vsce package        # produces testreceipt-vscode-<version>.vsix (self-contained)
npx vsce publish        # publishes to the VS Code Marketplace (requires a publisher account + PAT)
```

The extension is self-contained: `npm run build` bundles `src/extension.ts` together with the core lib (`../src/core`) into a single `dist/extension.js` via esbuild, so the `.vsix` does not depend on the CLI package being installed. Before publishing, bump `version` in `vscode-extension/package.json` and set the `publisher` field to your Marketplace publisher.

## License

MIT
