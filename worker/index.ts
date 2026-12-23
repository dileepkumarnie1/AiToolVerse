// The site's Worker (see wrangler.jsonc for when it runs). Every other request is served straight from the
// static files in dist/, with public/_headers and public/_redirects applied.
//
// GET /api/agent-check?url=<address>: the agent-ready checker (docs/research/Agent-ready checker.md).
// GET / and addresses with no static file: HTML or Markdown by the Accept header (worker/pages.ts).
import { normalizeTarget, rateKey } from './analyze.ts';
import { API_ERRORS, problemType, RATE_LIMIT_PERIOD_SECONDS, type ApiErrorCode } from './errors.ts';
import { homePage, missingPage } from './pages.ts';
import { scanSite, UnreachableError, type Fetcher } from './scan.ts';
import type { ScanError } from './types.ts';

interface Env {
  ASSETS: { fetch: (request: Request | string, init?: RequestInit) => Promise<Response> };
  /** Workers Rate Limiting binding; optional so the Worker still runs where the binding is not available. */
  SCAN_LIMIT?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
}
interface Context {
  waitUntil: (promise: Promise<unknown>) => void;
}

const CACHE_SECONDS = 3600;

const headers = (type: string, extra: Record<string, string>) => ({
  'content-type': type,
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  // public/_headers does not reach Worker responses, so point agents at the API description here.
  link: '</openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json", </llms.txt>; rel="service-doc"; type="text/plain"',
  ...extra,
});
const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: headers('application/json; charset=utf-8', extra) });
// RFC 9457 problem details, plus `code` and `error`, which the agent-ready page reads.
const fail = (code: ApiErrorCode, error: string, extra: Record<string, string> = {}) => {
  const { status, title, hint } = API_ERRORS[code];
  const body: ScanError = { type: problemType(code), title, status, detail: error, hint, code, error };
  return new Response(JSON.stringify(body), { status, headers: headers('application/problem+json', extra) });
};

async function agentCheck(request: Request, env: Env, ctx: Context): Promise<Response> {
  if (request.method !== 'GET') return fail('method-not-allowed', 'This endpoint only answers GET requests.', { allow: 'GET' });
  const target = normalizeTarget(new URL(request.url).searchParams.get('url') ?? '');
  if ('error' in target) return fail('invalid-url', target.error);
  // The check is about the site and the page, not a query string: dropping it means a random "?x=…" can neither
  // skip the cache nor make the Worker load the other site again.
  target.search = '';

  // Same address within the hour: answer from the cache, so repeated checks don't load the other site.
  const cache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default;
  const cacheKey = new Request(`https://agent-check.cache/v4?u=${encodeURIComponent(target.href)}`);
  const cached = await cache?.match(cacheKey).catch(() => undefined);
  if (cached) return json(await cached.json(), 200, { 'x-agent-check-cache': 'hit' });

  if (env.SCAN_LIMIT) {
    const visitor = rateKey(request.headers.get('cf-connecting-ip') ?? 'unknown');
    const { success } = await env.SCAN_LIMIT.limit({ key: visitor }).catch(() => ({ success: true }));
    if (!success) return fail('rate-limited', 'Too many checks in a minute. Please wait a moment and try again.', { 'retry-after': String(RATE_LIMIT_PERIOD_SECONDS) });
  }

  // When the site checks itself, read its own static files: a Worker cannot fetch an address it serves
  // (Cloudflare answers 522). Previews run on workers.dev, so aitoolverse.ai counts as itself there too.
  const self = new Set([new URL(request.url).hostname, 'aitoolverse.ai']);
  // Cloudflare's edge redirects http:// to https:// before the static files are reached, so answer that here.
  const fetcher: Fetcher = async (url, init) => {
    const u = new URL(url);
    if (!self.has(u.hostname)) return fetch(url, init);
    if (u.protocol === 'http:') return new Response(null, { status: 301, headers: { location: `https://${u.host}${u.pathname}${u.search}` } });
    return env.ASSETS.fetch(url, init);
  };

  try {
    const report = await scanSite(fetcher, target);
    if (cache) ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(report), { headers: { 'cache-control': `public, max-age=${CACHE_SECONDS}` } })).catch(() => {}));
    return json(report);
  } catch (err) {
    if (err instanceof UnreachableError) return fail('unreachable', err.message);
    return fail('internal', 'The check failed unexpectedly. Please try again.');
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith('/api/')) {
      // Fail open: if negotiation itself breaks, the page is still served as before.
      try {
        return pathname === '/' ? await homePage(request, env.ASSETS) : await missingPage(request, env.ASSETS);
      } catch {
        return env.ASSETS.fetch(request);
      }
    }
    // Every /api/ answer is JSON, even an unexpected failure: agents cannot read an HTML error page.
    try {
      if (pathname === '/api/agent-check' || pathname === '/api/agent-check/') return await agentCheck(request, env, ctx);
      return fail('not-found', 'There is no API endpoint at this address.');
    } catch {
      return fail('internal', 'The request failed unexpectedly. Please try again.');
    }
  },
};
