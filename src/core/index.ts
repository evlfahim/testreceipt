export const CORE_VERSION = '0.1.0';

export interface Receipt {
  command: string;
  status: 'failed' | 'passed';
  summary: string;
}

export function createReceipt(command: string, summary: string): Receipt {
  return { command, status: 'failed', summary };
}
