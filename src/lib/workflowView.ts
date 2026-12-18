// U07: what a chosen workflow costs to start, and its address. Pure (scripts/costs-test.mjs runs it).
//
// A tool's start cost comes only from a current, checked offer (H05): free when the offer is free or has a
// free plan, else its cheapest listed per-person plan. Anything else is "not checked", never free and never
// guessed. Currencies are never added together or converted.
import { chargeOf, totals, type CurrencyTotal } from './costs.ts';
import { budgetPlans, isCurrent } from './offer.ts';
import type { Offer, Plan, Pricing } from './types';
import { encodeWorkflow, type ResolvedWorkflow, type Validated } from './workflow.ts';

export type StartCost = { kind: 'free' } | { kind: 'paid'; plan: Plan } | { kind: 'unchecked' };

const perMonth = (p: Plan) => (p.period === 'year' ? p.amount / 12 : p.amount);

export function startCost(tool: { pricing: Pricing; offer?: Offer } | undefined, today: string): StartCost {
  const offer = tool?.offer;
  if (!offer || !isCurrent(offer.checkedAt, today)) return { kind: 'unchecked' };
  if (offer.access === 'free' || offer.access === 'free-plan') return { kind: 'free' };
  const plans = budgetPlans(offer, today).filter((p) => !p.region);
  if (!plans.length) return { kind: 'unchecked' };
  return { kind: 'paid', plan: plans.reduce((a, b) => (perMonth(b) < perMonth(a) ? b : a)) };
}

export interface WorkflowCost {
  free: string[];
  paid: { slug: string; plan: Plan }[];
  unchecked: string[];
  /** The paid tools' cheapest plans, per currency. Never converted or added across currencies. */
  byCurrency: CurrencyTotal[];
}

/** The start cost of each tool used once, however many steps it serves. */
export function workflowCost(resolved: ResolvedWorkflow, tools: Map<string, { pricing: Pricing; offer?: Offer }>, today: string): WorkflowCost {
  const out: WorkflowCost = { free: [], paid: [], unchecked: [], byCurrency: [] };
  for (const { slug } of resolved.tools) {
    const c = startCost(tools.get(slug), today);
    if (c.kind === 'free') out.free.push(slug);
    else if (c.kind === 'paid') out.paid.push({ slug, plan: c.plan });
    else out.unchecked.push(slug);
  }
  out.byCurrency = totals(out.paid.map((p) => chargeOf(p.plan))).byCurrency;
  return out;
}

const OWN = ['v', 'picks', 'free'];

/** The page address for a workflow: picks (validated) and free-only, with every other parameter kept. */
export function writeWorkflowAddress(search: string, validated: Validated, freeOnly: boolean): string {
  const params = new URLSearchParams(search.replace(/^\?/, ''));
  for (const k of OWN) params.delete(k);
  const own = new URLSearchParams(encodeWorkflow(validated));
  if (freeOnly) own.set('free', '1');
  const rest = params.toString();
  const all = [own.toString(), rest].filter(Boolean).join('&');
  return all ? `?${all}` : '';
}

/** Free-only from an address. */
export const readFreeOnly = (search: string) => new URLSearchParams(search.replace(/^\?/, '')).get('free') === '1';
