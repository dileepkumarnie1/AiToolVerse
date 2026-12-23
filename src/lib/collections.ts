// D07: private collections kept with an account (owner decision H01: account sync). Pure, no browser or
// Firebase: `npm run test:collections`. Shape, caps, compatibility and rollback: docs/sync.md.
//
// Each collection is a flat list of short strings in the user's own document, so the Firestore rules can
// check every item with one pattern (no per-item maps, no loops) and the document stays far below 1 MiB:
// - compares:  saved comparisons, "a,b,c,d|care1,care2": 2 to 4 tool slugs in order, then up to 3 rows to put first.
// - workflows: pipeline choices, "pipeline|step:tool,step:tool" plus "|free" when the free-only switch is on.
// - stack:     tools the visitor uses, by slug.
// - watched:   tools the visitor wants news of, by slug. Nothing is sent anywhere yet (that needs H02).
// No names, notes, prices, dates or anything typed: only public catalog ids the visitor chose.

// The comparison limits, copied so every page that reads an account does not load the comparison engine.
// `npm run test:collections` checks they match compare.ts and compareUrl.ts.
export const MAX_TOOLS = 4;
export const MAX_PRIORITIES = 3;
export const PRIORITY_KEYS = ['cost', 'access', 'trial', 'skill', 'platforms', 'account', 'open-source', 'api', 'offline'];

export const COLLECTION_FIELDS = ['compares', 'workflows', 'stack', 'watched'] as const;
export type CollectionField = (typeof COLLECTION_FIELDS)[number];

export const CAPS: Record<CollectionField, number> = { compares: 20, workflows: 30, stack: 50, watched: 100 };

/** A slug as the catalog writes it, and the longest the rules accept. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MAX = 60;
const isSlug = (s: string) => s.length <= SLUG_MAX && SLUG.test(s);

export interface SavedCompare {
  tools: string[];
  care: string[];
}
export interface SavedWorkflow {
  pipeline: string;
  picks: Record<string, string>;
  free: boolean;
}
export interface Collections {
  compares: SavedCompare[];
  workflows: SavedWorkflow[];
  stack: string[];
  watched: string[];
}

export const EMPTY_COLLECTIONS: Collections = { compares: [], workflows: [], stack: [], watched: [] };

/** Every field the current rules allow in `users/{uid}`. */
export const ACCOUNT_FIELDS = ['profile', 'savedTools', 'progress', ...COLLECTION_FIELDS, 'updatedAt'];

/**
 * A document only the previous site wrote: it holds its favourites list, or fields the current rules
 * reject and no `updatedAt` (every write by this site sets one). Only such a document may be replaced.
 * A document this site wrote is never rewritten on read, so a field added by a newer release of the
 * site survives an older page that does not know it yet (docs/sync.md).
 */
export const isPreviousSiteDoc = (data: Record<string, unknown>) =>
  'favoriteToolIds' in data || (!('updatedAt' in data) && Object.keys(data).some((k) => !ACCOUNT_FIELDS.includes(k)));

// ---- One item ----

export function encodeCompare(c: SavedCompare): string | null {
  const tools = [...new Set(c.tools)];
  const care = [...new Set(c.care)];
  if (tools.length < 2 || tools.length > MAX_TOOLS || !tools.every(isSlug)) return null;
  if (care.length > MAX_PRIORITIES || !care.every((k) => PRIORITY_KEYS.includes(k))) return null;
  return care.length ? `${tools.join(',')}|${care.join(',')}` : tools.join(',');
}

export function decodeCompare(raw: unknown): SavedCompare | null {
  if (typeof raw !== 'string' || raw.length > 400) return null;
  const parts = raw.split('|');
  if (parts.length > 2) return null;
  const tools = parts[0].split(',');
  const care = parts[1] ? parts[1].split(',') : [];
  const item = { tools, care };
  // Read back only what would be written: one rule for both ways.
  return encodeCompare(item) === raw ? item : null;
}

