import { readFileSync } from 'node:fs';
import { parseFailureOutput } from './parser.js';
import type { ParsedFailure } from './parser.js';
import { captureEnv } from './env.js';
import type { EnvSnapshot, ExecFn } from './env.js';
import { resolveOwner } from './owner.js';
import type { OwnerResult } from './owner.js';
import { suggestNextAction } from './nextAction.js';
import type { NextAction } from './nextAction.js';

export interface Receipt {
  command: string;
  status: 'failed' | 'passed';
  summary: string;
  runner: ParsedFailure['runner'];
  testFile?: string;
  testName?: string;
  expected?: string;
  actual?: string;
  env: EnvSnapshot;
  owner?: string;
  ownerSource: OwnerResult['source'];
  nextAction?: NextAction;
  timestamp: string;
}

export interface BuildReceiptOptions {
  cwd?: string;
  exec?: ExecFn;
  readFile?: (path: string) => string | null;
  now?: () => Date;
  exitCode?: number;
}

export function buildReceipt(command: string, output: string, opts: BuildReceiptOptions = {}): Receipt {
  const parsed = parseFailureOutput(output, command);
  const env = captureEnv({ exec: opts.exec, cwd: opts.cwd });
  const status: Receipt['status'] = opts.exitCode !== undefined
    ? (opts.exitCode === 0 ? 'passed' : 'failed')
    : (/\b(failed|FAIL|✗|×)\b/i.test(output) ? 'failed' : 'passed');
  const owner = status === 'failed' && parsed.testFile
    ? resolveOwner(parsed.testFile, { cwd: opts.cwd, exec: opts.exec, readFile: opts.readFile })
    : { source: 'none' as const };
  const nextAction = status === 'failed' ? (suggestNextAction(parsed) ?? undefined) : undefined;

  const summary = status === 'passed'
    ? 'All tests passed'
    : parsed.testName
      ? `${parsed.testFile ?? 'unknown'}: ${parsed.testName}`
      : parsed.testFile ?? 'test failure';

  const passed = status === 'passed';
  const receipt: Receipt = {
    command,
    status,
    summary,
    runner: parsed.runner,
    ownerSource: passed ? 'none' : owner.source,
    env,
    timestamp: (opts.now ?? (() => new Date()))().toISOString(),
  };
  if (!passed) {
    receipt.testFile = parsed.testFile;
    receipt.testName = parsed.testName;
    receipt.expected = parsed.expected;
    receipt.actual = parsed.actual;
    receipt.owner = owner.owner;
    receipt.nextAction = nextAction;
  }
  return receipt;
}

export function renderJson(receipt: Receipt): string {
  return JSON.stringify(receipt, null, 2);
}

export function renderMarkdown(receipt: Receipt): string {
  const lines: string[] = [];
  const passed = receipt.status === 'passed';
  const icon = passed ? '✅' : '❌';
  lines.push(`${icon} **${receipt.summary}**`);
  lines.push('');
  lines.push(`- **Command:** \`${receipt.command}\``);
  lines.push(`- **Runner:** ${receipt.runner}`);
  if (!passed) {
    if (receipt.testFile) lines.push(`- **File:** \`${receipt.testFile}\``);
    if (receipt.testName) lines.push(`- **Test:** ${receipt.testName}`);
    if (receipt.expected !== undefined || receipt.actual !== undefined) {
      lines.push(`- **Expected:** \`${receipt.expected ?? '—'}\``);
      lines.push(`- **Actual:** \`${receipt.actual ?? '—'}\``);
    }
    lines.push(`- **Owner:** ${receipt.owner ?? 'unknown'}${receipt.ownerSource !== 'none' ? ` (${receipt.ownerSource})` : ''}`);
    if (receipt.nextAction) lines.push(`- **Next:** \`${receipt.nextAction.command}\` — ${receipt.nextAction.reason}`);
  }
  lines.push('');
  lines.push('### Environment');
  lines.push(`- node ${receipt.env.node}`);
  if (receipt.env.python) lines.push(`- python ${receipt.env.python}`);
  if (receipt.env.go) lines.push(`- go ${receipt.env.go}`);
  lines.push(`- ${receipt.env.platform}/${receipt.env.arch} (${receipt.env.release})`);
  if (receipt.env.gitBranch) lines.push(`- branch \`${receipt.env.gitBranch}\` @ \`${receipt.env.gitCommit ?? '?'}\``);
  lines.push('');
  lines.push(`_Generated ${receipt.timestamp}_`);
  return lines.join('\n');
}

export function loadReceipt(path: string): Receipt {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`receipt file not found: ${path}`);
    }
    throw err;
  }
  const parsed = JSON.parse(raw) as Receipt;
  if (!parsed || typeof parsed !== 'object' || typeof parsed.command !== 'string') {
    throw new Error(`Invalid receipt file: ${path}`);
  }
  return parsed;
}
