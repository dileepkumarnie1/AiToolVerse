// Reading a tool's own web page, shared by the weekly health check and discovery.
//
// Every request uses the honest user agent below. Sites that refuse scripts (403/429, Cloudflare or
// captcha pages) are reported as "blocked" and never worked around.
export const UA = 'AIToolVerse-catalog-check/1.0 (+https://aitoolverse.ai/about/)';

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#0?39;|&#x27;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&mdash;|&ndash;/g, '-')
    .replace(/\s+/g, ' ')
    .trim();

const pick = (html, ...patterns) => {
  for (const re of patterns) {
    const m = html.match(re)?.[1];
    if (m) return decode(m).slice(0, 300);
  }
  return '';
};

/** The page's visible text, roughly: scripts, styles and tags removed. */
export const visibleText = (html) =>
  decode(
    html
      .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  );

/** Brand part of a site: "example.co.uk" -> "example". kayak.com and kayak.co.in share one. */
export const brandOf = (host) => siteOf(host).split('.')[0];

/** "www.app.example.co.uk" -> "example.co.uk"; "app.example.com" -> "example.com". Good enough to spot a move. */
export const siteOf = (host) => {
  const parts = host.toLowerCase().replace(/^www\./, '').split('.');
  const second = parts.at(-2) ?? '';
  const keep = parts.at(-1)?.length === 2 && ['co', 'com', 'org', 'net', 'ac', 'gov', 'edu'].includes(second) ? 3 : 2;
  return parts.slice(-keep).join('.');
};

const PARKED = /domain (?:name )?(?:is|may be) for sale|buy this domain|this domain (?:is|has been) (?:parked|registered)|parked (?:free|domain)|sedoparking|afternic|hugedomains\.com|dan\.com\/buy|domain has expired|godaddy\.com\/domainsearch|account (?:has been )?suspended/i;
const SHUTDOWN = /\b(?:is|are|we.re|we are|has been|have been|will be) (?:shutting down|sunsetting|sunset|discontinued|winding down|closing down)\b|\bno longer (?:operating|in operation|accepting new (?:users|sign-?ups))\b|\bservice (?:has been|will be) discontinued\b|\bthank you for (?:\d+ years|being part of)[^.]{0,60}(?:shut|clos|sunset)/i;
const CHALLENGE = /just a moment\.\.\.|attention required|cf-chl-|captcha|verify you are human|access denied|enable javascript and cookies/i;

/**
 * Fetches a page and classifies it.
 * status: ok | blocked (refuses scripts) | down (error or 404/410/5xx) | parked | shutdown
 */
export async function readSite(url, { timeout = 20000 } = {}) {
  const r = { url, status: 'ok', http: 0, finalHost: '', title: '', description: '', text: '', error: '' };
  let res;
  try {
    res = await fetch(url, {
      redirect: 'follow',
      headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en' },
      signal: AbortSignal.timeout(timeout),
    });
  } catch (e) {
    // A redirect loop is usually a cookie or locale wall for scripts, not a dead site.
    if (/redirect count/i.test(String(e.cause?.message))) return { ...r, status: 'blocked', error: 'redirect loop' };
    return { ...r, status: 'down', error: String(e.cause?.code || e.name || e).slice(0, 60) };
  }
  r.http = res.status;
  r.finalHost = new URL(res.url || url).host;
  const html = (await res.text().catch(() => '')).slice(0, 600000);
  r.title = pick(html, /<title[^>]*>([^<]*)<\/title>/i, /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)/i);
  r.description = pick(
    html,
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i,
    /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i,
    /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)/i,
  );
  r.text = visibleText(html).slice(0, 20000);
  const head = `${r.title} ${r.description} ${r.text.slice(0, 3000)}`;

  if ([401, 403, 429].includes(res.status) || (res.status === 503 && CHALLENGE.test(head)) || (res.status < 400 && CHALLENGE.test(r.title))) {
    r.status = 'blocked';
  } else if (res.status >= 400) {
    r.status = 'down';
    r.error = `HTTP ${res.status}`;
  } else if (PARKED.test(head)) {
    r.status = 'parked';
  } else if (SHUTDOWN.test(head)) {
    r.status = 'shutdown';
  }
  return r;
}

/** Runs fn over items with a fixed number of requests in flight. */
export async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return out;
}
