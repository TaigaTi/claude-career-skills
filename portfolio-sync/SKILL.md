---
name: portfolio-sync
description: After the user adds or updates a case study or project on their portfolio site, spread it to everywhere else it belongs, with their OK at each step: a work log entry, resume lines, the story bank for application answers, and their LinkedIn featured and projects sections. Also checks that the site, resumes and LinkedIn tell the same story. Use whenever the user says "sync my portfolio", "I just published a case study, now what?", "make sure everything's up to date with my site", "share this case study", asks whether their resume and portfolio match, or invokes /portfolio-sync. The case-study skill should offer it at the end.
requires: case-study, work-log, resume-update
---

# Portfolio sync

One piece of work shows up in several places: the site, the work log, resumes, application answers and LinkedIn. This skill makes sure a new or updated case study reaches all of them and that none of them contradict each other.

Reads `~/.claude/skill-config/portfolio.md` (where the site and its entries live). If it's missing, run the case-study skill's first-run setup (see `../SETUP.md`).

## 1. Find what changed
Ask which project, or look at the portfolio repo from the config: `git log` and `git diff` on the entries file or folder show what was added or changed recently. Read the entry in full: title, dates, facts, sections, links, and its live URL (from the config's URL pattern).

## 2. Check each destination
For each one, say what's already there and what you'd add or change, as a checklist they can tick:
- **Work log** (work-log skill): is there an entry for this? Add one with the case study link.
- **Resumes** (resume-update skill): which masters should mention it, and the one-line bullet for each. Check the role, dates and numbers match the case study.
- **Story bank** (`~/.claude/skill-config/stories.md`): add or update the story, with "Best for" lines, if it's strong enough to answer an application question.
- **LinkedIn profile:** suggest the Featured link and Projects entry text for them to paste (they edit their profile themselves).
- **Job-search profile** (`~/.claude/skill-config/profile.md`): add it under Background if it's a significant project.
Skip destinations whose skill or config they don't use.

## 3. Do the agreed ones
Hand each one to its skill so its own rules apply (resume edits are agreed first). Do them one at a time and say as each is done.

## 4. Consistency check
When they ask whether things match, compare the site's case studies, the master resumes, the story bank and the work log for each project: role, dates, team, tools and every number. Report differences in a table (project, field, where it differs, which looks right) and fix them only once they say which is correct. Never pick a number for them.
