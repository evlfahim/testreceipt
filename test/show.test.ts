import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { loadReceipt, renderMarkdown, renderJson } from '../src/core/index.js';

let dir: string;
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'tr-show-')); });
afterEach(() => { rmSync(dir, { recursive: true, force: true }); });

describe('loadReceipt', () => {
  it('loads a saved receipt', () => {
    const p = join(dir, 'r.json');
    writeFileSync(p, JSON.stringify({ command: 'npm test', status: 'failed', summary: 'x', runner: 'vitest', env: { node: 'v1', platform: 'linux', arch: 'x64', release: 'r' }, ownerSource: 'none', timestamp: 't' }));
    const r = loadReceipt(p);
    expect(r.command).toBe('npm test');
    expect(renderMarkdown(r)).toContain('npm test');
    expect(JSON.parse(renderJson(r)).command).toBe('npm test');
  });
  it('throws on invalid file', () => {
    const p = join(dir, 'bad.json');
    writeFileSync(p, 'not json');
    expect(() => loadReceipt(p)).toThrow();
  });
});

describe('loadReceipt missing file', () => {
  it('throws a friendly message', () => {
    expect(() => loadReceipt(join(dir, 'nope.json'))).toThrow(/receipt file not found/);
  });
});
