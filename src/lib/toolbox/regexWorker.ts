import { isToolboxError } from './errors.ts';
import { findReplace, testRegex, type ReplaceOptions } from './textTools.ts';

/**
 * Runs a find and replace, or a regex test, off the page, so the page can stop a regular
 * expression that takes too long (a pattern such as (a+)+b can run for minutes).
 */
type Job =
  | { kind?: 'replace'; text: string; find: string; replace: string; opts: ReplaceOptions }
  | { kind: 'test'; text: string; pattern: string; flags: string };
const ctx = self as unknown as { onmessage: ((e: MessageEvent<Job>) => void) | null; postMessage: (m: unknown) => void };
ctx.onmessage = (e) => {
  try {
    const j = e.data;
    const r = j.kind === 'test' ? testRegex(j.text, j.pattern, j.flags) : findReplace(j.text, j.find, j.replace, j.opts);
    ctx.postMessage({ ok: true, ...r });
  } catch (err) {
    ctx.postMessage(isToolboxError(err) ? { ok: false, code: err.code, message: err.message } : { ok: false });
  }
};
