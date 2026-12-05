# Changelog

## 0.1.0

Initial release.

- Parse failing test output (vitest / jest / pytest / go test) into structured fields
- Environment snapshot: node/python/go versions, OS/arch, git branch/commit
- Expected vs actual diff extraction from assertion output
- Owner resolution via CODEOWNERS with git-blame fallback
- One-line receipt plus JSON and Markdown reports
- Next-action suggestion (e.g. `npx vitest run path/to/test`)
- `testreceipt run <command>` CLI that executes a test command and prints the receipt
- `testreceipt show [file]` to render a saved receipt
- Pass path: proper pass summary/header and failure-only fields skipped when the command exits 0
- Exit code 2 with usage when run with no args
- Friendly "receipt file not found" error in `show`
- VS Code extension skeleton (self-contained via esbuild bundling) rendering the receipt in a webview