/** At most 12 steps per pipeline are kept, the longest pipeline the catalog has had room for. */
export const MAX_WORKFLOW_STEPS = 12;
const STEP_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function encodeWorkflow(w: SavedWorkflow): string | null {
  if (!isSlug(w.pipeline)) return null;
  const pairs = Object.entries(w.picks);
  if (pairs.length === 0 && !w.free) return null;
  if (pairs.length > MAX_WORKFLOW_STEPS) return null;
  if (!pairs.every(([step, tool]) => step.length <= SLUG_MAX && STEP_ID.test(step) && isSlug(tool))) return null;
  const picks = pairs.map(([step, tool]) => `${step}:${tool}`).join(',');
  return `${w.pipeline}|${picks}${w.free ? '|free' : ''}`;
}

export function decodeWorkflow(raw: unknown): SavedWorkflow | null {
  if (typeof raw !== 'string' || raw.length > 1600) return null;
  const parts = raw.split('|');
  if (parts.length < 2 || parts.length > 3 || (parts.length === 3 && parts[2] !== 'free')) return null;
  const picks: Record<string, string> = {};
  for (const pair of parts[1] ? parts[1].split(',') : []) {
    const [step, tool, extra] = pair.split(':');
    if (extra !== undefined || !step || !tool || Object.hasOwn(picks, step)) return null;
    picks[step] = tool;
  }
  const item = { pipeline: parts[0], picks, free: parts.length === 3 };
  return encodeWorkflow(item) === raw ? item : null;
}

// ---- Whole lists ----

