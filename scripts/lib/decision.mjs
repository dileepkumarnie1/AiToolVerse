// Reads the owner's decision comment on a review pull request.
//   approve all | approve       everything
//   approve 1 3                 1 and 3, not the rest
//   reject 2                    everything except 2
//   reject all | reject         nothing
// Returns { kind: 'none' } when the comment is not a decision, { kind: 'invalid', why } when it can't be read,
// and { kind: 'apply', approved: Set<number> } otherwise. `numbers` are the item numbers on offer.
export function readDecision(comment, numbers) {
  const line = String(comment).split(/\r?\n/).map((l) => l.trim()).find(Boolean)?.toLowerCase().replace(/^\//, '') ?? '';
  const m = /^(approve|approved|lgtm|publish|reject|rejected)\b(.*)$/.exec(line);
  if (!m) return { kind: 'none' };
  const approving = !m[1].startsWith('reject');
  const rest = m[2].replace(/[.!]+$/, '').trim();
  const listed = [...rest.matchAll(/\d+/g)].map((x) => Number(x[0]));
  const unknown = listed.filter((n) => !numbers.includes(n));
  if (unknown.length || (rest && rest !== 'all' && !listed.length)) {
    const why = unknown.length && !numbers.length ? 'there are no items to choose from' : unknown.length ? `there is no item ${unknown.join(', ')}` : `"${rest}" is not a list of numbers`;
    return { kind: 'invalid', why };
  }
  const all = rest === '' || rest === 'all';
  return { kind: 'apply', approved: new Set(numbers.filter((n) => (all ? approving : approving === listed.includes(n)))) };
}
