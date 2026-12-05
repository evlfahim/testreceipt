import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const cli = join(__dirname, '..', 'dist', 'cli', 'main.js');

describe('CLI', () => {
  it('exits 2 with no args', () => {
    const r = spawnSync('node', [cli], { encoding: 'utf8' });
    expect(r.status).toBe(2);
    expect(r.stdout + r.stderr).toMatch(/Usage/);
  });
});
