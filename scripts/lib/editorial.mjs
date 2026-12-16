// D08 (part 1): the template for an original, repeatable test of several tools on the same task
// (src/data/tests/<slug>.json). docs/editorial-tests.md explains how to run one. Nothing here is
// published until a person has run the test, kept the evidence and signed it off (reviewedBy).
//
// The rules the schema enforces: the same brief for every tool, the exact plan, model or version and
// settings used, a written rubric that every score refers to, the time and cost of each run, the
// limitations, and permission to show the output. Scores are optional: a test may only describe results.
import { z } from 'zod';
import { checkedDate, httpsUrl } from './catalog.mjs';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = (max) => z.string().min(3).max(max).refine((s) => !/[<>]/.test(s), 'no < or >');

export const editorialTestSchema = z
  .object({
    slug,
    title: text(120),
    /** The capability tested; every tool must be listed for it. */
    capability: slug,
    /** The task, in the words given to every tool. */
    task: text(600),
    /** The exact brief or prompt every tool received. The same for all. */
    brief: text(4000),
    /** Where the input came from: our own, or licensed (with its licence). Never a private or customer sample. */
    input: z.object({ origin: z.enum(['original', 'licensed']), description: text(400), licence: z.string().max(200).optional(), source: httpsUrl.optional() }).strict()
      .refine((i) => i.origin === 'original' || (i.licence && i.source), { message: 'licensed input needs its licence and source' }),
    /** What each score means. Every score must name a criterion from here. */
    rubric: z.array(z.object({ id: slug, criterion: text(200), scale: text(200) }).strict()).min(1).max(8),
    runs: z
      .array(
        z
          .object({
            tool: slug,
            plan: text(80),
            /** Model, app or API version as the tool showed it. */
            version: text(120),
            date: checkedDate,
            settings: text(400),
            /** Minutes of a person's time, from brief to usable result. */
            minutes: z.number().positive().max(600),
            /** What the run cost, in minor units of the currency, or 0 on a free plan. */
            cost: z.object({ amount: z.number().int().min(0), currency: z.string().regex(/^[A-Z]{3}$/) }).strict(),
            /** Scores by rubric id; optional. Never a vendor's own figure. */
            scores: z.record(slug, z.number().min(0).max(10)).optional(),
            notes: text(1200),
          })
          .strict(),
      )
      .min(2)
      .max(8),
    limitations: text(1200),
    /** Permission to show each tool's output (its terms, or our own screenshots of our own input). */
    displayRights: text(400),
    /** Kept outside the repository when large; a link to the raw outputs and the notes. */
    evidence: httpsUrl,
    /** The person who checked the runs, the evidence and the wording. Unset means a draft: never published. */
    reviewedBy: z.string().min(2).max(80).optional(),
    reviewedAt: checkedDate.optional(),
  })
  .strict()
  .refine((t) => new Set(t.runs.map((r) => r.tool)).size === t.runs.length, { message: 'each tool runs once per test', path: ['runs'] })
  .refine((t) => t.runs.every((r) => Object.keys(r.scores ?? {}).every((k) => t.rubric.some((c) => c.id === k))), { message: 'every score must name a rubric criterion', path: ['runs'] })
  .refine((t) => !t.reviewedBy === !t.reviewedAt, { message: 'reviewedBy and reviewedAt go together', path: ['reviewedAt'] });
