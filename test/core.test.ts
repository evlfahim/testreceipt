import { describe, it, expect } from 'vitest';
import { createReceipt, CORE_VERSION } from '../src/core/index.js';

describe('core', () => {
  it('creates a receipt', () => {
    const r = createReceipt('npm test', '1 failed');
    expect(r.command).toBe('npm test');
    expect(r.status).toBe('failed');
  });
  it('exposes a version', () => {
    expect(CORE_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
