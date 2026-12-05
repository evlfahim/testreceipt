#!/usr/bin/env node
import { CORE_VERSION } from '../core/index.js';

const args = process.argv.slice(2);
const cmd = args[0];

if (cmd === '--version' || cmd === '-v') {
  console.log(CORE_VERSION);
} else if (cmd === 'run') {
  console.log('not yet implemented');
} else {
  console.log('Usage: testreceipt <run <command>|--version>');
  process.exitCode = cmd ? 1 : 0;
}
