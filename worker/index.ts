// The site's Worker. It runs only for /api/* (wrangler.jsonc: assets.run_worker_first); every other request
// is served straight from the static files in dist/, with public/_headers and public/_redirects applied.
//
// GET /api/agent-check?url=<address>: the agent-ready checker (docs/research/Agent-ready checker.md).
import { normalizeTarget } from './analyze.ts';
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

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      ...extra,
    },
  });
const fail = (code: ScanError['code'], error: string, status: number) => json({ code, error } satisfies ScanError, status);

async function agentCheck(request: Request, env: Env, ctx: Context): Promise<Response> {
  if (request.method !== 'GET') return fail('bad-request', 'Use GET.', 405);
  const target = normalizeTarget(new URL(request.url).searchParams.get('url') ?? '');
  if ('error' in target) return fail('invalid-url', target.error, 400);

  // Same address within the hour: answer from the cache, so repeated checks don't load the other site.
  const cache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default;
  const cacheKey = new Request(`https://agent-check.cache/v2?u=${encodeURIComponent(target.href)}`);
  const cached = await cache?.match(cacheKey).catch(() => undefined);
  if (cached) return json(await cached.json(), 200, { 'x-agent-check-cache': 'hit' });

  if (env.SCAN_LIMIT) {
    const visitor = request.headers.get('cf-connecting-ip') ?? 'unknown';
    const { success } = await env.SCAN_LIMIT.limit({ key: visitor }).catch(() => ({ success: true }));
    if (!success) return fail('rate-limited', 'Too many checks in a minute. Please wait a moment and try again.', 429);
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
    if (err instanceof UnreachableError) return fail('unreachable', err.message, 502);
    return fail('internal', 'The check failed unexpectedly. Please try again.', 500);
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: Context): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/agent-check' || pathname === '/api/agent-check/') return agentCheck(request, env, ctx);
    if (pathname.startsWith('/api/')) return fail('bad-request', 'Not found.', 404);
    return env.ASSETS.fetch(request);
  },
};
