// D05: one evidence-based comparison engine for the curated pairs (/compare/<a>-vs-<b>/) and the custom
// builder (/compare/custom/). Pure and free of catalog imports, so the same picks give the same model on
// both routes and scripts/compare-test.mjs can run it directly. It returns data and reason codes, never
// UI text: U06 decides how a row, a reason or an unknown is worded.
//
// Rules (docs/BUILD-PLAN.md, D05):
// - A missing catalog tag or fact is "not listed" or "unknown", never "no".
// - Offers count only while current (FRESH_DAYS, owner decision H05); older ones are "stale".
// - Prices are compared only on the same basis: same currency, per person, same billing basis. Nothing is converted.
// - A "best" value is marked only when every tool has a comparable known value; ties mark every tied tool.
// - Pipeline counts and Hacker News attention are context, never part of a verdict.
// - No universal winner and no fallback reason: a tool with no evidenced reason gets none.
import { budgetPlans, isCurrent } from './offer.ts';
import type { Access, Fact, Plan, Platform, SkillLevel, ToolCompareEntry, ToolFacts } from './types';

export const MIN_TOOLS = 2;
export const MAX_TOOLS = 4;

/** A pick whose details could not be loaded (custom builder). It blocks every verdict. */
export interface FailedPick {
  slug: string;
  failed: true;
}
export type Pick = ToolCompareEntry | FailedPick;

export type RowKey =
  | 'use-case'
  | 'access'
  | 'trial'
  | 'cost'
  | 'platforms'
  | 'account'
  | 'open-source'
  | 'skill'
  | 'api'
  | 'offline'
  | 'integrations'
  | 'file-types'
  | 'collaboration'
  | 'commercial-use'
  | 'trains-on-data';

/** Where a value comes from: a dated official source, or our own catalog listing. */
export type SourceEvidence = { kind: 'source'; source: string; checkedAt: string; current: boolean };
export type Evidence = SourceEvidence | { kind: 'catalog' };

export interface Cell {
  slug: string;
  /**
   * known: holds on every plan. plan-dependent: holds on the named plans only. stale: checked over FRESH_DAYS ago.
   * incomparable: known, but not on a basis the other tools share (e.g. another currency); never compared.
   */
  state: 'known' | 'plan-dependent' | 'stale' | 'incomparable' | 'unknown';
  value?: string | number | boolean | string[];
  /** Extra data for the value, e.g. the free plan's limits or the plan behind a price. */
  detail?: { freeLimits?: string; plan?: Plan; basis?: CostBasis; plans?: string[] };
  evidence?: Evidence;
}

/** same: every tool known and equal. different: at least two known values differ. partial: known values agree but some are unknown. unknown: nothing known. */
export type RowStatus = 'same' | 'different' | 'partial' | 'unknown';

export interface Row {
  key: RowKey;
  group: 'general' | 'category';
  /** The comparable unit, when the row has one (e.g. "USD/month per person"). */
  unit?: string;
  cells: Cell[];
  status: RowStatus;
  /** Tools holding the best comparable value (lowest cost, longest trial…), set only with complete evidence. Several means a tie. */
  best?: string[];
  priority: boolean;
}

export interface MatrixEntry {
  capability: string;
  /** Tools the catalog lists for it, in column order. */
  listed: string[];
  /** Tools not listed for it. Not listed is not proof that a tool can't do it. */
  notListed: string[];
}

export type ReasonCode =
  | 'use-case'
  | 'free-start'
  | 'only-free-access'
  | 'lowest-cost'
  | 'longest-trial'
  | 'open-source'
  | 'easiest'
  | 'no-account'
  | 'offline'
  | 'api'
  | 'platform'
  | 'listed-capability'
  | 'paid-only'
  | 'higher-cost'
  | 'harder'
  | 'listed-con';

export interface Reason {
  code: ReasonCode;
  /** The row or capability the reason rests on; every reason traces to one. */
  row: RowKey | 'capabilities' | 'cons';
  /** Values the wording needs: a capability id, a platform, a price plan, a con… */
  params?: Record<string, string | number>;
  evidence?: Evidence;
  /** True when the reason rests on a catalog tag that other tools merely lack (not proof of absence). */
  listingOnly?: boolean;
}

export type Verdict =
  | 'too-few' // fewer than MIN_TOOLS usable picks
  | 'too-many' // more than MAX_TOOLS picks
  | 'incomplete' // a pick failed to load: no verdict from a partial selection
  | 'insufficient-evidence' // differences may exist but nothing known separates the tools
  | 'no-differences' // every known row is the same and no reason was found
  | 'differences';

