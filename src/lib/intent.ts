// D03: what a search asks for. Pure and DOM-free (no catalog imports), so the search box, the Tools page and
// scripts/search-test.mjs share it. Nothing here calls a remote model or logs a query.
//
//   resolveName      "otter", "chat gpt", "fireflys" -> one catalog tool, several (ambiguous) or none
//   parseQuery       "chatgpt vs claude", "compare a, b and c", "alternatives to x", "free meeting notes under ₹500"
//                    -> an intent, hard constraints, unsupported constraints and the remaining words
//   checkConstraint  one constraint against one tool's verified facets: yes, no or unknown, with the evidence
//   searchTools      the shared filter/sort: legacy filters, then constraints; strict matches and related results kept apart
//
// Results are data, not UI text: the page words them.
import type { Platform, Pricing, SkillLevel, ToolFacets } from './types';

/** The longest query the search inputs accept. */
export const MAX_QUERY = 100;
/** Owner decision H05 (16 Dec 2026): a checked price or access level counts as current for 60 days. */
export const FRESH_DAYS = 60;

export interface IntentTool {
  slug: string;
  name: string;
  pricing: Pricing;
  skillLevel: SkillLevel;
  capabilities: string[];
  category?: string;
  popularity?: number;
  addedAt?: string;
  openSource?: boolean;
  facets?: ToolFacets;
}

/* ---------- Names ---------- */

