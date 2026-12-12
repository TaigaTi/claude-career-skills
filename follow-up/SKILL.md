---
name: follow-up
description: Keep the user's job applications moving by finding the ones that have gone quiet and drafting follow-ups, thank-you notes after interviews, replies to recruiters, and polite withdrawals or declines, all sent only with their OK. Use whenever the user asks "who should I follow up with?", "have I heard back from X?", "write a thank-you note", "chase this application", "reply to this recruiter", "withdraw my application", wants a check of stale applications, or invokes /follow-up.
requires: job-hunt
---

# Follow-up

A short, well-timed follow-up keeps the user in mind without being pushy. This skill finds who needs one, drafts it, and keeps the tracker honest.

Needs `~/.claude/skill-config/profile.md` (its Tracking section says where applications live). If it's missing, run the job-hunt skill's first-run setup (see `../SETUP.md`).

## Finding who needs a follow-up
Read the trackers named in the profile (job tracker doc or sheet, Todoist project and sections, or an app). For each open application work out the last contact date from the tracker's notes, comments or history, and their email if they've connected it (ask before searching their email). Then flag:
- **Applied, no reply for 10+ working days:** a short check-in, if there's a person to send it to (recruiter, hiring manager, referrer). Don't follow up into a generic jobs inbox or ATS.
- **Interviewed, no reply past the date they gave** (or 5 working days if none): a check-in.
- **Interview in the last 24 hours with no thank-you sent:** a thank-you note.
- **Posting closed or expired:** don't draft anything. Mark it closed the way the profile says (for example complete the task with the reason in its description).

Show the list as a table (role, company, stage, last contact, suggested action) and let them pick which to draft.

## Drafting
Keep it human:
- Short: three to five sentences. Plain and warm, no "I hope this email finds you well" or "just circling back".
- **Check-in:** the role, when they applied or interviewed, one specific reason they're still keen, and an easy question ("Is there an update on timing?").
- **Thank-you:** thank them by name for their time, mention one specific thing from the conversation, and add one line that strengthens their case. Send within a day.
- **Recruiter reply:** answer what they asked. If pay or location comes up, be clear about their work-authorisation needs from the profile, and give the range they've agreed (see offer-review).
- **Withdraw or decline:** brief and gracious, leaving the door open.
Show each draft in a plain code block and wait. Only send if they say send or post, and only with a tool they've connected; otherwise the code block is the paste-ready message.

## After sending
Note in the tracker the date and what was sent, and set a date for the next check if one makes sense.
