export const CORE_VERSION = '0.1.0';

export interface Receipt {
  command: string;
  status: 'failed' | 'passed';
  summary: string;
}

export function createReceipt(command: string, summary: string): Receipt {
  return { command, status: 'failed', summary };
}
export { parseFailureOutput } from './parser.js';
export type { ParsedFailure } from './parser.js';
export { captureEnv } from './env.js';
export type { EnvSnapshot, ExecFn } from './env.js';
export { resolveOwner } from './owner.js';
export type { OwnerResult } from './owner.js';
export { suggestNextAction } from './nextAction.js';
export type { NextAction } from './nextAction.js';
