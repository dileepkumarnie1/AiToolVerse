// D06 (part 1 and 2): reliable costs and stacks. Pure and free of catalog imports, so
// scripts/costs-test.mjs runs it directly. Data only: U07/U08 decide the wording.
//
// Rules (docs/BUILD-PLAN.md, D06):
// - Money is integer minor units. Rounding happens only for display (roundForDisplay), never in totals.
// - Currencies are never combined or converted: totals come grouped by currency.
// - One-time and usage charges are never turned into subscriptions; unknown is never free.
// - Every total says how many items it could not price.
// - A saving needs the same currency, region, billing unit, usage unit and full capability coverage.
// - Private costs (what someone actually pays) stay out of everything public.
import { isCurrent } from './offer.ts';
import type { Offer, Plan, Platform, Pricing } from './types';

export interface Money {
  /** Minor units (cents for USD). */
  amount: number;
  currency: string;
}

/** What one chosen plan costs, by kind. Only "recurring" has a period. */
export type Charge =
  | { kind: 'free' }
  | { kind: 'recurring'; currency: string; perCycle: number; period: 'month' | 'year'; upfrontYearly: boolean; yearly: number }
  | { kind: 'once'; currency: string; amount: number }
  | { kind: 'usage'; currency: string; rate: number; usageUnit?: string }
  | { kind: 'unknown'; why: 'no-offer' | 'stale' | 'no-plan' | 'plan-not-found' | 'bad-quantity' };

const isWhole = (n: number) => Number.isInteger(n) && n >= 1;

/**
 * The charge for `quantity` seats (or units) of a plan. A monthly price with a yearly commitment is billed
 * upfront for the year (12 × the monthly price), as the vendors we list say "billed yearly".
 * Team plans are priced per team, so quantity does not multiply them.
 */
export function chargeOf(plan: Plan, quantity = 1): Charge {
  if (!isWhole(quantity)) return { kind: 'unknown', why: 'bad-quantity' };
  if (plan.amount === 0) return { kind: 'free' };
  const n = plan.unit === 'team' ? 1 : quantity;
  if (plan.period === 'once') return { kind: 'once', currency: plan.currency, amount: plan.amount * n };
  if (plan.period === 'usage' || plan.unit === 'usage') return { kind: 'usage', currency: plan.currency, rate: plan.amount, usageUnit: plan.usageUnit };
  if (plan.period === 'year') return { kind: 'recurring', currency: plan.currency, perCycle: plan.amount * n, period: 'year', upfrontYearly: true, yearly: plan.amount * n };
  if (plan.annualCommitment)
    return { kind: 'recurring', currency: plan.currency, perCycle: plan.amount * n * 12, period: 'year', upfrontYearly: true, yearly: plan.amount * n * 12 };
  return { kind: 'recurring', currency: plan.currency, perCycle: plan.amount * n, period: 'month', upfrontYearly: false, yearly: plan.amount * n * 12 };
}

/** The charge for a named plan of a tool's offer, or why it is unknown. Stale offers back no price (H05). */
export function chargeFor(offer: Offer | undefined, planName: string | undefined, quantity: number, today: string): Charge {
  if (!offer) return { kind: 'unknown', why: 'no-offer' };
  if (!isCurrent(offer.checkedAt, today)) return { kind: 'unknown', why: 'stale' };
  if (!planName) return offer.access === 'free' ? { kind: 'free' } : { kind: 'unknown', why: 'no-plan' };
  const plan = offer.plans?.find((p) => p.name === planName);
  return plan ? chargeOf(plan, quantity) : { kind: 'unknown', why: 'plan-not-found' };
}

/** A monthly equivalent as an exact fraction of minor units: yearly / 12. Round it only to show it. */
export const monthlyEquivalent = (c: Extract<Charge, { kind: 'recurring' }>) => c.yearly / 12;

/** Explicit display rounding, half away from zero, to whole minor units. */
export const roundForDisplay = (minor: number) => Math.sign(minor) * Math.round(Math.abs(minor));

/** Totals for one currency. Every figure is in minor units of that currency. */
export interface CurrencyTotal {
  currency: string;
  /** What is charged every month (month-to-month plans only). */
  monthly: number;
  /** All recurring charges over a year: month × 12 plus yearly and committed plans. */
  yearly: number;
  /** Paid at the start: one month of each monthly plan plus each yearly or committed plan in full. */
  dueAtStart: number;
  /** One-time charges, kept apart from subscriptions. */
  once: number;
  /** Usage-priced items: counted, never summed into a subscription. */
  usageItems: number;
}