const words = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s*\(.*?\)/g, ' ')
    .match(/[a-z0-9]+(?:[.+#][a-z0-9]+)*/g) ?? [];
const keyOf = (text: string) => words(text).join(' ');
const compact = (key: string) => key.replace(/[\s.]/g, '');
const SUFFIX = /(?:\.ai|\.io|\.com|\.app|\.so|\.co| ai| app)$/;

export type Resolution =
  | { status: 'one'; slug: string; fuzzy?: boolean }
  | { status: 'ambiguous'; slugs: string[] }
  | { status: 'none' };

export interface NameIndex {
  exact: Map<string, Set<string>>;
  alias: Map<string, Set<string>>;
  names: [slug: string, key: string][];
}

const put = (map: Map<string, Set<string>>, key: string, slug: string) => {
  if (!key) return;
  for (const k of new Set([key, compact(key)])) {
    const set = map.get(k) ?? new Set<string>();
    set.add(slug);
    map.set(k, set);
  }
};

/** Name lookups: the full name first, then aliases (the name without ".ai"/" AI", the slug). */
export function createNameIndex(tools: Pick<IntentTool, 'slug' | 'name'>[]): NameIndex {
  const exact = new Map<string, Set<string>>();
  const alias = new Map<string, Set<string>>();
  for (const t of tools) {
    const key = keyOf(t.name);
    put(exact, key, t.slug);
    put(alias, key.replace(SUFFIX, ''), t.slug);
    const slug = t.slug.replaceAll('-', ' ');
    put(alias, slug, t.slug);
    put(alias, slug.replace(/ (?:ai|app|com|io)$/, ''), t.slug);
  }
  return { exact, alias, names: tools.map((t) => [t.slug, keyOf(t.name)]) };
}

/** Optimal string alignment distance, stopping early once it exceeds `max`. */
const distance = (a: string, b: string, max: number) => {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      row.push(d);
      best = Math.min(best, d);
    }
    if (best > max) return max + 1;
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
};

const decide = (slugs: Iterable<string>, fuzzy = false): Resolution | null => {
  const list = [...new Set(slugs)];
  if (list.length === 1) return fuzzy ? { status: 'one', slug: list[0], fuzzy } : { status: 'one', slug: list[0] };
  return list.length ? { status: 'ambiguous', slugs: list.sort() } : null;
};

/**
 * One phrase to a catalog tool. Exact name, then alias, then a whole-word part of one name ("copilot"
 * names two tools, so it is ambiguous), then a near spelling. Never picks one of several.
 */
export function resolveName(phrase: string, index: NameIndex): Resolution {
  const key = keyOf(phrase);
  if (!key) return { status: 'none' };
  const flat = compact(key);
  for (const map of [index.exact, index.alias]) {
    const hit = decide([...(map.get(key) ?? []), ...(map.get(flat) ?? [])]);
    if (hit) return hit;
  }
  if (key.length >= 3) {
    const within = index.names.filter(([, name]) => ` ${name} `.includes(` ${key} `)).map(([slug]) => slug);
    const hit = decide(within);
    if (hit) return hit;
  }
  if (flat.length >= 5) {
    const max = flat.length >= 8 ? 2 : 1;
    let best = max + 1;
    let found: string[] = [];
    // Among equally close names, one the phrase starts ("claud" -> Claude, not Claid or Plaud) decides a tie.
    let prefixed: string[] = [];
    for (const map of [index.exact, index.alias]) {
      for (const [k, slugs] of map) {
        if (k.includes(' ')) continue;
        const d = distance(flat, k, max);
        if (d < best) [best, found, prefixed] = [d, [...slugs], k.startsWith(flat) ? [...slugs] : []];
        else if (d === best) {
          found.push(...slugs);
          if (k.startsWith(flat)) prefixed.push(...slugs);
        }
      }
    }
    const hit = best > max ? null : new Set(prefixed).size === 1 ? decide(prefixed, true) : decide(found, true);
    if (hit) return hit;
  }
  return { status: 'none' };
}

/* ---------- Constraints ---------- */

export type Constraint =
  | { key: 'access'; value: 'free' | 'trial'; phrase: string }
  | { key: 'opensource'; phrase: string }
  | { key: 'skill'; value: 'beginner'; phrase: string }
  | { key: 'offline'; phrase: string }
  | { key: 'noaccount'; phrase: string }
  | { key: 'platform'; value: Platform; phrase: string }
  /** `max` in the currency's minor units; `inclusive` for "up to", strict for "under". */
  | { key: 'price'; max: number; currency: string; period: 'month' | 'year'; inclusive: boolean; phrase: string };

/** Something the query asks for that no checked fact can answer yet. It is reported, never ignored silently. */
export interface Unsupported {
  key: 'watermark' | 'price';
  reason: 'no-fact' | 'no-currency';
  phrase: string;
}

const CURRENCY: [RegExp, string][] = [
  [/^(?:₹|rs\.?|inr|rupees?)$/, 'INR'],
  [/^(?:\$|us\$|usd|dollars?|bucks)$/, 'USD'],
  [/^(?:€|eur|euros?)$/, 'EUR'],
  [/^(?:£|gbp|pounds?)$/, 'GBP'],
];
const currencyOf = (text?: string) => (text ? CURRENCY.find(([re]) => re.test(text.trim()))?.[1] : undefined);
const minorDigits = (currency: string) => new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

const CUR = '₹|rs\\.?|inr|rupees?|us\\$|\\$|usd|dollars?|bucks|€|eur|euros?|£|gbp|pounds?';
const PRICE = new RegExp(
  `(?:^|\\s)(under|below|less than|cheaper than|up to|upto|at most|max(?:imum)?|within|no more than|<=?|≤)\\s*(${CUR})?\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\s*(${CUR})?` +
    `(?:\\s*(?:/|per|a|an|each)\\s*(month|mo|year|yr|annum)\\b|\\s+(monthly|yearly|annually)\\b)?`,
  'g',
);

const PLATFORM: [RegExp, Platform][] = [
  [/\b(?:on |for |with |in )?(?:(?:chrome|firefox|edge|safari|browser) (?:extension|add[- ]?on|plugin))s?\b/g, 'browser-extension'],
  [/\b(?:on |for |in )?(?:mac ?os|os x)\b/g, 'macos'],
  [/\b(?:on |for |in )?windows\b/g, 'windows'],
  [/\b(?:on |for |in )?(?:linux|ubuntu)\b/g, 'linux'],
  [/\b(?:on |for |in )?android\b/g, 'android'],
  [/\b(?:on |for |in )?(?:ios|iphone|ipad)\b/g, 'ios'],
  // Words that are platforms only after "on", "for", "with" or "via": "web design" is not a platform.
  [/\b(?:on|for|in) (?:a |the )?(?:mac|macbook)\b/g, 'macos'],
  [/\b(?:on|for|in) (?:the )?(?:web|browser)\b/g, 'web'],
  [/\b(?:on|for|in|via) (?:the )?(?:cli|command line|terminal)\b/g, 'cli'],
  [/\b(?:with|via|has) (?:an |a )?api\b/g, 'api'],
];

type Bare<T> = T extends unknown ? Omit<T, 'phrase'> : never;
type Simple = Exclude<Constraint, { key: 'price' } | { key: 'platform' }>;
const SIMPLE: [RegExp, Bare<Simple> | Bare<Unsupported>][] = [
  [/\b(?:no|without(?: any)?|zero|free of)\s+watermarks?\b|\bwatermark[- ]?(?:free|less)\b/g, { key: 'watermark', reason: 'no-fact' }],
  [/\b(?:with (?:a )?)?(?:free\s+)?trials?\b/g, { key: 'access', value: 'trial' }],
  [/\b(?:open[- ]?sourced?|foss|oss)\b/g, { key: 'opensource' }],
  [
    /\b(?:no|without(?: an?| any)?)\s+(?:sign[- ]?ups?|sign[- ]?ins?|log[- ]?ins?|accounts?|registration|registering)\b|\b(?:sign[- ]?up|login)[- ]free\b/g,
    { key: 'noaccount' },
  ],
  [/\b(?:for )?(?:100% |completely |totally )?free(?: of charge| forever| plans?| tier| version)?\b|\b(?:at )?no[- ]cost\b|\bgratis\b/g, { key: 'access', value: 'free' }],
  [/\b(?:works? )?offline\b|\b(?:without|no) (?:an? )?internet(?: connection)?\b/g, { key: 'offline' }],
  [/\b(?:for )?(?:complete |total |absolute )?(?:beginners?|novices?|newbies?|first[- ]timers?)(?:[- ]friendly)?\b/g, { key: 'skill', value: 'beginner' }],
];

/** Catalog names that contain a constraint word, so "Offline Translator" stays a name, not a filter. */
const TRIGGER = /\b(?:free|open|source|trial|offline|beginners?|windows|linux|android|ios|mac|watermarks?|account|login|sign)\b/;

export interface ParsedQuery {
  /** The query as searched: trimmed, collapsed and cut to MAX_QUERY. */
  query: string;
  intent: Intent;
  constraints: Constraint[];
  unsupported: Unsupported[];
  /** The words left once constraints are taken out, for the text search. */
  rest: string;
}

export type NamedPick = { phrase: string } & Resolution;
export type Intent =
  | { kind: 'compare'; picks: NamedPick[]; href?: string; curated?: string; problem?: 'too-many' | 'too-few' | 'unresolved' }
  | { kind: 'alternatives'; pick: NamedPick; href?: string }
  | { kind: 'search' };

export interface IntentContext {
  names: NameIndex;
  /** Slugs of the curated comparison pages, e.g. "chatgpt-vs-claude". */
  comparisons: Set<string>;
  /** Slugs of tools that have an /alternatives/<slug>/ page. */
  alternatives: Set<string>;
}

const CONNECTOR = /^(?:and|or|for|with|on|that|which|is|are|but|in|to|-|,)\s+|\s+(?:and|or|for|with|on|that|which|is|are|but|in|to|-|,)$/;
export const tidy = (text: string) => {
  let out = text.replace(/\s+/g, ' ').trim();
  for (let last = ''; last !== out; ) [last, out] = [out, out.replace(CONNECTOR, '').trim()];
  return out;
};

/** Hard constraints in a query, with the query's remaining words. Spans that are catalog names are left alone. */
export function extractConstraints(query: string, names?: NameIndex) {
  const lower = query.toLowerCase();
  const masked = lower.split('');
  const mask = (start: number, end: number) => masked.fill('\u0001', start, end);
  if (names) {
    for (const [, name] of names.names) {
      if (!TRIGGER.test(name)) continue;
      const pattern = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll(' ', '[^a-z0-9]+');
      for (const m of lower.matchAll(new RegExp(`(?:^|[^a-z0-9])(${pattern})(?![a-z0-9])`, 'g'))) mask(m.index + m[0].length - m[1].length, m.index + m[0].length);
    }
  }
  const constraints: Constraint[] = [];
  const unsupported: Unsupported[] = [];
  const spans: [number, number][] = [];
  const scan = (re: RegExp, take: (m: RegExpExecArray, phrase: string) => boolean | void) => {
    const text = masked.join('');
    re.lastIndex = 0;
    for (let m = re.exec(text); m; m = re.exec(text)) {
      const lead = m[0].length - m[0].trimStart().length;
      const start = m.index + lead;
      const end = m.index + m[0].length;
      if (end === start) {
        re.lastIndex++;
        continue;
      }
      if (take(m, query.slice(start, end)) === false) continue;
      spans.push([start, end]);
      mask(start, end);
    }
  };

  scan(PRICE, (m, phrase) => {
    const word = m[1];
    const currency = currencyOf(m[2]) ?? currencyOf(m[4]);
    // "under 5 minutes" is no budget: a number is a price only with a currency or a period.
    if (!currency && !m[5] && !m[6]) return false;
    if (!currency) return void unsupported.push({ key: 'price', reason: 'no-currency', phrase });
    const value = Number(m[3].replaceAll(',', ''));
    const period = /^(?:year|yr|annum|yearly|annually)$/.test(m[5] ?? m[6] ?? '') ? 'year' : 'month';
    const inclusive = /^(?:up to|upto|at most|max|maximum|within|no more than|<=|≤)$/.test(word);
    constraints.push({ key: 'price', max: Math.round(value * 10 ** minorDigits(currency)), currency, period, inclusive, phrase });
  });
  for (const [re, made] of SIMPLE) {
    scan(re, (_m, phrase) => {
      if ('reason' in made) unsupported.push({ ...made, phrase } as Unsupported);
      else constraints.push({ ...made, phrase } as Constraint);
    });
  }
  for (const [re, value] of PLATFORM) scan(re, (_m, phrase) => {
    constraints.push({ key: 'platform', value, phrase });
  });

  // Same constraint twice counts once.
  const seen = new Set<string>();
  const unique = constraints.filter((c) => {
    const id = JSON.stringify({ ...c, phrase: '' });
    return !seen.has(id) && seen.add(id);
  });
  let rest = '';
  let at = 0;
  for (const [start, end] of spans.sort((a, b) => a[0] - b[0])) {
    rest += `${query.slice(at, start)} `;
    at = Math.max(at, end);
  }
  rest = tidy(rest + query.slice(at));
  return { constraints: unique, unsupported, rest };
}

/* ---------- Intent ---------- */

const VS = /\s*(?:,|&|\bvs\.?(?=\s|$)|\bversus\b|\bv\.?(?=\s)|\bcompared (?:to|with)\b)\s*/;
const AND = /\s+(?:and|with|to|or)\s+/;

const splitPicks = (text: string, names: NameIndex) =>
  text
    .split(VS)
    .flatMap((part) => (AND.test(part) && resolveName(part, names).status !== 'one' ? part.split(AND) : [part]))
    .map((p) => p.trim())
    .filter(Boolean);

const ALT_PATTERNS = [
  /^(?:(?:best|good|top|free|cheap|cheaper|open[- ]source)\s+)*(?:alternatives?|replacements?|substitutes?|competitors?)\s+(?:to|for|of)\s+(.+)$/,
  /^(.+?)\s+(?:alternatives?|replacements?|competitors?)$/,
  /^(?:(?:tools?|apps?|sites?|something|anything)\s+)?(?:like|similar to)\s+(.+)$/,
];

const pick = (phrase: string, names: NameIndex): NamedPick => ({ phrase, ...resolveName(phrase, names) });

export function detectIntent(text: string, ctx: IntentContext): Intent {
  const lower = text.toLowerCase().trim();
  const compare = lower.match(/^(?:compare|comparing|comparison(?: of| between)?)\s+(.+)$/);
  const parts = compare ? splitPicks(compare[1], ctx.names) : VS.test(lower) && /\b(?:vs\.?|versus|v\.?|compared (?:to|with))(?:\s|$)/.test(lower) ? splitPicks(lower, ctx.names) : null;
  if (parts) {
    const picks = parts.map((p) => pick(p, ctx.names));
    if (picks.length > 4) return { kind: 'compare', picks, problem: 'too-many' };
    if (picks.some((p) => p.status !== 'one')) return { kind: 'compare', picks, problem: 'unresolved' };
    const slugs = [...new Set(picks.map((p) => (p.status === 'one' ? p.slug : '')))];
    if (slugs.length < 2) return { kind: 'compare', picks, problem: 'too-few' };
    const pair = slugs.length === 2 ? [...slugs].sort().join('-vs-') : '';
    if (pair && ctx.comparisons.has(pair)) return { kind: 'compare', picks, href: `/compare/${pair}/`, curated: pair };
    return { kind: 'compare', picks, href: `/compare/custom/?tools=${slugs.join(',')}` };
  }
  for (const re of ALT_PATTERNS) {
    const m = lower.match(re);
    if (!m) continue;
    const p = pick(m[1], ctx.names);
    if (p.status === 'none') continue;
    return p.status === 'one' && ctx.alternatives.has(p.slug) ? { kind: 'alternatives', pick: p, href: `/alternatives/${p.slug}/` } : { kind: 'alternatives', pick: p };
  }
  return { kind: 'search' };
}

/** The whole query: intent, constraints and the words left for the text search. */
export function parseQuery(raw: string, ctx: IntentContext): ParsedQuery {
  const query = raw.replace(/\s+/g, ' ').trim().slice(0, MAX_QUERY);
  const { constraints, unsupported, rest } = extractConstraints(query, ctx.names);
  // Read the intent without the constraints ("chatgpt vs claude for beginners"), then from the whole query in
  // case a constraint word was part of what was asked ("compare free x and y" where "Free X" is not a name).
  const fromRest = detectIntent(rest, ctx);
  const intent = fromRest.kind === 'search' ? detectIntent(query, ctx) : fromRest;
  return { query, intent, constraints, unsupported, rest };
}

/* ---------- Matching ---------- */

export type Verdict = 'yes' | 'no' | 'unknown';
export interface Check {
  key: Constraint['key'];
  verdict: Verdict;
  /** The verified price that satisfied a budget: [amount in minor units, currency, period]. */
  price?: [number, string, 'month' | 'year'];
  /** When the deciding fact was checked; a fact older than FRESH_DAYS counts as unknown. */
  checked?: string;
  stale?: boolean;
}

const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
export const isFresh = (checked: string | undefined, today: string) => !!checked && daysBetween(checked, today) <= FRESH_DAYS;

/** One constraint against one tool. Unknown when the fact is missing, plan-limited or stale; never a guess. */
export function checkConstraint(tool: IntentTool, c: Constraint, today: string): Check {
  const f = tool.facets ?? {};
  const offerFacts = c.key === 'access' || c.key === 'price';
  if (offerFacts && (f.access || f.prices) && !isFresh(f.checked, today)) return { key: c.key, verdict: 'unknown', checked: f.checked, stale: true };
  const result = (verdict: Verdict, extra: Partial<Check> = {}): Check => ({ key: c.key, verdict, ...(offerFacts && f.checked ? { checked: f.checked } : {}), ...extra });
  switch (c.key) {
    case 'access':
      if (!f.access) return result('unknown');
      if (c.value === 'free') return result(f.access === 'free' || f.access === 'free-plan' ? 'yes' : 'no');
      return result(f.access === 'trial' || (f.trialDays ?? 0) > 0 ? 'yes' : 'no');
    case 'price': {
      if (f.access === 'free') return result('yes', { price: [0, c.currency, c.period] });
      if (!f.prices) return result('unknown');
      const fits = (f.prices ?? [])
        .filter(([, currency, period]) => currency === c.currency && period === c.period)
        .sort((a, b) => a[0] - b[0])[0];
      if (fits && (c.inclusive ? fits[0] <= c.max : fits[0] < c.max)) return result('yes', { price: [fits[0], fits[1], c.period] });
      // A price in another currency or period is never converted: it does not meet the budget.
      return result('no');
    }
    case 'opensource':
      return result(tool.openSource ? 'yes' : 'no');
    case 'skill':
      return result(tool.skillLevel === c.value ? 'yes' : 'no');
    case 'offline':
      return result(f.offline ? 'yes' : 'unknown');
    case 'noaccount':
      return result(f.noAccount ? 'yes' : 'unknown');
    case 'platform':
      return result(f.platforms ? (f.platforms.includes(c.value) ? 'yes' : 'no') : 'unknown');
  }
}

/* ---------- The shared filter and sort ---------- */

/** The page's filters, as read from the address by searchState.ts. */
export interface Filters {
  q: string;
  category: string;
  pricing: '' | 'free-start' | Pricing;
  skill: '' | SkillLevel;
  sort: 'popular' | 'newest';
  access: '' | 'free' | 'trial';
  platform: '' | Platform;
  offline: boolean;
  noaccount: boolean;
  opensource: boolean;
  under?: { max: number; currency: string; period: 'month' | 'year' };
}

/** Visible filters as constraints. */
export function explicitConstraints(f: Filters): Constraint[] {
  const out: Constraint[] = [];
  if (f.access) out.push({ key: 'access', value: f.access, phrase: '' });
  if (f.opensource) out.push({ key: 'opensource', phrase: '' });
  if (f.offline) out.push({ key: 'offline', phrase: '' });
  if (f.noaccount) out.push({ key: 'noaccount', phrase: '' });
  if (f.platform) out.push({ key: 'platform', value: f.platform, phrase: '' });
  if (f.under) out.push({ key: 'price', ...f.under, inclusive: false, phrase: '' });
  return out;
}

/**
 * Visible filters win: a constraint read from the query is dropped when a visible filter sets the same thing
 * (the skill menu decides over "for beginners"). The dropped ones are returned so the page can say so.
 */
export function combineConstraints(f: Filters, inferred: Constraint[]) {
  const explicit = explicitConstraints(f);
  const taken = new Set<string>(explicit.map((c) => c.key));
  if (f.skill) taken.add('skill');
  const kept = inferred.filter((c) => !taken.has(c.key));
  return { constraints: [...explicit, ...kept], inferred: kept, overridden: inferred.filter((c) => taken.has(c.key)) };
}

/** The query without one inferred constraint, so removing a filter chip removes its words too. */
export function removeConstraint(query: string, c: Pick<Constraint, 'phrase'>) {
  if (!c.phrase) return query;
  const at = query.toLowerCase().indexOf(c.phrase.toLowerCase());
  return at < 0 ? query : tidy(`${query.slice(0, at)} ${query.slice(at + c.phrase.length)}`);
}

export interface SearchOutcome {
  parsed: ParsedQuery;
  /** Tools that meet every hard constraint, in relevance (or chosen) order. */
  tools: IntentTool[];
  /** Tools that meet no constraint's "no" but have at least one unknown: show them apart, labelled. */
  related: IntentTool[];
  evidence: Map<string, Check[]>;
  constraints: Constraint[];
  overridden: Constraint[];
}

const legacy = (t: IntentTool, f: Filters) =>
  (!f.category || t.category === f.category) &&
  (!f.pricing || t.pricing === f.pricing || (f.pricing === 'free-start' && t.pricing !== 'paid')) &&
  (!f.skill || t.skillLevel === f.skill);

/**
 * Filter and sort, shared by the search box and the Tools page. `rank` is search.ts's ranking over the same
 * tools; `tools` is in popularity order. A query keeps relevance order; without one, `sort` applies.
 */
export function searchTools(tools: IntentTool[], f: Filters, ctx: IntentContext, rank: (q: string) => string[], today: string): SearchOutcome {
  const parsed = parseQuery(f.q, ctx);
  const { constraints, overridden } = combineConstraints(f, parsed.constraints);
  let list = tools;
  if (parsed.rest) {
    const bySlug = new Map(tools.map((t) => [t.slug, t]));
    list = rank(parsed.rest)
      .map((slug) => bySlug.get(slug))
      .filter((t) => t !== undefined);
  } else if (f.sort === 'newest') {
    list = [...tools].sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? '') || (b.popularity ?? 0) - (a.popularity ?? 0));
  }
  const strict: IntentTool[] = [];
  const related: IntentTool[] = [];
  const evidence = new Map<string, Check[]>();
  for (const t of list) {
    if (!legacy(t, f)) continue;
    const checks = constraints.map((c) => checkConstraint(t, c, today));
    if (checks.some((e) => e.verdict === 'no')) continue;
    if (checks.length) evidence.set(t.slug, checks);
    (checks.every((e) => e.verdict === 'yes') ? strict : related).push(t);
  }
  return { parsed, tools: strict, related, evidence, constraints, overridden };
}

