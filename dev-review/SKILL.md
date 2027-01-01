---
name: dev-review
description: Review a colleague's GitHub pull request with the user's own review priorities (set on first run, for example correctness, accessibility, security, design-system consistency, tests, readability; security runs /security-review), then draft kind, specific review comments and post them only after the user approves. On the user's own PR it gives the review in the chat only and never posts or offers to. Use whenever the user says "review this PR", "can you look at <name>'s PR", "what do you think of this PR?", pastes a PR link that isn't theirs, gets asked for a review, or invokes /dev-review (including on their own PR). Not for working through feedback others left on the user's own PRs (use address-review) or a self-review before shipping (dev-ship does that).
---

# dev-review

A good review catches real problems, explains why, and leaves the author feeling helped rather than judged. This skill does the careful reading, then hands the user draft comments to approve; they decide what gets posted. On their own PR, it just tells them what it found.

Target: $ARGUMENTS

## First run

Config: `~/.claude/skill-config/dev-review.md`. Follow `../SETUP.md`. If it's missing, ask in one round and write the file from `templates/dev-review.md`:
- **What they focus on**, in order. Offer: correctness, accessibility (which WCAG level), security, performance, design-system or component-library consistency, tests, readability, docs. Let them add their own (for example "API backwards compatibility").
- **Team conventions** worth checking: a style guide, a design system repo, an architecture doc. Ask for links or paths.
- **Tone:** how direct to be, and whether to label comments (must fix / suggestion / nit, or Conventional Comments).
- **Posting:** one review with inline comments (default), or comments only for them to paste.

## 1. Understand the change
- `gh pr view <pr> --json title,body,author,baseRefName,headRefName,headRefOid,files,reviews,comments` and `gh pr diff <pr>`. Read the linked issue too.
- Check out the branch in a separate worktree (never over the user's own uncommitted work) if running it would help: tests, a build, looking at the UI, or the security review (always needed when security is a focus area). Put it inside the project folder, not a temp directory: `security-review` reviews whichever repo the session is in.
- Write down in two lines what the PR is meant to do. If the description doesn't say, that's a comment in itself.

## 2. Review
Read every changed file, and the code around each change where it matters. Check in the order of the focus areas in the config. Defaults if an area is on their list:
- **Correctness:** does it do what the issue asks? Edge cases, empty and error states, race conditions, broken callers of anything that changed.
- **Accessibility:** semantic HTML, labels and names, keyboard use and focus order, visible focus, ARIA used correctly (or not needed), colour contrast, motion, screen reader announcements for dynamic content. Name the WCAG criterion when one applies.
- **Security:** from inside the PR worktree, run the `security-review` skill (Skill tool) so it reviews the PR's changes against its base branch. Check each finding against the code like any other. Also look for input validation, auth checks, committed secrets, injection, unsafe HTML (`innerHTML`, `eval`) and new or bumped dependencies. Say in the summary that the security review ran and what it found, even if nothing. If the `security-review` skill isn't available, check the list above by hand and say so in the summary.
- **Design system / conventions:** uses existing tokens, components and patterns rather than one-off values; matches the documented API and the team conventions in the config.
- **Tests:** the behaviour that changed has tests, and they'd fail without the fix.
- **Readability:** names, dead code, duplication, comments that explain why.
Run the tests, lint and typecheck if the project has them, and say what you ran. Check every claim against the code before keeping it; drop anything you can't back up.

## 3. Sort and draft
First check whose PR it is: compare `author.login` from step 1 with `gh api user --hostname <the PR's host> --jq .login`. If they match, or the user says the PR is theirs, it's the **user's own PR**, which changes how you present the review below. If the login can't be read, ask whose PR it is.

Label each finding the way the config says (default: **must fix** for a bug, a failure in a focus area or a broken test; **suggestion**; **nit**, prefixed "nit:"). Keep nits few.

Draft each comment in first person: short, clear, kind. Match the directness in the config: **gentle** softens with questions and context, **plain** says what to change and why (if it's missing or TBD, use plain). Point to the line, say what you noticed and why it matters, and suggest a fix (a GitHub suggestion block when it's small). Ask rather than tell when you're not sure ("Could this be null when…?"). Say what's good too, briefly and specifically, once in the summary.

**The user's own PR:** whatever the config says about posting, give the review in the chat only. Show a one-paragraph summary, then the findings as a numbered list with label, file and line, why it matters and the suggested fix, written to the user directly rather than as draft GitHub comments (no first-person comment drafts or suggestion blocks). Don't give a verdict, don't ask whether to post, and don't post anything to GitHub. Then remove the PR worktree if you made one, and skip step 4.

**Someone else's PR:** show a one-paragraph summary, the recommended verdict (approve, comment, or request changes), and the comments as a numbered list with file and line. Wait.

## 4. Post (someone else's PR only)
If the config says comments only, don't offer to post: give the summary, the verdict and each approved comment with its file and line, each in its own block ready to paste. Then remove the PR worktree if you made one (`git worktree remove`).

Otherwise, only when they say post: submit one review with the approved comments inline and the summary as the body (`gh api repos/<owner>/<repo>/pulls/<n>/reviews` with `event` set to their chosen verdict, `commit_id` set to the `headRefOid` you reviewed, and a `comments` array; write the JSON to a scratch file so quotes don't break). Each comment gives `path`, `line` and `side`: `RIGHT` with the new file's line number for added and context lines, `LEFT` with the old file's line number for removed lines; a comment over a range also gives `start_line` and `start_side` in the same hunk. If `gh pr view <pr> --json headRefOid` no longer matches the commit you reviewed, tell them, review the new commits (`git diff <old>..<new>`), recheck the comments against the new diff, set `commit_id` to the new head, and wait for them to confirm the verdict and say post again. GitHub rejects the whole review (HTTP 422) if any inline comment falls outside the diff's hunks, so first check each comment's `line` (and `start_line`) against the hunks in `gh pr diff`, and move any that fall outside into the body under "Other comments", each with its `path:line` (suggestion blocks only work inline, so make those plain code blocks). If you moved any comment, show which and wait for them to say post again. Then give the PR link and remove the PR worktree if you made one.

If they reviewed something notable (a large feature, an important catch), offer to log it in the work log as a Review entry.