export interface Context {
  slug: string;
  /** Kept out of every verdict (D05.3). */
  pipelines: number;
  trendPoints?: number;
  alternatives: boolean;
}

export interface CompareModel {
  verdict: Verdict;
  /** Picks in the order given; failed picks are kept so the UI can offer Retry. */
  slugs: string[];
  failed: string[];
  /** The category every tool shares, or null for a cross-category comparison (general rows only). */
  category: string | null;
  rows: Row[];
  /** Row keys a category would show but no tool has a checked value for yet. */
  unchecked: RowKey[];
  matrix: MatrixEntry[];
  choose: Record<string, Reason[]>;
  drawbacks: Record<string, Reason[]>;
  /** Rows where every tool has the same known value. */
  ties: RowKey[];
  context: Context[];
}

export interface CompareOptions {
  /** YYYY-MM-DD; decides which checked offers are current. */
  today: string;
  /** Rows the visitor cares about most: marked and listed first among the reasons. */
  priorities?: RowKey[];
}

const GENERAL: RowKey[] = ['use-case', 'access', 'trial', 'cost', 'platforms', 'account', 'open-source', 'skill'];

/**
 * Extra rows per category, from the verified facts the catalog holds. Category facts the schema does not
 * hold yet (video length and resolution, coding quotas, meeting languages…) wait for D02/D08 fields.
 */
export const CATEGORY_ROWS: Partial<Record<string, RowKey[]>> = {
  video: ['commercial-use', 'file-types', 'api'],
  image: ['commercial-use', 'file-types', 'api'],
  audio: ['commercial-use', 'file-types', 'api'],
  coding: ['api', 'offline', 'integrations'],
  productivity: ['integrations', 'collaboration', 'file-types', 'trains-on-data'],
  writing: ['file-types', 'integrations', 'trains-on-data'],
  research: ['file-types', 'integrations', 'trains-on-data'],
  business: ['integrations', 'api', 'collaboration'],
  data: ['file-types', 'api', 'integrations'],
  automation: ['integrations', 'api'],
};

const FACT_FOR: Partial<Record<RowKey, keyof ToolFacts>> = {
  platforms: 'platforms',
  account: 'accountRequired',
  api: 'api',
  offline: 'offline',
  integrations: 'integrations',
  'file-types': 'fileTypes',
  collaboration: 'collaboration',
  'commercial-use': 'commercialUse',
  'trains-on-data': 'trainsOnUserData',
};

/** Order from easiest to start with free (lower is freer). Unknown is never ranked. */
const ACCESS_RANK: Record<Exclude<Access, 'unknown'>, number> = { free: 0, 'free-plan': 1, credits: 2, trial: 3, paid: 4 };
const SKILL_RANK: Record<SkillLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };

const isFailed = (p: Pick): p is FailedPick => (p as FailedPick).failed === true;
const catalog: Evidence = { kind: 'catalog' };
const sourceOf = (e: { source: string; checkedAt: string }, today: string): SourceEvidence => ({
  kind: 'source',
  source: e.source,
  checkedAt: e.checkedAt,
  current: isCurrent(e.checkedAt, today),
});

const sameValue = (a: Cell['value'], b: Cell['value']) =>
  Array.isArray(a) && Array.isArray(b) ? a.length === b.length && [...a].sort().join('\u0000') === [...b].sort().join('\u0000') : a === b;

function statusOf(cells: Cell[]): RowStatus {
  const known = cells.filter((c) => c.state === 'known');
  if (known.length === 0) return 'unknown';
  if (known.some((c) => !sameValue(c.value, known[0].value))) return 'different';
  return known.length === cells.length ? 'same' : 'partial';
}

// ---------- cost ----------

/** The billing basis prices are compared on. "month" is month to month; "year" is the yearly total, commitments included. */
export interface CostBasis {
  currency: string;
  period: 'month' | 'year';
}

const yearlyTotal = (p: Plan) => (p.period === 'year' ? p.amount : p.amount * 12);

/** The lowest current per-person price on a basis, or undefined. Regional prices are left out. */
function lowestOn(entry: ToolCompareEntry, basis: CostBasis, today: string): Plan | undefined {
  const plans = budgetPlans(entry.offer, today).filter((p) => p.currency === basis.currency && !p.region);
  const fit = basis.period === 'month' ? plans.filter((p) => p.period === 'month' && !p.annualCommitment) : plans;
  if (!fit.length) return undefined;
  const amount = (p: Plan) => (basis.period === 'month' ? p.amount : yearlyTotal(p));
  return fit.reduce((a, b) => (amount(b) < amount(a) ? b : a));
}

