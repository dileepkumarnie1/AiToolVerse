// D03: the Tools page's filters in the address, so a search can be shared. Pure and DOM-free.
//
//   ?q=meeting%20notes&category=audio&pricing=free-start&skill=beginner&sort=newest
//   &access=free|trial  &platform=macos  &offline=1  &noaccount=1  &opensource=1  &under=500-INR (or 200-USD-year)
//
// Rules: values are checked against allowlists; for a repeated parameter the first valid value wins; defaults
// are left out; other parameters (theme, utm_…, tools) are kept as they were, in their order.
import { MAX_QUERY, type Filters } from './intent.ts';
import type { Platform } from './types';

export const DEFAULT_FILTERS: Filters = {
  q: '',
  category: '',
  pricing: '',
  skill: '',
  sort: 'popular',
  access: '',
  platform: '',
  offline: false,
  noaccount: false,
  opensource: false,
};

const PRICING = ['free-start', 'free', 'freemium', 'paid'] as const;
const SKILL = ['beginner', 'intermediate', 'advanced'] as const;
const SORT = ['popular', 'newest'] as const;
const ACCESS = ['free', 'trial'] as const;
const PLATFORMS: Platform[] = ['web', 'windows', 'macos', 'linux', 'ios', 'android', 'browser-extension', 'cli', 'api'];
const FLAG = /^(?:1|true|yes|on)$/i;

/** Every parameter this module owns, in the order it writes them. */
export const FILTER_PARAMS = ['q', 'category', 'pricing', 'skill', 'access', 'under', 'platform', 'offline', 'noaccount', 'opensource', 'sort'] as const;

export interface StateOptions {
  /** Category ids that exist. */
  categories: Iterable<string>;
  /** The page's own category (a category page), used when the address names none. */
  defaultCategory?: string;
}

const KNOWN = typeof Intl.supportedValuesOf === 'function' ? new Set(Intl.supportedValuesOf('currency')) : undefined;
const minorDigits = (currency: string) => {
  if (KNOWN && !KNOWN.has(currency)) return -1;
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return -1;
  }
};

/** "500-INR" or "200-USD-year" -> a budget in minor units. Undefined when malformed. */
export function parseUnder(value: string): Filters['under'] {
  const m = value.trim().match(/^(\d{1,7}(?:\.\d{1,2})?)-([A-Za-z]{3})(?:-(month|year))?$/);
  if (!m) return undefined;
  const currency = m[2].toUpperCase();
  const digits = minorDigits(currency);
  const max = Math.round(Number(m[1]) * 10 ** digits);
  return digits < 0 || max <= 0 ? undefined : { max, currency, period: (m[3] as 'month' | 'year') ?? 'month' };
}

export function formatUnder(under: NonNullable<Filters['under']>) {
  const value = under.max / 10 ** minorDigits(under.currency);
  return `${value}-${under.currency}${under.period === 'year' ? '-year' : ''}`;
}

const first = <T extends string>(params: URLSearchParams, name: string, allowed: readonly T[]) =>
  params.getAll(name).find((v): v is T => (allowed as readonly string[]).includes(v));

/** The filters an address asks for. Unknown or invalid values fall back to the defaults. */
export function parseFilters(input: URLSearchParams | string, opts: StateOptions): Filters {
  const params = typeof input === 'string' ? new URLSearchParams(input) : input;
  const categories = [...opts.categories];
  const fallback = opts.defaultCategory ?? '';
  // On a category page, ?category=all shows every category.
  const category = params.getAll('category').find((v) => v === 'all' || categories.includes(v));
  const q = (params.getAll('q').find((v) => v.trim()) ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY);
  const under = params.getAll('under').map(parseUnder).find(Boolean);
  return {
    q,
    category: category === 'all' ? '' : (category ?? fallback),
    pricing: first(params, 'pricing', PRICING) ?? '',
    skill: first(params, 'skill', SKILL) ?? '',
    sort: first(params, 'sort', SORT) ?? 'popular',
    access: first(params, 'access', ACCESS) ?? '',
    platform: first(params, 'platform', PLATFORMS) ?? '',
    offline: params.getAll('offline').some((v) => FLAG.test(v)),
    noaccount: params.getAll('noaccount').some((v) => FLAG.test(v)),
    opensource: params.getAll('opensource').some((v) => FLAG.test(v)),
    ...(under ? { under } : {}),
  };
}

/**
 * The query string for these filters, keeping `base`'s other parameters. Returns "" or "?…".
 * parseFilters(serializeFilters(f)) gives f back for any f that parseFilters can return.
 */
export function serializeFilters(f: Filters, opts: StateOptions, base: URLSearchParams | string = ''): string {
  const params = new URLSearchParams(base);
  for (const name of FILTER_PARAMS) params.delete(name);
  const fallback = opts.defaultCategory ?? '';
  const values: Record<(typeof FILTER_PARAMS)[number], string> = {
    q: f.q.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY),
    category: f.category === fallback ? '' : f.category || 'all',
    pricing: f.pricing,
    skill: f.skill,
    access: f.access,
    under: f.under ? formatUnder(f.under) : '',
    platform: f.platform,
    offline: f.offline ? '1' : '',
    noaccount: f.noaccount ? '1' : '',
    opensource: f.opensource ? '1' : '',
    sort: f.sort === 'popular' ? '' : f.sort,
  };
  for (const name of FILTER_PARAMS) if (values[name]) params.set(name, values[name]);
  const text = params.toString();
  return text ? `?${text}` : '';
}

/** True when the filters differ from the page's defaults (the "Clear all" control needs this). */
export const hasFilters = (f: Filters, opts: Pick<StateOptions, 'defaultCategory'>) =>
  serializeFilters(f, { categories: [], defaultCategory: opts.defaultCategory }) !== '';
