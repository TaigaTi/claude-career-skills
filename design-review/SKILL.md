---
name: design-review
description: Review a colleague's design (a Figma file or node, a prototype artifact or URL, or both) for accessibility and UX/service patterns, then hand the user a full numbered report in a Claude Doc (one tab per review round) and a short Slack reply to paste to the designer. It handles first reviews and re-reviews: on a re-review it checks every change the designer says they made against the file, keeps finding numbers, and lists what's fixed. Use this whenever the user pastes a designer's Slack message asking for a review ("please review designs again", "changes made: …"), shares a Figma link or prototype and says review, check or look over, says "run another review", "re-review <name>'s designs", "design review", "design crit" or "is this ready for dev", or invokes /design-review, even if they only say "review this". Not for reviewing code PRs.
---

# design-review

The user reviews designs for teammates before the work goes to developers or stakeholders. A review is only useful if the designer can act on it without a meeting: every finding says where it is, how it was checked, and what to change. On a second round, the designer has to be able to see what they fixed and what's left. This skill does the whole round, from reading the file to drafting the Slack reply, without the user typing a dozen prompts.

Request: $ARGUMENTS

## First run

Config: `~/.claude/skill-config/design-review/config.md`. Follow `../SETUP.md`, with one difference: every setting is optional, so don't ask anything up front. Create the file from `templates/config.md` the first time a step needs a setting, ask for it then, and save the answer. `TBD` means not answered yet; `none` means the team has no design system repo or docs, so don't ask again.

- **Design system repo** (`<owner/repo>`) and **docs** (`<url or repo path>`): asked together in Step 3.
- **Issue boards** (`<repo> → <org project number>`, or just `<repo>` when it has no board; one line per repo): asked in Step 7.

## Hard rules

These come from things that have gone wrong before:

- **Read-only on everything that isn't yours.** Never write to the designer's Figma file (start every `use_figma` description with "Read-only:"), edit their prototype, or comment in Figma. Their file is their work in progress.
- **Never send anything.** Draft the Slack reply. The user posts it. Same for GitHub issues: offer, show the titles, and wait for a yes and a repo.
- **Figma renders aren't proof.** `get_screenshot` has drawn a 10%-opacity token fill as solid white. Use screenshots for layout and flow, never for colour, opacity, shadows or blends. Read those values from the node through the plugin API. If something only shows up in a render, ask the user to check it in the Figma app before reporting it.
- **No scores.** "92% accessible" invites treating the other 8% as fine.
- **Don't guess the designer's pronouns.** Use their name or "they".

## Step 0: Task tracker (optional, at the start)

If the user has a `todo` skill or another task-tracker convention, follow it: find the review task, move it to Doing for today, or add one (`<Area> – review <Name>'s <what> design`, P2 because a review blocks a teammate) and say that you added it. If there's no tracker, or a call fails, skip this and Step 8, and say so in one line.

## Step 1: Gather what's being reviewed

Work out these before reading anything:

- **Designer:** name, and their first name for the reply.
- **The design:** a Figma URL (parse `fileKey` and `node-id`, swapping `-` for `:`), a prototype (a claude.ai artifact link, a URL, or a file name), or both.
- **What they asked for:** a first look, or a re-review after changes? If they listed changes, copy each one into a **claims list**. Every claim gets verified in Step 4.
- **Whether this is a re-review:** look in `~/.claude/skill-config/design-review/reviews.json` (see "State" below) for this file key and node. If it's there, read the latest tab of its doc so you have the previous findings and their numbers.

When a link is missing, look before asking:
- `reviews.json`, then the user's memory files, then earlier sessions: `grep -rl "<node id or product name>" ~/.claude/projects/*/*.jsonl`.
- **Prototypes:** search the user's shared artifacts (designers often share them), then Google Drive for the file name. If the prototype still can't be found, don't block the review. Review the Figma file, put the prototype under **Not covered** with where you looked, and ask for the link in the Slack reply.

Only ask the user when the design itself (not the prototype) can't be found.

## Step 2: Read the design

**Figma.** Load the tools (`ToolSearch` → `select:mcp__claude_ai_Figma__create_session,mcp__claude_ai_Figma__use_figma,mcp__claude_ai_Figma__get_screenshot,mcp__claude_ai_Figma__get_metadata`). Call `create_session` with the file key and a read-only description, then run the bundled scripts through `use_figma`. Paste each file's contents as `code`, replacing `__NODE_ID__`:

