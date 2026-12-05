export const CORE_VERSION = '0.1.0';

export { parseFailureOutput } from './parser.js';
export type { ParsedFailure } from './parser.js';
export { captureEnv } from './env.js';
export type { EnvSnapshot, ExecFn } from './env.js';
export { resolveOwner } from './owner.js';
export type { OwnerResult } from './owner.js';
export { suggestNextAction } from './nextAction.js';
export type { NextAction } from './nextAction.js';
export { buildReceipt, renderJson, renderMarkdown, loadReceipt } from './receipt.js';
export type { Receipt, BuildReceiptOptions } from './receipt.js';
