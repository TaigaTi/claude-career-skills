# UX and service-pattern lens

What to look for beyond conformance. Accessibility asks "can everyone use this?";
this lens asks "will this work as a service?" Most findings here are `judgement`.
Say so, and name the pattern or the evidence the judgement rests on, so the designer
can disagree with something specific instead of with your taste.

Read the frames list first (`variables-and-frames.js`). Most UX findings in a design
file are about **what isn't there**, and you can only see what's missing once you know
what was drawn.

## Contents
1. Who the screens are for
2. States that must exist
3. Journey and flow
4. Design system and established patterns
5. Consistency across frames
6. Interaction and risk
7. Content inside the design
8. What not to raise

## 1. Who the screens are for

Decide this before judging anything, because the bar differs:

- **Public-facing** (citizen or customer services, forms): one thing per page, plain
  language, mobile first, nobody is trained, and anyone may be on a cheap phone with a
  bad connection. Service-standard and form patterns apply in full.
- **Staff-facing** (case management, admin tools): dense tables and multi-panel layouts are fine.
  Staff do the same task many times a day, so efficiency, scanning and bulk actions
  matter more. Desktop-first is acceptable if the brief says so, but 320px reflow (WCAG
  1.4.10) still applies.

If the brief or the designer's message doesn't say, infer it from the product and state your
assumption in the report.

## 2. States that must exist

For each screen or component in the journey, check whether these were designed. List
the missing ones as findings (owner: service, method: `structural`, because a missing
frame is observable), and make clear whether it blocks build or can be left to
"design-system default":

- **Validation errors**: an error summary at the top that links to each field, plus the
  inline message. The text says how to fix it, not just "invalid".
- **Empty**: no results, no cases yet, a filter that matches nothing. Say what to do next.
- **Loading / in progress**: uploads, searches, long saves. Say what is announced.
- **Success / confirmation**: what happened, any reference number, what happens next.
- **System error**: the service is down, a save failed, an email didn't send. Is there a
  way to recover?
- **Permissions**: what a user without access sees.
- **Long and unusual content**: long names, many items, a 0 or a 10,000, missing data.
- **Narrow widths**: is there a 320–375px design for public-facing screens? For staff screens,
  is there at least a note on how tables reflow?
- **Interaction states** (focus, hover, disabled, selected, error) on every control
  that's used: `component-states.js` lists what's missing per component.

## 3. Journey and flow

- Can someone get from the entry point to done using only what's drawn? Walk it frame
  by frame and name the step where it breaks.
- Back links and cancel paths: can you leave a dialog or step without losing work?
- Check-your-answers before submitting anything that matters, with a "Change" link per
  answer.
- Confirmation page: reference number, what happens next and when, and how to get help.
- Dead ends: a screen with no primary action, or a primary action that goes nowhere.
- Order: questions that rule people out (eligibility) come first.

## 4. Design system and established patterns

Prefer the established pattern unless there's evidence for a deviation. When a design
reinvents one, name the pattern and link its page:

- The team's own design system components and patterns (its docs site or repo, from the
  skill's config).
- GOV.UK Design System patterns (design-system.service.gov.uk/patterns) where the team's
  system has no equivalent yet. They're well researched for service journeys: question
  pages, check answers, confirmation pages, task list, addresses, dates, names, file
  upload.
- Open design decisions: check the design system repo for open decision or proposal
  issues before calling something a deviation. The team may already be deciding it.
  Skip this when the repo is `TBD` or `none`.

A deviation is not a finding by itself. It is a finding when it costs users something
(a custom date picker that can't be typed into) or costs the team something (a one-off
component that devs must build and maintain).

## 5. Consistency across frames

- The same action has the same label, position and style everywhere.
- The same data has the same format (dates, money, statuses, reference numbers).
- Status colours and tags mean the same thing on every screen.
- Proposal variants: if the file holds v1/v2/v3, review the one marked current, and only
  mention older ones briefly ("v3 already fixes it").

## 6. Interaction and risk

- Destructive or irreversible actions (delete, revoke, send to citizen) need a
  confirmation step that names what will happen. They should not be the default button.
- Dialogs: is there a visible close, and where does focus go when it opens and closes?
  Usually `needs-manual-test` unless there's a prototype.
- Bulk actions: is it clear what's selected and how many?
- Timeouts and saving: will work be lost if someone walks away?
- Things the user can't see the result of: emails sent, statuses changed. Is there
  feedback?

## 7. Content inside the design

Light touch: this isn't a content review. Flag only what affects use:

- Buttons say what they do as a verb ("Save note", not "OK" or "Submit").
- Headings and labels match the words users use, not internal jargon or acronyms.
- Error messages say how to fix the problem.
- Placeholder text isn't doing a label's job.

For a full copy review, suggest a content or plain-language review rather than doing
it here.

## 8. What not to raise

- Visual taste (spacing you'd have done differently, a colour you don't like) unless it
  breaks a pattern, a token or accessibility.
- Things the designer flagged as open in a note or annotation. Acknowledge them under
  "Open questions" instead.
- Production concerns that belong to the developers (API shape, performance).
- Anything already covered by the accessibility lens. One finding, one home.
