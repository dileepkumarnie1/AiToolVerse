// Derived views of a tool's verified facts (offer, facts). Pure and free of catalog imports, so
// scripts/catalog-test.mjs can run it directly.
import type { Plan, Tool, ToolFacets } from './types';

const minorDigits = (currency: string) => new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

/** A plan amount (minor units) as text, e.g. 2000 USD → "$20", 1999 USD → "$19.99", 500 JPY → "¥500". */
export function formatPrice(amount: number, currency: string): string {
  const digits = minorDigits(currency);
  const value = amount / 10 ** digits;
  return new Intl.NumberFormat('en', { style: 'currency', currency, minimumFractionDigits: Number.isInteger(value) ? 0 : digits }).format(value);
}

const PER: Record<Plan['period'], string> = { month: '/month', year: '/year', once: ' once', usage: '' };

/** One plan as a line of text, e.g. "Plus: $20/month per person (annual commitment)". */
export function describePlan(p: Plan): string {
  const price = p.amount === 0 ? 'free' : `${formatPrice(p.amount, p.currency)}${p.unit === 'usage' ? ` per ${p.usageUnit}` : `${PER[p.period]} per ${p.unit}`}`;
  const extras = [p.annualCommitment ? 'annual commitment' : '', p.region ? `${p.region} only` : ''].filter(Boolean);
  return `${p.name}: ${price}${extras.length ? ` (${extras.join(', ')})` : ''}`;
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
  if (facts?.platforms && !facts.platforms.plans) facets.platforms = facts.platforms.value;
  if (facts?.offline?.value === 'yes' && !facts.offline.plans) facets.offline = true;
  if (facts?.accountRequired?.value === 'no' && !facts.accountRequired.plans) facets.noAccount = true;
  return Object.keys(facets).length ? facets : undefined;
}
