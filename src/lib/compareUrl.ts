// U06b: the custom comparison's address (/compare/custom/?tools=a,b,c&care=cost,platforms).
// - tools keeps the exact order picked, so a shared link shows the same columns.
// - care holds the optional public criteria (what matters most); it only reorders rows and reasons.
// - Every other parameter (?theme=light, campaign tags…) is kept when the address is rewritten.
// Pure: `npm run test:compare`.
import { MAX_TOOLS, type RowKey } from './compare.ts';

/** Rows a visitor can put first. Each is a row every comparison has, or a common category one. */
export const PRIORITY_KEYS: RowKey[] = ['cost', 'access', 'trial', 'skill', 'platforms', 'account', 'open-source', 'api', 'offline'];
export const MAX_PRIORITIES = 3;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface CompareAddress {
  /** Well-formed, unique, in the order given; at most MAX_TOOLS. */
  slugs: string[];
  /**
   * Slugs past MAX_TOOLS, in order (up to MAX_TOOLS more). The page uses them to fill the place of a pick the
   * catalog no longer lists, and names the rest as left out.
   */
  overflow: string[];
  priorities: RowKey[];
  /** ?care= values that are not a row a visitor can put first, so the page can say they were ignored. */
  unknownCare: string[];
}

const list = (raw: string | null) =>
  (raw ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

/** Reads ?tools= and ?care= from a query string such as location.search. Malformed values are dropped. */
export function readCompareAddress(search: string): CompareAddress {
  const params = new URLSearchParams(search);
  const slugs = [...new Set(list(params.get('tools')).filter((s) => SLUG.test(s) && s.length <= 60))];
  const care = [...new Set(list(params.get('care')))];
  const priorities = care.filter((k): k is RowKey => (PRIORITY_KEYS as string[]).includes(k)).slice(0, MAX_PRIORITIES);
  const unknownCare = care.filter((k) => !(PRIORITY_KEYS as string[]).includes(k) && /^[a-z0-9-]{1,30}$/.test(k)).slice(0, 5);
  return { slugs: slugs.slice(0, MAX_TOOLS), overflow: slugs.slice(MAX_TOOLS, MAX_TOOLS * 2), priorities, unknownCare };
}

/**
 * The query string for a comparison, built on the current one so other parameters survive.
 * Slugs and row keys are [a-z0-9-] only, so commas stay readable rather than encoded.
 */
export function writeCompareAddress(search: string, slugs: string[], priorities: RowKey[]): string {
  const params = new URLSearchParams(search);
  params.delete('tools');
  params.delete('care');
  const rest = params.toString();
  const own = [slugs.length ? `tools=${slugs.join(',')}` : '', priorities.length ? `care=${priorities.join(',')}` : ''].filter(Boolean);
  const all = [...own, ...(rest ? [rest] : [])].join('&');
  return all ? `?${all}` : '';
}

/** Moves one item a step left (-1) or right (+1), keeping everything else in place. */
export function move<T>(items: T[], index: number, step: -1 | 1): T[] {
  const to = index + step;
  if (index < 0 || index >= items.length || to < 0 || to >= items.length) return items;
  const next = [...items];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}
