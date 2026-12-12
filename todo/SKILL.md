---
name: todo
description: Add, move, block or complete items on the user's Todoist list the way they run it — one focus list per project, To Do / Doing / Blocked sections, `<Repo> #<n> – <title>` names, a priority on every task, and GitHub as the source of truth for status. Use whenever the user says "add this to my todo/to do list", "add to todoist", "remind me <day> to…", pastes a GitHub issue/PR link, Slack message or meeting notes to add, says something is "done", "merged", "blocked on review", "working on X now", "move X to tomorrow", or invokes /todo. Not for "plan my day" or "what's next" on their own (answer those directly), though those often end in a /todo action.
---

# todo

The user keeps only what they're actively working on in Todoist, so each day has clear goals instead of the whole GitHub board. A list is only useful if it's trustworthy: no stale items, no duplicates, nothing marked open that already merged, and a priority on everything. This skill turns "add this" or "X is done" into the right Todoist change in one go.

Request: $ARGUMENTS

## First run

Config: `~/.claude/skill-config/todo.md`. Follow `../SETUP.md`. If it's missing, or has no `## Routing` section (older versions of status-update could create it with only their own settings):

1. Call `find-projects`, then `find-sections` for each project, and show the user their projects and sections.
2. Ask, in one round (AskUserQuestion where it's a choice):
   - Which project each kind of work goes to: which GitHub repos or areas (for example admin, learning, job search) map to which project, and the catch-all project for everything else.
   - Whether they use **To Do / Doing / Blocked** sections (or other names). Offer to use the names they already have; don't create sections unless they say so.
   - Short names for each repo in task titles (for example `API`, `Web`).
   - Length of their workday and when it usually starts, for the "today is overloaded" check.
   - Anything else they always want (a label, a default priority, no dates on some projects).
3. Write `todo.md` from `templates/todo.md` with the IDs filled in. If the file already exists, keep its other sections (such as an old `## Status updates`, which the status-update skill moves out on its next run).

## Where things go

Read the routing table in `~/.claude/skill-config/todo.md`. If a project or section ID fails, re-read the project's sections with `find-sections`, use what's there and update the config. If a project has no To Do or Doing section, leave its tasks with no section. Don't create sections unless the user asks.

**Section by state:** due today and being worked on → Doing; due later → To Do; waiting on someone → Blocked.

## Adding a task

1. **Ground it first.**
   - GitHub link or number: `gh issue view` / `gh pr view` for the title, state and assignees. If the issue is closed or its PR merged (`gh pr list --state all --search "<n>"`), say so instead of adding it.
   - Look for an existing task (`find-tasks` with `searchText` = the issue number or a key word). Update that one rather than adding a duplicate.
   - If the user asks you to "assign me", run `gh issue edit <n> --add-assignee @me`. Never change GitHub assignees otherwise.
2. **Title.**
   - Issue or PR: `<Repo> #<n> – <short plain title>` (e.g. `API #303 – retry fails on expired tokens`). Use a short name per repo and keep it consistent. Add `(PR #<n>)` once a PR exists.
   - Reviewing someone else's PR: `<Repo> PR #<n> – review <Name>'s <what it does>`.
   - Not tied to an issue: `<Area> – <action>` (e.g. `Research – build the hero prototype with a QR link`).
   - Use an en dash ` – `.
3. **Description.** One or two plain sentences on what and why, including anything the user said that isn't in the issue (who asked, scope limits, "check with <name> first"). Then a link list: `- Issue: <url>`, `- PR: <url>`, `- Related: …`, `- Slack thread: <url>`, `- Meeting notes: <url>`.
4. **Priority, always, even P4.**
   - P1: hard-dated or others depend on it (a handover, a testing day, an invoice).
   - P2: today's main goals; things promised to someone today; reviews blocking a teammate.
   - P3: normal issue work.
   - P4: nice-to-have, research, "when there's time".
5. **Date.**
   - Use an explicit `YYYY-MM-DD`. Natural language like "next monday" can resolve to the wrong week.
   - No date given → today. "Later this week" → pick the day with the most room and say which.
   - Don't add times unless asked, and check the account's timezone first (`user-info`): if it doesn't match the user's, times show wrong. Reminders and deadlines need a paid plan, so on Free put a "must be ready by" date in the description.
6. **Create** with `add-tasks`.

## Changing a task

- **Move to another day:** `reschedule-tasks` with an explicit date, never `update-tasks` (it wipes recurrence).
- **"Working on X now":** move it to Doing (`update-tasks` with `sectionId` only). Don't resend its projectId or sectionId otherwise, because that counts as a move.
- **"Sent for review" / "blocked on review":**
  - Check `gh pr view <n> --json reviewRequests` for who.
  - Move the task to the project's Blocked section, add `(PR #<n>)` to the title if it's missing, and remove its date (`dueString: "remove"`).
  - Add a comment with `notifyUsers: ["none"]` naming the reviewer: `Waiting on <Name> (<github-login>) to review PR #<n>.`
  - If GitHub shows no requested reviewer, say so: they may have been asked in chat.
- **Blocked on something else** (doc access, a person's reply): move to Blocked and comment what it's waiting on. Keep the date if it's still due.
- **Back from review with changes:** move it out of Blocked to today, and offer /address-review.
- **"Done", "merged", "closed":** check GitHub first (`gh pr view --json state,mergedAt`, review state for reviews). Then `complete-tasks`. If GitHub disagrees, say what it shows.
- **Handed to a colleague:** delete it from Todoist (`delete-object`). It stays on the GitHub board only.

## Pasted sources

- **Slack message:** summarise who wants what in the description, and link the thread if there's a URL. Name people, not handles.
- **Meeting notes** (for example auto-generated notes in Google Drive): find them with `search_files` (title contains the meeting name, created today). Add only the action items assigned to the user, one task each, in the right project. Skip items assigned to others, and items the user did during the meeting.
- **Several items at once:** batch them in one `add-tasks` call.

## After the change

Reply in two or three lines: what was added or moved, where (project → section), the priority and the date. Then:
- If today is now overloaded, say so and suggest what to move. Use the workday length and start time in `todo.md` (default: 8 hours from the user's first message or first calendar meeting, whichever is earlier, lunch included).
- If adding this unblocks or changes the order of the day, say what's next.

## Don'ts

- Don't post anything to GitHub or Slack, request reviews, or change assignees unless asked.
- Don't call PR threads open work without checking the last commenter. Authors often reply but leave resolving to the reviewer.
- Don't call work unshipped without `gh pr list --state all`: squash-merged branches look unpushed locally.
- Don't add whole backlogs. One task per thing the user is actually going to do.
