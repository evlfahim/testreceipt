import { describe, it, expect } from 'vitest';
import { resolveOwner } from '../src/core/owner.js';

describe('resolveOwner', () => {
  it('matches CODEOWNERS with longest-prefix wins', () => {
    const content = [
      '# comment',
      '* @global-owner',
      'src/core/** @core-team',
      'src/core/parser.ts @parser-owner',
    ].join('\n');
    const r = resolveOwner('src/core/parser.ts', {
      cwd: '/repo',
      readFile: (p) => (p.endsWith('.github/CODEOWNERS') ? content : null),
      exec: () => null,
    });
    expect(r.owner).toBe('@parser-owner');
    expect(r.source).toBe('codeowners');
  });

  it('falls back to git blame when no CODEOWNERS match', () => {
    const r = resolveOwner('src/x.ts', {
      cwd: '/repo',
      readFile: () => null,
      exec: (cmd, args) => {
        if (cmd === 'git' && args[0] === 'blame') return 'author Jane Doe\nauthor-mail <jane@x>\n';
        return null;
      },
    });
    expect(r.owner).toBe('Jane Doe');
    expect(r.source).toBe('git-blame');
  });

  it('returns none when nothing resolves', () => {
    const r = resolveOwner('src/x.ts', { cwd: '/repo', readFile: () => null, exec: () => null });
    expect(r.owner).toBeUndefined();
    expect(r.source).toBe('none');
  });
});

describe('resolveOwner wildcard', () => {
  it('matches * pattern', async () => {
    const { resolveOwner } = await import('../src/core/owner.js');
    const r = resolveOwner('anything/here.ts', {
      cwd: '/repo',
      readFile: () => '* @global-owner\n',
      exec: () => null,
    });
    expect(r.owner).toBe('@global-owner');
  });
});