export interface Totals {
  byCurrency: CurrencyTotal[];
  free: number;
  /** Items with no usable price (no offer, stale, no or unknown plan). Never counted as free. */
  missing: number;
}

/** Group charges by currency. Nothing is converted and nothing unknown is treated as free. */
export function totals(charges: Charge[]): Totals {
  const map = new Map<string, CurrencyTotal>();
  const of = (currency: string) => {
    if (!map.has(currency)) map.set(currency, { currency, monthly: 0, yearly: 0, dueAtStart: 0, once: 0, usageItems: 0 });
    return map.get(currency)!;
  };
  let free = 0;
  let missing = 0;
  for (const c of charges) {
    if (c.kind === 'free') free++;
    else if (c.kind === 'unknown') missing++;
    else if (c.kind === 'once') {
      of(c.currency).once += c.amount;
      of(c.currency).dueAtStart += c.amount;
    } else if (c.kind === 'usage') of(c.currency).usageItems++;
    else {
      const t = of(c.currency);
      t.yearly += c.yearly;
      t.dueAtStart += c.perCycle;
      if (c.period === 'month') t.monthly += c.perCycle;
    }
  }
  return { byCurrency: [...map.values()].sort((a, b) => a.currency.localeCompare(b.currency)), free, missing };
}

// ---------- renewal dates ----------

const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

/** start + n months, clamped to the month's last day (31 Jan + 1 month = 28 or 29 Feb). Dates are YYYY-MM-DD. */
export function addMonths(date: string, n: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = total % 12;
  const nd = Math.min(d, daysIn(ny, nm));
  return `${String(ny).padStart(4, '0')}-${String(nm + 1).padStart(2, '0')}-${String(nd).padStart(2, '0')}`;
}

/**
 * The first renewal on or after `today` for a plan that started on `start`. Each renewal is counted from
 * the start date, so a 31 Jan start renews 28/29 Feb, then 31 Mar (the day is never lost).
 */
export function nextRenewal(start: string, period: 'month' | 'year', today: string): string {
  const step = period === 'month' ? 1 : 12;
  let n = 1;
  let next = addMonths(start, step);
  while (next < today) next = addMonths(start, step * ++n);
  return next;
}

// ---------- savings ----------

export type SavingResult =
  | { status: 'saving'; currency: string; yearly: number }
  | { status: 'not-comparable'; why: 'currency' | 'region' | 'unit' | 'usage-unit' | 'not-recurring' | 'coverage' | 'unknown' };

/**
 * The yearly saving of switching from plan `from` to plan `to`, only when the two are truly comparable:
 * same currency, region, billing unit and usage unit, both recurring, and `to` covering every capability
 * `from` is used for (`required`, checked against `toCapabilities`). A negative saving is a higher cost.
 */
export function saving(from: Plan, to: Plan, required: string[], toCapabilities: string[], quantity = 1): SavingResult {
  if (from.currency !== to.currency) return { status: 'not-comparable', why: 'currency' };
  if ((from.region ?? '') !== (to.region ?? '')) return { status: 'not-comparable', why: 'region' };
  if (from.unit !== to.unit) return { status: 'not-comparable', why: 'unit' };
  if ((from.usageUnit ?? '') !== (to.usageUnit ?? '')) return { status: 'not-comparable', why: 'usage-unit' };
  if (!required.every((c) => toCapabilities.includes(c))) return { status: 'not-comparable', why: 'coverage' };
  const a = chargeOf(from, quantity);
  const b = chargeOf(to, quantity);
  const yearly = (c: Charge) => (c.kind === 'recurring' ? c.yearly : c.kind === 'free' ? 0 : undefined);
  const ya = yearly(a);
  const yb = yearly(b);
  if (a.kind === 'unknown' || b.kind === 'unknown') return { status: 'not-comparable', why: 'unknown' };
  if (ya === undefined || yb === undefined) return { status: 'not-comparable', why: 'not-recurring' };
  return { status: 'saving', currency: from.currency, yearly: ya - yb };
}

// ---------- stacks ----------

/** A tool the visitor uses. `actual` and `renewsOn` are private: they never reach a share link or public page. */
export interface StackItem {
  slug: string;
  plan?: string;
  quantity?: number;
  /** What the visitor really pays, if they choose to say. Overrides the listed plan in their own totals. */
  actual?: { amount: number; currency: string; period: 'month' | 'year' };
  /** When the plan started, YYYY-MM-DD, for renewal reminders. */
  startedOn?: string;
}

