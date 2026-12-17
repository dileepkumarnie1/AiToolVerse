import { isToolboxError } from './errors.ts';
import { findReplace, type ReplaceOptions } from './textTools.ts';

/**
 * Runs a find and replace off the page, so the page can stop a regular
 * expression that takes too long (a pattern such as (a+)+b can run for minutes).
 */
interface Job {
  text: string;
  find: string;
  replace: string;
  opts: ReplaceOptions;
}
const ctx = self as unknown as { onmessage: ((e: MessageEvent<Job>) => void) | null; postMessage: (m: unknown) => void };
ctx.onmessage = (e) => {
  try {
    const r = findReplace(e.data.text, e.data.find, e.data.replace, e.data.opts);
    ctx.postMessage({ ok: true, ...r });
  } catch (err) {
    ctx.postMessage(isToolboxError(err) ? { ok: false, code: err.code, message: err.message } : { ok: false });
  }
};
