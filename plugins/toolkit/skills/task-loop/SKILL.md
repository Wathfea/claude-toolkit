---
name: task-loop
description: >
  Project-agnostic Intent-Act-Verify loop for any repo and any prompted work —
  not Jira-only. Use when starting a bug, feature, refactor, Jira ticket, or
  when the user simply asks you to do something. Also: ticket-loop, /task-loop,
  /ticket-loop. Skip factual Q&A with no implementation.
---

# Task loop

Spine for work in **any** project. A chat prompt is a task. Jira is optional.

**Vault:** the project overlay's `## Brain` section picks it (`team` → `${user_config.team_brain}`, `personal` → `${user_config.personal_brain}`). No overlay or no Brain section → `${user_config.personal_brain}`. Quote the path; it may contain spaces.

Old name `ticket-loop` is an alias. Follow this file.

## When to run / skip

Run when the user wants something **done** in a workspace: implement, fix, refactor, add, wire, review-and-change.

Skip: factual questions, “what is X”, read-only explanation with no change.

## 0 Optional: branch

| Signal | Action |
|--------|--------|
| Ticket key/URL **and** overlay `## Branch` names a skill | Run it before step 1 |
| Else | Stay on current branch |

## Resolve project context

1. Repo path = workspace root or `git rev-parse --show-toplevel`.
2. Project name = folder basename.
3. Brain: `<vault>/wiki/projects/<name>/` — `overview.md`, `glossary.md`, `gotchas.md`, `subsystems.md` if they exist. If `gotchas.md` is an index (a `gotchas/` folder is next to it), read the index and open only the area pages that match the task.
Missing wiki: skip that layer. Do not invent another repo's test flow (a cluster, a container) for this one.

## Project overlay

Read `.claude/rules/task-loop-overlay.md` in the repo if it exists. It holds the project's answers in fixed sections; each one wins over the generic default here.

| Section | Says | Default without it |
|---------|------|--------------------|
| `## Branch` | branch naming, base branch, ticket skill | stay on the current branch |
| `## Verify` | where and how tests run | inferred from the repo (step 4) |
| `## Review` | review skill or checklist | read the diff yourself (non-trivial work: see step 6) |
| `## Brain` | `team` or `personal` | `personal` |
| `## Logs` | production log tool and indexes | no log search |

## 1 Intent

Capture what done looks like (ticket fields, or the prompt itself). Observable success criteria **before** acting.

**Non-trivial work:** write gates per `unlazy` before Act. Skip typo/rename/comment-only one-liners.

## 1.5 Grill (impact and domain language)

Invoke `grill-with-docs` when vocabulary is fuzzy or the change is a new behavior / cross-subsystem design. Also invoke it when the change alters existing behavior, data, or a shared contract. The grill maps the impact before it asks.

Skip: literal file/line in a stack trace, obvious one-liner. Also skip when the glossary covers every term in the success criteria and the change alters no existing behavior.

## 2 Triage

Pick ONE path:

| Signal | Tool |
|--------|------|
| Literal in stack trace, log, config, env, path | Grep / Glob / Read |
| Cross-service / unknown subsystem | Extract 1–3 class/method symbols, grep them, then read the call sites |
| Domain rule / prior lesson | Brain `glossary.md` + `gotchas.md` + `subsystems.md` |

### 2.1 Production logs (bugs only)

A bug report that describes production behavior ("not sent", "fails", "missing", "slow"), and the session has a log tool (for example an OpenSearch MCP): search the production logs before you guess at a cause from the code.

- Search the time window of the report, the service names on the code path, and the literals you found with grep (command names, queue topics, enum names).
- Record what the logs show, or that they show nothing, in the Intent. The log evidence decides the root cause. The code reading only proposes it.
- The log tool fails (auth error, no access): tell the user at once, with the error. Do not present a code-only theory as the root cause.

Skip: a feature, a refactor, a bug that reproduces locally from the report alone, or no log tool in the session.


## 3 Act (ponytail)

Ponytail ladder. Smallest reversible diff. Root cause once in the shared function.

