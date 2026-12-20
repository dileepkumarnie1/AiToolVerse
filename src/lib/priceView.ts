// U05: one wording for a tool's price on every surface (cards, rows, the tool page, search, pipelines,
// comparisons, Markdown and structured data). Pure: `npm run test:price`.
//
// - A checked offer that is current (FRESH_DAYS, owner decision H05) gives the verified access: Free, Free plan,
//   a 14-day free trial, Free credits or Paid only, plus the lowest regular price when one is known.
// - A trial or free credits is never called free, and never becomes a zero-price offer in structured data.
// - Without a current check the catalog's own label is shown as it is, marked unverified, so a reader (and the
//   page) can tell the two apart. A missing check is "not checked", never "no free plan".
import { budgetPlans, facetsOf, formatPrice, isCurrent } from './offer.ts';
import { saving } from './costs.ts';
import type { Access, Offer, Plan, Pricing, ToolFacets } from './types';
import { REASON_SHORT, type PriceCheck } from './priceReason.ts';

export const CATALOG_LABEL: Record<Pricing, string> = { free: 'Free', freemium: 'Free plan', paid: 'Paid' };

export interface PriceInput {
  pricing: Pricing;
  /** Compact facets (search index entries). */
  facets?: ToolFacets;
  /** The full offer (build-time pages). Preferred over facets when both are given. */
  offer?: Offer;
}

export interface PriceView {
  /** What access is known: the verified one, or "catalog" when it comes only from the catalog label. */
  kind: Access | 'catalog';
  /** Short label for cards and rows, e.g. "Free plan", "14-day free trial", "Paid only". */
  label: string;
  /** True when the label comes from a current, checked offer. */
  verified: boolean;
  /** True when there is a checked offer, but it is older than FRESH_DAYS. */
  stale: boolean;
  /** When the offer was checked (YYYY-MM-DD), if it ever was. */
  checked?: string;
  /** "from $20/month", from a current check only. */
  from?: string;
}

const PERIOD: Record<string, string> = { month: '/month', year: '/year', once: ' once', usage: '' };

function accessLabel(access: Access, trialDays?: number): string {
  switch (access) {
    case 'free':
      return 'Free';
    case 'free-plan':
      return 'Free plan';
    case 'trial':
      return trialDays ? `${trialDays}-day free trial` : 'Free trial';
    case 'credits':
      return 'Free credits';
    case 'paid':
      return 'Paid only';
    default:
      return 'Price not confirmed';
  }
}

export function priceView(tool: PriceInput, today: string): PriceView {
  const facets = tool.offer ? facetsOf({ offer: tool.offer }) : tool.facets;
  const checked = tool.offer?.checkedAt ?? facets?.checked;
  const access = tool.offer?.access ?? facets?.access;
  if (checked && isCurrent(checked, today)) {
    const trialDays = tool.offer?.trial?.days ?? facets?.trialDays;
    const from = facets?.from ? `from ${formatPrice(facets.from[0], facets.from[1])}${PERIOD[facets.from[2]] ?? ''}` : undefined;
    return { kind: access ?? 'unknown', label: accessLabel(access ?? 'unknown', trialDays), verified: true, stale: false, checked, ...(from ? { from } : {}) };
  }
  return { kind: 'catalog', label: CATALOG_LABEL[tool.pricing], verified: false, stale: Boolean(checked), ...(checked ? { checked } : {}) };
}

/** True only when a current check shows something usable at no cost for good (free, or a free plan). */
export const permanentlyFree = (v: PriceView) => v.verified && (v.kind === 'free' || v.kind === 'free-plan');

/** The label with its status, for text surfaces (Markdown, llms.txt): "Free plan (checked 14 Dec 2026)" or "Free plan (not checked)". */
export function priceText(v: PriceView, longDate: (iso: string) => string, check?: PriceCheck): string {
  if (v.verified) return `${v.label}${v.from ? `, ${v.from}` : ''} (checked ${longDate(v.checked!)})`;
  if (v.stale) return `${v.label} (last checked ${longDate(v.checked!)}, may be out of date)`;
  return `${v.label} (not checked${check ? `: ${REASON_SHORT[check.reason]}` : ''})`;
}

/**
 * schema.org fields for a SoftwareApplication, from verified facts only. A trial or credits is not free access
 * and gets no zero-price Offer; an unverified price declares nothing.
 */
export function structuredOffer(v: PriceView, offer: Offer | undefined): Record<string, unknown> {
  if (!v.verified) return {};
  if (permanentlyFree(v)) return { isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: lowestCurrency(offer) ?? 'USD' } };
  return { isAccessibleForFree: false };
}

const lowestCurrency = (offer: Offer | undefined) => offer?.plans?.find((p) => p.amount > 0)?.currency;

export interface LowerStart {
  /** Each side's cheapest comparable paid plan, as checked. */
  from: Plan;
  to: Plan;
  /** Yearly difference in minor units of `currency`, always above zero. */
  yearly: number;
  currency: string;
}

/**
 * U05: does `to` start cheaper than `from`? Only when both offers are current, both list a per-person monthly or
 * yearly plan in the same currency and region, and `to` covers every required capability (D06 `saving`). The
 * cheapest such plan on each side is compared. Anything less proves nothing, so the answer is undefined.
 */
export function lowerStart(from: Offer | undefined, to: Offer | undefined, required: string[], toCapabilities: string[], on: string): LowerStart | undefined {
  const a = budgetPlans(from, on);
  const b = budgetPlans(to, on);
  const found: LowerStart[] = [];
  for (const currency of new Set(a.map((p) => p.currency))) {
    const x = cheapest(a.filter((p) => p.currency === currency && !p.region));
    const y = cheapest(b.filter((p) => p.currency === currency && !p.region));
    if (!x || !y) continue;
    const r = saving(x, y, required, toCapabilities);
    if (r.status !== 'saving') continue;
    // A currency where `to` is not cheaper contradicts the claim: make none.
    if (r.yearly <= 0) return undefined;
    found.push({ from: x, to: y, yearly: r.yearly, currency });
  }
  return found.find((f) => f.currency === 'USD') ?? found[0];
}

const yearlyOf = (p: Plan) => (p.period === 'year' ? p.amount : p.amount * 12);
const cheapest = (plans: Plan[]) => plans.reduce<Plan | undefined>((m, p) => (!m || yearlyOf(p) < yearlyOf(m) ? p : m), undefined);
