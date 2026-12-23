// U08b: "My AI stack" on the dashboard. Pure (npm run test:stack), on top of D06's src/lib/costs.ts.
//
// - The stack itself (which tools) is a private collection (collections.ts), synced with the account.
// - Plan, seats, what the visitor really pays and when the plan started are private details kept only in this
//   browser (never in the account, a share link or a public page). They exist to work out totals and renewals.
// - A tool with no plan chosen is never counted as free: it is counted as "choose a plan", or "no checked price".
// - A cheaper option is a potential saving only: same currency, no regional plan, covers the tool's main job.
import { chargeOf, nextRenewal, overlaps, saving, totals, type Charge, type StackTool, type Totals } from './costs.ts';
import { isCurrent } from './offer.ts';
import type { Plan } from './types';

export const MAX_SEATS = 1000;
/** Up to 10 million in major units of a currency: a bound for a typed figure, not a price rule. */
const MAX_AMOUNT = 1_000_000_000;
const CURRENCY = /^[A-Z]{3}$/;
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

export interface PrivateDetail {
  /** planKey() of the chosen plan. */
  plan?: string;
  seats?: number;
  /** What the visitor really pays, in minor units, if they choose to say. It replaces the listed plan in their totals. */
  actual?: { amount: number; currency: string; period: 'month' | 'year' };
  /** When the plan started, YYYY-MM-DD, for the next renewal date. */
  startedOn?: string;
}
export type PrivateDetails = Record<string, PrivateDetail>;

/** A plan's identity within one offer: names repeat across currencies and regions (ChatGPT has two "Plus"). */
export const planKey = (p: Plan) => [p.name, p.currency, p.region ?? ''].join('|');

/** The plans a visitor can choose from: those of a current checked offer, in its own order. */
export function choosablePlans(offer: StackTool['offer'], today: string): Plan[] {
  if (!offer || !isCurrent(offer.checkedAt, today)) return [];
  return offer.plans ?? [];
}

/** Keeps only well-formed details for tools still in the stack; anything else is dropped on its own. */
export function readPrivate(raw: unknown, stack: string[]): PrivateDetails {
  const out: PrivateDetails = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const slug of stack) {
    const d = (raw as Record<string, unknown>)[slug];
    if (!d || typeof d !== 'object') continue;
    const r = d as Record<string, unknown>;
    const item: PrivateDetail = {};
    if (typeof r.plan === 'string' && r.plan.length <= 200) item.plan = r.plan;
    if (Number.isInteger(r.seats) && (r.seats as number) >= 1 && (r.seats as number) <= MAX_SEATS) item.seats = r.seats as number;
    const a = r.actual as Record<string, unknown> | undefined;
    if (
      a &&
      Number.isInteger(a.amount) &&
      (a.amount as number) >= 0 &&
      (a.amount as number) <= MAX_AMOUNT &&
      typeof a.currency === 'string' &&
      CURRENCY.test(a.currency) &&
      (a.period === 'month' || a.period === 'year')
    )
      item.actual = { amount: a.amount as number, currency: a.currency, period: a.period };
    if (typeof r.startedOn === 'string' && DATE.test(r.startedOn)) item.startedOn = r.startedOn;
    if (Object.keys(item).length) out[slug] = item;
  }
  return out;
}

/** Why a tool is not in the totals. */
export type Missing = 'choose-plan' | 'no-price' | 'usage';

export interface StackLine {
  slug: string;
  charge: Charge;
  /** Set when the tool adds nothing to the totals, and why. */
  missing?: Missing;
  /** The plan the figures come from, when one is chosen. */
  plan?: Plan;
  /** True when the visitor's own figure replaced the listed price. */
  own: boolean;
}

/** One line per tool: the visitor's own figure first, else the chosen plan of a current checked offer. */
export function stackLine(slug: string, tool: StackTool | undefined, detail: PrivateDetail | undefined, today: string): StackLine {
  const seats = detail?.seats ?? 1;
  if (detail?.actual) {
    const { amount, currency, period } = detail.actual;
    const charge: Charge =
      amount === 0
        ? { kind: 'free' }
        : { kind: 'recurring', currency, perCycle: amount, period, upfrontYearly: period === 'year', yearly: period === 'year' ? amount : amount * 12 };
    return { slug, charge, own: true };
  }
  const plans = choosablePlans(tool?.offer, today);
  if (!plans.length) {
    // A checked offer that says the tool is free needs no plan; anything else has no price we can use.
    if (tool?.offer && isCurrent(tool.offer.checkedAt, today) && tool.offer.access === 'free') return { slug, charge: { kind: 'free' }, own: false };
    return { slug, charge: { kind: 'unknown', why: tool?.offer ? 'stale' : 'no-offer' }, missing: 'no-price', own: false };
  }
  const plan = plans.find((p) => planKey(p) === detail?.plan);
  if (!plan) return { slug, charge: { kind: 'unknown', why: 'no-plan' }, missing: 'choose-plan', own: false };
  const charge = chargeOf(plan, seats);
  return { slug, charge, plan, own: false, missing: charge.kind === 'usage' ? 'usage' : undefined };
}

