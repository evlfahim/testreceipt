# TestReceipt

> A local-first CLI that turns a failing test into a one-line, actionable receipt — command, environment, expected vs actual, owner, and the single next command to run — instead of a wall of logs.

Task: TestReceipt: local-first test receipt: failing test -> command, env, expected/actual, owner, next action; better than logs by ending in one command, later a VS Code plugin #devtools #vscode #web _(idea from Jarvis)_

## Why it is better than what exists
- Raw CI logs: no owner, no next action, no env context
- Kalvados/EscPosEmulator: generate receipts but don't diagnose failures
- metabrite-receipt-tests: image generation, not failure triage
- Generic test runners: output is verbose and not structured for humans or agents

## Features
- Parse failing test output (jest/vitest/pytest/go test) into structured fields
- Capture env snapshot (node/python/go version, OS, branch, commit) at failure time
- Extract expected vs actual diff from assertion output
- Assign owner via CODEOWNERS or git blame on the failing test file
- Emit a one-line receipt plus a JSON/Markdown report
- Suggest the single next action command (e.g. 'rerun: npx vitest run path/to/test')
- Local-first: no network, no paid services, works offline
- VS Code plugin wrapper reading the same JSON receipt

## Stack
TypeScript/Node (CLI) with a small local JSON store; core logic in a framework-agnostic lib so it can be wrapped as a VS Code extension

## Becoming a plugin
VS Code extension (TypeScript) that shells out to the same core lib and renders the receipt in a sidebar/webview; core stays UI-free so the CLI and plugin share one code path

## Steps
- [x] 1. Scaffold npm project with TypeScript, vitest, and a src/core + src/cli split
- [x] 2. Add a failing-test fixture and a parser that extracts command, expected, actual from vitest/jest output
- [x] 3. Add env snapshot module (node/python/go version, OS, git branch/commit) with a test
- [x] 4. Add owner resolution via CODEOWNERS lookup with git-blame fallback and a test
- [x] 5. Add next-action suggestion module that maps the failing test file to its rerun command
- [x] 6. Compose the receipt builder (command, env, expected/actual, owner, next action) and emit JSON + Markdown
- [x] 7. Add CLI entry point: 'testreceipt run <test-command>' that runs the command and prints the receipt
- [x] 8. Add a 'testreceipt show <file>' command to render a saved receipt
- [x] 9. Write integration test: run a deliberately failing fixture and assert the receipt fields
- [x] 10. Add VS Code extension skeleton (package.json, extension.ts) that imports the core lib and shows the receipt in a webview
- [x] 11. Document in README: install, run CLI, view receipt, and how to package/publish the VS Code plugin
- [ ] 12. Exit non-zero (e.g. 2) when testreceipt is run with no args
- [ ] 13. Polish the pass path: show a proper pass summary/header and skip failure-only fields when the command exits 0
- [ ] 14. Bundle the core lib into the .vsix (e.g. esbuild/vsce bundling) so the extension is self-contained
- [ ] 15. Replace raw ENOENT with a friendly 'receipt file not found' message in show
