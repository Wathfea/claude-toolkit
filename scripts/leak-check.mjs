#!/usr/bin/env node
// leak-check [--staged | --all]
// Fails when a file (name or content) matches a leak pattern.
//   generic patterns: scripts/leak-patterns.generic (in the repo)
//   private patterns: $LEAK_PATTERNS (CI secret, one regex per line), else
//                     ~/.config/toolkit/leak-patterns (local, never committed)
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const mode = process.argv.includes('--all') ? 'all' : 'staged';
const SELF = new Set(['scripts/leak-patterns.generic']);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const parse = (text) =>
  text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => new RegExp(l, 'i'));

const generic = parse(readFileSync('scripts/leak-patterns.generic', 'utf8'));
let privateText = process.env.LEAK_PATTERNS || '';
const localFile = join(homedir(), '.config', 'toolkit', 'leak-patterns');
if (!privateText && existsSync(localFile)) privateText = readFileSync(localFile, 'utf8');
const priv = parse(privateText);

if (!priv.length) {
  const msg = 'leak-check: no private patterns (set LEAK_PATTERNS or create ~/.config/toolkit/leak-patterns)';
  if (process.env.LEAK_ALLOW_GENERIC_ONLY === '1') console.warn(`${msg}; checking generic patterns only.`);
  else {
    console.error(`${msg}. Refusing to pass.`);
    process.exit(1);
  }
}

const files =
  mode === 'all'
    ? git('ls-files', '-z').split('\0').filter(Boolean)
    : git('diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z').split('\0').filter(Boolean);

const hits = [];
for (const f of files) {
  if (SELF.has(f)) continue;
  const content = mode === 'all' ? readFileSync(f, 'utf8') : git('show', `:${f}`);
  const lines = [f, ...content.split('\n')];
  lines.forEach((line, i) => {
    for (const [kind, list] of [['generic', generic], ['private', priv]]) {
      const re = list.find((r) => r.test(line));
      // Never echo a private pattern or the matched company word into CI logs.
      if (re) hits.push(i === 0 ? `${f}: file name (${kind} pattern)` : `${f}:${i} (${kind} pattern)${kind === 'generic' ? `: ${re.source}` : ''}`);
    }
  });
}

if (hits.length) {
  console.error('leak-check: blocked. Move the line to a project overlay or userConfig instead of loosening a pattern.');
  for (const h of hits) console.error(`  ${h}`);
  process.exit(1);
}
console.log(`leak-check: ${files.length} file(s) clean (${generic.length} generic + ${priv.length} private patterns).`);
