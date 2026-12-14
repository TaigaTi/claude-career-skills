---
name: work-log
description: Keep the user's work log (brag doc) up to date with dated, linked entries for what they shipped, built, reviewed, learned, the feedback they received, community work and recognition, and pull from it when other work needs real facts. Works with whatever storage the user picks on first run (a Markdown file, Google Doc, Notion page, Claude Doc or an HTTP API). Use whenever the user says "log this", "add this to my work log / brag doc", "I just shipped / merged / launched X", "someone said something nice about my work", "what did I do this month / quarter / year?", wants to backfill the log from the tools where their work happens, asks for highlights for a performance review, resume, case study or application, or invokes /work-log. Other skills (resume-update, interview-prep, case-study, application-answers, status-update, portfolio-sync) should read it for facts.
---

# Work log

The work log is the single place the user's real, dated wins live, so that a resume line, a case study or an interview answer never has to be pieced together from memory. An entry is only useful if it is specific (what, when, a link, and the result) and true.

## First run

Config: `~/.claude/skill-config/work-log.md`. Follow `../SETUP.md`. If it's missing, ask these, then write it from `templates/work-log.md`:

1. **Where should the log live?** (AskUserQuestion)
   - **Markdown file** (default, simplest): ask for the path, suggest `~/Documents/work-log.md`. Create it with the layout in "Markdown layout" below if it doesn't exist.
   - **Google Doc:** ask for the link, or offer to create one. Needs the Google Docs/Drive connector.
   - **Notion page or database:** ask for the link. Needs the Notion connector.
   - **Claude Doc:** offer to create one. Needs the Claude Docs connector.
   - **An app with an HTTP API** (for example JobWize, or their own app): ask for the base URL, the endpoints to read, add and edit entries, the auth scheme, and the **path** to a file holding the token (never the token itself: see `../SETUP.md`). Read the API docs or try a GET to learn the entry shape, and record it.
   - **Somewhere else:** ask how to read and write it, and record the steps.
   If they already keep a log, ask them to point you at it and read it, so you match its existing layout instead of the default.
2. **What should an entry have?** Offer the default fields (date, tag, title, organisation, description, result, link, skills, pinned/highlight) and let them add or drop fields.
3. **Which tags?** Offer the defaults: Shipped, MVP, Prototype, Review (code or design), Feedback, Learning, Community, Recognition. Let them rename or add.
4. **Organisations:** how to write employer and client names (exact spellings), and whether clients should be anonymised.
5. **Workflow:** show each entry for approval before saving, or save straight away for simple ones? How often do they want a nudge to log (for example every Friday), if at all?
6. **Where should backfills pull from?** Don't assume any tool. Ask an open question first: "Where does a record of your work end up? For example code, tickets, tasks, designs, docs or messages." Then, for each place they name, find out:
   - **How to reach it:** check which connectors, CLIs or MCP tools are available in this session (for example `gh` or `glab`, or a Jira, Linear, Asana, Todoist, Notion, Google Drive, Figma, Slack or calendar connector). If a source has no tool, say so and suggest the user exports it or pastes from it at backfill time.
   - **What counts as their work there:** which orgs, repos, projects, boards, folders or channels count, and what to leave out (personal repos, a shared board where others do the work).
   - **What to pull:** for example merged PRs and reviews, closed tickets, completed tasks, published files, or talks in their calendar.
   Also ask which sources **not** to trust (an outdated resume, for example). If they have no sources, record "manual only": backfills then work from what they tell you.

## Entry rules

Use the fields and tags from the config. Whatever the storage:
- **Date** is `YYYY-MM-DD`, or `YYYY-MM` when only the month is known. Work over a period gets an end date and is filed under the month it ended.
- **Description:** one or two plain sentences on what they did.
- **Result:** numbers they gave or that a source shows (PR, issue, analytics, a message). Never invent one; if there's no number, say what changed in plain words, or leave it empty.
- **Link:** one link where one exists (PR, live site, post, doc).
- **Skills:** reuse the spelling already in the log.
- **Feedback** entries quote the words exactly and name the person by role ("a senior designer", "my manager"), never by name, and say where (Slack, review, 1:1).
- Organisation names written exactly as the config says; clients anonymised if the config says so.

