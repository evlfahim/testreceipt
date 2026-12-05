import { describe, it, expect } from 'vitest';
import { captureEnv } from '../src/core/env.js';

describe('captureEnv', () => {
  it('extracts versions and git info from exec output', () => {
    const exec = (cmd: string, args: string[]) => {
      if (cmd === 'python3') return 'Python 3.12.1';
      if (cmd === 'go') return 'go version go1.22.0 linux/amd64';
      if (cmd === 'git' && args[0] === 'rev-parse' && args[1] === '--abbrev-ref') return 'main';
      if (cmd === 'git' && args[1] === '--short') return 'abc1234';
      return null;
    };
    const env = captureEnv({ exec });
    expect(env.python).toBe('3.12.1');
    expect(env.go).toBe('1.22.0');
    expect(env.gitBranch).toBe('main');
    expect(env.gitCommit).toBe('abc1234');
    expect(env.node).toMatch(/^v/);
    expect(env.platform).toBeTruthy();
  });

  it('tolerates missing tools', () => {
    const env = captureEnv({ exec: () => null });
    expect(env.python).toBeUndefined();
    expect(env.go).toBeUndefined();
    expect(env.gitBranch).toBeUndefined();
    expect(env.gitCommit).toBeUndefined();
  });
});
