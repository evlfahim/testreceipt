import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseFailureOutput } from '../src/core/index.js';

describe('parseFailureOutput', () => {
  it('parses vitest failure output', () => {
    const out = readFileSync('test/fixtures/vitest-failure.txt', 'utf8');
    const p = parseFailureOutput(out, 'npx vitest run');
    expect(p.runner).toBe('vitest');
    expect(p.testFile).toBe('test/math.test.ts');
    expect(p.testName).toBe('add should return sum');
    expect(p.expected).toBe('5');
    expect(p.actual).toBe('4');
    expect(p.command).toBe('npx vitest run');
  });

  it('parses jest failure output', () => {
    const out = readFileSync('test/fixtures/jest-failure.txt', 'utf8');
    const p = parseFailureOutput(out, 'npx jest');
    expect(p.runner).toBe('jest');
    expect(p.testFile).toBe('src/math.test.js');
    expect(p.testName).toBe('add should return sum');
    expect(p.expected).toBe('5');
    expect(p.actual).toBe('4');
  });

  it('returns unknown runner for unrecognized output', () => {
    const p = parseFailureOutput('some random output', 'cmd');
    expect(p.runner).toBe('unknown');
    expect(p.expected).toBeUndefined();
  });
});