/** The one basis every tool has a price on, month to month first. Undefined when there is none. */
export function commonBasis(all: ToolCompareEntry[], today: string): CostBasis | undefined {
  // Free products cost nothing on any basis, so they never block one.
  const entries = all.filter((e) => !(e.offer?.access === 'free' && isCurrent(e.offer.checkedAt, today)));
  if (!entries.length) return undefined;
  const currencies = new Set(entries.flatMap((e) => budgetPlans(e.offer, today).map((p) => p.currency)));
  for (const period of ['month', 'year'] as const)
    for (const currency of [...currencies].sort()) {
      const basis = { currency, period };
      if (entries.every((e) => lowestOn(e, basis, today))) return basis;
    }
  return undefined;
}

function costCells(entries: ToolCompareEntry[], today: string): { cells: Cell[]; basis?: CostBasis } {
  const basis = commonBasis(entries, today);
  const cells = entries.map((e): Cell => {
    if (!e.offer) return { slug: e.slug, state: 'unknown' };
    const evidence = sourceOf(e.offer, today);
    if (!evidence.current) return { slug: e.slug, state: 'stale', evidence };
    // Free products cost nothing on every basis.
    if (e.offer.access === 'free') return { slug: e.slug, state: 'known', value: 0, evidence };
    const any = budgetPlans(e.offer, today)[0];
    if (!basis) return any ? { slug: e.slug, state: 'incomparable', detail: { plan: any }, evidence } : { slug: e.slug, state: 'unknown', evidence };
    const plan = lowestOn(e, basis, today)!;
    return { slug: e.slug, state: 'known', value: basis.period === 'month' ? plan.amount : yearlyTotal(plan), detail: { plan, basis }, evidence };
  });
  return { cells, basis };
}

// ---------- rows ----------

function factCell<T>(slug: string, fact: Fact<T> | undefined, today: string, map?: (v: T) => Cell['value']): Cell {
  if (!fact) return { slug, state: 'unknown' };
  const value = map ? map(fact.value) : (fact.value as Cell['value']);
  return {
    slug,
    state: fact.plans?.length ? 'plan-dependent' : 'known',
    value,
    ...(fact.plans?.length ? { detail: { plans: fact.plans } } : {}),
    evidence: sourceOf(fact, today),
  };
}

function cellsFor(key: RowKey, entries: ToolCompareEntry[], today: string): { cells: Cell[]; unit?: string; best?: string[] } {
  switch (key) {
    case 'use-case':
      return { cells: entries.map((e) => ({ slug: e.slug, state: 'known', value: e.capabilities[0], evidence: catalog })) };
    case 'open-source':
      return { cells: entries.map((e) => ({ slug: e.slug, state: 'known', value: e.openSource, evidence: catalog })) };
    case 'skill':
      return { cells: entries.map((e) => ({ slug: e.slug, state: 'known', value: e.skillLevel, evidence: catalog })) };
    case 'access': {
      const cells = entries.map((e): Cell => {
        if (!e.offer || e.offer.access === 'unknown') return { slug: e.slug, state: 'unknown' };
        const evidence = sourceOf(e.offer, today);
        if (!evidence.current) return { slug: e.slug, state: 'stale', value: e.offer.access, evidence };
        return { slug: e.slug, state: 'known', value: e.offer.access, ...(e.offer.freeLimits ? { detail: { freeLimits: e.offer.freeLimits } } : {}), evidence };
      });
      return { cells, best: bestBy(cells, (v) => -ACCESS_RANK[v as Exclude<Access, 'unknown'>]) };
    }
    case 'trial': {
      // A trial is known only from a current offer; a current offer without one means no trial is listed.
      const cells = entries.map((e): Cell => {
        if (!e.offer) return { slug: e.slug, state: 'unknown' };
        const evidence = sourceOf(e.offer, today);
        if (!evidence.current) return { slug: e.slug, state: 'stale', evidence };
        return { slug: e.slug, state: 'known', value: e.offer.trial?.days ?? 0, evidence };
      });
      const best = bestBy(cells, (v) => v as number);
      return { cells, unit: 'days', best: best && cells.some((c) => (c.value as number) > 0) ? best : undefined };
    }
    case 'cost': {
      const { cells, basis } = costCells(entries, today);
      if (!basis) return { cells };
      return { cells, unit: `${basis.currency}/${basis.period} per person`, best: bestBy(cells, (v) => -(v as number)) };
    }
    default: {
      const factKey = FACT_FOR[key]!;
      return { cells: entries.map((e) => factCell(e.slug, e.facts?.[factKey] as Fact<unknown> | undefined, today)) };
    }
  }
}

