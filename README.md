# Claude Career Skills

A set of [Claude Code skills](https://docs.claude.com/en/docs/claude-code/skills) for your whole career: learning new skills, building projects and a portfolio, keeping a record of your work, finding and landing your next job, and the day-to-day dev work in between.

Nothing personal is baked in. The first time you use a skill it asks a few questions (the jobs you want, where your work log should live) and saves your answers to `~/.claude/skill-config/`, outside this repo. See SETUP.md for how that works.

Anything that sends, posts or publishes shows you a draft first and waits for your OK. Applications are never submitted for you.

## Install

```bash
git clone https://github.com/TaigaTi/claude-career-skills.git ~/code/claude-career-skills
cd ~/code/claude-career-skills
./install.sh            # links every skill into ~/.claude/skills
./install.sh job-hunt work-log todo   # or just the ones you want
```

`install.sh` symlinks each skill folder (and `SETUP.md`) into `~/.claude/skills/`, so `git pull` updates them. Some skills need others to work (apply-to-job uses application-answers, and most job-search skills use job-hunt's setup); when you name skills, it links the ones they need too and says which skill needed them. It never overwrites a skill you already have with the same name; it tells you and skips it. Restart Claude Code afterwards.

`git pull` doesn't pick up a renamed skill. If you installed `pr-review` before it became `dev-review`, delete the old link (`rm ~/.claude/skills/pr-review`) and re-run `./install.sh`. To keep your settings, rename `~/.claude/skill-config/pr-review.md` to `dev-review.md`.

design-review used to keep its settings in a Setup section of its `SKILL.md`. If you filled that in, create `~/.claude/skill-config/design-review/config.md` from `design-review/templates/config.md` with those values, then, from your clone, run `git checkout -- design-review/SKILL.md` before you pull.

To start, try: "find me jobs" (job-hunt setup), "log this" (work-log setup) or "review this PR" (dev-review setup).

## Job search

| Skill | What it does | First-run setup |
|---|---|---|
| `job-hunt` | Finds roles that fit your profile, judges fit honestly, ranks by pay (optionally after tax and cost of living), tailors resumes and tracks roles | Reads your resume, then asks target roles, level, locations, work authorisation, must-haves, ranking, resumes and tracker → `profile.md` |
| `application-answers` | Drafts application answers from a bank of your real stories | Builds a starter story bank from your resume and work log for you to confirm → `stories.md` |
| `apply-to-job` | Fills out the application open in Chrome, warns about anti-AI rules, stops before Submit, logs it after you submit | Uses `profile.md` |
| `follow-up` | Finds applications that have gone quiet and drafts check-ins, thank-you notes and recruiter replies | Uses `profile.md` |
| `networking-outreach` | Finds people at target companies and drafts short, specific outreach and referral requests | Uses `profile.md` |
| `interview-prep` | Researches the company, maps likely questions to your real stories, and runs mock interviews | Uses `profile.md`, `stories.md` |
| `offer-review` | Breaks down and compares offers (take-home, cost of living, visa terms) and drafts negotiation replies | Uses `profile.md` |

## Career record and portfolio

| Skill | What it does | First-run setup |
|---|---|---|
| `work-log` | Keeps your brag doc of dated wins, feedback and learning, and backfills it from the tools you choose | Asks where to keep it (Markdown file, Google Doc, Notion, Claude Doc or an app's API), which fields and tags, and which tools to backfill from → `work-log.md` |
| `resume-update` | Keeps your master resumes current from the work log and consistent with each other, and exports PDFs | Uses `profile.md` (asks where resumes live if it doesn't say) |
| `case-study` | Adds or updates a case study on your portfolio site from a rough description | Inspects your portfolio repo to learn its structure, then confirms → `portfolio.md` |
| `portfolio-sync` | Spreads a new case study to the work log, resumes, story bank and LinkedIn profile, and checks they match | Uses `portfolio.md` |
| `learning-plan` | Finds the skills your target roles keep asking for and plans projects that prove them | Uses `profile.md` |

## Dev work

| Skill | What it does | First-run setup |
|---|---|---|
| `dev-task` | Takes an issue from pointer to finished code: grounds in the code, verifies the bug and its root cause, asks questions, then builds in its own git worktree | None |
| `dev-ship` | Takes working changes to a PR with green CI: preflight, tests, commit, self-review rounds by a separate agent, CI triage. Never requests reviewers | None |
| `dev-clean` | Cleans up after a shipped task: servers, worktree, branch, scratch files. Asks before anything could be lost | None |
| `address-review` | Works through review feedback on your PR: verifies every comment, agrees outcomes with you, fixes, drafts replies | None |
| `dev-review` | Reviews a colleague's PR with your priorities and drafts comments for your OK | Asks your review focus, conventions and tone → `dev-review.md` |
| `backlog-refinement` | Checks each backlog issue on a GitHub project board for accuracy, reality, relevance and duplicates | None |
| `design-review` | Reviews a Figma design or prototype for accessibility and UX patterns, writes a numbered report per round and drafts the reply | Asks for your design system and issue boards when a review first needs them → `design-review/config.md` (keeps history in `design-review/reviews.json`) |
| `status-update` | Writes standups and weekly updates from GitHub and Todoist activity | Asks work repos, audience and format → `status-update.md` |
| `todo` | Adds, moves and completes Todoist tasks with one focus list per project and To Do / Doing / Blocked sections | Reads your Todoist projects and asks how work maps to them → `todo.md` |

## What the skills expect

None of these are required for every skill; a skill tells you when it needs one.

- **Claude Code** with skills support.
- **GitHub CLI** (`gh`), signed in: dev skills, work-log backfill, status-update.
- **Connectors** you may want: Todoist, Google Drive/Docs, Gmail, Notion, Figma, Claude in Chrome (for apply-to-job).
- `python3` for the static checks; `cwebp` for image conversion in case-study (optional).
- `jq` for `board_items.sh`.
- `node` for `design-review/scripts/contrast.mjs`.
- `npx` and Playwright for design-review's live URL checks.

## A suggested routine

Set recurring reminders (Todoist, calendar) to run these:

| When | Skill |
|---|---|
| Weekly | `follow-up`, `job-hunt`, `work-log` |
| Monthly | `resume-update`, `learning-plan` |
| Quarterly | `portfolio-sync` |

## Your data

- Your settings live in `~/.claude/skill-config/` and are never written into this repo.
- API tokens go in their own file with mode 600; config files only store the path.
- To start over, delete `~/.claude/skill-config/` (or one file in it) and the skill will ask again.

## Contributing

Keep skills generic: anything about one person belongs in their `~/.claude/skill-config/`, gathered by a "First run" section. If your skill relies on another skill (reads its files, runs its setup or follows its steps), list it in a `requires:` line in the frontmatter, such as `requires: job-hunt, work-log`, so `install.sh` installs it too. If you add a skill that needs settings, add a `templates/` file, a "First run" section that follows [SETUP.md](SETUP.md), and a row in SETUP.md's file table.

Before opening a PR, run `python3 tests/static_checks.py` and `python3 -m unittest discover -s tests`. The static checks verify every skill's frontmatter, template and cross-skill references (including that each skill it relies on is in `requires:`), and that each config file a skill reads is listed in SETUP.md. To scan for your own details too, list them one per line in `tests/personal_terms.txt` (gitignored). The static checks, unit tests and ShellCheck run automatically on every PR. You can check all tracked shell scripts locally with `git ls-files -z -- '*.sh' | xargs -0 shellcheck`.

## License

MIT. See [LICENSE](LICENSE).
