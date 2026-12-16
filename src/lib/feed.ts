// D08 (part 2): one bounded, dated feed of what happened in the catalog. Pure and free of catalog imports,
// so scripts/feed-test.mjs runs it directly; src/pages/data/feed.json.ts and src/pages/feed.xml.ts build it.
//
// Sources, each named on every event so attention is never mistaken for an editorial pick:
// - catalog-added: a tool's addedAt (a person approved it through discovery).
// - verified-change: a reviewed record in src/data/changes.json with notify: true (corrections stay out).
// - health-removal: src/data/removed-tools.json.
// - weekly-issue: a weekly round-up, ranked by Hacker News attention. Attention, not quality or usage.
// No event claims user popularity: the site measures none, and crawler traffic is not users.

export type FeedSource = 'catalog-added' | 'verified-change' | 'health-removal' | 'weekly-issue';

export interface FeedEvent {
  /** Stable across rebuilds: the same fact always gives the same id. */
  id: string;
  source: FeedSource;
  /** YYYY-MM-DD the event happened on (added, checked, removed or published). */
  date: string;
  /** The tool the event is about, when it is still listed. */
  slug?: string;
  name: string;
  /** Site path to read more (always a listed page; never a removed tool's page). */
  path: string;
  /** For verified changes: what changed. */
  change?: { field: string; type: string; from: string | number | boolean | null; to: string | number | boolean | null; source?: string };
  /** For a bulk import (more than BULK_DAY tools on one day): how many tools were added. */
  count?: number;
  /** For removals: why, and the listed tool that took its place. */
  removal?: { reason: string; replacement: string | null };
}

export interface FeedInput {
  tools: { slug: string; name: string; addedAt: string }[];
  changes: {
    id: string;
    slug: string;
    field: string;
    type: string;
    from: string | number | boolean | null;
    to: string | number | boolean | null;
    date: string;
    source?: string;
    replacement?: string | null;
    notify: boolean;
    reviewed: boolean;
  }[];
  removed: Record<string, { name: string; replacement: string | null; removedAt: string; reason?: string }>;
  weekly: { slug: string; date: string; title: string }[];
  /** The first catalog import: tools added on or before it are the starting catalog, not news. */
  importedOn: string;
}

export interface FeedOptions {
  /** YYYY-MM-DD; events after it are left out (no future dates). */
  today: string;
  /** Only events from the last `days` days. */
  days?: number;
  /** At most this many events. */
  limit?: number;
}

export const FEED_LIMIT = 100;
/** Discovery adds at most 8 tools a run. More than this on one day is a bulk import: one summary event, not news per tool. */
export const BULK_DAY = 12;

const SOURCE_ORDER: Record<FeedSource, number> = { 'health-removal': 0, 'verified-change': 1, 'catalog-added': 2, 'weekly-issue': 3 };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const minusDays = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);

/**
 * The feed, newest first. Ordering is total and repeatable: date (newest first), then source, then id.
 * Bounded by `days` and `limit` (FEED_LIMIT at most). Unreviewed and correction records never appear,
 * and an event never links to a tool that is no longer listed.
 */
