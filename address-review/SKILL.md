---
name: address-review
description: Work through the review feedback on one of the user's own GitHub pull requests, from fetching every open comment to pushing the fixes, replying on each thread and handing the PR back to its reviewers. Gathers unresolved review threads, review bodies and PR comments (people and bots), checks each claim against the PR's head, recommends fix / follow-up issue / reply-only for each one, and goes through the ones that need a decision with the user one at a time before changing anything. Then commits to the same PR, files agreed follow-ups, drafts every reply for approval before posting, and asks before re-requesting review. Use this whenever the user says "address the review", "fix <name>'s nits", "address the comments/feedback on this PR", "work through <name>'s review", "respond to the review", pastes a PR link with review feedback to handle, or invokes /address-review, even if they phrase it as a /dev-task. Not for reviewing someone else's PR (use dev-review).
requires: dev-ship
---

# address-review

A review round costs more than the fixes themselves. Every comment needs a decision (fix it, defer it, or push back), every thread needs a reply that says what happened, and the reviewer has to be handed the PR back. Done by hand that is a dozen small prompts: "reply on the threads", "create a follow-up for that", "re-request their review", "watch CI". This skill runs the whole round, and stops only where the decision belongs to the user.

The end condition is: **every open comment has an agreed outcome, the fixes are pushed to the same PR, every thread has a posted reply, and the user has decided whether to re-request review.**

Target: $ARGUMENTS

The target is usually a PR link or number, sometimes with a reviewer named ("address Sam's review: <link>"). If a reviewer is named, focus on their comments but mention any other open feedback. If there's no PR, use the open PR for the current branch (`gh pr view`), or ask.

---

## Hard rules

These come from things that have gone wrong before. They hold even if a later step seems to call for breaking one.

- **Post nothing until the user has seen it.** Thread replies, PR comments and new issues are all public and notify people. Draft them, show them, and post only after the user approves. "Address the review" means do the work, not speak for the user. If the user says to hold the replies, keep them drafted until they say to post.
- **Re-request review only when the user approves it in that moment, for the people they name.** Naming the reviewer in the target ("address Sam's review") is not approval to re-request them. Ask at the end, naming who reviewed. No other reviewers, no @-mentions of people who aren't already in the thread.
- **Don't resolve review threads.** The reviewer resolves them once they're satisfied. Resolve one only if the user asks.
- **Never merge the PR.** No `--no-verify`, no `--force` (`--force-with-lease` only after a rebase the user agreed to). Stage by path, never `git add -A`.
- **Never run `git checkout -- <path>`, `git restore`, `git reset --hard` or `git clean`** on a tree that may hold uncommitted work. Use `git stash push -- <paths>` and say so.
- **Don't assign anyone to follow-up issues** unless the user says who.

## 1. Gather

**The PR.** `gh pr view <n> -R <owner>/<repo> --json title,body,author,headRefName,headRefOid,baseRefName,state,url,files,closingIssuesReferences,mergeStateStatus,reviewDecision`. If the PR is merged or closed, say so and ask what to do instead.

**The worktree.** Find where the branch is checked out before editing anything: `git worktree list` in the repo's main checkout, plus sibling folders named after the repo or issue. Work in that worktree. If none exists, create one from the PR branch in `dev-task`'s layout after `git fetch`: `git worktree add <parent of repo>/<repo>-worktrees/<name> <headRefName>`. `<name>` is the branch name after its last `/` (`fix/412-empty-state` gives `412-empty-state`, the folder `dev-task` uses for its branches), or `pr-<n>` if that folder is taken. Check `git status` for uncommitted work and that the local branch matches `headRefOid`; pull with `--ff-only` if it's behind. If it has diverged (local commits never pushed, plus remote commits it lacks), don't pull or reset. Compare the two sides and raise it in step 3, recommending a backup branch for the local commits before moving to the remote head.

**The scratch folder.** Keep throwaway files for the round in `<parent of repo>/<repo>-worktrees/.scratch/<folder>/`, where `<folder>` is the worktree's folder name, so that `dev-clean` finds them. For a worktree outside `<repo>-worktrees/`, use the session scratchpad.

**Commits pushed after the review.** List the PR's commits with author and date (`gh pr view <n> --json commits --jq '.commits[]|{oid:.oid[0:7],author:.authors[0].login,date:.committedDate,msg:.messageHeadline}'`) and compare them with each review's `submitted_at`. Reviewers sometimes push their own fixes to the branch, and so do other sessions. Read every commit made after a review before verifying that review's comments: its points may already be handled, which makes them reply-only, and any local work on the same points may now be redundant. Say who pushed it in the overview.