Before a new class, command, repository, or query: open the closest existing sibling in the same app and match its base class, models, return types, and query style. A second way to reach the same data is not the smallest diff.

Project conventions still win (DTOs, layering) when the **current** repo’s rules say so. Do not import another repo’s stack.

Cheap failing test first when the project has an obvious unit/service test target; else one line why, then Act. Prefer no new test over a bad test.

## 4 Verify

1. If `unlazy` gates exist, those CHECKs **are** verify.
2. Else read `wiki/projects/<name>/overview.md` **Verify** section.
3. Else infer from **this** repo:

| Hint | Where |
|------|--------|
| Overlay `## Verify` | exactly what it says |
| `package.json` test script | that script |
| Swift / Xcode | project test target or README |
| Other | README / AGENTS.md |

Trivial one-liners need no test. Still do step 6 if code changed.

### 4.1 Frontend check

Run this step when the change can alter what a page shows or does. That includes these changes:

1. JS, CSS, templates, or view files.
2. A backend response, route, or field that a page reads.
3. A change that the user asks you to check in the page.

Steps:

1. Read the project overlay first. If the overlay names an end-to-end suite, extend the test for the changed flow and run it.
2. Open the changed flow in a browser. Use the built-in browser first. If the built-in browser cannot load the app (blocked assets, a host it cannot reach), ask to use the user's Chrome.
3. Do the user's steps in the page. Read the result from the DOM, the console, and the database, not only from a screenshot.
4. Test the failure case too. Example: the button is disabled before the edit and enabled after it.
5. Record the pass or the failure in the Verify result. Say which part you did not check in the browser, and why.

When the end-to-end test and the manual browser check are both too much for the change, run only the end-to-end test.

Find test logins in the project wiki or in the project's own test data. Do not ask the user to type a password into the chat.

Skip this step when no page reads the changed code.

## 5 Repair

Failure = new context. Narrow diff. Re-triage if the assumption was wrong. Re-run the same CHECK.

The same CHECK fails after two repair attempts → stop guessing in this session. It tends to retry the same hypothesis. Give a fresh subagent only the failing CHECK and its output, the current diff, and the success criteria. Do not give it your hypotheses or the attempts you tried. Ask it for the most likely root causes, each with the evidence that would confirm it. Test those causes yourself, then continue the repair.

**Stop when:** gates met, blocked, out of scope, or before destructive/unapproved ops.

## 6 Review

Review the **full branch/worktree diff**, not only the last commit. Skip for non-code work (wiki-only, answers).

The session that wrote the code tends to confirm its own decisions. Non-trivial work therefore gets a reviewer that did not see them.

| Change | Overlay `## Review` names a skill | No review skill |
|--------|-----------------------------------|-----------------|
| Trivial one-liner (no gates in step 1) | run the skill in this session | read the diff yourself |
| Non-trivial (has gates) | a fresh subagent runs the skill | the `code-review` skill if the session has it, else a fresh subagent reads the diff |

Brief for the fresh subagent:

- Give it only the base ref of the diff, the success criteria or gates from step 1, and the path of the review skill's `SKILL.md` to read and follow. A skill that only the user can invoke is still readable as a file.
- Do not give it your summary, your reasons, or the Verify result. It must not start from your conclusion.
- Ask for the findings in the review skill's own format.

Then check each finding against the code yourself. Fix the confirmed ones. For each rejected one, say why. Report the review in the review skill's format.

## 7 Compound

Reusable insight **and** a project wiki exists → `compound-fix` → `wiki/projects/<name>/gotchas.md` or its area page.

## Layers (do not invert)

| Owns | Skill |
|------|--------|
| Sequence | **this skill** |
| What to build | `ponytail` |
| When “done” is allowed | `unlazy` |
| Ticket branch mapping | overlay `## Branch` (opt-in) |
| Where tests run | **this project’s** Verify / overlay rules |

## Related

- `unlazy` — gates for substantial work
- `ticket-loop` — alias; do not fork a per-repo copy of this loop
- `grill-with-docs`, `compound-fix`, `ponytail`, `second-brain`