| Script | Gives you |
|---|---|
| `scripts/figma/variables-and-frames.js` | Every frame with its size (which states and widths were designed), local and file-bound library colour variables by mode (aliases followed to a colour or marked unresolved), and designer notes and annotations |
| `scripts/figma/text-contrast.js` | Solid-background contrast failures grouped with sample node IDs. The `checkByHand` list gives node IDs and “background not solid, check by hand” for unsupported or unknown backgrounds, excluded from ratios and `textLayersChecked` |
| `scripts/figma/component-states.js` | Each component used, how often, which interaction states its set defines, which expected states are missing, and frames that look like detached components |

Write your own read-only `use_figma` call for anything else, such as gaps between chart segments or what a particular variant's ring is bound to. Use `get_screenshot` on a few key frames so you can follow the journey visually. If the Figma connection fails partway through, say which checks didn't run and list them under **Not covered**.

**Prototype.**
- **Artifact:** read it and pull out the exact CSS behind what you're checking (for example, quote every `:focus-visible` rule). Grep the saved HTML for the hex values the designer claimed.
- **Live URL:** run axe (`npx @axe-core/cli <url>`) and walk the focus order with Playwright or by hand. If an `accessibility-review` skill is installed, use its scripts instead.

## Step 3: Review through two lenses

**Accessibility (WCAG 2.2 AA).** Give every finding:
- a **number**, kept across rounds;
- a **method tag**: `automated` (a tool reported it; name the tool and rule), `computed` (calculated from real values, such as a contrast ratio), `structural` (directly observable in the file or markup; quote it), `judgement` (your reasoning about likely impact; say so) or `needs-manual-test` (only a person with the real assistive technology can settle it);
- an **owner**: `service` (the designer fixes it) or `design system` (the shared component or token is wrong);
- a **severity band**: *blocks a task*, *degrades the experience*, or *minor*.

Confirm every contrast ratio with `scripts/contrast.mjs` before reporting it, and quote the command and the result (`node scripts/contrast.mjs "#767676" "#ffffff" --size 14`). Report a colour problem once, at the **variable**, with a count of the layers it affects ("15 layers across 7 frames"), because changing the variable is the fix.

**Design system settings.** The design-system check below and the pattern links in the UX lens use the repo and docs from the config. When the UX lens starts, or a design-system finding needs the issue search, and either setting is `TBD`, ask once whether the team has a design system and for whichever of its repo and docs are still `TBD`, then save the answers. Save `none` for a repo or docs the user says the team doesn't have; a skipped or unsure answer stays `TBD`. While the repo is `TBD` or `none`, skip every search of it.

**UX and service patterns.** Read `references/ux-service-patterns.md`. Decide first whether the screens are public-facing or staff-facing, because the bar is different. Most findings here are about what's missing: states that weren't designed, journeys that dead-end, and patterns reinvented without a reason. Tag them `structural` (a missing frame is observable) or `judgement`, and name the pattern or evidence behind each judgement.

