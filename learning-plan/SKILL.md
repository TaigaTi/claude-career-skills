---
name: learning-plan
description: Find the skills the user keeps seeing in job postings they want but can't yet show on their resume, rank them by how often they come up and how much they'd help, and build a small, practical plan to close the top gaps with projects that produce real proof (a repo, a case study, a certificate), then track progress and log what they learn. Use whenever the user asks "what should I learn next?", "what skills am I missing?", "what do these jobs have in common?", "help me learn X", wants a study plan or side project idea for their job search, or invokes /learning-plan.
requires: job-hunt
---

# Learning plan

The point is to learn the things that will actually get the user hired for the roles they want, and to come out of it with something they can show, not just a certificate.

Reads `~/.claude/skill-config/profile.md`, `work-log.md` and `todo.md`. If the profile is missing, run the job-hunt skill's first-run setup (see `../SETUP.md`).

## 1. Find the gaps
- Gather postings: the roles in their tracker (from the profile), plus any links they give. Aim for at least 10; with fewer, say the picture is rough.
- Read each posting and pull out the skills, tools and experience asked for, marking each as required or nice to have.
- Compare with what they can show: their resumes, the profile, the work log and their GitHub or portfolio.
- Show a table: skill, how many postings ask for it (required / nice to have), what they have now (none, some, strong but not shown), and the gap. "Strong but not shown" matters: often they have the skill and only need proof on their resume or portfolio, which is the quickest win.

## 2. Pick the top gaps
Recommend two or three to work on now, weighing how often they come up, how much they'd lift their chances (a required skill in their target roles beats a rare nice-to-have), how long they'd take, and how well they build on what they already have. Say why for each, and what you'd leave for later.

## 3. Plan each one
For each gap, a short plan sized to their time (ask how many hours a week they have, and save the answer to the profile):
- **Goal:** what they'll be able to do and show at the end.
- **Proof:** a small project that produces something public and relevant: a feature in a real project, an open-source contribution, a portfolio case study, a published write-up. Prefer building on their real work over toy apps.
- **Resources:** two or three good ones (official docs first), linked.
- **Steps:** 3 to 6 milestones with rough weeks.
Keep it realistic: a plan they finish beats an ambitious one they drop.

## 4. Track
With their OK, add the milestones to their task manager (the todo skill if it's installed, using `todo.md` to pick the project) with due dates. If the work-log, resume-update and case-study skills are installed, offer to log each finished milestone in the work log as Learning, and when the proof is done, to add it to their resumes and portfolio.

Revisit the gap table when they ask or after they've saved a new batch of roles, and say what changed.
