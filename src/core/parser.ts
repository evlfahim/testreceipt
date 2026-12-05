export interface ParsedFailure {
  runner: 'vitest' | 'jest' | 'unknown';
  command: string;
  testFile?: string;
  testName?: string;
  expected?: string;
  actual?: string;
  raw: string;
}

function detectRunner(output: string): ParsedFailure['runner'] {
  if (/^\s*RUN\s+v/m.test(output) || /FAIL\s+.*\.test\./m.test(output) && /Test Files/.test(output)) return 'vitest';
  if (/Test Suites:/.test(output) || /Tests:\s+\d+ failed/.test(output)) return 'jest';
  if (/FAIL\s+/.test(output)) return 'vitest';
  return 'unknown';
}

function extractExpectedActual(output: string): { expected?: string; actual?: string } {
  const expected = output.match(/Expected:\s*(.+)/)?.[1]?.trim();
  const actual = output.match(/Received:\s*(.+)/)?.[1]?.trim()
    ?? output.match(/Actual:\s*(.+)/)?.[1]?.trim();
  return { expected, actual };
}

function extractTestLocation(output: string): { testFile?: string; testName?: string } {
  // vitest: "FAIL  test/math.test.ts > add should return sum"
  const vitest = output.match(/FAIL\s+([^\s>]+)\s*>\s*(.+)/);
  if (vitest) return { testFile: vitest[1].trim(), testName: vitest[2].trim() };
  // jest: "FAIL  src/math.test.js\n  add should return sum"
  const jest = output.match(/FAIL\s+([^\s]+)\s*\n\s*(.+)/);
  if (jest) return { testFile: jest[1].trim(), testName: jest[2].trim() };
  return {};
}

export function parseFailureOutput(output: string, command: string): ParsedFailure {
  const runner = detectRunner(output);
  const { testFile, testName } = extractTestLocation(output);
  const { expected, actual } = extractExpectedActual(output);
  return { runner, command, testFile, testName, expected, actual, raw: output };
}
