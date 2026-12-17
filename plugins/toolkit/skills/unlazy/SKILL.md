---
name: unlazy
description: >
  Completion discipline for substantial work in any repo: write observable
  acceptance gates before Act, run a CHECK that can fail, report only what
  evidence supports. Use on multi-file work, half-done returns, /unlazy,
  "gates", "tree N", "do not stop until it is done". Skip trivial one-liners.
  Adapted from Leonxlnx/unlazy for task-loop + ponytail.
---

# Unlazy

Make incomplete work visible. Prove outcomes against gates. Do not claim done on confidence.

**Source:** [Leonxlnx/unlazy](https://github.com/Leonxlnx/unlazy) — adapted. Upstream orchestration, `gate-check.mjs`, `.unlazy/` pipelines, and the upstream Claude Stop hook are **out**. The gates stay session-local and decide when "done" is allowed. A project may add its own cloud Stop hook that runs its check script (`task-loop` step 4). That hook is only a backstop the project chooses, not part of this skill.

Works with `task-loop` in **any** project. CHECK is whatever proves the outcome **here**.

## When

After task-loop **1 Intent**, before **3 Act**, when **any** of:

- Multi-file, cross-module, or several independently omittable outcomes
- Work returned half-done or “should work”
- User says `/unlazy`, `gates`, `tree N`, `do not stop until it is done`

Skip: typo, rename, comment-only, formatting, factual reply, single obvious guard.

## Coexistence (do not invert)

| Owns | Skill |
|------|--------|
| Sequence | `task-loop` |
| What to build | `ponytail` (YAGNI, smallest diff) |
| Where tests run | **this repo** — wiki `## Verify`, overlay rules, or inferred stack |
| When “done” is allowed | **this skill** |

Ponytail still forbids extra abstractions and polish loops. Unlazy forbids a done report while a required gate is unmet. Upstream four-pass “replace the cheap version” is **forbidden**.

Do **not** assume a cluster, a container, or a test runner unless **this** repo’s overlay or wiki says so.

## Write gates before Act

One observable outcome per independently omittable constraint. Session-local (TodoWrite or chat). **Do not** commit `GATES.md` or `.unlazy/`.

```text
G1: <observable outcome>
  CHECK: <command that proves it in this repo>
  EXPECT: <success-only token the command actually prints>
  EVIDENCE: pending
```

Runnable gate = `CHECK:` + `EXPECT:`. Manual gate only when no command can decide (a review checklist, a visual check).

Resolve CHECK in order:

1. `wiki/projects/<name>/overview.md` **Verify** section
2. Current repo overlay `## Verify` (e.g. a skill that runs tests inside a container)
3. Inferred stack (`package.json` test script, Xcode test, README)
4. The smallest command **you** would run to know the gate failed

If the overlay or wiki Verify names one check script (for example `scripts/check.sh`), add it as a required gate, because the project owns what "passes" means.

Authoring:

- CHECK reads the artifact named by the outcome
- EXPECT is a success-only marker the command prints after assertions pass — not a copied number as its own proof
- Absence checks need a known positive control
- Cheap failing test before the production change when the target is obvious; else one line why, then Act
- Behavior must stay the same (migration, refactor): prefer a differential CHECK. Run the old and the new code on the same inputs and compare the outputs, because that catches changes no hand-written case covers.
- Otherwise prefer property-based or end-to-end CHECKs over unit tests that only check structure, because a structure test passes on wrong behavior.
- Do not edit a gate or acceptance test written before Act to make it pass, because the edited test no longer proves the gate. If one looks wrong, stop and say so. When you write them, record `git hash-object <path>` for each one in the gate's EVIDENCE line.

## Execute

1. Implement the complete deliverable (ponytail). No placeholders for a required gate.
2. Run each CHECK fresh. Read exit code and output. Record EVIDENCE from this run.
3. Unmet → task-loop **5 Repair**. Re-run the same CHECK.
4. Manual review gate if the overlay `## Review` names a review skill and code changed.
5. Blocked or out of scope → `ABANDON: <reason>`. Handoff, **not** success. Do not delete the gate.

## Report

Re-read the original request. Compare the gate and acceptance test hashes with the recorded ones. For a changed hash, show the change with `git diff` (tracked file) and treat the gate as unmet. Report met / unmet / abandoned with ids (`G1`, `G2`). No done report while a required gate is unmet, abandoned, deferred, or waiting on an owner.

## Do not import from upstream

- `node …/gate-check.mjs`, `~/.unlazy/approved`, `--approve`
- `.unlazy/<scope>/` PLAN + leaf ledgers + dispatch waves
- Upstream's Claude Code Stop hook / `install-hooks.mjs` (a project's own cloud backstop hook is `task-loop` step 4)
- Depth Tree fan-out that multiplies effort per leaf
- Copying another project’s test runner into this one
