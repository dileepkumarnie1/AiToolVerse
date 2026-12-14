// Dated change records for verified facts (src/data/changes.json): what changed on a tool, from what to what, when
// and where it was read. They keep superseded facts as history and feed later "what changed" pages and alerts.
//
// scripts/fact-changes.mjs proposes records by comparing tool files with an earlier commit; a person checks each
// one against its source, sets "reviewed": true (and "notify": false for a correction) before the pull request
// merges. validate-catalog.mjs refuses unreviewed records, so nothing is published unchecked.
import { z } from 'zod';
import { checkedDate, httpsUrl } from './catalog.mjs';

export const CHANGE_TYPES = ['price', 'plan', 'access', 'quota', 'trial', 'feature', 'status'];

const value = z.union([z.string().max(300), z.number(), z.boolean(), z.null()]);

export const changeSchema = z
  .object({
    /** Stable: slug, field and the check date of the new value. Re-running the comparison gives the same id. */
    id: z.string().regex(/^[a-z0-9-]+:[^@\s<>][^@<>]*@\d{4}-\d{2}-\d{2}$/).max(200),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    /** What changed, e.g. "pricing", "offer.access", "offer.plans[Plus|month|USD].amount", "facts.api". */
    field: z.string().min(3).max(120),
    type: z.enum(CHANGE_TYPES),
    from: value,
    to: value,
    /** The day the new value was read on its source (or the removal date). */
    date: checkedDate,
    source: httpsUrl.optional(),
    /** For a removal: the listed tool that took its place. */
    replacement: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).nullable().optional(),
    /** False for a correction of our own mistake (a typo, a misread price): recorded, but never announced. */
    notify: z.boolean(),
    /** Set to true by the person who checked the record against its source. */
    reviewed: z.boolean(),
  })
  .strict()
  .refine((c) => JSON.stringify(c.from) !== JSON.stringify(c.to), { message: 'from and to are the same: a recheck with no change is not a change', path: ['to'] })
  .refine((c) => c.type !== 'status' || c.source || c.replacement !== undefined, { message: 'a status change needs a source or a replacement', path: ['source'] });

const planKey = (p) => `${p.name}|${p.period}|${p.currency}${p.region ? `|${p.region}` : ''}`;
const record = (slug, field, type, from, to, date, source) => ({ id: `${slug}:${field}@${date}`, slug, field, type, from, to, date, ...(source ? { source } : {}), notify: true, reviewed: false });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Change records between two versions of one tool (either may be undefined: added or removed).
 * Only changes to something already published count: a fact checked for the first time is an import, not a change,
 * and a recheck that only moves checkedAt or source is not a change either.
 */
export function diffTool(before, after, { removed } = {}) {
  if (before && !after) {
    if (!removed) return [];
    return [{ ...record(before.slug, 'status', 'status', 'listed', 'removed', removed.removedAt), replacement: removed.replacement ?? null }];
  }
  if (!before || !after) return [];
  const out = [];
  const slug = after.slug;
  const offerDate = after.offer?.checkedAt;
  const offerSource = after.offer?.source;
  if (before.pricing !== after.pricing && before.offer && offerDate) out.push(record(slug, 'pricing', 'access', before.pricing, after.pricing, offerDate, offerSource));
  const a = before.offer;
  const b = after.offer;
  if (a && b) {
    if (a.access !== b.access) out.push(record(slug, 'offer.access', 'access', a.access, b.access, b.checkedAt, b.source));
    if (a.billing !== b.billing) out.push(record(slug, 'offer.billing', 'access', a.billing, b.billing, b.checkedAt, b.source));
    if ((a.freeLimits ?? null) !== (b.freeLimits ?? null) && a.freeLimits) out.push(record(slug, 'offer.freeLimits', 'quota', a.freeLimits, b.freeLimits ?? null, b.checkedAt, b.source));
    if (a.trial && !same(a.trial, b.trial ?? null)) out.push(record(slug, 'offer.trial', 'trial', a.trial.days, b.trial?.days ?? null, b.checkedAt, b.source));
    const oldPlans = new Map((a.plans ?? []).map((p) => [planKey(p), p]));
    const newPlans = new Map((b.plans ?? []).map((p) => [planKey(p), p]));
    for (const [key, p] of newPlans) {
      const old = oldPlans.get(key);
      if (old && old.amount !== p.amount) out.push(record(slug, `offer.plans[${key}].amount`, 'price', old.amount, p.amount, b.checkedAt, p.source ?? b.source));
    }
    // A plan is only "added" or "removed" when the offer listed plans before: the first list is an import.
    if (a.plans?.length) {
      for (const key of newPlans.keys()) if (!oldPlans.has(key)) out.push(record(slug, `offer.plans[${key}]`, 'plan', null, newPlans.get(key).amount, b.checkedAt, b.source));
      for (const key of oldPlans.keys()) if (!newPlans.has(key)) out.push(record(slug, `offer.plans[${key}]`, 'plan', oldPlans.get(key).amount, null, b.checkedAt, b.source));
    }
  }
  for (const [key, f] of Object.entries(after.facts ?? {})) {
    const old = before.facts?.[key];
    const from = old ? (Array.isArray(old.value) ? old.value.join(', ') : old.value) : undefined;
    const to = Array.isArray(f.value) ? f.value.join(', ') : f.value;
    if (old && from !== to) out.push(record(slug, `facts.${key}`, 'feature', from, to, f.checkedAt, f.source));
  }
  return out;
}

/** New records not already in the list (by id), so running the comparison twice adds nothing the second time. */
export const mergeChanges = (existing, proposed) => {
  const ids = new Set(existing.map((c) => c.id));
  const added = proposed.filter((c) => !ids.has(c.id) && ids.add(c.id));
  return { all: [...existing, ...added], added };
};
