# claude-toolkit

Project-agnostic workflow skills for Claude Code, packaged as one plugin.

| Skill | What it does |
|-------|--------------|
| `task-loop` | Intent → Grill → Triage → Act → Verify → Repair → Review → Compound, for any repo |
| `unlazy` | Observable acceptance gates before Act, evidence before "done" |
| `ponytail`, `ponytail-review` | Simplest working solution; review for over-engineering |
| `plain-writing` | One-meaning prose for rules, commits, PRs, wiki pages |
| `grill-with-docs` | Stress-test a plan against the project glossary and decisions |
| `compound-fix` | File a reusable lesson into the brain after a fix |
| `second-brain` | Karpathy-style LLM wiki in an Obsidian vault: ingest, query, lint |
| `conversation-handoff` | Write a session handoff into the vault |
| `github-pr-rebase-merge` | Merge a stack of fork PRs that conflict with each other |
| `mobile-app-kickstarter` | Bootstrap an Expo + Supabase app from a PRD |

## Install

```bash
claude plugin marketplace add Wathfea/claude-toolkit
claude plugin install toolkit@claude-toolkit
```

Claude Code asks for two paths when the plugin is enabled:

- `personal_brain`: your own vault. Leave empty if you have none.
- `team_brain`: your clone of the team's shared brain repo. Leave empty if there is none.

A project can offer the plugin to everyone who trusts the folder, in its committed `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "claude-toolkit": { "source": { "source": "github", "repo": "Wathfea/claude-toolkit" } }
  },
  "enabledPlugins": { "toolkit@claude-toolkit": true }
}
```

## Project overlay

The skills never name a project. Each project answers the project-specific questions in `.claude/rules/task-loop-overlay.md`, with these sections:

| Section | Says |
|---------|------|
| `## Branch` | branch naming, base branch, the skill that creates a branch from a ticket, the ticket site |
| `## Verify` | where and how tests run; may name one check script (for example `scripts/check.sh`) that is the final CHECK |
| `## Review` | the review skill or checklist |
| `## Brain` | `team` or `personal`: which vault `compound-fix` and `second-brain` write to |
| `## Logs` | the production log tool and how to query it |

Without an overlay the defaults apply: current branch, the repo's own test command, a diff read for review (`/code-review` at max effort for non-trivial work), the personal brain.

A project can also add its own cloud Stop hook that runs its check script before a cloud session stops. `task-loop` step 4 has the template. The plugin ships no Stop hook.

## Brain sync and lint

A SessionStart hook pulls each configured brain (`git pull --ff-only`, 10 s limit; a failure is one warning line, the session still starts). When `.lint/last-run` in a brain is older than 7 days, it starts `scripts/brain-lint.mjs` in the background. The lint claims the run by pushing a new stamp first, so only one machine runs it. It fixes duplicate lines and missing index entries itself (`lint: auto` commit) and writes the rest to `.lint/report.md`. While that report has open items, every session gets a one-line notice.

Run it by hand: `node plugins/toolkit/scripts/brain-lint.mjs <vault> [--fix] [--commit]`.

The hooks and scripts are plain Node (no shell), so they run on macOS, Linux and Windows. The plugin has no top-level `bin/` directory, so claude.ai organization sync can install it.

Add `merge=union` for the files every write touches, in the brain repo's `.gitattributes`:

```
index.md merge=union
log.md merge=union
```

## Claude Team or Enterprise

claude.ai organization sync accepts only a private or internal marketplace repository. This repo is public, so offer it per project instead (`extraKnownMarketplaces` and `enabledPlugins` in the project's committed `.claude/settings.json`, as above), or have an admin mirror it into a private repo for org sync.

## Leak check

The repo is public. Nothing from an employer or a client may enter it: no company or product names, internal hosts, ticket keys, service names, colleague names, or personal paths.

`scripts/leak-check.mjs` enforces this in two places:

- A pre-commit hook. Enable it once per clone: `git config core.hooksPath .githooks`.
- The `leak-check` GitHub Actions job, on every push and pull request.

The generic patterns (home-directory paths, e-mail addresses, token formats) are in `scripts/leak-patterns.generic`. The company words are private, so they are never in the repo: the hook reads `~/.config/toolkit/leak-patterns`, CI reads the `LEAK_PATTERNS` repository secret (one extended regex per line in both). Without private patterns the check refuses to pass. Pull requests from forks get no secrets, so CI checks only the generic patterns there: run the hook locally before you merge one.

When the check blocks a line, move the project-specific part into the project overlay or `userConfig`. Do not loosen a pattern.

## Changes

Open an issue. The maintainer makes the change.
