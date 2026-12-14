---
name: compound-fix
description: >
  After a bug fix or feature on a codebase, file reusable patterns into the Second
  Brain — not every ticket. Use when the user says "worth filing", "compound this
  fix", "remember this gotcha", "add to gotchas", "ticket done — file it", or at
  the end of dev/Jira work when something non-obvious was learned on any project.
---

# Compound fix (dev → brain)

File **what you learned**, not what you changed. Skip routine fixes.

**Vault:** the project overlay's `## Brain` section picks it (`team` → `${user_config.team_brain}`, `personal` → `${user_config.personal_brain}`). No overlay or no Brain section → `${user_config.personal_brain}`. Quote the path; it may contain spaces.

## When to compound

| Compound | Skip |
|----------|------|
| Domain rule Jira didn't explain | Typo / rename |
| Recurring subsystem bug | Obvious one-liner |
| Dead-end approach (A failed, B worked) | Env-only issue |
| Partner/integration/format edge case | Fully in code comments |

## Where to write

Resolve project name = folder basename.

| Content | Path |
|---------|------|
| Project gotcha (default) | `wiki/projects/<name>/gotchas.md` |
| Domain concept | `wiki/concepts/<slug>.md` |
| Cross-project pattern | `wiki/concepts/<slug>.md` |
| Canonical domain term (grill) | `wiki/projects/<name>/glossary.md` |

Also update `index.md` if you create a new page. Append `log.md`: `## [YYYY-MM-DD] compound | <short title>`.

## Entry format (gotchas)

```markdown
### Short title
- **What**: one sentence
- **Why it matters**: when you'll hit it again
- **Where**: file/symbol or subsystem
- **Refs**: [KEY-123](https://<jira-site>/browse/KEY-123)
```

Full prose only — never compressed text in vault files.

### Refs (Jira link, not ticket copy)

When a Jira ticket drove the work, **Refs** is required. Use a markdown browse link (key as the label). Never paste the ticket description, acceptance criteria, comments, or a wiki page per ticket.

Resolve the URL from the ticket link the user pasted, or from Atlassian MCP (`webUrl`, or site + `/browse/{KEY}`). The project overlay may name the site in its `## Branch` section.

Multiple tickets: comma-separated links. A PR number or session note may follow the links.

Prompt-only work with no ticket: omit **Refs** or cite a PR/session. Do not invent a Jira key.

## Procedure

1. Confirm with the user (or infer from "worth filing") that the insight is reusable.
2. Draft the entry; do not paste diffs, line-by-line change logs, or Jira ticket bodies. If a ticket drove the work, set **Refs** to the markdown browse link.
   Edit the draft with the `plain-writing` skill in Prose mode.
3. Append to `wiki/projects/<name>/gotchas.md` or update the right concept page; wikilink related pages.
4. Update `index.md` + `log.md` if needed.

## Routing

- Code exploration → grep and read the repo, not this skill.
- Full article/paper ingest → `second-brain` ingest workflow.
- This skill → **short dev lessons** from tickets.

See `second-brain/references/compound.md` for detail.
