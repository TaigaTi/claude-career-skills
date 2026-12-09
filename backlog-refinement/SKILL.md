---
name: backlog-refinement
description: Refine a GitHub project board's backlog by checking each open issue against the current code and the rest of the tracker, and giving it a verdict on four counts — accurate (do its file paths, line numbers, names and claims still match the default branch?), real (does the problem actually happen?), relevant (is it still worth doing, and does its premise hold?) and duplicate (is it already covered by another issue or a merged PR?). Use this whenever the user asks to refine, groom, triage, tidy, audit or sanity-check a backlog or board column, asks which of their issues are out of date, stale, still accurate, still real or already fixed, wants to know what can be closed, or says "go through my issues" — even if they don't say "refinement". Also use it for a single issue ("is #412 still a thing?").
---

# Backlog refinement

Issues rot. Code moves, line numbers drift, the bug gets fixed in passing, someone files the same thing twice, or the premise turns out to be wrong. This skill re-checks open issues against the code as it is today and tells the user, for each one, whether it should stay, be rewritten, be merged into another, or be closed.

Good issues are detailed: they cite files, line numbers, function names, PRs and acceptance criteria. That detail is what makes them checkable, and also what goes stale first. Check every concrete claim.

## 1. Work out the scope

Defaults, from how the user normally asks:

- **Repo:** the repo of the current directory, or the one they name. If they use a short name or nickname for a repo, resolve it from memory or ask once.
- **Column:** `Backlog`, unless they name another column (for example a refinement or triage column).
- **Author:** the user's own issues ("created by me"). Use everyone's only when they say so ("anything in the backlog", "the whole column").

List the issues with the bundled script, which reads the repo's project board (Projects v2) and prints each item's project item id too:

```bash
~/.claude/skills/backlog-refinement/scripts/board_items.sh <owner/repo> [column] [@me|@all|login] [project-number]
```

On stderr it prints the board, its Status field id and every column's option id; keep them, you need them to move items later. If the column is empty for this author, say so and show which columns their open issues are in instead, rather than silently widening the scope. If the user asked about issues by number, skip the script and read those.

Ask nothing up front unless the repo is genuinely ambiguous. Note your scope assumptions in the report.

## 2. Check each issue

Read the issue in full, including comments (`gh issue view <n> --json title,body,comments,labels`). Comments often record a decision, a partial fix or a "won't do".

**Check against the latest `origin/<default>`, not the working tree.** Several sessions may share the checkout, and the user's branch may be anywhere. `git fetch -q origin`, then find `<default>`, the default branch (`git remote set-head origin --auto`, since a clone sets `origin/HEAD` once and never updates it, then `git symbolic-ref --short refs/remotes/origin/HEAD`, dropping the `origin/` prefix; if either command fails, `gh repo view --json defaultBranchRef --jq .defaultBranchRef.name`). Read with `git show origin/<default>:<path>` and `git grep -n <pattern> origin/<default> -- <paths>`. Never check out or switch branches for this. Note the commit you checked (`git log -1 --format='%h' origin/<default>`).

Then answer the four questions:

### Accurate — do the details still match the code?

Every file path, line number, function, constant, URL, config value and quoted snippet. Go and find each one. A line number that's drifted but still points at the same code is "minor drift", not an inaccuracy. A function that was renamed, moved or deleted is an inaccuracy, and a fix to the issue should say where it went.

### Real — does the problem actually happen?

Accurate details don't prove the behaviour. Trace the code path the issue describes and confirm the outcome it claims. Look at the evidence where you can: read the screenshot (`git show origin/<default>:<png> > <scratchpad>/x.png`, then Read it), run the one test, grep the log. Say how you confirmed it ("traced", "reproduced", "saw it in the screenshot") or that you couldn't.

Check whether it has already been fixed: merged PRs since the issue was filed (`gh pr list --state merged --search "<n>"` and keywords), and `git log origin/<default> --since=<created> -- <files it cites>`.

### Relevant — is it still worth doing?

This is the judgement call, and it's the one the user cares about most, so don't skip it just because the facts check out. An issue can be accurate and real and still not worth doing. For example, an issue saying "the README screenshot shows admin-only controls" can be factually right while the "problem" is an accurate picture of what an admin sees, and every fix costs more than the harm. Ask:

- Does the premise hold? Is the "wrong" behaviour actually wrong, or is it intended?
- Has the product moved on (feature removed, redesigned, superseded by an epic)?
- Is the cost of the fix proportionate to the harm? Who is actually affected?
- Is it blocked on a decision or dependency that is still open?

Give a reasoned opinion, both sides if it's close, and a recommendation.

### Duplicate — is it covered elsewhere?

Search open and closed issues and PRs for the key nouns (`gh search issues --repo <repo> "<terms>"`, `gh issue list --state all --search "<terms>"`), and anything the issue itself links. "Duplicate" means another item will deliver the same outcome. A related or overlapping issue isn't a duplicate. Name it so the user can link them.

### Fanning out

For more than about four issues, check them in parallel with subagents, one issue each (or a few small ones), each told the repo, the `origin/<default>` commit and the four questions, and asked to return the verdict fields below with evidence. Read their verdicts critically before reporting; re-check anything surprising yourself.

## 3. Report

Lead with the count and scope ("3 open issues of yours in Backlog on *<board name>*, checked against `<default>` at `91d8ea4`"). Then one table:

| # | Title | Summary | Status |
|---|---|---|---|

- **Summary:** what the issue asks for and why, in two or three plain sentences.
- **Status:** a bold one-word verdict — **Still accurate**, **Needs updating**, **Already fixed**, **Not worth doing**, **Duplicate of #n**, or **Couldn't verify** — then the evidence behind it (what you checked, what you found, what's drifted). Include relevance and duplicate findings here even when the verdict is "Still accurate" ("no duplicate found", "related: #n").

Then a short **Suggested actions** list: close with reason, rewrite these lines, link to #n, add labels, move columns. Note anything outside the scope you happened to see (e.g. "you also have 7 issues in Refinement").

Keep the evidence specific — `file.ts:212`, the PR number, the commit — so the user can check it.

## 4. Acting on the verdicts

Do nothing to the tracker until the user says which actions to take; then do exactly those. These changes are visible to the whole team.

- **Close:** `gh issue close <n> --reason "not planned"` (or `completed` if fixed, `duplicate` for a dupe) with a `--comment` that states the reason in a sentence or two, so anyone reading later knows why. Show the user the comment text in your reply.
- **Labels:** use only labels that already exist (`gh label list`); look at how the repo uses them (severity, area, type) and pick to match. Say why each one fits.
- **Move column:** `gh api graphql -f query='mutation{updateProjectV2ItemFieldValue(input:{projectId:"<PVT_…>",itemId:"<PVTI_…>",fieldId:"<status field>",value:{singleSelectOptionId:"<option>"}}){projectV2Item{id}}}'`, using the ids from the script's output.
- **Edit an issue body:** `gh issue edit` works. For PR bodies, `gh pr edit` fails on a Projects (classic) GraphQL error in some repos; if it does, use `gh api -X PATCH repos/<repo>/pulls/<n> -F body=@file`.
- Never request reviewers or assign people without the user naming them.

Confirm each change by reading it back (`gh issue view <n> --json state,stateReason,labels`) and report what changed.
