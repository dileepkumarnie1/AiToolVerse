// D04: the Compare tray's list rules. Pure and DOM-free, so scripts/shortlist-test.mjs can run them.
//
// Compare is a temporary pick of two to four tools; Saved (userData.ts) is the person's kept list. They never
// share storage. A shared /compare/custom/?tools= link is authoritative for its page and never written into
// anyone's tray just by viewing it.

export const COMPARE_MAX = 4;
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const isSlug = (s: unknown): s is string => typeof s === 'string' && s.length <= 60 && SLUG.test(s);

export type Outcome = 'added' | 'duplicate' | 'full' | 'removed' | 'missing' | 'replaced' | 'moved' | 'cleared' | 'unchanged' | 'invalid';

export interface ListResult {
  list: string[];
  outcome: Outcome;
}

const same = (list: string[], outcome: Outcome): ListResult => ({ list, outcome });

/** Adds at the end. At the limit nothing is evicted: the outcome is "full" and the caller offers a replacement. */
export function addPick(list: string[], slug: string, max = COMPARE_MAX): ListResult {
  if (!isSlug(slug)) return same(list, 'invalid');
  if (list.includes(slug)) return same(list, 'duplicate');
  if (list.length >= max) return same(list, 'full');
  return { list: [...list, slug], outcome: 'added' };
}

export function removePick(list: string[], slug: string): ListResult {
  return list.includes(slug) ? { list: list.filter((s) => s !== slug), outcome: 'removed' } : same(list, 'missing');
}

/** Puts `slug` in the place of `old`, keeping the order. The explicit way to add a fifth pick. */
export function replacePick(list: string[], old: string, slug: string): ListResult {
  if (!isSlug(slug)) return same(list, 'invalid');
  if (!list.includes(old)) return same(list, 'missing');
  if (old === slug) return same(list, 'unchanged');
  if (list.includes(slug)) return same(list, 'duplicate');
  return { list: list.map((s) => (s === old ? slug : s)), outcome: 'replaced' };
}

/** Moves a pick to position `to` (clamped). */
export function movePick(list: string[], slug: string, to: number): ListResult {
  const from = list.indexOf(slug);
  if (from < 0) return same(list, 'missing');
  const target = Math.max(0, Math.min(list.length - 1, Math.trunc(to)));
  if (target === from) return same(list, 'unchanged');
  const next = list.filter((s) => s !== slug);
  next.splice(target, 0, slug);
  return { list: next, outcome: 'moved' };
}

export const clearPicks = (list: string[]): ListResult => (list.length ? { list: [], outcome: 'cleared' } : same(list, 'unchanged'));

/**
 * Drops picks that are no longer in the catalog. They are reported as removed so the page can say so;
 * no replacement is ever chosen for them.
 */
export function reconcile(list: string[], known: { has(slug: string): boolean }) {
  const removed = list.filter((s) => !known.has(s));
  return { list: removed.length ? list.filter((s) => known.has(s)) : list, removed };
}

/** A list read from storage or an address: valid slugs, unique, in order. `extra` counts what went over `max`. */
export function cleanList(value: unknown, max: number) {
  if (!Array.isArray(value)) return { list: [] as string[], extra: 0, invalid: value !== undefined && value !== null };
  const unique = [...new Set(value.filter(isSlug))];
  return { list: unique.slice(0, max), extra: Math.max(0, unique.length - max), invalid: unique.length !== value.length };
}

/**
 * The tools of a /compare/custom/?tools=a,b,c link. Up to eight are read so a fifth pick is reported (`extra`),
 * never silently dropped; the page keeps the first four after `reconcile`.
 */
export function toolsFromSearch(search: string) {
  const raw = new URLSearchParams(search).get('tools') ?? '';
  const slugs = [...new Set(raw.split(',').map((s) => s.trim().toLowerCase()).filter(isSlug))].slice(0, 8);
  return { slugs: slugs.slice(0, COMPARE_MAX), extra: slugs.slice(COMPARE_MAX) };
}

export const compareHref = (list: string[]) => (list.length ? `/compare/custom/?tools=${list.join(',')}` : '/compare/custom/');

/* ---------- Recent items ---------- */

export const RECENT_MAX = 10;
export const SEARCHES_MAX = 8;

/** Most recent first, unique, capped. */
export function pushRecent(list: string[], slug: string, max = RECENT_MAX): string[] {
  if (!isSlug(slug)) return list;
  if (list[0] === slug) return list;
  return [slug, ...list.filter((s) => s !== slug)].slice(0, max);
}

/** A submitted search as kept in history: collapsed, cut to the search box length, empty when blank. */
export const cleanSearch = (q: unknown) => (typeof q === 'string' ? q.replace(/[\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100) : '');

export function pushSearch(list: string[], q: string, max = SEARCHES_MAX): string[] {
  const query = cleanSearch(q);
  if (!query) return list;
  return [query, ...list.filter((s) => s.toLowerCase() !== query.toLowerCase())].slice(0, max);
}
