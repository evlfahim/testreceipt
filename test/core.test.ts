import { describe, it, expect } from 'vitest';
import { CORE_VERSION } from '../src/core/index.js';

describe('core', () => {
  it('exposes a version', () => {
    expect(CORE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
