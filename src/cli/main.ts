#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CORE_VERSION, buildReceipt, renderJson, renderMarkdown, loadReceipt } from '../core/index.js';

const args = process.argv.slice(2);
const cmd = args[0];

function usage(): void {
  console.log('Usage: testreceipt <run <command>|show <file>|--version>');
}

if (cmd === '--version' || cmd === '-v') {
  console.log(CORE_VERSION);
} else if (cmd === 'run') {
  const rest = args.slice(1);
  const jsonFlag = rest.includes('--json');
  const positional = rest.filter((a) => a !== '--json');
  const testCommand = positional.join(' ').trim();
  if (!testCommand) {
    console.error('Error: missing test command. Usage: testreceipt run <test-command>');
    process.exitCode = 2;
  } else {
    const result = spawnSync(testCommand, {
      shell: true,
      encoding: 'utf8',
      stdio: ['inherit', 'pipe', 'pipe'],
      env: process.env,
    });
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
    const receipt = buildReceipt(testCommand, output, { cwd: process.cwd() });
    if (result.status !== 0 && receipt.status === 'passed') {
      receipt.status = 'failed';
    }
    const dir = join(process.cwd(), '.testreceipt');
    mkdirSync(dir, { recursive: true });
    const receiptPath = join(dir, 'receipt.json');
    writeFileSync(receiptPath, renderJson(receipt));
    if (jsonFlag) {
      console.log(renderJson(receipt));
    } else {
      console.log(renderMarkdown(receipt));
      console.log(`\nReceipt saved to ${receiptPath}`);
    }
    process.exitCode = result.status ?? (receipt.status === 'failed' ? 1 : 0);
  }
} else if (cmd === 'show') {
  const rest = args.slice(1);
  const jsonFlag = rest.includes('--json');
  const positional = rest.filter((a) => a !== '--json');
  const file = positional[0] ?? '.testreceipt/receipt.json';
  try {
    const receipt = loadReceipt(file);
    console.log(jsonFlag ? renderJson(receipt) : renderMarkdown(receipt));
  } catch (err) {
    console.error(`Error: could not load receipt: ${err instanceof Error ? err.message : String(err)}`);
    process.exitCode = 2;
  }
} else {
  usage();
  process.exitCode = cmd ? 1 : 0;
}
