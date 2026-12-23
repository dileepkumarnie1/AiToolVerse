// U08: the words a Save button for a private collection shows after a save. Pure: `npm run test:collections`.
import { CAPS, type CollectionField, type CollectionOutcome } from './collections.ts';

const WHAT: Record<CollectionField, { one: string; list: string }> = {
  compares: { one: 'comparison', list: 'saved comparisons' },
  workflows: { one: 'workflow', list: 'saved workflows' },
  stack: { one: 'tool', list: 'stack' },
  watched: { one: 'tool', list: 'watched tools' },
};

/**
 * What to tell the visitor after a save or removal. `kept` is false when the browser keeps nothing; `failed`
 * when the save did not reach the account or the browser (offline, refused): then nothing was saved.
 */
export function saveMessage(field: CollectionField, r: { outcome: CollectionOutcome; kept: boolean } | { failed: true }): string {
  const w = WHAT[field];
  if ('failed' in r) return `Could not save. Nothing changed. Check your connection and try again.`;
  switch (r.outcome) {
    case 'full':
      return `Your ${w.list} are full (${CAPS[field]}). Remove one on your dashboard, then save again.`.replace('Your stack are', 'Your stack is');
    case 'invalid':
      return `This ${w.one} cannot be saved.`;
    case 'unchanged':
      return 'Already saved.';
    case 'removed':
      return r.kept ? 'Removed from your dashboard.' : 'Removed for this visit only. Your browser is not keeping data.';
    case 'saved':
      return r.kept ? 'Saved to your dashboard.' : 'Saved for this visit only. Your browser is not keeping data.';
  }
}