Default tag meanings (adjust to the config): **Shipped** is live and in use. **MVP** is a first real version, built but not fully launched. **Prototype** is built to test or demo, not released. **Review** is reviewing someone else's code or design. **Feedback** quotes praise or critique received. **Learning** covers courses, certificates and training. **Community** covers talks, mentoring and volunteering. **Recognition** covers awards and wins.

## Markdown layout (default storage)

```markdown
# Work log

## Highlights
- <pinned entry title> (<YYYY-MM>): <one-line result> <link>

## 2026-12
### <YYYY-MM-DD> · <Tag> · <Title>
**Org:** <org> · **Skills:** <a, b> · **Link:** <url>
<description>
**Result:** <result>
```

Months newest first; entries within a month newest first.

## API storage

Follow the endpoints and entry shape in the config. Defaults that keep it safe:
- Read the token into a variable inside the command (`T=$(cat <token path>)`); never print it, echo it or paste it into a reply.
- Write request bodies to a scratch file and send them with `--data @file`, so quotes in the text can't break the shell.
- To edit, GET the entry first and send only the changed fields. If the API supports a version or `updatedAt` check, include it so you never overwrite the user's own edit; on a conflict, re-read and rebuild.
- A 401/403 means the token is missing, expired or revoked: tell the user how to make a new one (from the config) and where to save it.
- If the API can't delete, give the user the entry's edit link instead.

## Adding entries
1. Get what happened. If they give a link (PR, issue, Slack message, Figma, post), read it for the facts and the date. Ask only for what's missing, usually the result.
2. Read the log and check the entry isn't already there. If it is, offer to update that entry instead of adding a duplicate.
3. Show the entry as it will read and save it once they're happy (unless the config says to save straight away; "just log it" also skips the check).
4. Save it, then read the log again to confirm it landed under the right month.
5. If it's a bigger win than one of the current Highlights, say so and suggest highlighting it (and which to drop).

## Backfilling
When they ask to backfill (or the log has a gap of more than a few weeks), gather candidates for the period only from the sources listed in the config, within the scope and using the tool specified for each source. Show them as a list to pick from before writing anything. If a source in the config has no working tool this session, say so and ask whether to skip it or have them paste from it. Never fall back to a source they didn't list. Examples of what to pull, for common sources:
- **GitHub:** merged PRs and reviews: `gh search prs --author=@me --merged --merged-at=<from>..<to> --json title,url,repository,closedAt` and `gh search prs --reviewed-by=@me ...`. **GitLab:** `glab mr list --author=@me --merged`.
- **Issue trackers** (Jira, Linear, GitHub Issues): tickets assigned to them and closed in the period.
- **Task managers** (Todoist, Asana, Trello): tasks they completed in the period. For Todoist that's find-activity with their user id, objectType task, eventType completed.
- **Docs and design files** (Google Drive, Notion, Figma): files they created or published in the period.
- **Calendar:** talks, workshops and reviews they ran.
Group small related items into one entry, and take skills from what the work actually used.
Skip routine chores (dependency bumps, typo fixes) unless they want them. Save the agreed entries in one go where the storage allows it.

## Reading from it
When they ask "what did I do in <period>?" or another skill needs facts, read the log and answer from the entries, with their links. Say plainly when the log has nothing for a period rather than filling the gap from memory. For a performance review, group the period's entries by theme (shipping, quality, collaboration, growth, or whatever themes fit their role) and lead with the Highlights.

## Style
Plain and short, with no hype words ("spearheaded", "leveraged", "robust"). When telling them what you added, link to the log.
