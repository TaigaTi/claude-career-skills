---
name: interview-prep
description: Prepare the user for a job interview at a specific company and role. Researches the company, team and interview process, predicts the likely questions, maps each one to a real story from the user's story bank and work log, builds a one-page prep sheet, and runs mock interviews (behavioural, technical, portfolio walkthrough, system design or whatever the role needs) with honest feedback. Use whenever the user says they have an interview, a recruiter screen, a technical round or a final round, asks "what will they ask?", "help me prep for X", "mock interview me", "quiz me", wants questions to ask the interviewer, or invokes /interview-prep.
requires: application-answers, job-hunt, work-log
---

# Interview prep

The aim is that the user walks in knowing their best story for each likely question, with the facts straight, and has said the answers out loud at least once.

Reads `~/.claude/skill-config/profile.md`, `stories.md`, and `work-log.md` (for where the log lives). If the profile is missing, run the job-hunt skill's first-run setup (see `../SETUP.md`). If the story bank is missing, offer to build it with application-answers first; it makes prep much better.

## 1. Get the context
Ask only for what you don't have: company, role (the posting link), which round and its format (recruiter screen, technical, take-home review, portfolio walkthrough, panel, final), who they're meeting if known, and the date. Look for the role in the tracker from the profile; if it's there, use what's recorded and move it to the interviewing stage if it isn't already.

## 2. Research
- Read the posting in full. Note the must-haves, the language they use and anything about location, visa or relocation.
- The company: what they build, who for, recent news or launches, engineering or design blog, public repos, values page.
- The interview process: their careers page and public write-ups of their process. Mark anything from third-party sites (Glassdoor and similar) as reported, not confirmed.
- The interviewers, if named: their role and public work only. Nothing personal.
Cite sources. Keep it to what's useful in the room.

## 3. Prep sheet
Write a one-page prep sheet in chat (offer a doc if they want to keep it):
- **Why this company, why this role:** two or three lines in plain first person, tied to real things they've done.
- **Likely questions** (8 to 12), each with the story to use from the story bank or work log (use the work-log skill to read it), the key facts and numbers, and the point to land. Cover the role's must-haves and their known gaps (years of experience, a missing skill) with an honest answer for each.
- **Technical areas to refresh,** matched to the role and their field (from the posting and the profile's skills).
- **Questions to ask them** (4 to 6), specific to the team, including one about sponsorship, relocation or remote setup if that's still open for them.
- **Logistics:** time in their timezone (from the profile) and the interviewer's, format, what to have open.

Never invent facts about them. If a story needs a number they haven't given, ask.

## 4. Mock interview
When they want to practise, run it one question at a time, as the interviewer would: ask, wait for their answer, then give feedback before the next question.
- Feedback: what worked, what to cut, whether they answered the question asked, whether the result and their own part were clear, and timing (about two minutes for a behavioural answer). Be direct and kind; don't praise a weak answer.
- For technical rounds, ask realistic questions at their level and push with follow-ups the way an interviewer would. For live coding, give a small problem and review their approach, not just the code.
- At the end, list their two or three strongest answers and the two to work on.

## 5. Afterwards
Offer to: draft a thank-you note (with the follow-up skill, if it's installed), update the tracker with how it went, and add any new story they told well to the story bank (via application-answers) so it's ready next time.
