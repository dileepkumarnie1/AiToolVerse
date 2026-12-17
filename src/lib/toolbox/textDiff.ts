import { diffLines, diffWordsWithSpace, type ChangeObject } from 'diff';
import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * Compare two texts (D22 batch 4), line by line or word by word, with the
 * Myers method from the jsdiff library. Its own module, so only the diff
 * page loads the library. Gives up, with a plain message, when the texts are
 * too different to compare quickly.
 */
export const MAX_EDITS = 20_000;
export const DIFF_TIMEOUT_MS = 3000;

export interface DiffPart {
  value: string;
  kind: 'same' | 'added' | 'removed';
}
export interface DiffResult {
  parts: DiffPart[];
  /** Lines (or words) added and removed. */
  added: number;
  removed: number;
}

/** A missing last line break is not a change: "three" and "three\n" are the same line. */
const withEnd = (t: string) => (t === '' || /\r?\n$/.test(t) ? t : t + '\n');

export function textDiff(before: string, after: string, opts: { by?: 'lines' | 'words'; ignoreCase?: boolean; ignoreWhitespace?: boolean } = {}): DiffResult {
  for (const t of [before, after]) {
    if (t.length > LIMITS.text.maxChars) {
      throw new ToolboxError('too-long', `A text is too long. The limit is ${LIMITS.text.maxChars.toLocaleString('en')} characters each.`);
    }
  }
  if (before === '' && after === '') throw new ToolboxError('empty', 'Paste the two texts first.');
  const by = opts.by ?? 'lines';
  const common = { ignoreCase: !!opts.ignoreCase, maxEditLength: MAX_EDITS, timeout: DIFF_TIMEOUT_MS };
  const changes: ChangeObject<string>[] | undefined =
    by === 'lines' ? diffLines(withEnd(before), withEnd(after), { ...common, ignoreWhitespace: !!opts.ignoreWhitespace, newlineIsToken: false }) : diffWordsWithSpace(before, after, common);
  if (!changes) {
    throw new ToolboxError('too-different', 'These texts are too different to compare quickly. Try smaller parts, or compare by lines.');
  }
  let added = 0;
  let removed = 0;
  const parts = changes.map((c): DiffPart => {
    const n = by === 'lines' ? (c.count ?? 0) : c.value.trim() ? c.value.trim().split(/\s+/).length : 0;
    if (c.added) added += n;
    if (c.removed) removed += n;
    return { value: c.value, kind: c.added ? 'added' : c.removed ? 'removed' : 'same' };
  });
  return { parts, added, removed };
}

/** A unified-style text of the line diff: "+ " added, "- " removed, "  " the same. */
export function diffAsText(result: DiffResult): string {
  const out: string[] = [];
  for (const p of result.parts) {
    const mark = p.kind === 'added' ? '+ ' : p.kind === 'removed' ? '- ' : '  ';
    const lines = p.value.replace(/\r?\n$/, '').split(/\r?\n/);
    for (const l of lines) out.push(mark + l);
  }
  return out.join('\n') + '\n';
}
