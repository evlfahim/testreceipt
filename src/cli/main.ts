#!/usr/bin/env node
import { createReceipt, CORE_VERSION } from '../core/index.js';

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === '--version' || cmd === '-v') {
  console.log(CORE_VERSION);
} else if (cmd === 'run') {
  const command = args.slice(1).join(' ');
  const receipt = createReceipt(command, 'not yet implemented');
  console.log(JSON.stringify(receipt, null, 2));
} else {
  console.log('Usage: testreceipt <run <command>|--version>');
  process.exitCode = cmd ? 1 : 0;
}
