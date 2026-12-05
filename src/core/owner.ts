import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import type { ExecFn } from './env.js';

export interface OwnerResult {
  owner?: string;
  source: 'codeowners' | 'git-blame' | 'none';
}

const defaultExec: ExecFn = (cmd, args) => {
  try {
    const r = spawnSync(cmd, args, { encoding: 'utf8' });
    if (r.error || r.status !== 0) return null;
    const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
    return out || null;
  } catch {
    return null;
  }
};

const CODEOWNERS_PATHS = ['.github/CODEOWNERS', 'CODEOWNERS', '.git/CODEOWNERS'];

function parseCodeowners(content: string): Array<{ pattern: string; owners: string[] }> {
  const rules: Array<{ pattern: string; owners: string[] }> = [];
  for (const raw of content.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const parts = line.split(/\s+/);
    const pattern = parts[0];
    const owners = parts.slice(1);
    if (pattern && owners.length) rules.push({ pattern, owners });
  }
  return rules;
}

function matches(pattern: string, file: string): boolean {
  const p = pattern.replace(/^\//, '');
  if (p === '*') return true;
  if (p.endsWith('/**')) return file === p.slice(0, -3) || file.startsWith(p.slice(0, -3) + '/');
  if (p.includes('/')) return file === p || file.startsWith(p.replace(/\/$/, '') + '/');
  const base = file.split('/').pop() ?? '';
  return base === p;
}

export function resolveOwner(
  file: string,
  opts: { cwd?: string; exec?: ExecFn; readFile?: (path: string) => string | null } = {},
): OwnerResult {
  const exec = opts.exec ?? defaultExec;
  const cwd = opts.cwd ?? process.cwd();
  const readFile = opts.readFile ?? ((p: string) => { try { return readFileSync(p, 'utf8'); } catch { return null; } });

  const normalized = file.replace(/\\/g, '/').replace(/^\.\//, '');

  for (const rel of CODEOWNERS_PATHS) {
    const content = readFile(join(cwd, rel));
    if (!content) continue;
    const rules = parseCodeowners(content);
    const matches_ = rules.filter((r) => matches(r.pattern, normalized));
    if (matches_.length) {
      matches_.sort((a, b) => b.pattern.length - a.pattern.length);
      return { owner: matches_[0].owners[0], source: 'codeowners' };
    }
  }

  const blame = exec('git', ['blame', '--line-porcelain', '-L', '1,1', '--', normalized]);
  if (blame) {
    const author = blame.match(/^author\s+(.+)$/m)?.[1]?.trim();
    if (author) return { owner: author, source: 'git-blame' };
  }
  const log = exec('git', ['log', '-1', '--format=%an', '--', normalized]);
  if (log) return { owner: log.trim(), source: 'git-blame' };
  return { source: 'none' };
}