**The feedback.** There are three sources, and comments hide in all of them:
- **Review threads**, with resolution state, from GraphQL:
  ```
  gh api graphql -f query='{repository(owner:"<o>",name:"<r>"){pullRequest(number:<n>){reviewThreads(first:100){nodes{id isResolved isOutdated path line comments(first:50){nodes{databaseId author{login} body createdAt}}}}}}}'
  ```
  The first comment's `databaseId` is what the reply endpoint needs.
- **Review bodies**: `gh api repos/<o>/<r>/pulls/<n>/reviews --jq '.[]|{id,user:.user.login,state,submitted_at,body}'`. A review body often carries the main point, or numbered points with no inline comment.
- **PR conversation comments**: `gh api repos/<o>/<r>/issues/<n>/comments`. Bots (Amazon Inspector, Copilot, CodeRabbit, CI annotations) post here or as threads. Treat their findings like a person's, but verify them harder.

Keep what is still open: unresolved threads where the PR author hasn't replied since the last reviewer comment, and review-body or conversation points made after the user's last reply or push. Treat resolved threads as done. List outdated-but-unresolved threads anyway, because the code moved but the point may still stand.

**The base.** `git fetch origin` and check `git merge-base --is-ancestor origin/<base> HEAD`, where `<base>` is the PR's `baseRefName` from above, and `mergeStateStatus`. If the branch is behind or conflicting, note it for step 3. Don't merge or rebase yet.

## 2. Verify every comment

Reviewers are usually right, but not always, and a reply that says "fixed" to a wrong premise is worse than a reply that explains. For each comment:

- Read the code it points at **at the PR's head**, not at the commit it was left on. Check whether a later push already handled it.
- Decide whether its claim holds. Reproduce it if it's a behaviour claim (a quick test or command), and cite `path:line` if it's a code-reading claim.
- Work out the smallest change that fully answers it, and whether the same issue appears elsewhere in the diff. A reviewer pointing at one instance usually means all of them.
- Note when the right answer is a decision rather than code: product or design intent, a convention the team hasn't agreed, scope beyond this PR.

Then give each comment one recommended outcome:

| Outcome | When |
|---|---|
| **Fix** | The claim holds and the fix belongs in this PR. |
| **Follow-up issue** | Real, but out of scope, affects other code or repos, or needs a team decision. Fix any part that does belong here. |
| **Reply only** | Already handled, a question to answer, or a premise that doesn't hold. The reply carries the evidence. |
| **Your call** | Needs the user's judgement: design intent, a trade-off, or pushing back on a reviewer. |

## 3. Go through it with the user

Start with a short overview so the user sees the whole round at once:

```
## <PR title> (#<n>): <k> open comments from <reviewers>

Base: up to date | <x> behind <base>, <conflicts or not>, recommend <merge/rebase>

| # | Who | Where | Point (one line) | Recommend |
|---|-----|-------|------------------|-----------|
| 1 | sam | Button.tsx:42 | focus ring lost on hover | Fix |
...
```

Then:
- **Group the clear ones.** Fixes and reply-onlys where the comment is unambiguous and the fix is mechanical go in one list ("I'll just do these: 2, 4, 5. Shout if not.").
- **Go through the rest one at a time:** every *Your call*, every *Follow-up issue*, and any *Fix* that is more than mechanical. For each, explain it in plain language: what the reviewer means, what the code does now, the options, and your recommendation with its reason. Assume the user hasn't read the code recently. They often ask "explain point 1 in full detail", so give that level of detail up front, not a one-liner. Wait for their answer before going to the next point.
- If the branch is behind `<base>` or conflicting, ask about that here too (merge `origin/<base>` in, since the branch is already pushed).

Don't edit project files until the user has agreed the outcome for the points you're acting on.

### Implement in the background while you keep going

As soon as the user picks an outcome that needs code (a Fix, or the in-PR part of a Follow-up), hand it to a background subagent and move straight on to the next point. Don't wait for the fix before explaining the next one, and don't make the edits yourself in the main session. The same goes for the grouped clear ones: once the user hasn't objected, send them to one background agent before starting the one-at-a-time points.

Brief each agent (Agent tool, `general-purpose`) as if it knows nothing:
- The worktree's absolute path, and that it shares that tree with other agents working in parallel.
- The reviewer's comment verbatim, its `path:line` at the PR head, and the outcome the user agreed, including any option or wording they chose.
- What you found in step 2: the cause, every instance the point applies to, and the files it may touch.
- Match the surrounding code; add or update a test when the comment is about behaviour; run only the tests covering its change, plus lint and typecheck on the touched files.
- **Don't stage, commit, push, stash or run any destructive git command,** and don't touch files outside its list. If the fix turns out bigger than agreed (code outside the PR, a public API, an unrelated test), stop and report instead of expanding it.
- Report: files changed, a short summary of the change, test output, and anything left undone.

Keep parallel agents off each other's files. If a new fix touches a file an agent is still working on, send it to that agent with SendMessage, or start it once that agent finishes. Track each agent against its point number.