/** Keeps the well-formed, distinct items in order, up to the cap; a bad item is dropped on its own. */
function keepList<T>(raw: unknown, cap: number, decode: (v: unknown) => T | null, key: (v: T) => string): T[] {
  if (!Array.isArray(raw)) return [];
  const out: T[] = [];
  const seen = new Set<string>();
  for (const v of raw.slice(0, cap * 2)) {
    const item = decode(v);
    if (item === null) continue;
    const k = key(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
    if (out.length === cap) break;
  }
  return out;
}

const slugItem = (v: unknown) => (typeof v === 'string' && isSlug(v) ? v : null);

/** Reads the collections from a stored record (an account document or a browser copy). Missing means empty. */
export function readCollections(data: Record<string, unknown> | null | undefined): Collections {
  return {
    compares: keepList(data?.compares, CAPS.compares, decodeCompare, (c) => encodeCompare(c)!),
    // One saved set of choices per pipeline: the first one listed wins.
    workflows: keepList(data?.workflows, CAPS.workflows, decodeWorkflow, (w) => w.pipeline),
    stack: keepList(data?.stack, CAPS.stack, slugItem, (s) => s),
    watched: keepList(data?.watched, CAPS.watched, slugItem, (s) => s),
  };
}

/** The stored form of one collection, as the rules check it. */
export function writeCollection(field: CollectionField, c: Collections): string[] {
  switch (field) {
    case 'compares':
      return c.compares.map(encodeCompare).filter((s): s is string => s !== null).slice(0, CAPS.compares);
    case 'workflows':
      return c.workflows.map(encodeWorkflow).filter((s): s is string => s !== null).slice(0, CAPS.workflows);
    default:
      return c[field].filter(isSlug).slice(0, CAPS[field]);
  }
}

/**
 * Joins this browser's collections into the account's after sign-in: the account's items come first and
 * keep their order, the browser's new ones follow, and nothing past a cap is added. `dropped` counts what
 * did not fit, so the page can say so instead of losing it silently.
 */
export function mergeCollections(account: Collections, guest: Collections): { merged: Collections; dropped: number } {
  let dropped = 0;
  const join = <T,>(a: T[], g: T[], cap: number, key: (v: T) => string) => {
    const keys = new Set(a.map(key));
    const extra = g.filter((v) => !keys.has(key(v)));
    const room = Math.max(0, cap - a.length);
    dropped += Math.max(0, extra.length - room);
    return [...a, ...extra.slice(0, room)];
  };
  return {
    merged: {
      compares: join(account.compares, guest.compares, CAPS.compares, (c) => encodeCompare(c) ?? ''),
      // The account's choices for a pipeline win over the browser's.
      workflows: join(account.workflows, guest.workflows, CAPS.workflows, (w) => w.pipeline),
      stack: join(account.stack, guest.stack, CAPS.stack, (s) => s),
      watched: join(account.watched, guest.watched, CAPS.watched, (s) => s),
    },
    dropped,
  };
}

// ---- Changes (D07b) ----

/**
 * Account and browser writes of the collections. U08 switched them on with the buttons that call them,
 * after the owner tried them signed in on its preview (docs/sync.md). Set back to false to stop every
 * write at once; reading and keeping the lists stays on either way.
 */
export const COLLECTION_WRITES = true;

/** What a change did. `full` and `invalid` change nothing: the page says so; nothing is dropped to make room. */
export type CollectionOutcome = 'saved' | 'removed' | 'unchanged' | 'full' | 'invalid';
export interface CollectionResult {
  collections: Collections;
  outcome: CollectionOutcome;
  /** The collection the change touched, so a write sends only that field. */
  field: CollectionField;
}

const compareKey = (tools: string[]) => tools.join(',');

/**
 * Saves a comparison at the top of the list. The same tools in the same order are one comparison: saving
 * it again updates its rows to put first and moves it to the top.
 */
export function saveCompare(c: Collections, item: SavedCompare): CollectionResult {
  const done = (collections: Collections, outcome: CollectionOutcome): CollectionResult => ({ collections, outcome, field: 'compares' });
  const encoded = encodeCompare(item);
  if (encoded === null) return done(c, 'invalid');
  const clean = decodeCompare(encoded)!;
  const key = compareKey(clean.tools);
  const rest = c.compares.filter((x) => compareKey(x.tools) !== key);
  if (c.compares[0] && encodeCompare(c.compares[0]) === encoded) return done(c, 'unchanged');
  if (rest.length === c.compares.length && rest.length >= CAPS.compares) return done(c, 'full');
  return done({ ...c, compares: [clean, ...rest] }, 'saved');
}

/** Removes the comparison of these tools, in this order. */
export function removeCompare(c: Collections, tools: string[]): CollectionResult {
  const key = compareKey(tools);
  const compares = c.compares.filter((x) => compareKey(x.tools) !== key);
  return { collections: { ...c, compares }, outcome: compares.length < c.compares.length ? 'removed' : 'unchanged', field: 'compares' };
}

/**
 * Saves a pipeline's choices at the top of the list, replacing any earlier ones for that pipeline. Choices
 * with no picked tool and the free-only switch off are the pipeline's defaults: saving them removes the entry.
 */
export function saveWorkflow(c: Collections, w: SavedWorkflow): CollectionResult {
  const done = (collections: Collections, outcome: CollectionOutcome): CollectionResult => ({ collections, outcome, field: 'workflows' });
  if (!isSlug(w.pipeline)) return done(c, 'invalid');
  if (Object.keys(w.picks).length === 0 && !w.free) return removeWorkflow(c, w.pipeline);
  const encoded = encodeWorkflow(w);
  if (encoded === null) return done(c, 'invalid');
  const clean = decodeWorkflow(encoded)!;
  const rest = c.workflows.filter((x) => x.pipeline !== w.pipeline);
  if (c.workflows[0] && encodeWorkflow(c.workflows[0]) === encoded) return done(c, 'unchanged');
  if (rest.length === c.workflows.length && rest.length >= CAPS.workflows) return done(c, 'full');
  return done({ ...c, workflows: [clean, ...rest] }, 'saved');
}

/** Removes a pipeline's saved choices. */
export function removeWorkflow(c: Collections, pipeline: string): CollectionResult {
  const workflows = c.workflows.filter((x) => x.pipeline !== pipeline);
  return { collections: { ...c, workflows }, outcome: workflows.length < c.workflows.length ? 'removed' : 'unchanged', field: 'workflows' };
}

/**
 * Adds a tool to the top of the stack or the watched list, or takes it out. `want` is the state the visitor
 * asked for, so a change made meanwhile in another tab is not undone.
 */
export function setInList(c: Collections, field: 'stack' | 'watched', slug: string, want: boolean): CollectionResult {
  const done = (collections: Collections, outcome: CollectionOutcome): CollectionResult => ({ collections, outcome, field });
  if (!isSlug(slug)) return done(c, 'invalid');
  const has = c[field].includes(slug);
  if (has === want) return done(c, 'unchanged');
  if (!want) return done({ ...c, [field]: c[field].filter((s) => s !== slug) }, 'removed');
  if (c[field].length >= CAPS[field]) return done(c, 'full');
  return done({ ...c, [field]: [slug, ...c[field]] }, 'saved');
}
