---
name: status-update
description: Write the user's standup, daily, weekly or sprint status update from what actually happened, pulled from their GitHub activity (PRs opened, merged and reviewed, issues), Todoist (completed, Doing and Blocked tasks) and anything they add, ready to paste into Slack or wherever they post it. Use whenever the user says "write my standup", "what did I do yesterday / this week?", "weekly update", "status update for my manager", "sprint summary", "what should I say in standup?", or invokes /status-update.
---

# Status update

A good update says what got done, what's next and what's blocked, in a few lines anyone can skim. Build it from real activity so nothing is forgotten or overstated.

## First run

Config: `~/.claude/skill-config/status-update.md`.

Check for old settings first: older versions kept them in a `## Status updates` section of `~/.claude/skill-config/todo.md`. If that section is there, move it into `status-update.md` instead of asking the setup questions. Write the file from `templates/status-update.md` with the section's answers (`TBD` for anything it didn't cover); if `status-update.md` already exists, fill in only its `TBD` answers. Then remove the section from `todo.md`, delete `todo.md` if it has no other `##` section left, and say so in one line.

Otherwise follow `../SETUP.md`: if `status-update.md` is missing, ask in one round and write the file from `templates/status-update.md`:
- Which GitHub orgs or repos count as work (so personal repos stay out).
- Where updates go (a Slack channel, a doc, email) and who reads them (team, manager, stakeholders).
- Their format: Done / Next / Blocked (default), Yesterday / Today / Blockers, or paste an example update they've written.
- Which work days they have, and their sprint length and start date if they use sprints.

## 1. Work out the period and audience
- **Standup / daily:** since the last working day (from their work days).
- **Weekly:** start of the work week to today. **Sprint:** from the sprint dates in the config, or ask.
Ask who it's for only if it changes the detail and the config doesn't say.

## 2. Gather
- **GitHub:** `gh search prs --author=@me --updated=">=<date>" --json title,url,state,repository` for PRs they opened or merged, `gh search prs --reviewed-by=@me --updated=">=<date>"` for reviews, and issues they closed or commented on. Only the work orgs or repos from the config.
- **Todoist** (if `todo.md` exists): tasks completed in the period (find-activity, eventType completed, their user id), and what's in their Doing and Blocked sections now (`todo.md` has the IDs).
- Ask for anything that doesn't show up there: meetings, design reviews, pairing, decisions.

## 3. Write it
Use their format. By default group into **Done**, **Next** and **Blocked** (leave out Blocked if there's nothing). Each line names the thing in plain words and links the PR or issue: "Merged the date input fix (#412)". Combine small related PRs into one line. For Blocked, say what's needed and from whom (by role or by the handle they use).
- Standup: three to six lines total. Weekly: a one-line highlight at the top, then a few lines per heading or area.
- Plain and short, no padding ("Productive week!").
- Don't overstate: "opened", "in review" and "merged" are different, so use the real state.

Show it in a plain code block ready to paste. Post it only if they say post and have a connected tool for that channel.

## 4. After
If the work-log and todo skills are installed, offer to log anything notable in the work log, and to tidy Todoist if a task is marked open but its PR already merged.
