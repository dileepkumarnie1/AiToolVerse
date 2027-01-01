// Derived views of a tool's verified facts (offer, facts). Pure and free of catalog imports, so
// scripts/catalog-test.mjs can run it directly.
import type { Offer, Plan, Tool, ToolFacets } from './types';

/**
 * Owner decision H05 (16 Dec 2026): a checked offer (access, trial, prices) counts as current for 60 days.
 * Older checks are shown with their date but never back a "current" label, a budget claim or a saving.
 */
export const FRESH_DAYS = 60;

/** Whole days from a check date to `today` (both YYYY-MM-DD or ISO). */
export const daysSince = (checkedAt: string, today: string) => Math.floor((Date.parse(today) - Date.parse(checkedAt)) / 86_400_000);

/** True when a check is at most FRESH_DAYS old on `today`. Missing or unreadable dates are never current. */
export function isCurrent(checkedAt: string | undefined, today: string): boolean {
  if (!checkedAt) return false;
  const days = daysSince(checkedAt, today);
  return Number.isFinite(days) && days >= 0 && days <= FRESH_DAYS;
}

/** Today as YYYY-MM-DD (UTC). */
export const today = () => new Date().toISOString().slice(0, 10);
/**
 * The date a page's prices are judged on. In the browser it is the page's build date (<html data-built>), so an
 * island that renders again in the browser says the same as the HTML around it, even when an offer passed its
 * 60 days since the build. On the server it is today, which is the build date.
 */
export const pageDate = () => (typeof document !== 'undefined' && /^\d{4}-\d{2}-\d{2}$/.test(document.documentElement.dataset.built ?? '') ? document.documentElement.dataset.built! : today());

/**
 * Plans that may back a budget claim or a saving: from a current offer, priced, recurring (month or year),
 * per person. Unverified, expired, usage, one-off and team prices are left out; nothing is converted.
 */
export function budgetPlans(offer: Offer | undefined, on: string): Plan[] {
  if (!offer || !isCurrent(offer.checkedAt, on)) return [];
  return (offer.plans ?? []).filter((p) => p.amount > 0 && p.unit === 'person' && (p.period === 'month' || p.period === 'year'));
}

const minorDigits = (currency: string) => new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

/** A plan amount (minor units) as text, e.g. 2000 USD → "$20", 1999 USD → "$19.99", 500 JPY → "¥500". */
export function formatPrice(amount: number, currency: string): string {
  const digits = minorDigits(currency);
  const value = amount / 10 ** digits;
  return new Intl.NumberFormat('en', { style: 'currency', currency, minimumFractionDigits: Number.isInteger(value) ? 0 : digits }).format(value);
}

const PER: Record<Plan['period'], string> = { month: '/month', year: '/year', once: ' once', usage: '' };

/** One plan as a line of text, e.g. "Plus: $20/month per person (annual commitment)". */
/** A plan in three parts, for a price list: its name, its price and any condition. `describePlan` joins them. */
export function planParts(p: Plan): { name: string; price: string; note: string } {
  const price = p.amount === 0 ? 'free' : `${formatPrice(p.amount, p.currency)}${p.unit === 'usage' ? ` per ${p.usageUnit}` : `${PER[p.period]} per ${p.unit}`}`;
  const extras = [p.annualCommitment ? 'annual commitment' : '', p.region ? `${p.region} only` : ''].filter(Boolean);
  return { name: p.name, price, note: extras.join(', ') };
}

export function describePlan(p: Plan): string {
  const { name, price, note } = planParts(p);
  return `${name}: ${price}${note ? ` (${note})` : ''}`;
}

const monthly = (p: Plan) => (p.period === 'year' ? p.amount / 12 : p.amount);
// A monthly price that needs a yearly commitment is really a yearly price: say so, so "from" never hides it.
const asBilled = (p: Plan): [number, Plan['period']] => (p.period === 'month' && p.annualCommitment ? [p.amount * 12, 'year'] : [p.amount, p.period]);

/**
 * The compact facets search and filters use. Only facts that hold for the whole product are included:
 * a fact limited to some plans, or an unknown, leaves its facet out. Undefined when nothing is known.
 */
export function facetsOf(tool: Pick<Tool, 'offer' | 'facts'>): ToolFacets | undefined {
  const { offer, facts } = tool;
  const facets: ToolFacets = {};
  if (offer && offer.access !== 'unknown') facets.access = offer.access;
  if (offer?.trial) facets.trialDays = offer.trial.days;
  // The lowest regular price, only when every candidate is in one currency (no conversion is ever guessed).
  const priced = (offer?.plans ?? []).filter((p) => p.amount > 0 && !p.region && (p.period === 'month' || p.period === 'year'));
  if (priced.length && priced.every((p) => p.currency === priced[0].currency)) {
    const low = priced.reduce((a, b) => (monthly(b) < monthly(a) ? b : a));
    const [amount, period] = asBilled(low);
    facets.from = [amount, low.currency, period];
  }
  // Every currency's lowest price per billing period, for budgets ("under ₹500"). Never converted.
  const best = new Map<string, [number, string, 'month' | 'year']>();
  for (const p of offer?.plans ?? []) {
    if (p.amount <= 0 || p.unit !== 'person' || (p.period !== 'month' && p.period !== 'year')) continue;
    const [amount, period] = asBilled(p) as [number, 'month' | 'year'];
    const key = `${p.currency} ${period}`;
    if (!best.has(key) || amount < best.get(key)![0]) best.set(key, [amount, p.currency, period]);
  }
  if (best.size) facets.prices = [...best.values()].sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]));
  if (facets.access || facets.trialDays || facets.prices) facets.checked = offer!.checkedAt;
  if (facts?.platforms && !facts.platforms.plans) facets.platforms = facts.platforms.value;
  if (facts?.offline?.value === 'yes' && !facts.offline.plans) facets.offline = true;
  if (facts?.accountRequired?.value === 'no' && !facts.accountRequired.plans) facets.noAccount = true;
  return Object.keys(facets).length ? facets : undefined;
}
