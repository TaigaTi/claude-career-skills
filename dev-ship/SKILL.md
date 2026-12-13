---
name: dev-ship
description: Take finished, working changes from a local branch or worktree to a review-ready pull request with green CI. Checks the branch is based on its current base branch (and asks before any rebase or merge), runs the project's tests, lint and typecheck, commits, runs a first self-review round with a separate review agent before pushing, opens a PR that links its issue with a closing keyword (and never requests reviewers), runs further self-review rounds, applying the must-fix findings, until a review comes back clean, then watches CI to green, re-running failures the diff can't have caused. Use whenever the user says "ship it", "commit and open a PR", "get this to green", "push this up and watch CI", or invokes /dev-ship, including straight after /dev-task finishes building. Also use it to resume an already-open PR ("finish shipping #612", "get CI green on this PR").
---

# dev-ship

Most of the cost of a PR comes after the code works: a branch based on a stale base, a description that doesn't link its issue, a first draft that only a second review round fixes, a red CI run that turns out to be an unrelated flake. This skill runs that whole tail in one pass so the user comes back to a PR that is ready for a human reviewer.

The end condition is: **PR open, issue linked, self-review clean, every check green (or none found, or waiting on an event the user controls).** Don't stop between steps to ask permission for the next one; stop only for the decisions listed under "Stop and ask".

Target: $ARGUMENTS

The target may be an issue number, a PR number, a branch, a worktree path, or empty. If empty, use the current directory's branch. If it's a PR that already exists, skip to the first step that isn't done yet (an open PR usually means step 6 or 7).

---

## Hard rules

These come from things that have gone wrong before. They hold even if a later step seems to call for breaking one.

- **Never request reviewers, re-request review, or @-mention anyone** in the PR unless the user named that person in this conversation. A general "yes, ship it" is not permission to pick someone. No `--reviewer`, `--add-reviewer`, or `requested_reviewers` API calls. When the PR is ready, say so and ask who should review.
- **Never overwrite, copy over, or delete gitignored files** (`.env`, `.env.test`, local DBs, credentials). If a worktree is missing one, copy it from the main checkout only if the destination doesn't exist, and say you did.
- **Never run `git checkout -- <path>`, `git restore`, `git reset --hard`, or `git clean`** on a tree that may hold uncommitted work. Use `git stash push -- <paths>` and tell the user.
- **Never merge the PR**, and never use `--no-verify` or `--force` (use `--force-with-lease` only after a rebase you were asked to do).
- **Stage by path**, never `git add -A` / `git add .`.

## 1. Preflight