export interface StackSummary {
  lines: StackLine[];
  totals: Totals;
  missing: Record<Missing, string[]>;
  /** Tools whose main job is the same: a hint to look, never proof one can go. */
  overlaps: { capability: string; slugs: string[] }[];
}

/** "A and B", "A, B and C". */
export const listNames = (names: string[]) => (names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

export function summarize(stack: string[], tools: Map<string, StackTool>, details: PrivateDetails, today: string): StackSummary {
  const lines = stack.map((slug) => stackLine(slug, tools.get(slug), details[slug], today));
  const missing: Record<Missing, string[]> = { 'choose-plan': [], 'no-price': [], usage: [] };
  for (const l of lines) if (l.missing) missing[l.missing].push(l.slug);
  return {
    lines,
    totals: totals(lines.map((l) => l.charge)),
    missing,
    // Only each tool's main job counts: most tools list side jobs too, and those would flood the list.
    overlaps: overlaps(
      stack.map((slug) => ({ slug })),
      new Map([...tools].map(([slug, t]) => [slug, { ...t, capabilities: t.capabilities.slice(0, 1) }])),
    ),
  };
}

export interface Renewal {
  slug: string;
  on: string;
  amount: number;
  currency: string;
}

/** Renewals in the next `days` days, soonest first, for tools with a start date and a recurring charge. */
export function renewalsSoon(lines: StackLine[], details: PrivateDetails, today: string, days = 30): Renewal[] {
  const end = new Date(Date.parse(today) + days * 86_400_000).toISOString().slice(0, 10);
  const out: Renewal[] = [];
  for (const l of lines) {
    const start = details[l.slug]?.startedOn;
    if (!start || l.charge.kind !== 'recurring' || start > today) continue;
    const on = nextRenewal(start, l.charge.period, today);
    if (on <= end) out.push({ slug: l.slug, on, amount: l.charge.perCycle, currency: l.charge.currency });
  }
  return out.sort((a, b) => a.on.localeCompare(b.on));
}

export interface CheaperOption {
  slug: string;
  plan: Plan;
  /** A potential yearly saving in minor units of `currency`, never a promise. */
  yearly: number;
  currency: string;
}

/**
 * The paid plan of another tool that would cost least below the chosen plan, comparing only truly comparable
 * plans (costs.ts `saving`: same currency, unit, recurring) with no regional plans on either side, and only
 * when the other tool is listed for the current tool's main job. The visitor's own figure is not compared:
 * it may include discounts we cannot see.
 */
export function cheaperOption(line: StackLine, current: StackTool, candidates: StackTool[], today: string, seats = 1): CheaperOption | null {
  if (!line.plan || line.own || line.plan.region || line.charge.kind !== 'recurring') return null;
  const main = current.capabilities[0];
  let best: CheaperOption | null = null;
  for (const alt of candidates) {
    if (alt.slug === current.slug) continue;
    for (const p of choosablePlans(alt.offer, today)) {
      // A free plan is not offered as a like-for-like swap for a paid one: its limits rarely match.
      if (p.region || p.amount === 0) continue;
      const r = saving(line.plan, p, [main], alt.capabilities, seats);
      if (r.status !== 'saving' || r.yearly <= 0) continue;
      if (!best || r.yearly > best.yearly) best = { slug: alt.slug, plan: p, yearly: r.yearly, currency: r.currency };
    }
  }
  return best;
}

/**
 * Which tools are worth loading to look for a cheaper option: listed for the current tool's main job, with a
 * current checked lowest price in the same currency below the chosen plan's, most popular first. Only these
 * few are fetched; cheaperOption then checks their real plans.
 */
export function cheaperCandidates(
  line: StackLine,
  current: Pick<StackTool, 'slug' | 'capabilities'>,
  index: { slug: string; capabilities: string[]; popularity: number; facets?: { prices?: [number, string, 'month' | 'year'][]; checked?: string } }[],
  today: string,
  limit = 4,
): string[] {
  if (!line.plan || line.own || line.plan.region || line.charge.kind !== 'recurring') return [];
  const main = current.capabilities[0];
  const { currency } = line.charge;
  const monthly = (amount: number, period: 'month' | 'year') => (period === 'year' ? amount / 12 : amount);
  // The chosen plan's price for one person, a month: the same basis as the index's lowest prices.
  const chosen = monthly(line.plan.amount, line.plan.period === 'year' ? 'year' : 'month');
  return index
    .filter((t) => t.slug !== current.slug && t.capabilities.includes(main) && t.facets?.checked && isCurrent(t.facets.checked, today))
    .filter((t) => (t.facets?.prices ?? []).some(([amount, c, period]) => c === currency && amount > 0 && monthly(amount, period) < chosen))
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, limit)
    .map((t) => t.slug);
}
