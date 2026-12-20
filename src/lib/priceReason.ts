// U21: why a tool's price is not checked yet, in plain words. Pure: `npm run test:price`.
//
// src/data/price-checks.json records each failed attempt to read a maker's pricing page (D23): the reason code,
// the date we tried and a short note. A reason never stands in for a price: the page still says "not checked",
// and a missing check is never "no free plan" or "no price".
export const PRICE_REASONS = ['needs-browser', 'needs-sign-in', 'no-public-price', 'region-only', 'page-missing'] as const;
export type PriceReason = (typeof PRICE_REASONS)[number];

export interface PriceCheck {
  reason: PriceReason;
  /** When we last tried to read the pricing page (YYYY-MM-DD). */
  tried: string;
  /** What happened, in one plain sentence. */
  note: string;
}

/** Short phrase for tables and labels, after "Not checked". */
export const REASON_SHORT: Record<PriceReason, string> = {
  'needs-browser': 'page unreadable to our checker',
  'needs-sign-in': 'prices need sign-in',
  'no-public-price': 'no public price',
  'region-only': 'prices for some regions only',
  'page-missing': 'pricing page not found',
};

export const isPriceReason = (v: unknown): v is PriceReason => typeof v === 'string' && (PRICE_REASONS as readonly string[]).includes(v);

/** "Not checked: no public price", or plain "Not checked" without a recorded attempt. */
export const notCheckedText = (check?: PriceCheck) => (check ? `Not checked: ${REASON_SHORT[check.reason]}` : 'Not checked');
