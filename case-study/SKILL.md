---
name: case-study
description: Add a new case study to the user's portfolio site, or update an existing one, from a conversation or a rough description, asking follow-up questions to fill the gaps. Learns how the user's site stores its work entries on first run (data file, Markdown collection, CMS) and follows that. Use whenever the user wants to add, write up, publish, edit, update, refresh, rewrite or fix a case study, design project or portfolio piece on their site, turn a design into a case study, add images or results to one, or says things like "put this on my portfolio", "add X to the work page" or "update the X case study", even if they only give a sentence or a few images.
---

# Add or update a case study

## First run

Config: `~/.claude/skill-config/portfolio.md`. Follow `../SETUP.md`. If it's missing:

1. Ask where the portfolio lives: a local repo path (most common), a hosted builder (Webflow, Framer, Squarespace, Notion...), or a PDF/slides portfolio. Also ask for the live URL.
2. **For a repo, work it out yourself, then confirm.** Read the README, `package.json` and the folder structure, and find:
   - Where work entries are stored: one data file (for example `src/data/work.js` or `content/projects.json`), one Markdown/MDX file per project (for example `content/work/<slug>.md`), or a CMS.
   - The shape of an entry: copy one real existing case study as the example, and note which fields are required, how ids or slugs are made, and how order is decided.
   - Where images go, their naming, format and size (look at existing ones).
   - The build command, the dev server command and URL, and the deploy command (so you never run it by accident).
   - The live URL pattern for one case study.
3. Ask only what you couldn't find, plus:
   - Default sections for a case study (default: The problem, Process, Outcome, What I learned).
   - Image conversion preference (default: WebP around quality 82, max 2000px wide, under ~400 KB if tools are available).
   - Git habits: branch name pattern, whether you may commit, never deploy without asking.
4. For a hosted builder or PDF, record how they want the write-up delivered (text to paste, a doc, slides) instead of repo details.
5. Write `portfolio.md` from `templates/portfolio.md` and show the summary.

## 1. Take in what they give you, and decide: new or existing?
They may start with a full description, a few sentences, a folder of images, a link (Figma, live site, repo), or just "let's add X" or "update X". Work with whatever they give. If they point at a repo, Figma file or doc, read it for facts before asking anything.

Read the work entries (where the config says) and look for one that matches the project (by title, slug, image folder or links). Then:
- **It's already a case study:** this is an **update**. Read the whole entry, and say in one line which entry you found so they can correct you.
- **It exists as a lighter entry** (a design gallery or project card without a case study): this is an **upgrade**. Keep its id/slug, images and tags, and build the case study on top.
- **Nothing matches:** this is a **new** case study.
- **Unclear:** ask which one before going further.

## 2. Ask the follow-up questions in one go
For an update, only ask about what they want to change and anything that change makes stale. Don't re-interview them about parts they aren't touching.

For a new case study or an upgrade, ask only for what's missing, in one message, grouped and numbered. Never ask for something they already told you. What a case study needs:
- **What it is:** project name, one-line summary.
- **Facts:** their role, timeline, tools, team (solo, or who with). Optional: client, platform, status.
- **The problem:** who it was for and what wasn't working.
- **Process:** what they did and why: research, decisions, iterations, trade-offs. Ask for one or two decisions they're proud of, not every step.
- **Outcome:** what shipped and what changed. Ask for real numbers but never invent them.
- **What they learned** (optional).
- **Images:** where they are, which is the cover, and which (if any) belong inside a section.
- **Links:** live site, prototype, repo. The most important goes first.
- **Tags:** 2–4, matching the style of existing tags.
- **Placement:** where it goes in the list (default: first, so the newest work leads).

If answers raise something new (a vague outcome, a claim that needs a number), ask one short follow-up round. Don't go past two rounds; use what you have and mark gaps in the draft.

## 3. Draft the write-up in their voice
If the site already has case studies, match their tone. Then:
- First person, plain and warm, short paragraphs (2–4 sentences). No AI-sounding phrases ("seamless", "leveraged", "elevate", "delve", "robust").
- Use the default sections from the config. Rename or merge them if the project calls for it.
- Keep it scannable: a reader should get the story in about a minute.
- Use only facts they gave or that you read in their sources. Flag anything you inferred.

For an update, keep their existing wording wherever they didn't ask for a change. Only fix things in untouched sections (a typo, a now-wrong fact) if you flag them and they agree.

Show the draft as it will read on the page (title, summary, facts, sections, links, tags, image order) and wait for their OK before touching the repo. For an update, show only what changes, as before → after.

## 4. Prepare the images
- Follow the image folder, naming and format in the config.
- Never overwrite an existing file; check the folder first. To replace an image, add the new file under a new name and point the entry at it; mention the old file so they can decide whether to delete it.
- Write alt text for each image that says what it shows.

## 5. Write the entry
Follow the entry shape and example in the config, matching the file's existing formatting exactly.
- **Update:** edit in place. Keep its id/slug (URLs depend on it) and its position unless asked to move it. Change only the approved fields.
- **New:** make the id/slug the way the config says (for numeric ids, highest existing + 1), and insert it where they chose.
- If the site sorts or features entries by date, set the dates.

## 6. Check it
- Run the build from the config, writing output to the scratchpad if the build tool allows it, so the tracked repo stays clean. Fix any error.
- Offer to run the dev server so they can see it. If you can, screenshot the page and look at it yourself first (facts, sections, images, links, mobile width).

## 7. Hand over
Say what you added or changed (entry, fields or sections, image files, page URL) and anything to check: inferred claims, missing numbers, alt text. Don't commit, push or deploy unless asked, and follow the git habits in the config.

Once it's live, if the portfolio-sync skill is installed, offer to run it so the work log, resumes, story bank and LinkedIn pick it up.