**Known design-system problems.** When a finding traces back to the design system (the focus ring's own contrast, a core token), search the design system repo for an existing issue before writing it up: `gh api "search/issues?q=repo:<owner/repo>+<words>"`. If there's no repo (`TBD` or `none`), skip the search and report it as owner `design system` without a link. Otherwise report it under **Already handled correctly** or as owner `design system` with the issue linked. The designer shouldn't work around a design-system defect, and telling them to wastes their time.

**One finding, one home.** If something is both an accessibility failure and a UX gap, report it once, under accessibility, and mention the UX side in its fix.

## Step 4: On a re-review, check every claim

Go through the claims list from Step 1. Give each claim a verdict and the evidence behind it:

- **Verified:** what you saw, with node IDs or variable names.
- **Partly:** what's there and what isn't.
- **Not found:** where you looked. Quote the designer's wording so the gap is clear ("<Name> says the prototype has the field ring; Figma has no Focus variant for any field").
- **Figma and prototype disagree:** say which one does what. Don't guess which is right.

Then go through the previous round's findings. Keep their numbers. Mark each one `fixed`, `still present` or `narrowed`. Add new findings at the end with new numbers. List fixes the designer *didn't* mention under **Fixed since last review** too: they're good news, and they show you checked.

## Step 5: Write the Claude Doc

There's **one doc per design**, titled `<Product> <design name> – design review`, with **one tab per round**: `Round <n> – <d Mon yyyy>`. Older rounds stay untouched, so the history shows how the design moved.

Load the docs skill (if one is available) before your first docs call, and follow what the docs connector says to read (its index topic, plus tabs when adding a round). Take the call shapes from the connector, not from memory. If there's no docs connector, write the report as a Markdown file and say where it is.

- **First review:** create the doc with the Round 1 tab, open it for the user, and save its URL to `reviews.json`.
- **Re-review:** add the new round's tab, ordered so the newest tab comes first, and update `reviews.json`.

**Tab layout:**

```
# Round <n> – <date>: <Product> <design name>

Designer: <Name> · Reviewer: <user's name> · Figma: <link to node> · Prototype: <link or "not found">
Scope: <frames or flows covered>
Evidence: <what was read: N text layers, variables, components, prototype CSS…>
Not covered: <what couldn't be checked and why; manual AT testing; missing prototype>
Findings: <n> blocking · <n> degrading · <n> minor · <n> UX · <n> need manual testing

## Summary
<Two or three sentences: does anything stop a task, and what's the one change that fixes the most?>

## Changes checked            (re-reviews only)
<One line per claim: ✓ / partly / ✗, the claim in short, and the evidence>

## Fixed since last review    (re-reviews only)

## Blocks a task
## Degrades the experience
<Per finding: "### <n> · <title>", then the line "SC x.x.x · method · owner · status",
then Where (node IDs, variable names, counts), What (values, commands, results), Fix.>

## Minor
<One line each>

## UX and service patterns
<Same numbering sequence. Per finding: what's missing or off, which pattern or evidence, and the suggested fix>

## Already handled correctly
<Three or four near-misses at most, including design-system issues that are already known, with links>

## Needs manual testing
<One line each: the check, and the AT or build it needs>

## Open questions for the designer
<Things only the designer or the product owner can answer. Annotations they already flagged go here, not in findings>
```

Write in plain English. The designer reads this, not an auditor. Explain jargon once ("SC 1.4.3, text contrast") and lead with what to change.

## Step 6: Draft the Slack reply

The user pastes this in reply to the designer's message. Match how the user writes to colleagues: friendly, direct, and short. Put it in a plain fenced code block (```` ``` ```` with no language), never a `>` blockquote, which copies a `▎` bar onto every line.

```
Hey <first name>, <one line on the result, e.g. "most of it's sorted, two things left">.

Fixed: <short list or one line>

Still to do:
1. <bold-worthy title in plain words> – <one-line fix>
2. …

<Anything that needs their answer, e.g. "Is the top nav a set of tabs or links? Figma and the prototype disagree.">

Full review: <doc link>
```

Keep the numbers the same as in the doc. Leave out manual-testing items and anything owned by the design system unless the designer has to act on it. Cap it at roughly 6 to 10 lines. For a first review, drop "Fixed" and start with the overall verdict instead ("nothing blocks a task, but…").

## Step 7: Offer follow-ups

After the doc and the reply, offer in one or two lines, and wait for a yes before acting:

- **File issues** for findings that should outlive the conversation. Split them by owner (service repo vs design system repo), read the repo's labels first, search for duplicates, and file one issue per fix. Carry the criterion, method tag and evidence across. Don't file `needs-manual-test` items as defects. Offer the repos and boards from the config's issue boards as the default. If that's `TBD`, ask for them after the user says yes, and save the answer. If the repo uses a project board, add each issue with `gh project item-add` (`gh issue create --project` fails in some orgs).
- **Re-review later**, once the designer replies.

## Step 8: Task tracker (optional, at the end)

- **Findings are left for the designer:** move the task to **Blocked**, remove its date, and comment `<date>: round <n> sent. Waiting on <Name> to update designs (<numbers still open>).` This assumes the user posts the reply. If they say they won't, move it back to Doing.
- **Nothing left:** say the design is ready for build, and ask whether to complete the task. Complete it only once the user confirms.

End the report with one tracker line: what moved and where it went, or why nothing did.

## State

`~/.claude/skill-config/design-review/reviews.json` maps each design to its review history, so re-reviews find the last round without searching. It lives outside the skill folder because it is personal data:

```json
{
  "<fileKey>:<nodeId>": {
    "product": "<Product> v2",
    "designer": "<Name>",
    "figma": "https://www.figma.com/design/<fileKey>/...?node-id=<node-id>",
    "prototype": "https://claude.ai/artifact/...",
    "doc": "https://claude.ai/...",
    "rounds": [{"n": 1, "date": "2026-11-04", "open": [1, 2, 3, 4]}]
  }
}
```

Create it on first use. Update it after writing each round's tab. If a doc URL in it no longer opens, ask before creating a new doc.

## Final reply in the terminal

Keep it short, because the doc holds the detail:
1. The headline: blocking / degrading / minor / UX counts, and what changed since the last round.
2. The doc link, written out in full.
3. The Slack reply in its code block.
4. The follow-up offer (Step 7).
5. The tracker line, if Step 0 ran.
