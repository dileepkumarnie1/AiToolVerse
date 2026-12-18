// D16: verified free-plan lists. Pure (scripts/free-test.mjs runs it) and free of catalog imports.
//
// A tool is listed only when its offer is current (FRESH_DAYS, owner decision H05) and its checked access is
// "free" or "free-plan". A missing, stale, trial-only, credits-only, paid or unknown offer is left out, never
// counted as free. Order: fit first (the job is the tool's main job), then evidence (the free limits are
// stated), then the newer check; popularity only breaks ties, as /about/ says. Below the minimum the list
// says so, so no thin page is published.
import { budgetPlans, isCurrent } from './offer.ts';
import type { Offer, Plan, Pricing } from './types';

/** Fewer verified tools than this: no list page. */
export const FREE_LIST_MIN = 5;

export interface FreeCandidate {
  slug: string;
  capabilities: string[];
  pricing: Pricing;
  popularity: number;
  offer?: Offer;
}

export interface FreeEntry {
  slug: string;
  access: 'free' | 'free-plan';
  /** The job asked for is the tool's main (first) capability. */
  mainJob: boolean;
  freeLimits?: string;
  /** The cheapest current per-person plan, if the tool has paid plans. */
  paidFrom?: Plan;
  checkedAt: string;
  source: string;
}

export type FreeList =
  | { status: 'ok'; entries: FreeEntry[] }
  | { status: 'not-enough'; entries: FreeEntry[]; min: number };

const perMonth = (p: Plan) => (p.period === 'year' ? p.amount / 12 : p.amount);

/** The cheapest current per-person plan, ignoring regional prices. */
export function paidFrom(offer: Offer | undefined, today: string): Plan | undefined {
  const plans = budgetPlans(offer, today).filter((p) => !p.region);
  return plans.length ? plans.reduce((a, b) => (perMonth(b) < perMonth(a) ? b : a)) : undefined;
}

/**
 * Tools with a current, checked free or free-plan offer for any of `capabilities` (one capability, or every
 * capability of a category). With `mainOnly`, only tools whose main job is one of them (a category's own tools).
 */
export function freeList(
  tools: FreeCandidate[],
  capabilities: string[],
  today: string,
  options: { mainOnly?: boolean; min?: number } = {},
): FreeList {
  const wanted = new Set(capabilities);
  const min = options.min ?? FREE_LIST_MIN;
  const rows: (FreeEntry & { popularity: number })[] = [];
  for (const t of tools) {
    const mainJob = wanted.has(t.capabilities[0]);
    if (options.mainOnly ? !mainJob : !t.capabilities.some((c) => wanted.has(c))) continue;
    const o = t.offer;
    if (!o || !isCurrent(o.checkedAt, today)) continue;
    if (o.access !== 'free' && o.access !== 'free-plan') continue;
    rows.push({
      slug: t.slug,
      access: o.access,
      mainJob,
      ...(o.freeLimits ? { freeLimits: o.freeLimits } : {}),
      ...(paidFrom(o, today) ? { paidFrom: paidFrom(o, today) } : {}),
      checkedAt: o.checkedAt,
      source: o.source,
      popularity: t.popularity,
    });
  }
  rows.sort(
    (a, b) =>
      Number(b.mainJob) - Number(a.mainJob) ||
      Number(!!b.freeLimits || b.access === 'free') - Number(!!a.freeLimits || a.access === 'free') ||
      b.checkedAt.localeCompare(a.checkedAt) ||
      b.popularity - a.popularity ||
      a.slug.localeCompare(b.slug),
  );
  const entries = rows.map(({ popularity: _p, ...e }) => e);
  return entries.length >= min ? { status: 'ok', entries } : { status: 'not-enough', entries, min };
}
