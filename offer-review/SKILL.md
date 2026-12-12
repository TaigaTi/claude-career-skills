---
name: offer-review
description: Help the user understand, compare and negotiate job offers. Breaks an offer down (salary, take-home after tax, cost of living, visa sponsorship terms if relevant, relocation, equity, benefits, remote policy, notice period and clawbacks), compares it with other offers and their current job, sets a target and walk-away number, and drafts negotiation or acceptance replies. Use whenever the user gets or expects an offer, asks "is this a good offer?", "should I take it?", "how do I negotiate?", "what salary should I ask for?", gets asked for their salary expectations, compares two offers, or invokes /offer-review.
requires: job-hunt
---

# Offer review

An offer is about more than the salary: tax, cost of living, equity terms and (when a visa is involved) who pays for it and what happens if the job ends all matter. Lay everything out plainly so the user can decide, and help them ask for more without it being awkward.

Reads `~/.claude/skill-config/profile.md` (current situation, location, work authorisation, how they rank pay). If the profile is missing, run the job-hunt skill's first-run setup (see `../SETUP.md`).

## 1. Gather the offer
Ask for the offer letter or email and read all of it, including the contract if there is one. Pull out, quoting the wording:
- Base salary, bonus, equity (type, amount, vesting, cliff), sign-on bonus.
- **Visa** (if they need sponsorship for this role): which visa, who pays the fees and legal costs, whether it covers a partner or family, length, path to permanent residence, and what happens if they leave or are let go.
- **Relocation:** amount, what it covers, and any clawback if they leave within a set time.
- Remote or hybrid policy, location, start date, probation, notice period, benefits (health, pension, leave), and anything unusual (non-compete, IP clause).
Flag anything missing that matters as a question to ask them.

## 2. What it's worth
Use the job-hunt skill's ranking method and any cost-of-living or visa notes in their tracker:
- Take-home after tax, with any expat tax break that applies, and say when it's an estimate.
- Monthly cost of living for them (the profile says what "comfortable" means) in that city, and what's left each month.
- Compare with their current job and any other offers in one table.
- If a visa is involved, check the salary threshold for that country is met, with the current figure and its source.
Cite sources for market pay (salary surveys, levels sites, the posting's range).

## 3. Decide what to ask for
Give a **target** (what to ask for), a **good outcome** and a **walk-away** number, each with a reason. Suggest what else to ask for if the salary won't move: a higher sign-on bonus, relocation, visa costs for family, a later start date, a salary review at six months, or remote days. Be honest when an offer is already strong, and don't push them to negotiate for the sake of it.

## 4. Draft the replies
Warm, direct and short, with no AI-sounding filler. Thank them, say they're excited, make one clear ask with the reason, and leave room for them. Also draft the acceptance or decline when they get there. Show each draft in a plain code block and wait; never send without their OK.

For "what are your salary expectations?" early in a process, give a range based on step 2 and a line they can use that doesn't undersell them.

## Afterwards
Update the role in the tracker with the offer and the outcome. If they accept, offer to log it in the work log (Recognition) and to update `profile.md` (new current role, what they're looking for).

This isn't legal or tax advice: say so in one line when a contract clause or tax question needs a professional.
