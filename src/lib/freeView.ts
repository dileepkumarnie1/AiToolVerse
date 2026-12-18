// U16: words for the verified free-plan lists (D16). Pure, so scripts/free-test.mjs runs it.
// The /best/<capability>/ section and the /best/<capability>/free/ page read these, never their own wording.
import type { FreeEntry } from './freeList.ts';
import { formatPrice } from './offer.ts';

export interface FreeRowView {
  slug: string;
  /** "Free tool" or the stated free limits, or "Free plan, limits not stated". */
  limits: string;
  /** "From $10/month", or "No paid plan checked". */
  paid: string;
  checkedAt: string;
  source: string;
}

export function freeRow(e: FreeEntry): FreeRowView {
  const limits = e.freeLimits ?? (e.access === 'free' ? 'Free tool, no limits stated' : 'Free plan, limits not stated');
  const p = e.paidFrom;
  const paid = p ? `From ${formatPrice(p.amount, p.currency)}/${p.period === 'year' ? 'year' : 'month'}${p.annualCommitment ? ' (billed yearly)' : ''}` : 'No paid plan checked';
  return { slug: e.slug, limits, paid, checkedAt: e.checkedAt, source: e.source };
}

const join = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/**
 * The 40 to 60 word answer on top of a free list. `job` is mid-sentence ("video editing"); `names` are the
 * listed tools' names in list order.
 */
export function freeAnswer(job: string, names: string[], entries: FreeEntry[]): string {
  const lead = names.slice(0, 3);
  const leadMain = entries.slice(0, lead.length).every((e) => e.mainJob);
  const stated = entries.filter((e) => e.freeLimits).length;
  const first = `${names.length} AI tools for ${job} have a free plan we checked on the maker's site in the last 60 days.`;
  const order = `${join(lead)} come first${leadMain ? ` because ${job} is their main job` : ''}.`;
  const shortOrder = `${join(lead)} come first.`;
  const limits = `${stated} of them state their free limits.`;
  const close = 'Free plans change, so open the source before you rely on one.';
  const more = 'Each row shows the free limits, the lowest paid price and the check date.';
  // Longest wording that fits in 60 words; a short one gets the extra line so it reaches 40.
  const tries = [
    [first, order, limits, close],
    [first, shortOrder, limits, close],
    [first, shortOrder, close],
  ];
  const text = tries.map((t) => t.join(' ')).find((t) => wordCount(t) <= 60) ?? tries[tries.length - 1].join(' ');
  return wordCount(text) < 40 ? `${text} ${more}` : text;
}

export const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** The year goes in the title only while every listed check is from that year. */
export function titleYear(entries: FreeEntry[]): number | undefined {
  const years = new Set(entries.map((e) => e.checkedAt.slice(0, 4)));
  return years.size === 1 ? Number([...years][0]) : undefined;
}
