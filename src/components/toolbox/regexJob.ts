import { ToolboxError, type ToolboxErrorCode } from '../../lib/toolbox/errors';

/**
 * Run a regular expression job in a worker and stop it after a few seconds,
 * so a slow pattern such as (a+)+b cannot freeze the page.
 */
export const REGEX_TIMEOUT_MS = 3000;

export function runRegexJob<T>(job: object): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../../lib/toolbox/regexWorker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new ToolboxError('timeout', `The pattern took more than ${REGEX_TIMEOUT_MS / 1000} seconds, so it was stopped. Patterns such as (a+)+ can run for a very long time; try a simpler one.`));
    }, REGEX_TIMEOUT_MS);
    worker.onmessage = (e: MessageEvent<{ ok: boolean; code?: ToolboxErrorCode; message?: string } & Record<string, unknown>>) => {
      clearTimeout(timer);
      worker.terminate();
      if (e.data.ok) resolve(e.data as unknown as T);
      else reject(e.data.code ? new ToolboxError(e.data.code, e.data.message ?? '') : new Error('regex job failed'));
    };
    worker.onerror = () => {
      clearTimeout(timer);
      worker.terminate();
      reject(new ToolboxError('unsupported', 'This could not run in this browser.'));
    };
    worker.postMessage(job);
  });
}
