---
name: networking-outreach
description: Find people worth reaching out to at the user's target companies or in their field (people on the team, hiring managers, people who share their background or made the same move) and draft short, specific cold messages, referral requests and coffee-chat invites, then track them. Use whenever the user asks "who should I reach out to at X?", "can you find someone to ask for a referral?", "write a LinkedIn connection note", "draft a cold email", "help me network", wants to message someone they met at an event, or invokes /networking-outreach.
requires: job-hunt
---

# Networking outreach

A referral or warm introduction often gets further than a cold application, especially for competitive roles or ones needing sponsorship. Good outreach is specific and easy to answer: it shows the user looked at the person's work and asks for something small.

Reads `~/.claude/skill-config/profile.md`. If the profile is missing, run the job-hunt skill's first-run setup (see `../SETUP.md`).

## 1. Pick the goal
Ask what they want: a referral for a specific role, advice about a company, country or career move, a coffee chat, or to follow up with someone they met. The goal decides who to look for and what to ask.

## 2. Find people
Search public sources only: company team and blog pages, conference talks, GitHub, personal sites, and public LinkedIn profiles via web search. Good matches:
- Someone on the team the role is in, or one level up (not the CEO of a large company).
- People with something in common with the user, using the profile: same school, same home country or region, same specialism, or someone who made the move they're trying to make (for example the same visa route or career switch).
- People who post or speak about hiring or the user's field.
List 3 to 6 people with name, role, why they're a good match, and the public link where you found them. Never guess personal email addresses or look up personal details beyond their professional work.

## 3. Draft
Plain and warm, with no AI-sounding filler:
- **LinkedIn connection note:** under 300 characters. Who they are in a few words, the specific thing that made them reach out, and a light ask.
- **Message or email:** four to six sentences. One line on who they are, one specific reference to the person's work, the ask (a 15-minute chat, a referral for a named role with the link, or one question), and an easy out ("No worries if you're busy").
- **Referral request:** make it easy: the role link, two lines on why they fit, and an offer to send their resume (pick it with the job-hunt skill).
Show each draft in a plain code block and wait. The user sends them unless they ask you to and have a connected tool for it.

## 4. Track
Offer to add each person to the tracker in the profile (or as a task in their task manager) with the date sent and a reminder to follow up in a week if there's no reply. When someone replies, help with the next message, and if a referral comes through, note it on the role in the tracker.
