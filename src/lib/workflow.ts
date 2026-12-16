// D06 (part 3): customizable workflows. A choice is a pipeline slug plus, per step, the tool picked for it.
// Pure and free of catalog imports (scripts/costs-test.mjs runs it directly). Data only: U07 renders it.
//
// Step identity: progress (PipelineProgress.tsx, userData) is stored as "<pipeline>:<step index>" and stays
// that way. Picks use a stable step id built from the step's capability, so a pick survives steps being
// reordered or added; a pick whose step is gone is dropped and reported, never moved to another step.
import type { Pipeline, Pricing } from './types';

export interface WorkflowTool {
  slug: string;
  capabilities: string[];
  pricing: Pricing;
}

/** Stable ids for a pipeline's steps: the capability, with "-2", "-3"… for repeats, in order. */
export function stepIds(pipeline: Pick<Pipeline, 'steps'>): string[] {
  const seen = new Map<string, number>();
  return pipeline.steps.map((s) => {
    const n = (seen.get(s.capability) ?? 0) + 1;
    seen.set(s.capability, n);
    return n === 1 ? s.capability : `${s.capability}-${n}`;
  });
}

/** The progress key PipelineProgress.tsx stores for a step. Unchanged by D06, so saved progress keeps working. */
export const progressKey = (pipelineSlug: string, index: number) => `${pipelineSlug}:${index}`;

export type Picks = Record<string, string>;

export type DropReason = 'removed-step' | 'unknown-tool' | 'not-offered' | 'missing-capability' | 'default';

export interface Validated {
  /** Picks that are valid now, by step id. A pick equal to the step's default is not kept. */
  picks: Picks;
  dropped: { stepId: string; slug: string; why: DropReason }[];
}

/**
 * Keep only picks that are still valid: the step exists, the tool exists, and it is one of the step's own
 * tools (chosen by an editor, so always valid) or one of its alternatives (`alternatives[stepIndex]`, from
 * catalog.stepAlternatives at build time) that is listed for the step's capability.
 */
export function validatePicks(pipeline: Pipeline, picks: Picks, tools: Map<string, WorkflowTool>, alternatives: string[][]): Validated {
  const ids = stepIds(pipeline);
  const out: Validated = { picks: {}, dropped: [] };
  for (const [stepId, slug] of Object.entries(picks)) {
    const i = ids.indexOf(stepId);
    if (i === -1) {
      out.dropped.push({ stepId, slug, why: 'removed-step' });
      continue;
    }
    const step = pipeline.steps[i];
    const tool = tools.get(slug);
    if (!tool) out.dropped.push({ stepId, slug, why: 'unknown-tool' });
    else if (!step.tools.includes(slug) && !(alternatives[i] ?? []).includes(slug)) out.dropped.push({ stepId, slug, why: 'not-offered' });
    else if (!step.tools.includes(slug) && !tool.capabilities.includes(step.capability)) out.dropped.push({ stepId, slug, why: 'missing-capability' });
    else if (slug === step.tools[0]) out.dropped.push({ stepId, slug, why: 'default' });
    else out.picks[stepId] = slug;
  }
  return out;
}

const freeToStart = (t: WorkflowTool | undefined) => !!t && t.pricing !== 'paid';

export type StepState =
  | { status: 'ok'; slug: string; picked: boolean }
  /** Free-only: a free tool from the step's own list stands in for the default. */
  | { status: 'free-swap'; slug: string; instead: string }
  /** Free-only: the visitor's own pick is paid. It is kept visible, never replaced. */
  | { status: 'pick-not-free'; slug: string }
  /** Free-only: no tool offered for the step is free to start. */
  | { status: 'no-free-option' };

export interface ResolvedWorkflow {
  steps: ({ stepId: string; index: number } & StepState)[];
  /** False when any step can't be done free (free-only). */
  complete: boolean;
  /** Each tool once, with the steps it serves, so a subscription is never counted twice. */
  tools: { slug: string; steps: string[] }[];
}

/**
 * The tool for each step: the visitor's valid pick, else the step's first tool. With `freeOnly`, a paid
 * default is swapped for the first free tool among the step's tools and alternatives; a paid pick or a step
 * with no free option fails visibly. A paid tool is never put in on the visitor's behalf.
 */
export function resolveWorkflow(
  pipeline: Pipeline,
  picks: Picks,
  tools: Map<string, WorkflowTool>,
  alternatives: string[][],
  options: { freeOnly?: boolean } = {},
): ResolvedWorkflow {
  const ids = stepIds(pipeline);
  const valid = validatePicks(pipeline, picks, tools, alternatives).picks;
  const steps = pipeline.steps.map((step, index) => {
    const stepId = ids[index];
    const picked = valid[stepId];
    const slug = picked ?? step.tools[0];
    if (!options.freeOnly || freeToStart(tools.get(slug))) return { stepId, index, status: 'ok' as const, slug, picked: !!picked };
    if (picked) return { stepId, index, status: 'pick-not-free' as const, slug: picked };
    const free = [...step.tools, ...(alternatives[index] ?? [])].find((s) => {
      const t = tools.get(s);
      return freeToStart(t) && (step.tools.includes(s) || t!.capabilities.includes(step.capability));
    });
    return free ? { stepId, index, status: 'free-swap' as const, slug: free, instead: slug } : { stepId, index, status: 'no-free-option' as const };
  });
  const by = new Map<string, string[]>();
  for (const s of steps) if (s.status === 'ok' || s.status === 'free-swap') by.set(s.slug, [...(by.get(s.slug) ?? []), s.stepId]);
  return {
    steps,
    complete: steps.every((s) => s.status === 'ok' || s.status === 'free-swap'),
    tools: [...by.entries()].map(([slug, st]) => ({ slug, steps: st })),
  };
}

// ---------- share links ----------

/** Share-link format version. Bump it when the encoding changes; old versions decode to no picks. */
export const SHARE_VERSION = 1;
const SAFE = /^[a-z0-9][a-z0-9-]{0,79}$/;

/**
 * The query string for a shared workflow, from validated picks only (call validatePicks first). It holds
 * public choices only: the type has no room for costs, plans or dates.
 */
export function encodeWorkflow(validated: Validated): string {
  const pairs = Object.entries(validated.picks)
    .filter(([id, slug]) => SAFE.test(id) && SAFE.test(slug))
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, slug]) => `${id}:${slug}`);
  return pairs.length ? `v=${SHARE_VERSION}&picks=${pairs.join(',')}` : '';
}

/** Picks from a share link. Unknown versions and malformed entries give nothing; validate the result before use. */
export function decodeWorkflow(query: string | URLSearchParams): Picks {
  const params = typeof query === 'string' ? new URLSearchParams(query.replace(/^\?/, '')) : query;
  if (params.get('v') !== String(SHARE_VERSION)) return {};
  const picks: Picks = {};
  for (const pair of (params.get('picks') ?? '').split(',').slice(0, 50)) {
    const [id, slug, extra] = pair.split(':');
    if (extra !== undefined || !id || !slug || !SAFE.test(id) || !SAFE.test(slug) || Object.hasOwn(picks, id)) continue;
    picks[id] = slug;
  }
  return picks;
}
