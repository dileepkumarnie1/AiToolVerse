# Editorial tests (D08)

An editorial test runs several tools on **the same task with the same brief**, records exactly how, and publishes only what a person checked. It is the only place the site may say how tools performed. Vendor claims, scores from other sites and private samples are never presented as our own tests.

A test is one file, `src/data/tests/<slug>.json`. The schema is `editorialTestSchema` in `scripts/lib/editorial.mjs`, and `npm run validate` checks every file.

The first pilot is ready to run: `docs/tests/chat-summary-pilot/` has the article, the brief, the rubric with its answer key, and a run sheet.

## Before you start

- Pick one capability, for example `meeting-notes`. Every tool you test must be listed for it in the catalog.
- Pick 2 to 8 tools that people really compare. Use `src/data/rivals.json`.
- Write the task and the brief once. Every tool gets the same words.
- Use input you made yourself, or licensed input with its licence and source. Never use a customer's file, a private recording or a personal email.
- Write the rubric before you run anything: up to 8 criteria, each with its scale. Scores are optional. Plain notes are enough.

## For each run

Record these in the file:

- The plan you used (for example "Free" or "Pro").
- The model, app or API version, as the tool showed it.
- The date and the settings.
- Your minutes from brief to a usable result.
- What it cost, in minor units of the currency (0 on a free plan).
- Notes, and scores by rubric id if you score.

Keep the raw outputs and screenshots together, outside the repository if they are large, and link them in `evidence`.

## Before it is published

- Write `limitations`: what the test does not show (one task, one date, one person, free plans only…).
- Write `displayRights`: why we may show each output (our own input and screenshots; the tool's terms).
- A second person checks the runs against the evidence and the wording. They set `reviewedBy` and `reviewedAt`.

A file without `reviewedBy` is a draft. Validation accepts it, but no page may show it.

## What the site may say

- "In our test on <date>, with the <plan> plan…": yes.
- "Best", "fastest" or "most accurate" in general: no. Say what was measured, on which task and when.
- Numbers from a vendor: only as the vendor's claim, with its link, never as our result.
