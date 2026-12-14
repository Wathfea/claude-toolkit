#!/usr/bin/env node
// SessionStart hook: pull the configured brains, start the weekly lint in the
// background when it is due, and tell the agent about open lint findings.
// Never blocks or fails the session: every problem becomes one warning line.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LINT_EVERY_DAYS = 7;
const here = dirname(fileURLToPath(import.meta.url));
const lintScript = join(here, 'brain-lint.mjs');

const brains = [
  ['team brain', process.env.CLAUDE_PLUGIN_OPTION_TEAM_BRAIN],
  ['personal brain', process.env.CLAUDE_PLUGIN_OPTION_PERSONAL_BRAIN],
].filter(([, dir]) => dir && existsSync(join(dir, '.git')));

const lines = [];

for (const [label, dir] of brains) {
  try {
    execFileSync('git', ['-C', dir, 'pull', '--ff-only', '--quiet'], {
      timeout: 10_000,
      stdio: ['ignore', 'ignore', 'pipe'],
    });
  } catch (err) {
    const why = String(err.stderr || err.message).trim().split('\n')[0];
    lines.push(`toolkit: ${label} pull failed (${why}); pages may be stale.`);
  }

  if (lintDue(dir)) {
    const child = spawn(process.execPath, [lintScript, dir, '--fix', '--commit'], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
  }

  const open = openFindings(dir);
  if (open > 0) {
    lines.push(
      `toolkit: ${label} has ${open} open lint finding(s) in ${join(dir, '.lint', 'report.md')}. ` +
        'Offer to resolve them when the current task allows.',
    );
  }
}

if (lines.length) process.stdout.write(lines.join('\n') + '\n');

function lintDue(dir) {
  const stamp = join(dir, '.lint', 'last-run');
  if (!existsSync(stamp)) return true;
  const last = Date.parse(readFileSync(stamp, 'utf8').trim());
  if (Number.isNaN(last)) return true;
  return Date.now() - last > LINT_EVERY_DAYS * 24 * 60 * 60 * 1000;
}

function openFindings(dir) {
  const report = join(dir, '.lint', 'report.md');
  if (!existsSync(report)) return 0;
  return readFileSync(report, 'utf8').split('\n').filter((l) => l.startsWith('- [ ]')).length;
}
