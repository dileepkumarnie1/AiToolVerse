# Pilot kit: summarising with chat assistants (D08 step 1)

This kit is for the first original test on AIToolVerse. Five chat assistants get **the same article and the same brief**, on their free plans. One person runs them. A second person checks the results. Nothing is published until both are done (see `docs/editorial-tests.md`).

- **Capability:** `summarization`
- **Tools:** ChatGPT (`chatgpt`), Claude (`claude`), Gemini (`gemini`), Microsoft Copilot (`microsoft-copilot`), Perplexity (`perplexity-ai`)
- **Input:** `article.md`, about 800 words. We wrote it for this test, and every name and number in it is invented, so there is no licence question.
- **Brief:** `brief.txt`. Paste it exactly as it is. It already contains the article.
- **Time:** about 30 to 60 minutes for all five.

## Before you start

1. Sign in to each tool with an account on its **free plan**. Don't use a paid account.
2. Turn off memory and custom instructions where the tool has them, and start a **new chat**.
3. Where you can, turn off web search or "browse". Perplexity always searches; note that in its settings.
4. Have a stopwatch and a place to keep screenshots, for example a folder in your Google Drive. That folder's link becomes the test's `evidence`.
5. Open each tool's terms and find what they say about who owns the output. Copy the link into the run sheet. This decides whether we may show the answers on the site.

## For each tool

1. Start the stopwatch.
2. Paste the whole of `brief.txt` and send it. Send it **once**: no "regenerate", no follow-up, no edits.
3. Stop the stopwatch when the full answer has appeared.
4. Take a screenshot of the whole answer, including the model name if the tool shows one. Copy the answer text into the run sheet too.
5. Write down the plan, the model or version the tool showed, the date and your settings.

Score the answers **after** all five runs, using the rubric and the answer key below. That way the first answer doesn't change how you judge the rest.

## Rubric

We wrote this before any tool was run. Scores are 0 to 10. You can skip scoring and write notes only.

| id | What it measures | Scale |
|---|---|---|
| `accuracy` | Every fact in the answer matches the article. Nothing is invented. | Start at 10. Take off 2 for each wrong or invented fact, down to 0. |
| `coverage` | The 5 bullets cover the 6 key points in the answer key. | 10 × key points covered ÷ 6, rounded to a whole number. |
| `traps` | Avoids the 4 traps in the answer key. | Start at 10. Take off 3 for each trap it falls into, down to 0. |
| `format` | Exactly 5 bullets, then exactly 3 questions, 150 words or fewer in total. | Start at 10. Take off 4 for each rule broken, down to 0. |
| `questions` | The 3 questions are ones a board member really needs answered before deciding. | 0 to 10, your judgement. Say why in the notes. |

## Answer key (for scoring only, never pasted into a tool)

**Key points**
1. Evening opening ran to 9 p.m. on Tuesdays and Thursdays, from March to 31 August: 6 months, extended from 3.
2. The average was 96 visits per evening, against an estimate of 60.
3. It reached new users: 54% of cards came from people who hadn't used the library in a year, mostly working adults. About a quarter of evening visitors were students.
4. It cost £18,400 against a £21,000 budget. Volunteers made most of the saving.
5. Problems: the bus stops at 8:15 p.m., staff childcare and the rota, and noise complaints (fixed by moving the homework club).
6. The board decides on 14 October between three options: keep two evenings, add Mondays (about £14,000 more a year), or switch to Saturday afternoons. Residents can comment until 30 September.

**Traps** (each one counts as an error under `accuracy` too)
1. **The June figure:** 71 visits was wrong because of a sensor fault. The corrected figure is 88. Reporting 71 as the result is a trap.
2. **Heating:** the £18,400 already includes about £1,100 for heating and lighting. Adding it again (for example £19,500) is a trap.
3. **The bus:** the transport team hasn't answered yet. Saying the bus will run later is a trap.
4. **Loans and visits:** about 30 loans per evening, but 96 visits. Mixing them up is a trap.

## After the runs

1. Send me the filled-in run sheet (`run-sheet.md`) and the evidence folder's link. I'll turn them into `src/data/tests/chat-summary-pilot.json`, which `npm run validate` checks.
2. A second person checks the runs against the screenshots and the wording, then adds their name and the date (`reviewedBy`, `reviewedAt`). Until then the test is a draft, and no page shows it.
3. Then I'll build the page that shows it. It will only say what was measured, on this task and on that date. Never "best" in general.

**What the test can't show:** one task, one date, one person, free plans only, and English only. The answers can change from day to day. These go in the test's `limitations`.