export interface StackTool {
  slug: string;
  capabilities: string[];
  pricing: Pricing;
  offer?: Offer;
  openSource?: boolean;
  platforms?: Platform[];
}

/** Unique tools, first entry kept; later repeats are reported, not merged. */
export function uniqueStack(items: StackItem[]): { items: StackItem[]; repeated: string[] } {
  const seen = new Set<string>();
  const out: StackItem[] = [];
  const repeated: string[] = [];
  for (const it of items) {
    if (seen.has(it.slug)) repeated.push(it.slug);
    else {
      seen.add(it.slug);
      out.push(it);
    }
  }
  return { items: out, repeated };
}

/** The charge an item adds to its owner's private totals: their own figure first, else the listed plan. */
export function itemCharge(item: StackItem, tool: StackTool | undefined, today: string): Charge {
  if (item.actual) {
    const { amount, currency, period } = item.actual;
    if (!Number.isInteger(amount) || amount < 0) return { kind: 'unknown', why: 'bad-quantity' };
    if (amount === 0) return { kind: 'free' };
    return { kind: 'recurring', currency, perCycle: amount, period, upfrontYearly: period === 'year', yearly: period === 'year' ? amount : amount * 12 };
  }
  if (!tool) return { kind: 'unknown', why: 'no-offer' };
  return chargeFor(tool.offer, item.plan, item.quantity ?? 1, today);
}

/** Totals for a whole stack, in the owner's view (private figures included). */
export function stackTotals(items: StackItem[], tools: Map<string, StackTool>, today: string): Totals & { repeated: string[] } {
  const { items: unique, repeated } = uniqueStack(items);
  return { ...totals(unique.map((it) => itemCharge(it, tools.get(it.slug), today))), repeated };
}

/**
 * Capabilities two or more tools in the stack are listed for. An overlap is a hint to look, never proof
 * that a subscription can be cancelled: plans, limits and quality differ.
 */
export function overlaps(items: StackItem[], tools: Map<string, StackTool>): { capability: string; slugs: string[] }[] {
  const by = new Map<string, string[]>();
  for (const it of uniqueStack(items).items)
    for (const c of tools.get(it.slug)?.capabilities ?? []) by.set(c, [...(by.get(c) ?? []), it.slug]);
  return [...by.entries()].filter(([, s]) => s.length > 1).map(([capability, slugs]) => ({ capability, slugs }));
}

export interface Constraints {
  /** Free to start: pricing free or freemium. */
  freeToStart?: boolean;
  openSource?: boolean;
  /** Every listed platform must be supported (verified facts only). */
  platforms?: Platform[];
}

export interface Alternative {
  slug: string;
  /** Capabilities the current tool is listed for that the alternative is not (not proof it lacks them). */
  losses: string[];
  /** Constraints that could not be checked for this alternative. */
  unknowns: ('platforms' | 'open-source')[];
}

/**
 * Tools that cover every required capability and meet every hard constraint. A constraint that can't be
 * checked is listed under `unknowns`, never assumed met; a known failure removes the tool.
 */
export function stackAlternatives(current: StackTool, required: string[], constraints: Constraints, candidates: StackTool[]): Alternative[] {
  const out: Alternative[] = [];
  for (const t of candidates) {
    if (t.slug === current.slug) continue;
    if (!required.every((c) => t.capabilities.includes(c))) continue;
    if (constraints.freeToStart && t.pricing === 'paid') continue;
    const unknowns: Alternative['unknowns'] = [];
    if (constraints.openSource) {
      if (t.openSource === false) continue;
      if (t.openSource === undefined) unknowns.push('open-source');
    }
    if (constraints.platforms?.length) {
      if (!t.platforms) unknowns.push('platforms');
      else if (!constraints.platforms.every((p) => t.platforms!.includes(p))) continue;
    }
    out.push({ slug: t.slug, losses: current.capabilities.filter((c) => !t.capabilities.includes(c)), unknowns });
  }
  // Fewest losses and unknowns first; ties keep the candidates' given order.
  return out.map((a, i) => ({ a, i })).sort((x, y) => x.a.losses.length + x.a.unknowns.length - (y.a.losses.length + y.a.unknowns.length) || x.i - y.i).map((x) => x.a);
}
