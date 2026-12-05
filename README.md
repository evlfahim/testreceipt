# TestReceipt

Local-first CLI that turns a failing test into a one-line, actionable receipt — command, environment, expected vs actual, owner, and the single next command to run — instead of a wall of logs.

No network, no paid services. Works offline.

## Install

Requires Node.js >= 18.

```sh
npm install
npm run build
```

This builds the CLI and core library into `dist/`. The `testreceipt` bin is wired up via `package.json` (`npm link` or `npm install -g .` to put it on your PATH).

## Run the CLI

```sh
# Run a test command and print the receipt
node dist/cli/main.js run "npm test"

# Or, once linked/installed globally:
testreceipt run "npm test"

# Machine-readable output
testreceipt run "npm test" --json
```

`run` executes the command, captures its output, parses the failure (vitest/jest/pytest/go test), snapshots the environment (node/python/go versions, OS, git branch/commit), resolves an owner via CODEOWNERS (with git-blame fallback), suggests the single next action, and saves the receipt to `.testreceipt/receipt.json`. It prints a Markdown receipt and exits with the test command's exit code.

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
- `nextAction` — the single next command to run (e.g. `npx vitest run path/to/test`)
- `timestamp` — when the receipt was built

## VS Code plugin

The `vscode-extension/` directory contains a VS Code extension skeleton that reuses the same core lib (`dist/core/index.js`) and renders the saved receipt in a webview.

Build it:

```sh
cd vscode-extension
npm install
npm run build
```

To try it locally, open the `vscode-extension/` folder in VS Code and press `F5` (Run Extension), then run the command **TestReceipt: Show Receipt** from the Command Palette. It reads `.testreceipt/receipt.json` from the workspace and shows the receipt in a webview panel (with a graceful "No receipt found" fallback if none exists).

### Packaging / publishing

```sh
cd vscode-extension
npm install
npm run build           # bundles src/extension.ts + the core lib into dist/extension.js (esbuild)
npx vsce package        # produces testreceipt-vscode-<version>.vsix (self-contained)
npx vsce publish        # publishes to the VS Code Marketplace (requires a publisher account + PAT)
```

The extension is self-contained: `npm run build` bundles `src/extension.ts` together with the core lib (`../src/core`) into a single `dist/extension.js` via esbuild, so the `.vsix` does not depend on the CLI package being installed. Before publishing, bump `version` in `vscode-extension/package.json` and set the `publisher` field to your Marketplace publisher.

## Development

```sh
npm test          # run the test suite (vitest)
npm run build     # compile TypeScript
npm run typecheck # type-check without emitting
```

See SENTRY-PLAN.md for the roadmap.
