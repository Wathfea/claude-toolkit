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
| Project gotcha (default) | `wiki/projects/<name>/gotchas.md`, or an area page under `gotchas/` (see below) |
| Domain concept | `wiki/concepts/<slug>.md` |
| Cross-project pattern | `wiki/concepts/<slug>.md` |
| Canonical domain term (grill) | `wiki/projects/<name>/glossary.md` |

Also update `index.md` if you create a new page. Append `log.md`: `## [YYYY-MM-DD] compound | <short title>`.

### Gotchas layout

A project's gotchas start as one page, `gotchas.md`. When a `gotchas/` folder is next to it, `gotchas.md` is an index. The index lists every entry title by area, and the entries are in `gotchas/<area>.md`.

- **Index layout:** append the entry to the matching `gotchas/<area>.md`. Add its title as one bullet under that area in `gotchas.md`. Never write a full entry into the index.
- **New area:** if no area fits, create `gotchas/<area>.md` with the same frontmatter, `**Summary**`, and `**Related**` lines as the other area pages. Add a section for it in `gotchas.md` and a line in `index.md`.
- **Single page:** append the entry to `gotchas.md`. When the page is larger than about 30 KB, tell the user and propose a split into area pages.

## Entry format (gotchas)

```markdown
### Short title that names the symptom, symbol, or table
- **What**: one sentence
- **Why it matters**: when you'll hit it again
- **Where**: file/symbol or subsystem
- **Refs**: [KEY-123](https://<jira-site>/browse/KEY-123)
```

Keep an entry to about eight lines. A longer topic gets its own page in `wiki/projects/<name>/` or `wiki/concepts/`, and the entry links to it.

The next agent finds an entry with grep. Put the error text, symbol, or table name in the title or in **Where**, in backticks.

Full prose only — never compressed text in vault files.

### Refs (Jira link, not ticket copy)

When a Jira ticket drove the work, **Refs** is required. Use a markdown browse link (key as the label). Never paste the ticket description, acceptance criteria, comments, or a wiki page per ticket.

Resolve the URL from the ticket link the user pasted, or from Atlassian MCP (`webUrl`, or site + `/browse/{KEY}`). The project overlay may name the site in its `## Branch` section.

Multiple tickets: comma-separated links. A PR number or session note may follow the links.

Prompt-only work with no ticket: omit **Refs** or cite a PR/session. Do not invent a Jira key.

## Procedure

1. Confirm with the user (or infer from "worth filing") that the insight is reusable.
2. Grep the gotchas pages for the title words and the symbols. If an entry already covers the lesson, update that entry instead of adding a new one. If the new lesson contradicts an entry, ask the user which one is correct.
3. Draft the entry; do not paste diffs, line-by-line change logs, or Jira ticket bodies. If a ticket drove the work, set **Refs** to the markdown browse link.
   Edit the draft with the `plain-writing` skill in Prose mode.
4. Write the entry as **Gotchas layout** says, or update the right concept page. Wikilink related pages.
5. Update `index.md` + `log.md` if needed.

## Routing

- Code exploration → grep and read the repo, not this skill.
- Full article/paper ingest → `second-brain` ingest workflow.
- This skill → **short dev lessons** from tickets.

See `second-brain/references/compound.md` for detail.