export function buildFeed(input: FeedInput, options: FeedOptions): FeedEvent[] {
  const listed = new Map(input.tools.map((t) => [t.slug, t]));
  const from = options.days === undefined ? '' : minusDays(options.today, options.days - 1);
  const limit = Math.max(0, Math.min(options.limit ?? FEED_LIMIT, FEED_LIMIT));
  const events: FeedEvent[] = [];

  const byDay = new Map<string, FeedInput['tools']>();
  for (const t of input.tools) if (t.addedAt > input.importedOn) byDay.set(t.addedAt, [...(byDay.get(t.addedAt) ?? []), t]);
  for (const [day, added] of byDay) {
    if (added.length > BULK_DAY) events.push({ id: `imported@${day}`, source: 'catalog-added', date: day, name: `${added.length} tools`, path: '/tools/', count: added.length });
    else for (const t of added) events.push({ id: `added:${t.slug}@${day}`, source: 'catalog-added', date: day, slug: t.slug, name: t.name, path: `/tools/${t.slug}/` });
  }

  for (const c of input.changes) {
    if (!c.reviewed || !c.notify) continue;
    const tool = listed.get(c.slug);
    // A removed tool's story is told once, by its removal event, which links to the replacement.
    if (!tool) continue;
    events.push({
      id: `change:${c.id}`,
      source: 'verified-change',
      date: c.date,
      slug: c.slug,
      name: tool.name,
      path: `/tools/${c.slug}/`,
      change: { field: c.field, type: c.type, from: c.from, to: c.to, ...(c.source ? { source: c.source } : {}) },
    });
  }

  for (const [slug, r] of Object.entries(input.removed)) {
    // A removed slug that is listed again is not removed; validation refuses it, so skip it here too.
    if (listed.has(slug)) continue;
    const replacement = r.replacement && listed.has(r.replacement) ? r.replacement : null;
    events.push({
      id: `removed:${slug}@${r.removedAt}`,
      source: 'health-removal',
      date: r.removedAt,
      name: r.name,
      path: replacement ? `/tools/${replacement}/` : '/tools/',
      removal: { reason: r.reason ?? '', replacement },
    });
  }

  for (const w of input.weekly) events.push({ id: `weekly:${w.slug}`, source: 'weekly-issue', date: w.date, name: w.title, path: `/weekly/${w.slug}/` });

  return events
    .filter((e) => DATE.test(e.date) && e.date <= options.today && e.date >= from)
    .sort((a, b) => b.date.localeCompare(a.date) || SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source] || a.id.localeCompare(b.id))
    .slice(0, limit);
}

/** The first day the catalog was imported: the earliest addedAt. Tools added that day are the starting catalog. */
export const importDate = (tools: { addedAt: string }[]) => tools.reduce((min, t) => (t.addedAt < min ? t.addedAt : min), '9999-12-31');

const escapeXml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** A short plain title for an event, for RSS readers. Kept neutral: it states the event, never a verdict. */
export function eventTitle(e: FeedEvent): string {
  switch (e.source) {
    case 'catalog-added':
      return e.count ? `Catalog import: ${e.name} added` : `Added: ${e.name}`;
    case 'verified-change':
      return `${e.name}: ${e.change!.type} changed (${e.change!.field})`;
    case 'health-removal':
      return `Removed: ${e.name}`;
    case 'weekly-issue':
      return e.name;
  }
}

/** The feed as RSS 2.0. Each item's guid is the event's stable id. */
export function feedRss(events: FeedEvent[], site: string): string {
  const items = events
    .map((e) => {
      const link = `${site}${e.path}`;
      const desc =
        e.source === 'verified-change'
          ? `${e.change!.field}: ${String(e.change!.from)} → ${String(e.change!.to)}.${e.change!.source ? ` Source: ${e.change!.source}` : ''}`
          : e.source === 'health-removal'
            ? `${e.removal!.reason}${e.removal!.replacement ? ` Replacement: ${site}/tools/${e.removal!.replacement}/` : ''}`
            : e.source === 'weekly-issue'
              ? 'The AI news people discussed most on Hacker News this week. Ranked by attention, not quality.'
              : e.count
                ? `${e.count} tools were added to the catalog in one import.`
                : `${e.name} was added to the catalog after review.`;
      return `<item><title>${escapeXml(eventTitle(e))}</title><link>${escapeXml(link)}</link><guid isPermaLink="false">${escapeXml(e.id)}</guid><pubDate>${new Date(`${e.date}T08:00:00Z`).toUTCString()}</pubDate><category>${e.source}</category><description>${escapeXml(desc)}</description></item>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>What changed · AIToolVerse</title><link>${site}/</link><atom:link href="${site}/feed.xml" rel="self" type="application/rss+xml" /><description>Tools added, verified price and plan changes, removals and the weekly round-up.</description><language>en</language>${items}</channel></rss>`;
}
