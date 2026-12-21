// U06: one wording for the comparison engine (src/lib/compare.ts) on every compare route. The curated pairs
// (/compare/<a>-vs-<b>/, rendered at build time) and the custom builder (/compare/custom/) both pass the
// engine's model through here, so the same picks read the same way on both. Pure: `npm run test:compare`.
//
// Rules carried over from D05:
// - A missing value reads "Not checked", never "No".
// - A stale check says so and gives its date; it is not shown as current.
// - Prices are only compared on one basis; another currency or billing reads "Not compared".
// - Same, different, partly checked and unchecked rows are told apart, so an unknown is never shown as a tie.
import type { Cell, CompareModel, Evidence, Reason, Row, RowKey, RowStatus } from './compare.ts';
import { formatPrice } from './offer.ts';
import { fitAnswer, wordCount } from './answer.ts';
import { ACCESS_LABEL, SKILL_LABEL, midSentence } from './labels.ts';
import { PLATFORM_LABEL } from './searchView.ts';
import type { Access, Platform, SkillLevel } from './types';

export const ROW_LABEL: Record<RowKey, string> = {
  'use-case': 'Main job',
  access: 'Free to start',
  trial: 'Free trial',
  cost: 'Lowest regular price',
  platforms: 'Platforms',
  account: 'Account needed',
  'open-source': 'Open source',
  skill: 'Level',
  api: 'API',
  offline: 'Works offline',
  integrations: 'Integrations',
  'file-types': 'File types',
  collaboration: 'Team sharing',
  'commercial-use': 'Commercial use allowed',
  'trains-on-data': 'Trains on your data',
};

/** Price and limits first (U06.2), then the job, then everything else in the engine's order. */
const ROW_ORDER: RowKey[] = ['cost', 'access', 'trial', 'use-case', 'skill', 'platforms', 'account', 'open-source'];

export const STATUS_LABEL: Record<RowStatus, string> = {
  same: 'Same',
  different: 'Different',
  partial: 'Partly checked',
  unknown: 'Not checked',
};

export interface Words {
  /** Capability id to its label, e.g. "meeting-notes" to "Meeting notes". */
  capability: (id: string) => string;
  /** ISO date to a long date, e.g. "14 December 2026". */
  date: (iso: string) => string;
  /** Tool slug to the short name shown on the page. */
  name: (slug: string) => string;
}

export interface Source {
  href: string;
  checked: string;
  current: boolean;
}

export interface CellView {
  slug: string;
  text: string;
  /** A second line: the plan behind a price, the free plan's limits, the plans a fact holds on… */
  note?: string;
  /** The dated official source, when the value has one. Catalog values have none. */
  source?: Source;
  best: boolean;
  /** True when nothing is known for this tool on this row. */
  unknown: boolean;
}

export interface RowView {
  key: RowKey;
  label: string;
  unit?: string;
  status: RowStatus;
  statusLabel: string;
  cells: CellView[];
  priority: boolean;
}

export interface ReasonView {
  text: string;
  source?: Source;
  /** The reason rests on a catalog tag the others lack, which is not proof they can't do it. */
  listingOnly?: boolean;
}

export interface ToolVerdict {
  slug: string;
  choose: ReasonView[];
  drawbacks: ReasonView[];
}

export interface CompareView {
  /** One-line answer for the top of the page. */
  headline: string;
  /** The biggest trade-off, or why there is none to name. */
  tradeoff?: string;
  /** U17: checked facts that bring headline, trade-off and this to 40 to 60 words. */
  more?: string;
  /** U17: the newest current check behind any value shown. */
  lastChecked?: string;
  /** True when "Choose X if" can be shown: a full selection with at least one evidenced reason. */
  hasVerdict: boolean;
  rows: RowView[];
  /** Rows where every tool has the same known value. */
  sameCount: number;
  /** Rows nobody has a checked value for. */
  uncheckedCount: number;
  /** Category rows no tool has a checked value for yet, by label. */
  notCheckedYet: string[];
  /** Shown instead of the table when "Differences only" leaves nothing. */
  noDifferences: string;
  tools: ToolVerdict[];
  matrix: { capability: string; label: string; listed: string[]; notListed: string[] }[];
}

