import { spawnSync } from 'node:child_process';
import os from 'node:os';

export interface EnvSnapshot {
  node: string;
  python?: string;
  go?: string;
  platform: string;
  arch: string;
  release: string;
  gitBranch?: string;
  gitCommit?: string;
}

export type ExecFn = (cmd: string, args: string[]) => string | null;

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

export function captureEnv(opts: { exec?: ExecFn; cwd?: string } = {}): EnvSnapshot {
  const exec = opts.exec ?? defaultExec;
  const node = process.version;
  const python = exec('python3', ['--version'])?.replace(/^Python\s+/, '')
    ?? exec('python', ['--version'])?.replace(/^Python\s+/, '')
    ?? undefined;
  const goRaw = exec('go', ['version']);
  const go = goRaw?.match(/go(\d+(?:\.\d+)*)/)?.[1];
  const gitBranch = exec('git', ['rev-parse', '--abbrev-ref', 'HEAD']) ?? undefined;
  const gitCommit = exec('git', ['rev-parse', '--short', 'HEAD']) ?? undefined;
  return {
    node,
    python,
    go,
    platform: os.platform(),
    arch: os.arch(),
    release: os.release(),
    gitBranch,
    gitCommit,
  };
}
