---
name: github-pr-rebase-merge
description: Merge a stack of GitHub PRs sequentially when they share files and will cause cascading conflicts. Triggers when the user asks to merge the PRs one after another ("merge the PRs in order", in any language) or similar, and the PRs come from external forks (cannot push back to PR branch).
---

# GitHub PR rebase + merge for conflicting fork PRs

## When to use

- 2+ open PRs on the same repo that overlap in files (for example `src/app.ts`)
- The PRs come from an external fork (head ref: `someuser:branch`), not from the repo itself
- The user asks you to merge all of them in order
- You cannot push to the PR branch (no write access to the fork)

## The core problem

If two PRs (`A`, `B`) change the same file, merging one makes the other CONFLICTING in the GitHub UI, and `gh pr merge B` fails. You cannot force-push a rebased version to an external fork, so two options remain:

1. The contributor rebases manually and pushes (slow, depends on a person)
2. **Rebase locally, squash-merge into main, and close the PR manually**: this skill

## Procedure

### 1. Check and merge the clean ones (no conflict)

```bash
gh pr view <N> --json mergeable,mergeStateStatus
# MERGEABLE + CLEAN -> gh pr merge N --squash --delete-branch
# UNKNOWN -> wait 5-10 s and query again (GitHub resolves this lazily)
# DIRTY + CONFLICTING -> take the conflict path
```

After each merge:
```bash
git pull --ff-only origin main
sleep 8  # GitHub needs time to recompute the mergeable status
```

### 2. Conflict path (rebase + manual merge)

```bash
# 1. Check out the PR to a local tracking branch
gh pr checkout <N>

# 2. Rebase onto main
git rebase main
# There will be conflicts. Resolve the markers (<<<<<<< / ======= / >>>>>>>)
# Typical case: both branches added a new import to the same import block -- keep both
# Typical case: comment blocks -- combine them into one new comment
# Typical case: both change the same function for different reasons -- read both and integrate them

git add <resolved files>
git rebase --continue

# 3. Test locally with the project's own typecheck and test commands
#    (overlay `## Verify`, or the package.json scripts)

# 4. Try to push to the PR branch
git push --force-with-lease
# "rejected (stale info)" or "remote rejected" -> no write access, go to section 3
```

### 3. No push access (fork scenario)

```bash
# Check out main and squash-merge the rebased branch
git checkout main
git merge --squash <rebased-branch-name>

# Commit with a co-author
git commit -m "$(cat <<'EOF'
<original PR title> (#N)

Rebased and merged manually due to conflict with <prior PR or series>.

Co-authored-by: <author> <author-email>
EOF
)"

git push origin main

# Close the PR manually
gh pr close N --comment "Merged manually via rebase due to conflict with <prior PR>. See <commit-sha> on main." --delete-branch
```

## Pitfalls

- **`gh pr merge` is not enough when the PR is CONFLICTING.** The `--merge` and `--rebase` flags do not help when the patch does not apply, so go to the local rebase.
- **After `gh pr checkout N` the branch name is the PR head ref**, for example `fix/some-feature`. Do not let it mislead you that it shows as a local branch. On push, `origin` is the fork URL (`<owner>/<repo>.git`), not your own origin.
- **"Skipped deleting the remote branch of a fork"** is normal with `gh pr close --delete-branch`. It deletes only the local branch.
- **GitHub `mergeStateStatus: UNKNOWN`** is a transient state that settles in about 5-15 seconds. Wait, then query again.
- **If a file has several conflict blocks** (for example 3-4 marker blocks), resolve them by meaning, not only mechanically. Read the surrounding code and work out what each version tries to do.
- **Why `Co-authored-by` matters**: GitHub still attributes the commit to the author. The PR gets the "closed" status, not "merged", but the code is in.
- **After you push to main, the other open PRs go from UNKNOWN to CLEAN or DIRTY.** Check the status of each one again before you merge it, because the freshly merged commit may have caused a new conflict.
- **`--delete-branch` closes (CLOSED) the stacked PRs built on that branch, and they cannot be reopened.** If a PR's base branch is another feature branch (for example base = `feat/parent-feature`), and you merge the parent PR with `gh pr merge ... --delete-branch`, the base is deleted and the child PR becomes `state=CLOSED` automatically. After that, `gh pr reopen` fails with "Cannot open the pull request", and `gh pr edit --base main` fails with "Cannot change the base branch of a closed pull request". Fix: open a new PR from the same head branch (`gh pr create --base main --head <branch>`). The earlier review history stays on the old PR, so link to it ("Re-opened after the prior PR closed when its base branch was deleted").

## Verification

- After each PR: `gh pr view <N> --json state,mergedAt` -> MERGED or CLOSED
- At the end: `gh pr list --limit 10` -> none of the PRs to merge is still on the list
- At the end: the project's typecheck and test commands on the fresh main -> all green
- At the end: `git log --oneline -10` -> every PR's commit is on main

## Example

The user writes: "There are 8 PRs, go in order, review and merge", and 3 of them conflict one after another (because each one edits `src/app.ts`): merge the clean PRs per section 1, and the conflicting ones per sections 2-3.