const ACCESS_SHORT: Record<Exclude<Access, 'unknown'>, string> = {
  free: 'Free to use',
  'free-plan': 'Free plan',
  trial: 'Free trial only',
  credits: 'Free credits only',
  paid: 'Paid only',
};

const yesNo = (v: unknown) => (v === 'yes' || v === true ? 'Yes' : v === 'no' || v === false ? 'No' : String(v));

function sourceOf(e: Evidence | undefined): Source | undefined {
  return e?.kind === 'source' ? { href: e.source, checked: e.checkedAt, current: e.current } : undefined;
}

const per = (period: 'month' | 'year') => (period === 'month' ? '/month' : '/year');

/** One value as text. Only called for cells that have a value. */
function valueText(key: RowKey, cell: Cell, w: Words): { text: string; note?: string } {
  const v = cell.value;
  switch (key) {
    case 'use-case':
      return { text: w.capability(v as string) };
    case 'access':
      return { text: ACCESS_SHORT[v as Exclude<Access, 'unknown'>] ?? ACCESS_LABEL[v as Access], note: cell.detail?.freeLimits };
    case 'trial':
      return { text: (v as number) > 0 ? `${v} days` : 'None listed' };
    case 'cost': {
      if (v === 0) return { text: 'Free' };
      const plan = cell.detail?.plan;
      const basis = cell.detail?.basis;
      if (!plan || !basis) return { text: String(v) };
      const yearlyFromMonthly = basis.period === 'year' && plan.period === 'month';
      const note = [plan.name, plan.annualCommitment ? 'billed yearly' : '', yearlyFromMonthly ? `${formatPrice(plan.amount, plan.currency)}/month × 12` : '']
        .filter(Boolean)
        .join(', ');
      return { text: `${formatPrice(v as number, basis.currency)}${per(basis.period)}`, note };
    }
    case 'platforms':
      return { text: (v as Platform[]).map((p) => PLATFORM_LABEL[p] ?? p).join(', ') };
    case 'skill':
      return { text: SKILL_LABEL[v as SkillLevel] };
    case 'integrations':
    case 'file-types':
      return { text: (v as string[]).join(', ') };
    default:
      return { text: yesNo(v) };
  }
}

function cellView(key: RowKey, cell: Cell, row: Row, w: Words): CellView {
  const source = sourceOf(cell.evidence);
  const best = !!row.best?.includes(cell.slug);
  switch (cell.state) {
    case 'unknown':
      return { slug: cell.slug, text: 'Not checked', unknown: true, best: false, ...(source ? { source } : {}) };
    case 'stale':
      return { slug: cell.slug, text: 'Check out of date', note: source ? `Last checked ${w.date(source.checked)}` : undefined, unknown: true, best: false, ...(source ? { source } : {}) };
    case 'incomparable': {
      const plan = cell.detail?.plan;
      const text = plan ? `${formatPrice(plan.amount, plan.currency)}${plan.period === 'month' || plan.period === 'year' ? per(plan.period) : ''}` : 'Listed';
      return { slug: cell.slug, text, note: 'Not compared: the tools here have no price on one shared basis', unknown: false, best: false, ...(source ? { source } : {}) };
    }
    default: {
      const { text, note } = valueText(key, cell, w);
      const onPlans = cell.state === 'plan-dependent' && cell.detail?.plans?.length ? `On ${cell.detail.plans.join(', ')} only` : '';
      return { slug: cell.slug, text, note: [note, onPlans].filter(Boolean).join('. ') || undefined, unknown: false, best, ...(source ? { source } : {}) };
    }
  }
}

function priceOf(params: Reason['params']): string {
  const amount = Number(params?.amount ?? 0);
  const unit = String(params?.unit ?? '');
  const [money, rest] = unit.split('/');
  const period = rest?.startsWith('year') ? '/year' : '/month';
  return amount === 0 ? 'free' : `${formatPrice(amount, money)}${period}`;
}

