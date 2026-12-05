import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildReceipt, renderJson, renderMarkdown } from '../src/core/index.js';

const output = readFileSync(new URL('./fixtures/vitest-failure.txt', import.meta.url), 'utf8');

const fakeExec = (cmd: string, args: string[]) => {
  if (cmd === 'git' && args[0] === 'rev-parse') return args[1] === '--abbrev-ref' ? 'main' : 'abc1234';
  if (cmd === 'git' && args[0] === 'blame') return 'author Jane Doe\n';
  if (cmd === 'python3') return 'Python 3.12.0';
  return null;
};

describe('buildReceipt', () => {
  it('composes a full receipt from vitest output', () => {
    const r = buildReceipt('npx vitest run', output, { exec: fakeExec, now: () => new Date('2026-12-05T00:00:00Z') });
    expect(r.status).toBe('failed');
    expect(r.runner).toBe('vitest');
    expect(r.testFile).toBeTruthy();
    expect(r.expected).toBeTruthy();
    expect(r.actual).toBeTruthy();
    expect(r.env.node).toBe(process.version);
    expect(r.env.gitBranch).toBe('main');
    expect(r.owner).toBe('Jane Doe');
    expect(r.ownerSource).toBe('git-blame');
    expect(r.nextAction?.command).toContain('vitest run');
    expect(r.timestamp).toBe('2026-12-05T00:00:00.000Z');
  });

  it('renders JSON and Markdown', () => {
    const r = buildReceipt('npx vitest run', output, { exec: fakeExec });
    const json = JSON.parse(renderJson(r));
    expect(json.command).toBe('npx vitest run');
    const md = renderMarkdown(r);
    expect(md).toContain('**');
    expect(md).toContain('Next:');
    expect(md).toContain('Environment');
  });
});

describe('pass path', () => {
  it('shows a pass summary and skips failure-only fields', () => {
    const r = buildReceipt('npx vitest run', 'Test Files  1 passed\nTests  3 passed\n', { exitCode: 0, exec: fakeExec });
    expect(r.status).toBe('passed');
    expect(r.summary).toBe('All tests passed');
    expect(r.testFile).toBeUndefined();
    expect(r.expected).toBeUndefined();
    expect(r.actual).toBeUndefined();
    expect(r.owner).toBeUndefined();
    expect(r.nextAction).toBeUndefined();
    const md = renderMarkdown(r);
    expect(md).toContain('✅');
    expect(md).toContain('All tests passed');
    expect(md).not.toContain('**Owner:**');
    expect(md).not.toContain('**Next:**');
  });
});
