// Fetches what the agent-ready checker needs from one website, carefully: public addresses only, redirects
// followed by hand and re-checked, a timeout and a size cap on every request, and our honest user agent.
// robots.txt is read first; if it forbids the page for us, the page is not fetched.
import { buildReport, isChallenge, isPublicHostname, PAGE_CAP, parseRobots, robotsAllowsUs, scriptSources, USER_AGENT, type Fetched, type RawScan } from './analyze.ts';
import type { ScanReport } from './types.ts';

/** fetch, or a stand-in (the Worker uses its own static files when the site checks itself). */
export type Fetcher = (url: string, init: RequestInit) => Promise<Response>;

const MAX_REDIRECTS = 4;
const TIMEOUT_MS = 8000;

interface Options {
  accept?: string;
  maxBytes: number;
  /** Don't follow redirects; return the first answer (used to see whether http:// redirects to https://). */
  noFollow?: boolean;
}

export async function safeFetch(fetcher: Fetcher, start: string, options: Options): Promise<Fetched> {
  let url = start;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol) || parsed.port || parsed.username || !isPublicHostname(parsed.hostname)) {
      return failed(url, 'it redirected to an address we do not visit');
    }
    let response: Response;
    try {
      response = await fetcher(url, {
        method: 'GET',
        redirect: 'manual',
        headers: { 'user-agent': USER_AGENT, accept: options.accept ?? 'text/html,application/xhtml+xml,*/*;q=0.8' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      return failed(url, err instanceof Error && err.name === 'TimeoutError' ? 'it took longer than 8 seconds' : 'the site could not be reached');
    }
    const location = response.headers.get('location');
    if (response.status >= 300 && response.status < 400 && location && !options.noFollow) {
      await response.body?.cancel();
      url = new URL(location, url).href;
      continue;
    }
    return {
      url,
      status: response.status,
      headers: Object.fromEntries([...response.headers].map(([k, v]) => [k.toLowerCase(), v])),
      setCookies: typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [],
      ...(await readCapped(response, options.maxBytes)),
    };
  }
  return failed(url, 'it redirected too many times');
}

/** The page itself could not be loaded, so there is nothing fair to score. */
export class UnreachableError extends Error {}

const failed = (url: string, error: string): Fetched => ({ url, status: 0, headers: {}, setCookies: [], body: '', error });

async function readCapped(response: Response, maxBytes: number): Promise<{ body: string; truncated?: boolean }> {
  if (!response.body) return { body: '' };
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (size < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.byteLength;
    }
  } catch {
    // A connection cut part-way: use what arrived.
  } finally {
    reader.cancel().catch(() => {});
  }
  const bytes = new Uint8Array(Math.min(size, maxBytes));
  let offset = 0;
  for (const chunk of chunks) {
    const part = chunk.subarray(0, Math.min(chunk.byteLength, bytes.byteLength - offset));
    bytes.set(part, offset);
    offset += part.byteLength;
    if (offset >= bytes.byteLength) break;
  }
  return { body: new TextDecoder('utf-8', { fatal: false }).decode(bytes), ...(size >= maxBytes ? { truncated: true } : {}) };
}

/** Scans one public page and its site's agent files. The address must already be checked by normalizeTarget. */
export async function scanSite(fetcher: Fetcher, target: URL, now = new Date()): Promise<ScanReport> {
  const origin = target.origin;
  const robots = await safeFetch(fetcher, `${origin}/robots.txt`, { accept: 'text/plain,*/*;q=0.5', maxBytes: 128_000 });
  const rules = robots.status >= 200 && robots.status < 300 && !/text\/html/i.test(robots.headers['content-type'] ?? '') ? parseRobots(robots.body) : undefined;
  const pageAllowed = !rules || robotsAllowsUs(rules, target.pathname + target.search);
  const sitemapUrl = rules?.sitemaps.map((s) => safeUrl(s, origin)).find((s) => s && new URL(s).hostname === target.hostname) ?? `${origin}/sitemap.xml`;
  const text = 'text/plain,text/markdown,*/*;q=0.5';

  const [page, markdown, llms, llmsFull, sitemap, apiCatalog, securityTxt, httpProbe] = await Promise.all([
    pageAllowed ? safeFetch(fetcher, target.href, { maxBytes: PAGE_CAP }) : Promise.resolve(undefined),
    pageAllowed ? safeFetch(fetcher, target.href, { accept: 'text/markdown', maxBytes: 4_000 }) : Promise.resolve(undefined),
    safeFetch(fetcher, `${origin}/llms.txt`, { accept: text, maxBytes: 8_000 }),
    safeFetch(fetcher, `${origin}/llms-full.txt`, { accept: text, maxBytes: 2_000 }),
    safeFetch(fetcher, sitemapUrl, { accept: 'application/xml,text/xml,*/*;q=0.5', maxBytes: 200_000 }),
    safeFetch(fetcher, `${origin}/.well-known/api-catalog`, { accept: 'application/linkset+json,application/json,*/*;q=0.5', maxBytes: 8_000 }),
    safeFetch(fetcher, `${origin}/.well-known/security.txt`, { accept: 'text/plain,*/*;q=0.5', maxBytes: 8_000 }),
    target.protocol === 'https:' ? safeFetch(fetcher, `http://${target.host}/`, { maxBytes: 1_000, noFollow: true }) : Promise.resolve(undefined),
  ]);

  if (page && !isChallenge(page) && (page.status === 0 || page.status === 404 || page.status === 410 || page.status >= 500)) {
    throw new UnreachableError(
      page.status === 0 || page.status === 530 // 530: Cloudflare could not find or reach the host
        ? `We could not load ${target.hostname}: ${page.error ?? 'the address could not be found or reached'}. Check the address and try again.`
        : page.status === 404 || page.status === 410
          ? `${target.href} was not found (HTTP ${page.status}). Check the address.`
          : `${target.hostname} answered with a server error (HTTP ${page.status}). Try again later.`,
    );
  }

  // A sitemap index lists other sitemaps: read the first one on the same site for page addresses.
  let sitemapPages: Fetched | undefined;
  if (/<sitemapindex\b/i.test(sitemap.body)) {
    const child = /<loc>\s*([^<\s]+)\s*<\/loc>/i.exec(sitemap.body)?.[1];
    const childUrl = child ? safeUrl(child, origin) : undefined;
    if (childUrl && new URL(childUrl).hostname === target.hostname) sitemapPages = await safeFetch(fetcher, childUrl, { accept: 'application/xml,text/xml,*/*;q=0.5', maxBytes: 200_000 });
  }

  // WebMCP tools are often registered from a script file: read up to 3 of the page's own, if robots.txt allows.
  let scripts: Fetched[] | undefined;
  if (page && page.status >= 200 && page.status < 300 && !/<form\b[^>]*\btoolname\s*=|modelContext\s*\.\s*registerTool/i.test(page.body)) {
    const sources = scriptSources(page.body, new URL(page.url)).filter((src) => !rules || robotsAllowsUs(rules, new URL(src).pathname));
    scripts = await Promise.all(sources.map((src) => safeFetch(fetcher, src, { accept: 'text/javascript,application/javascript,*/*;q=0.5', maxBytes: 200_000 })));
  }

  const raw: RawScan = { target, checkedAt: now.toISOString(), robots, page, markdown, llms, llmsFull, sitemap, sitemapPages, apiCatalog, securityTxt, httpProbe, scripts };
  return buildReport(raw);
}

const safeUrl = (value: string, base: string) => {
  try {
    return new URL(value, base).href;
  } catch {
    return undefined;
  }
};