/** "Choose X if…" and drawback sentences. Each traces to one row, capability or listed con. */
export function reasonText(r: Reason, w: Words): string {
  const p = r.params ?? {};
  switch (r.code) {
    case 'use-case':
      return `Your main job is ${midSentence(w.capability(String(p.capability)))}.`;
    case 'free-start':
      return p.access === 'free' ? 'You want it free to use.' : 'You want to start on a free plan.';
    case 'only-free-access':
      return p.access === 'free' ? 'You want it free to use. It is the only one here that is.' : 'You want to start free. It is the only one here with a free plan.';
    case 'lowest-cost':
      return Number(p.tied) > 0 ? `You want the lowest price: ${priceOf(p)}, tied with another tool here.` : `You want the lowest price: ${priceOf(p)}.`;
    case 'longest-trial':
      return `You want the longest free trial: ${p.days} days.`;
    case 'open-source':
      return 'You prefer open-source software.';
    case 'easiest':
      return 'You want the easiest one to start with.';
    case 'no-account':
      return 'You want to use it without an account.';
    case 'offline':
      return 'You need it to work offline.';
    case 'api':
      return 'You need an API.';
    case 'platform':
      return `You need it on ${PLATFORM_LABEL[p.platform as Platform] ?? p.platform}.`;
    case 'listed-capability':
      return `You also need ${midSentence(w.capability(String(p.capability)))}.`;
    case 'paid-only':
      return 'No free plan, trial or credits: paid only.';
    case 'higher-cost':
      return `Costs more: from ${priceOf(p)}.`;
    case 'harder':
      return 'Harder to start with than the others.';
    case 'listed-con':
      return String(p.text);
  }
}

const reasonView = (r: Reason, w: Words): ReasonView => ({
  text: reasonText(r, w),
  ...(sourceOf(r.evidence) ? { source: sourceOf(r.evidence) } : {}),
  ...(r.listingOnly ? { listingOnly: true } : {}),
});

