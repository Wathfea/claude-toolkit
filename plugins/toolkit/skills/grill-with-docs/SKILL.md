---
name: grill-with-docs
description: >
  Grilling session that maps what a change touches in the existing system,
  asks about knock-on effects, edge cases, and requirements the ticket forgot,
  challenges the plan against the domain model, and captures glossary terms
  and decisions in the Second Brain. Use at the start of task-loop when domain
  language is fuzzy, when a change alters existing behavior, data, or a shared
  contract, when designing a feature, or when the user wants to stress-test a plan.
---

# Grill with docs (Second Brain)

Interview relentlessly about every aspect of this plan until we reach a shared understanding. Walk down each branch of the design tree, resolving dependencies between decisions one-by-one. For each question, provide your recommended answer.

Ask the questions **one at a time**, waiting for feedback on each question before continuing.

If a question can be answered by exploring the codebase or brain wiki, explore instead of asking.

**Vault:** the project overlay's `## Brain` section picks it (`team` → `${user_config.team_brain}`, `personal` → `${user_config.personal_brain}`). No overlay or no Brain section → `${user_config.personal_brain}`. Quote the path; it may contain spaces.

## Resolve project context

1. Repo path = workspace root or `git rev-parse --show-toplevel`.
2. Project name = folder basename.
3. Brain dev-wiki: `<vault>/wiki/projects/<name>/` — read `glossary.md`, `gotchas.md`, `subsystems.md`, `overview.md` if they exist. If `gotchas.md` is an index (a `gotchas/` folder is next to it), read the index and open only the area pages that match the task.
4. Cross-project concepts: `<vault>/wiki/concepts/` — read relevant pages linked from the project wiki.
5. Code: grep the repo when terminology must be verified against implementation.

Read `<vault>/AGENTS.md` before writing anything into the vault.

## Map the impact before the first question

Do this step before you ask anything. The questions come from the impact map, not from the ticket text alone.

1. List the change points. Name each entity, field, endpoint, command, job, message, and screen that the change adds or alters.
2. For each change point, grep its names and read the call sites. Find who reads it, writes it, calls it, and subscribes to it.
3. When a call site crosses a service boundary, follow it one more level into the consumer.
4. Read the gotchas and `subsystems.md` for each area you found. With a gotchas index, that is the matching `gotchas/<area>.md` pages.
5. Walk `references/impact-checklist.md` against the change. Record each area that the change can reach.
6. Show the impact map to the user as one table: affected point, how the change affects it, evidence (`file:line` or wiki page), open question.

Then grill from the map, in this order:

1. Risks to data, money, external contracts, and anything that is hard to reverse.
2. Knock-on effects on the callers and consumers in the map.
3. Edge cases from the checklist that apply to this change.
4. Ticket gaps: each checklist question that applies and that the ticket does not answer.

Each question names the affected point and its evidence. It gives one concrete scenario and your recommended answer. Example: "`InvoiceExport` reads `status` at `export.py:88`. An invoice cancelled after export keeps its old row. Should the export skip it or send a correction? I recommend a correction row."

Answer from code what code can answer. Ask the user only about intent and business rules. An affected point that the user says is out of scope stays in the map as deferred.

## Where knowledge lives (not CONTEXT.md)

| Content | Second Brain path |
|---------|-------------------|
| Project glossary (domain terms) | `wiki/projects/<name>/glossary.md` |
| Bounded-context map (multi-area repos) | `wiki/projects/<name>/context-map.md` |
| Hard-to-reverse decisions (ADRs) | `wiki/projects/<name>/decisions/NNNN-slug.md` |
| Cross-project domain concepts | `wiki/concepts/<slug>.md` |
| Reusable fix patterns (after work) | `wiki/projects/<name>/gotchas.md` or its area pages, via `compound-fix` |

Create files lazily — only when you have something to write. Never store glossary or ADRs in the repo as `CONTEXT.md` or `docs/adr/`.

## When to run

| Run full grill | Skip or lightweight check |
|----------------|---------------------------|
| New feature or design change | Literal stack trace → known file |
| Change alters existing behavior, data, or a shared contract | |
| Ambiguous or overloaded terms in the ticket | Typo / rename / formatting |
| User asks to stress-test the plan | Ticket fully specifies behavior |
| Domain rule unclear from Jira alone | Glossary already covers all terms used |

Lightweight check: read `glossary.md` + relevant concept pages; only open a grilling question if a term conflicts or is missing.

The lightweight check also greps the names that the change alters. If a caller exists outside the ticket's scope, run the full grill.

## During the session

### Challenge against the glossary

When the user uses a term that conflicts with `wiki/projects/<name>/glossary.md` or a linked concept page, call it out immediately. "Your glossary defines 'cancellation' as X, but you seem to mean Y — which is it?"

### Sharpen fuzzy language

When the user uses vague or overloaded terms, propose a precise canonical term. "You're saying 'account' — do you mean the Customer or the User? Those are different things."

### Discuss concrete scenarios

When domain relationships are being discussed, stress-test them with specific scenarios. Invent scenarios that probe edge cases and force precision about boundaries between concepts.

### Cross-reference with code

When the user states how something works, check whether the code agrees. If you find a contradiction, surface it: "Your code cancels entire Orders, but you just said partial cancellation is possible — which is right?"

### Update the brain inline

When a term is resolved, update the vault **right there**. Do not batch.

1. Append or edit the term in `wiki/projects/<name>/glossary.md` using `references/glossary-format.md`.
2. If the term spans projects or is a first-class domain idea, also create or update `wiki/concepts/<slug>.md` with a wikilink back to the project glossary.
3. Update `index.md` when creating a new page.
4. Append `log.md`: `## [YYYY-MM-DD] grill | <short title>`.

Glossary pages are **domain language only** — no implementation details, no file paths, no API shapes. Implementation belongs in code comments or gotchas.

Full prose only in vault files — never compressed/ponytail-style text in vault files.

### Offer ADRs sparingly

Only offer to create a decision record when all three are true:

1. **Hard to reverse** — meaningful cost to change later
2. **Surprising without context** — a future reader will wonder why
3. **Real trade-off** — genuine alternatives existed and one was chosen for specific reasons

If any is missing, skip. Use `references/adr-format.md`. Write to `wiki/projects/<name>/decisions/`.

### Multi-context repos

If the project has distinct bounded areas (e.g. ordering vs billing in one monorepo):

- Maintain `wiki/projects/<name>/context-map.md` listing contexts, brain paths, and relationships.
- Each context can have its own section in `glossary.md` or a dedicated concept page when large.

Infer which context the current topic relates to. If unclear, ask.

## Exit criteria

Stop grilling when:

- All terms used in the success criteria are defined or confirmed against the glossary
- Open design branches are resolved or explicitly deferred with a logged decision
- No contradictions remain between user intent, glossary, and code (or contradictions are acknowledged)
- Each row of the impact map is answered, ruled out with evidence, or deferred by the user
- Every factual question raised during the grill was answered by looking it up (code, brain wiki, tools), not assumed or asked of the user

Then hand off to `task-loop` triage (step 2) with a one-line summary of resolved vocabulary. Also hand off the final impact map. Task-loop Verify uses its rows as checks.

## Related skills

- `task-loop` — parent workflow; grill is step 1.5 before triage (`ticket-loop` is an alias)
- `second-brain` — vault schema and ingest/query rules
- `compound-fix` — post-fix patterns (not glossary terms)