/** Tools like this one, by shared capabilities (the fallback when it has no alternatives page). */
export function similarTools(slug: string, tools: IntentTool[], limit = 6) {
  const tool = tools.find((t) => t.slug === slug);
  if (!tool) return [];
  const caps = new Set(tool.capabilities);
  return tools
    .filter((t) => t.slug !== slug)
    .map((t) => ({ t, overlap: t.capabilities.filter((c) => caps.has(c)).length + (t.capabilities[0] === tool.capabilities[0] ? 1 : 0) }))
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || (b.t.popularity ?? 0) - (a.t.popularity ?? 0))
    .slice(0, limit)
    .map((x) => x.t);
}

/** Curated comparisons worth showing: both tools are among the top results. */
export const relevantComparisons = (comparisonSlugs: Iterable<string>, resultSlugs: string[], top = 12) => {
  const near = new Set(resultSlugs.slice(0, top));
  return [...comparisonSlugs].filter((slug) => slug.split('-vs-').every((s) => near.has(s)));
};

/** Pipelines that use a capability the query asks for. */
export const relevantPipelines = <P extends { capabilities: string[] }>(pipelines: P[], wanted: Set<string>) =>
  wanted.size ? pipelines.filter((p) => p.capabilities.some((c) => wanted.has(c))) : [];