/** Tools with the highest score, only when every cell is known (complete evidence). Ties return them all. */
function bestBy(cells: Cell[], score: (v: Cell['value']) => number): string[] | undefined {
  if (cells.some((c) => c.state !== 'known' || c.value === undefined)) return undefined;
  const scores = cells.map((c) => score(c.value));
  const top = Math.max(...scores);
  // When everyone is equal there is nothing to highlight: that is a tie row, not a best value.
  if (scores.every((s) => s === top)) return undefined;
  return cells.filter((_, i) => scores[i] === top).map((c) => c.slug);
}

// ---------- reasons ----------

function reasonsFor(entry: ToolCompareEntry, entries: ToolCompareEntry[], rows: Row[], matrix: MatrixEntry[]): { choose: Reason[]; drawbacks: Reason[] } {
  const choose: Reason[] = [];
  const drawbacks: Reason[] = [];
  const row = (k: RowKey) => rows.find((r) => r.key === k);
  const cell = (k: RowKey, slug = entry.slug) => row(k)?.cells.find((c) => c.slug === slug);
  const others = entries.filter((e) => e.slug !== entry.slug);
  const alone = (r: Row | undefined) => r?.best?.length === 1 && r.best[0] === entry.slug;

  // Use case: the catalog's primary task differs from every other tool's.
  const use = cell('use-case')!;
  if (others.every((o) => cell('use-case', o.slug)!.value !== use.value)) choose.push({ code: 'use-case', row: 'use-case', params: { capability: use.value as string }, evidence: catalog });

  // Free access: only with complete, current evidence for every tool.
  const access = row('access');
  if (access?.best) {
    const mine = cell('access')!;
    if (access.best.includes(entry.slug)) {
      const code: ReasonCode = access.best.length === 1 ? 'only-free-access' : 'free-start';
      if (ACCESS_RANK[mine.value as Exclude<Access, 'unknown'>] <= ACCESS_RANK['free-plan'] && access.best.length < entries.length)
        choose.push({ code, row: 'access', params: { access: mine.value as string }, evidence: mine.evidence });
    } else if (mine.value === 'paid') drawbacks.push({ code: 'paid-only', row: 'access', evidence: mine.evidence });
  }

  const cost = row('cost');
  if (cost?.best) {
    const mine = cell('cost')!;
    if (cost.best.includes(entry.slug)) choose.push({ code: 'lowest-cost', row: 'cost', params: { amount: mine.value as number, unit: cost.unit!, tied: cost.best.length - 1 }, evidence: mine.evidence });
    else drawbacks.push({ code: 'higher-cost', row: 'cost', params: { amount: mine.value as number, unit: cost.unit! }, evidence: mine.evidence });
  }

  const trial = row('trial');
  if (alone(trial)) choose.push({ code: 'longest-trial', row: 'trial', params: { days: cell('trial')!.value as number }, evidence: cell('trial')!.evidence });

  if (entry.openSource && others.every((o) => !o.openSource)) choose.push({ code: 'open-source', row: 'open-source', evidence: catalog });

  if (others.every((o) => SKILL_RANK[entry.skillLevel] < SKILL_RANK[o.skillLevel])) choose.push({ code: 'easiest', row: 'skill', params: { level: entry.skillLevel }, evidence: catalog });
  if (others.every((o) => SKILL_RANK[entry.skillLevel] > SKILL_RANK[o.skillLevel])) drawbacks.push({ code: 'harder', row: 'skill', params: { level: entry.skillLevel }, evidence: catalog });

  // Yes/no facts: a reason only when this tool is a known "yes" (or "no account") and every other tool is a known opposite.
  const yesAlone = (k: RowKey, good: string, code: ReasonCode) => {
    const r = row(k);
    if (!r || r.cells.some((c) => c.state !== 'known')) return;
    const mine = cell(k)!;
    if (mine.value === good && r.cells.every((c) => c.slug === entry.slug || c.value !== good)) choose.push({ code, row: k, evidence: mine.evidence });
  };
  yesAlone('account', 'no', 'no-account');
  yesAlone('offline', 'yes', 'offline');
  yesAlone('api', 'yes', 'api');

  // Platforms: one this tool supports on every plan and no other tool supports, all platform lists known.
  const plat = row('platforms');
  if (plat && plat.cells.every((c) => c.state === 'known')) {
    const mine = cell('platforms')!.value as Platform[];
    for (const p of mine)
      if (plat.cells.every((c) => c.slug === entry.slug || !(c.value as Platform[]).includes(p)))
        choose.push({ code: 'platform', row: 'platforms', params: { platform: p }, evidence: cell('platforms')!.evidence });
  }

  // Capabilities only this tool is listed for. Others merely lack the tag, which is not proof of absence.
  for (const m of matrix)
    if (m.listed.length === 1 && m.listed[0] === entry.slug && m.capability !== use.value)
      choose.push({ code: 'listed-capability', row: 'capabilities', params: { capability: m.capability }, evidence: catalog, listingOnly: true });

  entry.cons.forEach((con) => drawbacks.push({ code: 'listed-con', row: 'cons', params: { text: con }, evidence: catalog }));
  return { choose, drawbacks };
}

