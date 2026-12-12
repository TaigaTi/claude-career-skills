---
name: resume-update
description: Keep the user's master resumes current and consistent with each other, wherever they're kept (Google Docs, Word files, LaTeX, Markdown). Adds new roles, projects, skills and results from the work log, rewrites weak bullets, checks every variant for the same facts and dates, and exports fresh PDFs. Use whenever the user says "update my resume", "add X to my resume", "my resume is out of date", "refresh my CV", "make a new resume for <kind of role>", asks to check their resumes for mistakes or consistency, or invokes /resume-update. For tailoring one resume to one job posting, use job-hunt.
requires: job-hunt, work-log
---

# Resume update

The job-hunt skill tailors a copy for one role. This skill keeps the originals those copies come from up to date, so every tailored copy starts from correct, current facts.

The resume list, where the resumes live, where PDFs go, and any house rules (page length, bullets per job, spelling) are in the Resumes section of `~/.claude/skill-config/profile.md`. If the profile is missing, run the job-hunt skill's first-run setup (see `../SETUP.md`). If it has no Resumes section yet, ask: where the resumes are, what format, which variants exist and what each is for, where PDFs go, and any house rules. Save the answers there.

How to edit depends on the format:
- **Google Docs:** read the google-workspace skill (and its docs reference) before editing.
- **Word (.docx):** use the docx skill.
- **LaTeX, Markdown or HTML in a repo:** edit the source files and build with the repo's command.

## 1. Find what's new
- Read the work log (via the work-log skill) for entries since the resumes were last changed (check modified dates).
- Read each master resume.
- List the candidate changes: new roles, projects, results with numbers, skills and tools, and anything now out of date (titles, dates, "currently"). Say which resumes each one belongs on.

Show the list and agree the changes before editing.

## 2. Write the bullets
- Start with a verb, say what they did and the result: "Packaged 18 components as framework-agnostic CSS, used by 3 services." One line where possible, two at most.
- Only facts from the work log, `stories.md`, `profile.md` or a source you've read. Never invent or round up a number; ask if one is missing.
- No hype words ("spearheaded", "leveraged", "passionate", "robust"), no first person. Follow the house rules in the profile.
- Keep each resume to its current length. If something new goes in, say what comes out.

## 3. Edit in place
Edit each master in place, so links and file names stay the same. Match the existing formatting exactly (bullet style, bold, dates, spacing, alignment); copy the formatting of a neighbouring bullet. For Google Docs, guard each batch with the revision id from a fresh read, then read again to check. Leave any cover letter alone unless asked.

For a new kind of resume ("make one for data roles"), copy the closest master, name it the way the existing ones are named, edit the copy, and add it to the resume list in `profile.md`.

## 4. Check consistency
Across every master, check that the same role has the same title, dates and employer name, that the same result has the same number, contact details and links match, and there are no typos. Report anything that differs and fix it once they agree.

## 5. Export
Export each changed resume to PDF (resume pages only, if the file also holds a cover letter) and save it where the profile says, replacing the old PDF only after showing them the new one. Update the Resumes section of `profile.md` if anything about the set changed.

Say which resumes changed, with links or paths.
