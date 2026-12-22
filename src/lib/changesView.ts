// U09a: words the D08 feed for the /changes/ page. Pure (scripts/feed-test.mjs runs it).
// Each event says where it came from, so Hacker News attention is never read as a pick or as popularity.
import { formatPrice } from './offer.ts';
import type { FeedEvent, FeedSource } from './feed.ts';

export const SOURCE_LABEL: Record<FeedSource, string> = {
  'catalog-added': 'Added',
  'verified-change': 'Checked change',
  'health-removal': 'Removed',
  'weekly-issue': 'Weekly round-up',
};

type Value = string | number | boolean | null;
const PLAN_FIELD = /^offer\.plans\[([^|\]]+)\|([^|\]]*)\|([A-Z]{3})(?:\|[^\]]*)?\]$/;

const plain = (v: Value) => (v === null ? 'none' : typeof v === 'boolean' ? (v ? 'yes' : 'no') : String(v));

/** One checked change as a sentence: a plan price in its own currency, anything else as before → after. */
export function describeChange(change: NonNullable<FeedEvent['change']>): string {
  const plan = PLAN_FIELD.exec(change.field);
  if (plan) {
    const [, name, , currency] = plan;
    const price = (v: Value) => (typeof v === 'number' ? (v === 0 ? 'free' : formatPrice(v, currency)) : plain(v));
    if (change.from === null) return `New plan: ${name}, ${price(change.to)}.`;
    if (change.to === null) return `Plan dropped: ${name}.`;
    return `${name}: ${price(change.from)} → ${price(change.to)}.`;
  }
  const field = change.field.replace(/^(offer|facts)\./, '').replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return `${field[0].toUpperCase()}${field.slice(1)}: ${plain(change.from)} → ${plain(change.to)}.`;
}

/** What one event says on the page. `names` turns a replacement slug into its listed name. */
export function describeEvent(e: FeedEvent, names: Map<string, string>): string {
  switch (e.source) {
    case 'catalog-added':
      return e.count ? `${e.count} tools added in one import.` : 'Added to the catalog after review.';
    case 'verified-change':
      return describeChange(e.change!);
    case 'health-removal': {
      const r = e.removal!;
      const next = r.replacement ? names.get(r.replacement) : undefined;
      return `${r.reason}${next ? ` Try ${next} instead.` : ''}`;
    }
    case 'weekly-issue':
      return 'Ranked by Hacker News discussion that week. Discussion is not a recommendation.';
  }
}

export interface ChangesDay {
  date: string;
  events: FeedEvent[];
}

/** Events grouped by day, keeping the feed's order (newest first). */
export function groupByDay(events: FeedEvent[]): ChangesDay[] {
  const days: ChangesDay[] = [];
  for (const e of events) {
    const last = days.at(-1);
    if (last?.date === e.date) last.events.push(e);
    else days.push({ date: e.date, events: [e] });
  }
  return days;
}

/** How many of each kind, in a fixed order, leaving out kinds with none. Added counts tools, not events. */
export function countBySource(events: FeedEvent[]): { source: FeedSource; count: number }[] {
  const order: FeedSource[] = ['catalog-added', 'verified-change', 'health-removal', 'weekly-issue'];
  // A bulk import is one event but many tools: count the tools.
  const size = (e: FeedEvent) => (e.source === 'catalog-added' ? (e.count ?? 1) : 1);
  return order
    .map((source) => ({ source, count: events.filter((e) => e.source === source).reduce((n, e) => n + size(e), 0) }))
    .filter((c) => c.count > 0);
}
