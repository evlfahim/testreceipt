import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const projectRoot = resolve(__dirname, '..');
const cli = join(projectRoot, 'dist', 'cli', 'main.js');

describe('integration: testreceipt run', () => {
  let workDir: string;

  beforeAll(() => {
    workDir = mkdtempSync(join(tmpdir(), 'testreceipt-it-'));
  });

  afterAll(() => {
    rmSync(workDir, { recursive: true, force: true });
  });

  it('runs a failing fixture and produces a complete receipt', () => {
    const fixture = join(projectRoot, 'test', 'fixtures', 'failing-test.js');
    const result = spawnSync(process.execPath, [cli, 'run', `node ${fixture}`], {
      cwd: workDir,
      encoding: 'utf8',
    });

    expect(result.status).toBe(1);

    const receiptPath = join(workDir, '.testreceipt', 'receipt.json');
    expect(existsSync(receiptPath)).toBe(true);
    const receipt = JSON.parse(readFileSync(receiptPath, 'utf8'));

    expect(receipt.status).toBe('failed');
    expect(receipt.runner).toBe('vitest');
    expect(receipt.testFile).toBe('test/math.test.ts');
    expect(receipt.testName).toBe('add should return sum');
    expect(receipt.expected).toBe('5');
    expect(receipt.actual).toBe('4');
    expect(receipt.command).toContain('failing-test.js');
    expect(receipt.nextAction?.command).toContain('vitest');
    expect(receipt.nextAction?.command).toContain('test/math.test.ts');
    expect(receipt.env).toBeDefined();
    expect(receipt.env.node).toBeTruthy();
    expect(receipt.env.platform).toBeTruthy();
    expect(receipt.timestamp).toBeTruthy();
    expect(receipt.ownerSource).toBeDefined();

    // stdout should contain the markdown receipt
    expect(result.stdout).toContain('❌');
    expect(result.stdout).toContain('test/math.test.ts');
  });
});