const rankByPriority = (reasons: Reason[], priorities: RowKey[]) =>
  [...reasons].sort((a, b) => {
    const pa = priorities.indexOf(a.row as RowKey);
    const pb = priorities.indexOf(b.row as RowKey);
    return (pa === -1 ? Infinity : pa) - (pb === -1 ? Infinity : pb);
  });

// ---------- the model ----------

/**
 * The comparison view model for 2–4 picks, in the order given. Both compare routes call this with the
 * same entries (curated pairs build them at build time; the custom builder loads /data/tool/<slug>.json).
 */
export function compareTools(picks: Pick[], options: CompareOptions): CompareModel {
  const priorities = options.priorities ?? [];
  const slugs = picks.map((p) => p.slug);
  const failed = picks.filter(isFailed).map((p) => p.slug);
  const entries = picks.filter((p): p is ToolCompareEntry => !isFailed(p));
  const empty = (verdict: Verdict): CompareModel => ({
    verdict,
    slugs,
    failed,
    category: null,
    rows: [],
    unchecked: [],
    matrix: [],
    choose: {},
    drawbacks: {},
    ties: [],
    context: entries.map((e) => ({ slug: e.slug, pipelines: e.pipelines, trendPoints: e.trendPoints, alternatives: e.alternatives })),
  });
  if (new Set(slugs).size !== slugs.length) throw new Error('compareTools: the same tool was picked twice');
  if (picks.length > MAX_TOOLS) return empty('too-many');
  if (picks.length < MIN_TOOLS) return empty('too-few');

  const category = entries.length && entries.every((e) => e.category === entries[0].category) ? entries[0].category : null;
  const keys = [...GENERAL, ...((category && CATEGORY_ROWS[category]) || []).filter((k) => !GENERAL.includes(k))];

  const rows: Row[] = [];
  const unchecked: RowKey[] = [];
  if (entries.length) {
    for (const key of keys) {
      const { cells, unit, best } = cellsFor(key, entries, options.today);
      const status = statusOf(cells);
      // A category row nobody has a checked value for says nothing: list it as unchecked instead.
      if (status === 'unknown' && !GENERAL.includes(key) && cells.every((c) => c.state === 'unknown')) {
        unchecked.push(key);
        continue;
      }
      rows.push({ key, group: GENERAL.includes(key) ? 'general' : 'category', ...(unit ? { unit } : {}), cells, status, ...(best ? { best } : {}), priority: priorities.includes(key) });
    }
  }

  // Capability matrix across all tools, in first-seen column order.
  const caps = [...new Set(entries.flatMap((e) => e.capabilities))];
  const matrix: MatrixEntry[] = caps
    .map((capability) => ({
      capability,
      listed: entries.filter((e) => e.capabilities.includes(capability)).map((e) => e.slug),
      notListed: entries.filter((e) => !e.capabilities.includes(capability)).map((e) => e.slug),
    }))
    .sort((a, b) => b.listed.length - a.listed.length);

  const model: CompareModel = { ...empty('differences'), category, rows, unchecked, matrix };
  model.ties = rows.filter((r) => r.status === 'same').map((r) => r.key);

  // Never build a verdict from an incomplete selection.
  if (failed.length) return { ...model, verdict: entries.length < MIN_TOOLS ? 'too-few' : 'incomplete' };

  for (const e of entries) {
    const { choose, drawbacks } = reasonsFor(e, entries, rows, matrix);
    model.choose[e.slug] = rankByPriority(choose, priorities);
    model.drawbacks[e.slug] = rankByPriority(drawbacks, priorities);
  }

  const anyReason = entries.some((e) => model.choose[e.slug].length > 0);
  const anyDifference = rows.some((r) => r.status === 'different') || matrix.some((m) => m.notListed.length > 0);
  // Gaps count only where something is known for one tool and not for another; rows nobody has data for say nothing.
  const anyGap = rows.some((r) => r.status === 'partial');
  model.verdict = anyReason ? 'differences' : anyDifference || anyGap ? 'insufficient-evidence' : 'no-differences';
  return model;
}
