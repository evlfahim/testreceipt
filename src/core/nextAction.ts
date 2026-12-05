import type { ParsedFailure } from './parser.js';

export interface NextAction {
  command: string;
  reason: string;
}

function dirOf(file: string): string {
  const idx = file.lastIndexOf('/');
  return idx === -1 ? '.' : file.slice(0, idx);
}

export function suggestNextAction(failure: ParsedFailure): NextAction | null {
  const file = failure.testFile;
  if (!file) return null;
  const normalized = file.replace(/\\/g, '/').replace(/^\.\//, '');

  switch (failure.runner) {
    case 'vitest':
      return { command: `npx vitest run ${normalized}`, reason: 'rerun the failing test file with vitest' };
    case 'jest':
      return { command: `npx jest ${normalized}`, reason: 'rerun the failing test file with jest' };
    default:
      break;
  }

  // Heuristic fallbacks based on file extension
  if (/\.(test|spec)\.[jt]sx?$/.test(normalized)) {
    return { command: `npx vitest run ${normalized}`, reason: 'rerun the failing test file' };
  }
  if (/\.py$/.test(normalized)) {
    return { command: `pytest ${normalized}`, reason: 'rerun the failing test file with pytest' };
  }
  if (/_test\.go$/.test(normalized)) {
    return { command: `go test ./${dirOf(normalized)}/...`, reason: 'rerun the package containing the failing test' };
  }
  return { command: `npx vitest run ${normalized}`, reason: 'rerun the failing test file' };
}
