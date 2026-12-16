// U03: how the Tools page words a search. Pure and DOM-free, beside intent.ts (what a query asks for) and
// searchState.ts (the address). scripts/search-test.mjs runs it.
//
//   constraintLabel  one hard constraint, in plain words ("Free to use", "Under ₹500 a month")
//   filterChips      the filters that are on, each removable, and the constraints read from the query
//   activeFilterCount  the number on the phone's "Filters (n)" button
//   matchReason      a short line on why a tool is listed: what matched and which checked facts back it
import { capabilitiesInQuery, type CapabilityKeywords } from './search.ts';
import type { Check, Constraint, Filters, ParsedQuery } from './intent.ts';
import type { Platform } from './types';

export const PLATFORM_LABEL: Record<Platform, string> = {
  web: 'Web',
  windows: 'Windows',
  macos: 'macOS',
  linux: 'Linux',
  ios: 'iPhone and iPad',
  android: 'Android',
  'browser-extension': 'Browser extension',
  cli: 'Command line',
  api: 'API',
};

export const PRICING_FILTER_LABEL: Record<Exclude<Filters['pricing'], ''>, string> = {
  'free-start': 'Free or free plan',
  free: 'Free only',
  freemium: 'Free plan',
  paid: 'Paid',
};

export const SKILL_FILTER_LABEL: Record<Exclude<Filters['skill'], ''>, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };

/** "₹500", "$20", "€9.99": minor units back to the currency's own format. */
export function money(minor: number, currency: string) {
  try {
    const fmt = new Intl.NumberFormat('en', { style: 'currency', currency });
    const digits = fmt.resolvedOptions().maximumFractionDigits ?? 2;
    const value = minor / 10 ** digits;
    return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: Number.isInteger(value) ? 0 : digits }).format(value);
  } catch {
    return `${minor} ${currency}`;
  }
}

export function constraintLabel(c: Constraint): string {
  switch (c.key) {
    case 'access':
      return c.value === 'free' ? 'Free to use' : 'Has a free trial';
    case 'opensource':
      return 'Open source';
    case 'skill':
      return 'For beginners';
    case 'offline':
      return 'Works offline';
    case 'noaccount':
      return 'No account needed';
    case 'platform':
      return PLATFORM_LABEL[c.value];
    case 'price':
      return `${c.inclusive ? 'Up to' : 'Under'} ${money(c.max, c.currency)} a ${c.period}`;
  }
}

export interface Chip {
  /** Stable id for React keys and tests. */
  id: string;
  label: string;
  /** The filters once this chip is removed. */
  without: Filters;
  /** True when the chip comes from words in the search rather than a visible filter. */
  fromQuery: boolean;
}

/**
 * Every filter that is on, then the constraints read from the query, each with the filters it leaves when
 * removed. `defaultCategory` is the page's own category: it is not a removable filter there.
 */
export function filterChips(
  f: Filters,
  inferred: Constraint[],
  opts: { categoryLabel: (id: string) => string | undefined; defaultCategory?: string; removeFromQuery: (q: string, c: Constraint) => string },
): Chip[] {
  const chips: Chip[] = [];
  const push = (id: string, label: string, change: Partial<Filters>) => chips.push({ id, label, without: { ...f, ...change }, fromQuery: false });
  if (f.category && f.category !== (opts.defaultCategory ?? '')) push('category', opts.categoryLabel(f.category) ?? f.category, { category: opts.defaultCategory ?? '' });
  if (f.pricing) push('pricing', PRICING_FILTER_LABEL[f.pricing], { pricing: '' });
  if (f.skill) push('skill', SKILL_FILTER_LABEL[f.skill], { skill: '' });
  if (f.access) push('access', f.access === 'free' ? 'Free to use' : 'Has a free trial', { access: '' });
  if (f.under) push('under', constraintLabel({ key: 'price', ...f.under, inclusive: false, phrase: '' }), { under: undefined });
  if (f.platform) push('platform', PLATFORM_LABEL[f.platform], { platform: '' });
  if (f.offline) push('offline', 'Works offline', { offline: false });
  if (f.noaccount) push('noaccount', 'No account needed', { noaccount: false });
  if (f.opensource) push('opensource', 'Open source', { opensource: false });
  for (const c of inferred) {
    if (!c.phrase) continue;
    chips.push({ id: `q:${c.key}:${c.phrase}`, label: constraintLabel(c), without: { ...f, q: opts.removeFromQuery(f.q, c) }, fromQuery: true });
  }
  return chips;
}

/** How many filters are on besides the search words and the sort: the number on "Filters (n)". */
export function activeFilterCount(f: Filters, defaultCategory = ''): number {
  return [
    f.category && f.category !== defaultCategory,
    f.pricing,
    f.skill,
    f.access,
    f.under,
    f.platform,
    f.offline,
    f.noaccount,
    f.opensource,
  ].filter(Boolean).length;
}

interface ReasonTool {
  name: string;
  capabilities: string[];
}

/**
 * A short line on why a tool is listed. Says what matched the search words, which checked facts met a
 * requirement (with the check date) and which requirements are not checked. Empty without a search or filter.
 */
export function matchReason(
  tool: ReasonTool,
  parsed: Pick<ParsedQuery, 'rest'>,
  checks: Check[] | undefined,
  opts: { capabilityLabels: Record<string, string>; capabilityKeywords: CapabilityKeywords[]; constraints: Constraint[] },
): string {
  const parts: string[] = [];
  const rest = parsed.rest.trim();
  if (rest) {
    const lower = rest.toLowerCase();
    const caps = [...capabilitiesInQuery(rest, opts.capabilityKeywords)].filter((c) => tool.capabilities.includes(c));
    if (tool.name.toLowerCase().includes(lower) || lower.includes(tool.name.toLowerCase())) parts.push('Name matches');
    else if (caps.length) parts.push(`For ${(opts.capabilityLabels[caps[0]] ?? caps[0]).toLowerCase()}`);
    else parts.push(`Matches “${rest.length > 30 ? `${rest.slice(0, 29)}…` : rest}”`);
  }
  if (checks?.length) {
    const unknown: string[] = [];
    let checked = '';
    checks.forEach((check, i) => {
      const c = opts.constraints[i];
      if (!c) return;
      if (check.verdict === 'yes') {
        if (check.price && check.price[0] > 0) parts.push(`From ${money(check.price[0], check.price[1])} a ${check.price[2]}`);
        else if (c.key !== 'skill' && c.key !== 'opensource') parts.push(constraintLabel(c));
        if (check.checked && check.checked > checked) checked = check.checked;
      } else if (check.verdict === 'unknown') {
        unknown.push(constraintLabel(c).toLowerCase());
      }
    });
    if (checked) parts.push(`checked ${checked}`);
    if (unknown.length) parts.push(`Not checked: ${unknown.join(', ')}`);
  }
  return parts.join(' · ');
}
