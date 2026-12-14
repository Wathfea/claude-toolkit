#!/usr/bin/env node
// node brain-lint.mjs <vault> [--fix] [--commit]
//
// Deterministic health check of an LLM-wiki vault:
//   - pages without YAML frontmatter
//   - broken [[wikilinks]]
//   - orphan pages (no inbound wikilink)
//   - wiki pages missing from index.md
//   - duplicate lines in index.md / log.md (left behind by merge=union)
//
// --fix     removes duplicate lines and adds missing pages to index.md
// --commit  claims the weekly run with .lint/last-run, then commits and
//           pushes the fixes as "lint: auto". A second machine that loses
//           the push race drops its claim and stops.
//
// Findings that need a person go to .lint/report.md as "- [ ]" items.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const vault = args.find((a) => !a.startsWith('--'));
const fix = args.includes('--fix');
const commit = args.includes('--commit');
if (!vault || !existsSync(vault)) {
  console.error('usage: node brain-lint.mjs <vault> [--fix] [--commit]');
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', 'raw', '_templates']);
const NO_INBOUND_NEEDED = new Set(['index', 'log', 'overview', 'AGENTS', 'README', 'CLAUDE']);
const git = (...a) => execFileSync('git', ['-C', vault, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

if (commit && !claimRun()) process.exit(0);

// Link targets: every file, nested repos included (a team brain cloned inside
// a personal vault resolves in Obsidian). Pages to lint: only this repo's own,
// non-ignored files.
const files = walk(vault, true);
const own = ownFiles();
const pages = files.filter((f) => f.endsWith('.md') && own.has(f));
const rel = (f) => relative(vault, f).split(sep).join('/');
const byBase = new Map();
const byPath = new Set();
for (const f of files) {
  const r = rel(f).toLowerCase();
  byPath.add(r);
  byPath.add(r.replace(/\.md$/, ''));
  const b = basename(r).replace(/\.md$/, '');
  byBase.set(b, (byBase.get(b) || 0) + 1);
}

const findings = [];
const missing = [];
const missingFromIndex = (r) => missing.push(r);
const inbound = new Map(pages.map((p) => [rel(p), 0]));
const indexFile = join(vault, 'index.md');
const indexText = existsSync(indexFile) ? readFileSync(indexFile, 'utf8') : '';
const indexed = new Set(linksIn(indexText).map((l) => l.toLowerCase()));

for (const p of pages) {
  const r = rel(p);
  const text = readFileSync(p, 'utf8');
  const name = basename(r, '.md');
  const isWiki = r.startsWith('wiki/');
  if (isWiki && !NO_INBOUND_NEEDED.has(name) && !text.startsWith('---\n')) findings.push(`${r}: no YAML frontmatter`);
  if (name === 'log') continue; // append-only history: old links may point at retired pages
  for (const target of linksIn(stripCode(text))) {
    const t = target.toLowerCase();
    if (!resolves(t)) findings.push(`${r}: broken link [[${target}]]`);
    else markInbound(t, r);
  }
  if (isWiki && !NO_INBOUND_NEEDED.has(name) && !isIndexed(r)) {
    missingFromIndex(r);
  }
}

for (const [r, n] of inbound) {
  const name = basename(r, '.md');
  if (n === 0 && r.startsWith('wiki/') && !NO_INBOUND_NEEDED.has(name) && !r.startsWith('wiki/handoffs/')) {
    findings.push(`${r}: orphan page, no inbound [[wikilink]]`);
  }
}

const fixed = [];
if (missing.length) {
  if (fix && existsSync(indexFile)) {
    const block = missing.map((r) => `- [[${r.replace(/\.md$/, '')}]]`).join('\n');
    const header = '## Unsorted (added by brain-lint)';
    let text = readFileSync(indexFile, 'utf8').replace(/\s*$/, '\n');
    text = text.includes(header) ? text.replace(header, `${header}\n${block}`) : `${text}\n${header}\n\n${block}\n`;
    writeFileSync(indexFile, text);
    fixed.push(`index.md: added ${missing.length} missing page(s)`);
  } else {
    for (const r of missing) findings.push(`${r}: not listed in index.md`);
  }
}

for (const [file, keep] of [
  ['index.md', (l) => /^\s*[-*] |^#/.test(l)],
  ['log.md', (l) => l.startsWith('## [')],
]) {
  const path = join(vault, file);
  if (!existsSync(path)) continue;
  const seen = new Set();
  let dups = 0;
  const out = readFileSync(path, 'utf8')
    .split('\n')
    .filter((l) => {
      if (!keep(l) || !l.trim()) return true;
      if (seen.has(l)) {
        dups++;
        return false;
      }
      seen.add(l);
      return true;
    });
  if (!dups) continue;
  if (fix) {
    writeFileSync(path, out.join('\n'));
    fixed.push(`${file}: removed ${dups} duplicate line(s)`);
  } else findings.push(`${file}: ${dups} duplicate line(s)`);
}

findings.splice(0, findings.length, ...new Set(findings));
mkdirSync(join(vault, '.lint'), { recursive: true });
const today = new Date().toISOString();
writeFileSync(
  join(vault, '.lint', 'report.md'),
  `# brain-lint report\n\nRun: ${today}\n\n` +
    (findings.length ? findings.map((f) => `- [ ] ${f}`).join('\n') : 'No open findings.') +
    '\n\nJudgment checks (contradictions, stale claims, merges) are not automated: see the second-brain lint reference.\n',
);

for (const f of fixed) console.log(`fixed: ${f}`);
for (const f of findings) console.log(`open:  ${f}`);
if (commit) publish();

// ---------------------------------------------------------------------------

function ownFiles() {
  try {
    const list = git('ls-files', '-co', '--exclude-standard', '-z').split('\0').filter(Boolean);
    return new Set(list.map((f) => join(vault, f)));
  } catch {
    return new Set(walk(vault, false)); // not a git repo
  }
}

function walk(dir, nested) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP_DIRS.has(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (!nested && existsSync(join(p, '.git'))) continue; // nested repo, e.g. a team brain clone
      out.push(...walk(p, nested));
    } else if (statSync(p).isFile()) out.push(p);
  }
  return out;
}

function stripCode(text) {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

function linksIn(text) {
  const out = [];
  for (const m of text.matchAll(/!?\[\[([^\]|#^]*)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g)) {
    const t = m[1].trim();
    if (t) out.push(t);
  }
  return out;
}

function resolves(t) {
  return byPath.has(t) || byPath.has(`wiki/${t}`) || byBase.has(t) || [...byPath].some((p) => p.endsWith(`/${t}`));
}

function markInbound(t, from) {
  for (const r of inbound.keys()) {
    const l = r.toLowerCase().replace(/\.md$/, '');
    if ((l === t || l.endsWith(`/${t}`) || basename(l) === t) && r !== from) inbound.set(r, inbound.get(r) + 1);
  }
}

function isIndexed(r) {
  const l = r.toLowerCase().replace(/\.md$/, '');
  return [...indexed].some((t) => l === t || l.endsWith(`/${t}`) || basename(l) === t);
}

function stampFresh() {
  const stamp = join(vault, '.lint', 'last-run');
  if (!existsSync(stamp)) return false;
  const last = Date.parse(readFileSync(stamp, 'utf8').trim());
  return !Number.isNaN(last) && Date.now() - last < 6 * 24 * 60 * 60 * 1000;
}

// Write and push the stamp before linting. Whoever pushes first owns the run.
function claimRun() {
  try {
    git('pull', '--rebase', '--autostash', '--quiet');
  } catch {
    return false;
  }
  if (stampFresh()) return false;
  mkdirSync(join(vault, '.lint'), { recursive: true });
  writeFileSync(join(vault, '.lint', 'last-run'), new Date().toISOString() + '\n');
  try {
    git('add', '.lint/last-run');
    git('commit', '--quiet', '-m', 'lint: claim weekly run', '--', '.lint/last-run');
  } catch {
    return false;
  }
  try {
    git('push', '--quiet');
    return true;
  } catch {
    // Lost the race (or offline): drop only our claim commit, keep local work.
    try {
      git('reset', '--keep', 'HEAD~1');
      git('pull', '--ff-only', '--quiet');
    } catch {}
    return false;
  }
}

function publish() {
  const touched = ['index.md', 'log.md', '.lint/report.md'].filter((f) => existsSync(join(vault, f)));
  try {
    git('add', '--', ...touched);
    if (!git('diff', '--cached', '--name-only').trim()) return;
    git('commit', '--quiet', '-m', 'lint: auto', '--', ...touched);
    git('pull', '--rebase', '--autostash', '--quiet');
    git('push', '--quiet');
  } catch (err) {
    console.error(`brain-lint: commit or push failed: ${String(err.stderr || err.message).split('\n')[0]}`);
  }
}
