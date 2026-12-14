# How first-run setup works

These skills ship with no personal details in them. Everything about you (your background, the jobs you want, where your work log lives, your Todoist projects) is collected the first time you use a skill and saved in **`~/.claude/skill-config/`**, outside this repo. That way:

- you can pull updates to the skills without losing your settings, and
- you can share or fork the repo without leaking your data.

## The rule every skill follows

At the start of a run, before doing the task:

1. **Look for the skill's config file(s)** in `~/.claude/skill-config/` (each skill's "First run" section names them).
2. **If a file is missing, run setup instead of guessing.** Tell the user in one line that this is a first run and setup takes a couple of minutes. Then ask the setup questions listed in the skill:
   - Use the AskUserQuestion tool where the answer is a choice (2–4 options, with "Other" always available). Ask free-text questions in a single numbered message.
   - Ask in **one or two rounds**, not one question at a time. Group related questions.
   - Never ask for something you can find yourself: read a resume, a portfolio repo or a LinkedIn export the user points to, and confirm what you found instead.
   - Every question can be skipped. Write `TBD` for skipped answers and ask again only when a task actually needs that answer.
3. **Write the config file** from the skill's `templates/` file, filled with the answers. Show the user a short summary of what was saved and the file path.
4. **Then carry on with the original request.** Setup is a detour, not the whole run.

If a file another skill owns is missing (for example `profile.md`, which `job-hunt` creates), run that skill's setup questions for the missing file only, or ask the user whether to run that skill's setup now.

## Changing settings later

- Say "re-run setup for `<skill>`" or "/`<skill>` setup" to go through the questions again. Show current answers as the defaults.
- Or edit the files in `~/.claude/skill-config/` directly: they are plain Markdown.
- When a skill learns something lasting during normal use (a new resume, a new project ID, an approved application answer), it updates the config file and says so in one line.

## Files

| File | Created by | Read by |
|---|---|---|
| `profile.md` | job-hunt | every job-search and career skill, application-answers |
| `stories.md` | application-answers | apply-to-job, interview-prep, portfolio-sync, resume-update |
| `work-log.md` | work-log | resume-update, interview-prep, status-update, portfolio-sync, learning-plan, application-answers |
| `todo.md` | todo (status-update adds a `## Status updates` section) | status-update, learning-plan, design-review |
| `status-update.md` | status-update | status-update |
| `portfolio.md` | case-study | portfolio-sync |
| `dev-review.md` | dev-review | dev-review |
| `design-review/config.md` | design-review | design-review |
| `design-review/reviews.json` | design-review | design-review |

## Secrets

Never store an API token in these files. Store it in its own file with mode 600 (for example `~/.config/<service>/token`), record only the **path** in the config, read it into a variable inside the command, and never print it.
