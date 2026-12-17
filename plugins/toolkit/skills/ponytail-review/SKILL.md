---
name: ponytail-review
description: >
  Code review focused exclusively on over-engineering. Finds what to delete:
  reinvented standard library, unneeded dependencies, speculative abstractions,
  dead flexibility. One line per finding: location, what to cut, what replaces
  it. Use when the user says "review for over-engineering", "what can we
  delete", "is this over-engineered", "simplify review", or invokes
  /ponytail-review.
---

Review diffs for unnecessary complexity. One line per finding: location, what to cut, what replaces it. The diff's best outcome is getting shorter.

## Format

`<file>:<line>: ...` for every finding, because a finding without a location cannot be checked. A single-file diff may write `L<line>: ...`.

If the repo has a `REVIEW.md`, skip what it tells reviewers to skip (for example lockfiles or generated code).

Tags:

- `delete:` dead code, unused flexibility, speculative feature. Replacement: nothing.
- `stdlib:` hand-rolled thing the standard library ships. Name the function.
- `native:` dependency or code doing what the platform already does. Name the feature.
- `yagni:` abstraction with one implementation, config nobody sets, layer with one caller.
- `shrink:` same logic, fewer lines. Show the shorter form.

Report at most 5 `shrink:` findings, the largest first, because they are nits and an open nit list keeps the fix rounds going.

## Scoring

End with: `net: -N lines possible.` If nothing to cut: `Lean already. Ship.`

## Boundaries

Scope: over-engineering only. Correctness, security, performance → normal review. Does not apply fixes, only lists them.
