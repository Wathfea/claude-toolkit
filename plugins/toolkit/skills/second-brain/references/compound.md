# Compound a dev fix into the wiki

Use after ticket or prompt work when something **reusable** was learned.

Vault root: resolve it as the `second-brain` skill says (overlay `## Brain`, else `${user_config.personal_brain}`). Quote it.

## Steps

1. **Decide** — reusable pattern, gotcha, or domain rule? If routine, stop.
2. **Choose target** — default `wiki/projects/<name>/gotchas.md`, or the matching `gotchas/<area>.md` when `gotchas.md` is an index (see **Gotchas layout** in the `compound-fix` skill); domain topics → `wiki/concepts/`.
3. **Write** using the gotcha format in the `compound-fix` skill (What / Why / Where / Refs).
4. **Link** — add `[[wikilinks]]` to related concept pages (e.g. a `[[<concept>]]` page).
5. **Catalog** — update `index.md` if new page; append `log.md` with `## [DATE] compound | Title`.

## Rules

- Never file "changed line 87" — file the **rule** that line enforced.
- When a Jira ticket drove the work, **Refs** is a markdown browse link only (`[KEY-123](<jira site>/browse/KEY-123)`; the site comes from the overlay or the pasted link). Never paste the ticket body or add a wiki page per ticket.
- Never edit `raw/`.
- Full prose in vault; ponytail terse style OK in chat only.
