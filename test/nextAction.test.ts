import { describe, it, expect } from 'vitest';
import { suggestNextAction } from '../src/core/nextAction.js';
import type { ParsedFailure } from '../src/core/parser.js';

const base: ParsedFailure = { runner: 'vitest', command: 'npx vitest run', raw: '' };

describe('suggestNextAction', () => {
  it('maps vitest file to vitest run', () => {
    const r = suggestNextAction({ ...base, testFile: 'test/math.test.ts' });
    expect(r?.command).toBe('npx vitest run test/math.test.ts');
  });

  it('maps jest file to jest', () => {
    const r = suggestNextAction({ ...base, runner: 'jest', testFile: 'src/math.test.js' });
    expect(r?.command).toBe('npx jest src/math.test.js');
  });

  it('maps python file to pytest', () => {
    const r = suggestNextAction({ ...base, runner: 'unknown', testFile: 'tests/test_math.py' });
    expect(r?.command).toBe('pytest tests/test_math.py');
  });

  it('maps go test file to go test package', () => {
    const r = suggestNextAction({ ...base, runner: 'unknown', testFile: 'pkg/math_test.go' });
    expect(r?.command).toBe('go test ./pkg/...');
  });

  it('returns null when no test file', () => {
    expect(suggestNextAction({ ...base })).toBeNull();
  });
});
