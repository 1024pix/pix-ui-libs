// Fails when a PR changes what @1024pix/nebulix-styles ships without a
// changeset releasing every package that embeds it. See ./check.mjs.
//
// Usage: node scripts/check-styles-changeset/index.mjs [base-ref]   (default: origin/dev)
// Only committed changes are compared, against the merge base with base-ref.

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';

import { checkStylesChangeset } from './check.mjs';

const base = process.argv[2] ?? 'origin/dev';
const cwd = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

function run(command, args) {
  return execFileSync(command, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

function gitDiff(...options) {
  return run('git', ['diff', '--name-only', ...options, `${base}...HEAD`]).split('\n').filter(Boolean);
}

function workspacePackageJsons() {
  const packages = JSON.parse(run('pnpm', ['ls', '--recursive', '--depth', '-1', '--json']));
  return packages.map(({ path }) => JSON.parse(readFileSync(join(path, 'package.json'), 'utf8')));
}

function readStatus() {
  const dir = mkdtempSync(join(tmpdir(), 'changeset-status-'));
  try {
    // `changeset status` joins `--output` to the cwd, so it must be relative.
    const output = relative(cwd, join(dir, 'status.json'));
    run('pnpm', ['changeset', 'status', `--since=${base}`, `--output=${output}`]);
    return JSON.parse(readFileSync(join(dir, 'status.json'), 'utf8'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const { ok, message } = checkStylesChangeset({
  changedFiles: gitDiff(),
  addedFiles: gitDiff('--diff-filter=A'),
  packageJsons: workspacePackageJsons(),
  readStatus,
});

if (ok) {
  console.log(message);
} else {
  console.error(message);
  process.exitCode = 1;
}