const list = (names: string[]) => (names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

function headlineOf(model: CompareModel, rows: RowView[], w: Words): { headline: string; tradeoff?: string } {
  const names = model.slugs.map(w.name);
  // Two or more picked but some failed to load: say which, not "pick more".
  const verdict = model.verdict === 'too-few' && model.failed.length && model.slugs.length >= 2 ? 'incomplete' : model.verdict;
  switch (verdict) {
    case 'too-few':
      return { headline: 'Pick at least two tools to compare.' };
    case 'too-many':
      return { headline: 'Compare up to four tools at a time.' };
    case 'incomplete': {
      const failed = model.failed.map(w.name);
      return { headline: `${list(failed)} didn't load, so there is no verdict yet.`, tradeoff: 'A verdict from part of your picks could mislead. Retry, or remove the tool.' };
    }
    case 'no-differences':
      return { headline: `On everything we have checked, ${list(names)} are the same.`, tradeoff: 'Their pros and cons are the best guide.' };
    case 'insufficient-evidence':
      return { headline: `We can't pick between ${list(names)} yet.`, tradeoff: 'The facts we have checked don\u2019t separate them. Compare the details below.' };
    case 'differences': {
      const use = rows.find((r) => r.key === 'use-case');
      const shared = use?.status === 'same' ? midSentence(use.cells[0].text) : '';
      const top = rows.find((r) => r.status === 'different' && r.key !== 'use-case') ?? (use?.status === 'different' ? use : undefined);
      const headline = shared ? `${list(names)} share a main job: ${shared}.` : `${list(names)} do different main jobs.`;
      if (top) {
        const values = top.cells.map((c) => `${w.name(c.slug)}: ${c.text}`).join('; ');
        return { headline, tradeoff: `Biggest difference: ${midSentence(top.label)}. ${values}.` };
      }
      return { headline, tradeoff: 'They differ most in the jobs our catalog lists them for.' };
    }
  }
}

/** U17: checked facts after the headline, so the short answer reaches 40 to 60 words from evidence only. */
function moreOf(model: CompareModel, rows: RowView[], w: Words, base: number, tradeoff: string): string {
  if (!['differences', 'no-differences', 'insufficient-evidence'].includes(model.verdict)) return '';
  const factLine = (key: RowKey) => {
    const row = rows.find((r) => r.key === key);
    if (!row || row.status === 'unknown' || tradeoff.includes(midSentence(row.label))) return '';
    const known = row.cells.filter((c) => !c.unknown);
    return known.length ? `${row.label}: ${known.map((c) => `${w.name(c.slug)}, ${c.text.charAt(0).toLowerCase()}${c.text.slice(1)}`).join('; ')}.` : '';
  };
  // A partly checked row is known for some tools only: it is neither a difference nor a match.
  const differ = rows.filter((r) => r.status === 'different').length;
  const same = rows.filter((r) => r.status === 'same').length;
  const partly = rows.filter((r) => r.status === 'partial').length;
  const unknown = rows.filter((r) => r.status === 'unknown').length;
  const extra = [
    factLine('access'),
    factLine('cost'),
    `Of ${rows.length} facts in the table, ${differ} ${differ === 1 ? 'differs' : 'differ'}, ${same} ${same === 1 ? 'matches' : 'match'}${partly ? `, ${partly} ${partly === 1 ? 'is' : 'are'} checked for only some tools` : ''} and ${unknown} ${unknown === 1 ? 'is' : 'are'} not checked yet.`,
  ].filter(Boolean);
  const filler = ['Each checked fact below links to its source and the date we checked it.', 'Not checked means we have not confirmed it, not that the tool lacks it.'];
  return fitAnswer({ lead: [], extra, filler }, base);
}

/** The whole comparison in words, rows in display order. */
export function compareView(model: CompareModel, w: Words): CompareView {
  const rank = (k: RowKey) => (ROW_ORDER.includes(k) ? ROW_ORDER.indexOf(k) : ROW_ORDER.length);
  const rows: RowView[] = [...model.rows]
    .sort((a, b) => Number(b.priority) - Number(a.priority) || rank(a.key) - rank(b.key))
    .map((r) => ({
      key: r.key,
      label: ROW_LABEL[r.key],
      ...(r.unit ? { unit: r.unit } : {}),
      status: r.status,
      statusLabel: STATUS_LABEL[r.status],
      cells: r.cells.map((c) => cellView(r.key, c, r, w)),
      priority: r.priority,
    }));
  const { headline, tradeoff } = headlineOf(model, rows, w);
  const more = moreOf(model, rows, w, wordCount(`${headline} ${tradeoff ?? ''}`), tradeoff ?? '');
  const lastChecked = rows
    .flatMap((r) => r.cells.map((c) => (c.source?.current ? c.source.checked : '')))
    .filter(Boolean)
    .sort()
    .at(-1);
  const hasVerdict = model.verdict === 'differences';
  const shown = rows.filter((r) => r.status === 'different' || r.status === 'partial').length;
  const sameCount = rows.filter((r) => r.status === 'same').length;
  const uncheckedCount = rows.filter((r) => r.status === 'unknown').length;
  const noDifferences =
    shown > 0
      ? ''
      : `No differences on what we have checked: ${sameCount} ${sameCount === 1 ? 'row is' : 'rows are'} the same${
          uncheckedCount ? ` and ${uncheckedCount} ${uncheckedCount === 1 ? 'is' : 'are'} not checked yet` : ''
        }. Not checked is not the same as equal.`;
  return {
    headline,
    ...(tradeoff ? { tradeoff } : {}),
    ...(more ? { more } : {}),
    ...(lastChecked ? { lastChecked } : {}),
    hasVerdict,
    rows,
    sameCount,
    uncheckedCount,
    notCheckedYet: model.unchecked.map((k) => ROW_LABEL[k]),
    noDifferences,
    tools: model.slugs
      .filter((s) => !model.failed.includes(s))
      .map((slug) => ({
        slug,
        choose: hasVerdict ? (model.choose[slug] ?? []).map((r) => reasonView(r, w)) : [],
        drawbacks: hasVerdict ? (model.drawbacks[slug] ?? []).filter((r) => r.code !== 'listed-con').map((r) => reasonView(r, w)) : [],
      })),
    matrix: model.matrix.map((m) => ({ ...m, label: w.capability(m.capability) })),
  };
}

