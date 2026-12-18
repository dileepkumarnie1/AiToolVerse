// U17: the short answer on top of best, compare and alternatives pages. Pure (`npm run test:answer`).
// Each page passes sentences built from its own checked facts; this only decides how many fit in 40 to 60
// words, so the answer never says more than the evidence and never runs long.

export const ANSWER_MIN = 40;
export const ANSWER_MAX = 60;

export const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

/**
 * `lead` always shows. `extra` sentences (facts, most useful first) are added while the answer stays within
 * `max`; then `filler` sentences (plain guidance) are added, while they fit, until it reaches `min`.
 * `base` counts words already shown above the answer (a headline), so the whole block stays in range.
 */
export function fitAnswer(parts: { lead: string[]; extra?: string[]; filler?: string[] }, base = 0, min = ANSWER_MIN, max = ANSWER_MAX): string {
  const out = [...parts.lead];
  const total = () => base + wordCount(out.join(' '));
  for (const s of parts.extra ?? []) if (total() + wordCount(s) <= max) out.push(s);
  for (const s of parts.filler ?? []) {
    if (total() >= min) break;
    if (total() + wordCount(s) <= max) out.push(s);
  }
  return out.join(' ');
}

export const listNames = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

export interface ListFacts {
  /** Tools listed, in page order (names). */
  names: string[];
  /** Tools whose price was checked in the last 60 days. */
  checked: number;
  /** Of those, how many have a checked free plan or are free. */
  free: number;
}

/** /best/<capability>/: what is listed, who leads, and what we have checked. */
export function bestAnswer(job: string, f: ListFacts): string {
  const lead = [`${f.names.length} AI ${f.names.length === 1 ? 'tool is' : 'tools are'} listed for ${job}.`];
  if (f.names.length > 1) lead.push(`${listNames(f.names.slice(0, 3))} lead, ranked by popularity and fit for most people.`);
  const extra = [
    f.checked
      ? `${f.checked} ${f.checked === 1 ? 'has a price' : 'have prices'} we checked on the maker's site in the last 60 days, and ${f.free} of ${f.checked === 1 ? 'it has' : 'them have'} a free plan.`
      : 'None of their prices are checked yet, so this page makes no price claims.',
  ];
  const filler = [
    'The table shows each price and when we checked it.',
    'Each tool page has pros, cons and alternatives.',
    'Not checked means we have not confirmed it yet.',
  ];
  return fitAnswer({ lead, extra, filler });
}

/** /alternatives/<slug>/: how many, who comes first, and what the checked prices say. */
export function alternativesAnswer(name: string, group: string, f: ListFacts & { cheaper?: string }): string {
  const lead = [`${f.names.length} other ${group} are listed as alternatives to ${name}.`];
  if (f.names.length > 1) lead.push(`${listNames(f.names.slice(0, 3))} come first, best-known first.`);
  const extra = [
    f.checked
      ? `${f.checked} ${f.checked === 1 ? 'has a price' : 'have prices'} we checked in the last 60 days, and ${f.free} ${f.free === 1 ? 'has' : 'have'} a free plan.`
      : 'None of their prices are checked yet, so this page makes no price claims.',
    ...(f.cheaper ? [f.cheaper] : []),
  ];
  const filler = [
    'The table shows each price and when we checked it.',
    'Below, each one shows what it shares with, adds to or lacks from the original.',
    'Not checked means we have not confirmed it yet.',
  ];
  return fitAnswer({ lead, extra, filler });
}