- Find the repo and branch: `git rev-parse --show-toplevel`, `git branch --show-current`. If the working directory isn't a git repo (for example a parent folder that holds several checkouts), find the worktree the work lives in before going further; every later command, and the self-review, must target that path.
- `git fetch --prune origin`, then work out `<default>`, the default branch: `git remote set-head origin --auto` (a clone sets `origin/HEAD` once and never updates it), then `git symbolic-ref --short refs/remotes/origin/HEAD`, dropping the `origin/` prefix. If either command fails, use `gh repo view --json defaultBranchRef --jq .defaultBranchRef.name`.
- If you're on `<default>`, create a branch first, named after the issue (`fix/<n>-<slug>` or the repo's convention from `git branch -a`).
- Work out `<base>`, the branch this one merges into: the base of its open PR (`gh pr list --head <branch> --state open --json baseRefName --jq '.[0].baseRefName'`, empty when there's none); otherwise, if the user asked for a stacked PR, the branch it stacks on; otherwise `<default>`.
- Check the base:
  - `git rev-parse --verify -q origin/<base>`. If it's missing, look for a merged PR from it (`gh pr list --state merged --head <base>`); if there is one, it's the merged-parent case in the next bullet. Otherwise the parent was never pushed or was deleted without merging. If `git rev-parse --verify -q <base>` finds a local branch, it was never pushed; if not, it was deleted. Say which, and ask whether to push it or re-target onto `<default>`.
  - Check whether the branch was stacked on another branch that has since merged. Basing on a merged branch drags its commits back into the diff.
    - **Find the parent.** It's `<base>` when that isn't `<default>`, or the branch the user says it was cut from. Skip this check when `<base>` is `<default>` and the user hasn't named a parent.
    - **Tell whether it merged.** It has if `origin/<parent>` is gone and a merged PR came from it, or if its current tip is the head of a merged PR (compare `git rev-parse origin/<parent>` with `gh pr list --state merged --head <parent> --json headRefOid`). A long-lived branch such as `develop` doesn't count, even right after a release PR from it merges and its tip still matches that PR's head. So only treat a tip match as merged when exactly one merged PR came from the parent and the branch isn't protected (`gh api repos/<owner>/<repo>/branches/<parent> --jq .protected` is `false`).
    - **Re-target.** If the parent has merged, say so and ask before re-targeting onto `<default>`. After re-targeting, `<base>` is `<default>`; for an open PR, change its base too (`gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -f base=<default>`).
  - `git merge-base --is-ancestor origin/<base> HEAD`. If it fails, `<base>` has moved. **Ask before rebasing or merging.** Say how far behind the branch is (`git rev-list --count HEAD..origin/<base>`), whether the incoming commits touch the same files (`git diff --stat HEAD...origin/<base>` against the branch's changed files), and recommend one option: rebase onto `origin/<base>` when the branch is local-only, or merge `origin/<base>` in when it's already pushed and has a PR. Wait for the answer, then do what was agreed. Resolve conflicts yourself when they're mechanical, and stop and ask when a conflict is a real choice between two behaviours.
- Identify the issue: from the target, the branch name, the conversation, or commit messages. Confirm it's in **this** repo (`gh issue view <n>`). If you can't find one, ask rather than guess, or ship without a closing keyword if the user says there isn't one.

## 2. Verify locally

- Find the test, lint and typecheck commands in `CLAUDE.md`, the README, or `package.json` scripts / `Makefile`. Don't guess.
- Run unit tests, lint and typecheck in full. Run the e2e specs that cover the changed files (a full e2e run only if the project's docs say to before a PR).
- Fix failures the diff caused. If a failure looks unrelated, run it on `origin/<base>` (in a scratch worktree, not by checking out over the user's tree) to prove it. A pre-existing failure goes in the report, not in this diff.
- Read `git diff origin/<base>...HEAD` plus uncommitted changes as a reviewer would: no debug output, commented-out code, scratch files, stray TODOs, or unrelated edits.

## 3. Commit (don't push yet)

- Follow the repo's commit convention (`git log --oneline -15`). One commit per concern.
- End each commit message with the attribution line from the current session's instructions, if there is one.
- If a pre-commit hook fails, fix the cause and make a new commit; don't amend around it.

## 4. First self-review round, before pushing

Round 1 happens locally so the first push is as close to final as possible.

- Spawn a **separate review agent** (Agent tool) on the worktree path. Brief it to review the full diff against the base branch (`git diff origin/<base>...HEAD`, with `<base>` filled in) as a skeptical senior reviewer, and to look for:
  - edge cases, including every level of an enum and every caller of a changed function or hook
  - logic that is too broad or too narrow
  - missing config, for example `coverage.include` for new files
  - changes outside the issue's scope, including unrelated lockfile churn
  - tests that would pass before the behaviour exists
  - claims in docs or comments that the code doesn't back up
  Give it the issue number and the diff, not your own conclusions. Ask for findings only: no edits, no pushes.
- Verify every finding against the code. Discard the ones built on a wrong premise and record why. Apply the valid must-fix ones, list style or judgement calls for the user, re-run the tests that cover anything you changed, and commit.
- This is round 1 of the cap of 3 in step 6. If it found nothing to apply, the self-review is already clean and step 6 is skipped.
- Then `git push -u origin <branch>`.

## 5. Open the PR

- Base: `<base>` from step 1 (`gh pr create --base <base>`).
- Title: the repo's convention (check recent merged PRs: `gh pr list --state merged --limit 10`). Prefer the issue's own wording over a paraphrase.
- Body, in this order:
  1. A closing keyword on its own line: `Closes #<n>` (or `Closes <owner>/<repo>#<n>` across repos). Check it's there before running `gh pr create`.
  2. What changed and why, tied to the root cause, in a few sentences.
  3. How it was verified (tests added, commands run, what you checked by hand).
  4. Anything deliberately left out, and follow-ups.
  5. The PR attribution line from the session's instructions, if there is one.
- Write the body to a file in the scratchpad and pass `--body-file`. No `--reviewer`.
- To update the body later, prefer the REST API: `gh pr edit` fails with a Projects (classic) deprecation error in some repos. Use `gh api -X PATCH repos/<owner>/<repo>/pulls/<n> -F body=@<file>`.
- Open it as a draft only if the user asked, or if steps 6 or 7 are likely to take a while and the repo notifies on ready PRs.

## 6. Further self-review rounds

Skip this step if round 1 (step 4) came back clean. Otherwise start at round 2, reviewing the pushed head.

- Run the `code-review` skill **on the PR number or the worktree path explicitly**, never bare from a non-repo directory (it reviews the wrong thing). Use the level the user asked for; otherwise `high`.
- Verify every finding against the code before acting. Discard ones that rest on a wrong premise, and say why in the report.
- Apply the findings that are real bugs, broken tests, or a gap in the claimed behaviour. Typical first-draft gaps worth looking for even if the review misses them: a test that can pass before the behaviour happens, an edge case only half handled (every level of an enum, every caller of a changed hook), an absolute claim in docs or the PR body that the code doesn't back up.
- List style or judgement-call findings for the user instead of applying them.
- Re-run the tests that cover anything you changed, commit, push. Update the PR body if the change alters what it says.
- **Repeat the review until it comes back clean.** After each round of fixes is pushed, run `code-review` again at the same level on the new head. Clean means no finding you would apply: everything it reports is either discarded with a reason or a style/judgement call already on the list for the user. Findings discarded in an earlier round that come back unchanged don't count against clean; don't re-litigate them.
- Track each round (findings fixed, discarded, listed) for the report.
- Stop and ask instead of looping if round 3 still isn't clean, or if a round's fix reintroduces something an earlier round removed (the review is oscillating, and the choice between the two belongs to the user).

## 7. Watch CI to green

- `gh pr checks <n> --watch` (run it in the background if it will be long, and wait for it to finish rather than polling).
- If it exits with "no checks reported", the checks may not have registered yet. Wait about a minute (in a background command, not a foreground sleep) and run it once more. If there are still none, work out whether any checks are expected on this PR. They are if any of these is true:
  - recent PRs into `<base>` had checks (`gh pr list --base <base> --state merged --limit 3 --json statusCheckRollup --jq '[.[].statusCheckRollup[]] | length'` is above 0). This catches checks posted by apps with no config in the repo.
  - `<base>` requires checks (`gh api repos/<owner>/<repo>/branches/<base> --jq .protection.required_status_checks.contexts`, and `gh api repos/<owner>/<repo>/rules/branches/<base> --jq '[.[] | select(.type=="required_status_checks") | .parameters.required_status_checks[].context]'`).
  - a workflow triggers for this PR: `pull_request` from the branch's workflow files, or `pull_request_target` from `<base>`'s (GitHub only runs the base copy of those), with a `paths` filter (if any) that matches the diff.

  Then:
  - **None expected:** the repo has no CI for this PR. Skip the rest of this step and report "none found".
  - **Expected but nothing has run:** check once more after about 5 minutes (in the background). If there's still nothing, don't keep waiting. Read the workflows' full `on:` filters (`paths`, `paths-ignore`, `branches`, `branches-ignore`, `types`) against this PR, then take the first case that fits:
    - **A filtered workflow provides a check `<base>` requires:** the PR can't merge. Report that and stop and ask.
    - **A `types` filter is waiting on an event that will still happen** (`ready_for_review` on a draft, a label): CI hasn't run yet rather than not at all. Report "waiting on <event>", tell the user what will trigger it, and skip the rest of this step.
    - **Another filter explains it**, for example a docs-only diff skipped by `paths-ignore`: report "none found (filtered: <why>)" and skip the rest of this step.
    - **Nothing explains it:** find out why (`gh run list --branch <branch>`: a fork PR awaiting workflow approval, Actions turned off, an app not installed) and stop and ask.
- For each failed check, get the log: `gh run view <run-id> --log-failed`. Then triage:
  - **Is the failing test or file touched by the diff, or does it exercise code the diff changed?** If yes, it's yours. Reproduce locally, fix, push, watch again.
  - **If not**, check the project's docs and your memory notes for a known flake with the same shape. Re-run only the failed jobs once: `gh run rerun <run-id> --failed`. Record it as a flake in the report, with the run link.
  - **Fails again after one re-run**, or it's an unrelated failure with no known flake behind it: check whether `<base>` is red too (`gh run list --branch <base> --limit 5`, or `--branch <default>` if `<base>` has no recent runs). If it's red, report it; don't fix unrelated tests in this PR unless the user asks. If it's green and the failure keeps happening only here, treat it as yours.
  - A job `cancelled` at a time limit: check whether the limit changed on `<base>` since the run's merge commit. `gh run rerun` reuses the old commit, so push or update the branch to pick up a new limit.
- Repeat until every check is green or you hit something under "Stop and ask".

## 8. Report

Keep it short:

```
**PR:** <link> — Closes #<n>
**CI:** green (<run link>)  |  none found  |  expected but never ran (why)  |  waiting on <event>  |  or what's still red and why
**Self-review:** clean after <n> rounds (round 1 before push); <n> findings fixed (one line each), <n> discarded (why), <n> left for you
**Flakes re-run:** <test> (<run link>), or none
**Follow-ups:** <issues worth filing>, or none
**Review:** ready — who should review it?
```

Don't file follow-up issues, comment on the issue, or move board cards unless the user asks. Leave the worktree and anything running in place; once the PR merges, `dev-clean` removes them.

## Stop and ask

Stop only for these, then continue once answered:

- The branch is behind `<base>`, stacked on a merged branch, or based on a parent missing from origin, and needs a rebase, merge, push or re-target (step 1).
- A merge conflict that is a real behavioural choice.
- A fix would change scope: touching code outside the change's area, changing a public API, or editing an unrelated test.
- A must-fix review finding needs a product or design decision.
- The self-review isn't clean after 3 rounds, or is oscillating between two fixes (steps 4 and 6).
- CI is red for a reason you can't attribute after the triage above, or checks are expected but never ran (step 7).
- Anything that would break a hard rule.