When an agent finishes, read its diff (`git diff -- <its files>`) and check it against what was agreed. Mention the result in one line at the start of your next message ("Point 2 is done: focus ring restored in Button.tsx and Link.tsx, tests pass."), then carry on with the current point. If it reported a problem or went beyond what was agreed, raise that as its own question. Never claim a fix is done before its agent has reported.

## 4. Make the changes

- Wait for every background agent from step 3 to report. Apply anything still outstanding the same way, or directly if it's a one-liner.
- **After merging `<base>` in, check the lockfile even if git reported no conflict.** A lockfile can merge cleanly as text and still point at entries the other side removed (for example, when `<base>` bumped a dependency the PR also added). Run the package manager's frozen install (`pnpm install --frozen-lockfile`, `npm ci`, `yarn install --immutable`). If it reports a broken or outdated lockfile, run a normal install, check that `git diff` touches only the lockfile, and fold the repaired file into the merge commit before pushing, since CI's frozen install would otherwise fail. Also check that version specs the PR deliberately aligned (a plugin declared next to its host package, say) still match after `<base>`'s bumps.
- With all agents finished, run the tests that cover what changed, plus lint and typecheck (commands from `CLAUDE.md`, the README or `package.json`), over the combined change. Parallel fixes can pass alone and clash together. If something fails, fix it or say so with the output.
- Commit one concern per commit, staging each agent's files by path, using the repo's message convention (`git log --oneline -15`) and the session's attribution line. Push to the PR branch. Note each commit's short SHA, because the replies cite them.
- **Follow-up issues:** draft the title and body (the problem, where it is, why it isn't in this PR, and a link to the review comment) and show them with the replies in step 5. File them in the repo the problem lives in, which isn't always this one. If that repo's issues live on a project board, add the new issue there too (`gh project item-add`).
- **PR description:** if a fix changes what the body claims (behaviour, scope, verification, a deferred item now done), edit the body to match. Write it to a file in the scratch folder and `gh api -X PATCH repos/<o>/<r>/pulls/<n> -F body=@<file>`, because `gh pr edit` fails with a Projects (classic) deprecation error in some repos. Keep the closing line (`Closes #` vs `Refs #`) as it was unless the user says otherwise.

## 5. Draft the replies

Write one reply per thread and per review-body point, and show them all together. Each reply says what happened and points at the evidence:

- **Fixed:** `Fixed in <sha>. <what changed, in one or two sentences, including other instances you covered>.`
- **Follow-up:** `Good catch. This also affects <x>, so I've opened <owner/repo#n> to handle it separately. <anything done here>.` (Fill in the number after filing.)
- **Reply only / pushback:** the reason and the evidence (`path:line`, a test, a doc, a team decision), stated plainly and without hedging. Agree where the reviewer is partly right.

Keep replies short and in the user's voice: first person, and no thanking every comment. Answer review-body points that have no thread in a single PR comment, quoting each point briefly.

When the user approves (they may edit some), file any follow-up issues first so the replies can link them, then post:
- Thread replies: `gh api -X POST repos/<o>/<r>/pulls/<n>/comments/<first-comment-databaseId>/replies -F body=@<file>`
- Conversation replies: `gh pr comment <n> -R <o>/<r> --body-file <file>`

Use body files, in the scratch folder, for anything with backticks or quotes, so the shell doesn't mangle them.

## 6. Hand back

Ask once: **"Re-request review from @<reviewer(s)>?"** Name only the people whose feedback this round addressed. On a yes, run `gh api -X POST repos/<o>/<r>/pulls/<n>/requested_reviewers -f 'reviewers[]=<login>'` and confirm the returned list.

Then watch CI on the pushed head, following `/dev-ship`'s step 7: watch the checks, triage each failure as caused by this diff or not, and re-run known flakes once. Workflow runs stuck at `action_required` need approving before they run.

## 7. Report

```
**PR:** <link>, <k> comments addressed
**Fixed:** <n> (<sha>s), one line each
**Follow-ups:** <owner/repo#n> (<what>), or none
**Replied only:** <n>, one line each
**Still open:** anything left for the reviewer or the user, or none
**Review:** re-requested from @<x> | not re-requested
**CI:** green (<run link>) | none found | expected but never ran (why) | waiting on <event> | what's red and why
```

## Stop and ask

Beyond the per-point decisions in step 3, stop only for these:

- The branch is behind `<base>` or has conflicts (merge or rebase).
- A fix turns out bigger than agreed: touching code outside the PR, changing a public API, or editing an unrelated test.
- A reviewer replies again while you're working. Fetch the new comment and add it to the list rather than ignoring it.
- CI is red for a reason you can't attribute, or checks are expected but never ran (`/dev-ship`'s step 7).
- Anything that would break a hard rule.
