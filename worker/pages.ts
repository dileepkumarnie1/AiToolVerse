// The pages the Worker answers, each in HTML or Markdown depending on the Accept header:
// - the home page, because wrangler.jsonc runs the Worker first for "/";
// - any address with no static file. wrangler.jsonc sets no not_found_handling, so Cloudflare hands those to
//   the Worker instead of serving 404.html itself.
// Every other page is a static file served without the Worker (free, and not counted against Worker limits).
import { SITE } from './errors.ts';
import { chooseVariant } from './negotiate.ts';

export interface Assets {
  fetch: (request: Request | string, init?: RequestInit) => Promise<Response>;
}

// The "/*" headers of public/_headers. Cloudflare does not apply _headers to responses a Worker builds, so the
// pages answered here add any that are missing. scripts/agent-check-test.mjs checks this list matches the file.
export const SITE_HEADERS: Record<string, string> = {
  'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'content-security-policy': "frame-ancestors 'none'",
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()',
  'cross-origin-opener-policy': 'same-origin-allow-popups',
  link: '</llms.txt>; rel="describedby"; type="text/plain", </.well-known/api-catalog>; rel="api-catalog"',
};

const MARKDOWN = 'text/markdown; charset=utf-8';
const HOME_MARKDOWN_LINK = '</index.md>; rel="alternate"; type="text/markdown"';

// Fixed text: it never repeats the requested address, so it cannot be used to show someone else's words.
export const NOT_FOUND_MARKDOWN = `# Page not found

There is no page at this address on AIToolVerse (HTTP 404). It may have moved, or the link may be mistyped.

- [Guide for AI agents](${SITE}/llms.txt): what the site holds and where
- [All AI tools](${SITE}/tools/)
- [Sitemap](${SITE}/sitemap-index.xml): every page
- [Home page](${SITE}/)
`;

const varies = (value: string | null) => (value ?? '').split(',').some((v) => ['accept', '*'].includes(v.trim().toLowerCase()));

// The response with the site headers, Vary: Accept (added to any existing Vary, never replacing it) and options.
function finish(response: Response, options: { status?: number; type?: string; link?: string } = {}): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SITE_HEADERS)) if (!headers.has(name)) headers.set(name, value);
  if (!varies(headers.get('vary'))) headers.set('vary', headers.get('vary') ? `${headers.get('vary')}, Accept` : 'Accept');
  if (options.type) headers.set('content-type', options.type);
  if (options.link) headers.append('link', options.link);
  return new Response(response.body, { status: options.status ?? response.status, headers });
}

const text = (request: Request, body: string, status: number, type: string, extra: Record<string, string> = {}) =>
  finish(new Response(request.method === 'HEAD' ? null : body, { status, headers: { 'content-type': type, ...extra } }));

const negotiable = (request: Request) => request.method === 'GET' || request.method === 'HEAD';

/** GET / : the HTML home page, or /index.md for agents that prefer Markdown; 406 when neither is acceptable. */
export async function homePage(request: Request, assets: Assets): Promise<Response> {
  if (!negotiable(request)) return assets.fetch(request);
  const variant = chooseVariant(request.headers.get('accept'));
  if (variant === null)
    return text(request, 'Not acceptable. This page is available as text/html or text/markdown.\n', 406, 'text/plain; charset=utf-8', { 'cache-control': 'no-store' });
  if (variant === 'markdown') {
    // Same method and headers (so If-None-Match still gives a 304), fixed path.
    const markdown = await assets.fetch(new Request(new URL('/index.md', request.url), request));
    if (markdown.ok || markdown.status === 304) return finish(markdown, { type: MARKDOWN });
  }
  return finish(await assets.fetch(request), { link: HOME_MARKDOWN_LINK });
}

/** Any address without a static file: the site's 404 page, or a short Markdown 404 for agents that prefer it. */
export async function missingPage(request: Request, assets: Assets): Promise<Response> {
  const asset = await assets.fetch(request);
  if (asset.status !== 404) return asset; // a static file after all (for example under wrangler dev): leave it alone
  if (negotiable(request) && chooseVariant(request.headers.get('accept')) === 'markdown')
    return text(request, NOT_FOUND_MARKDOWN, 404, MARKDOWN, { 'cache-control': 'public, max-age=0, must-revalidate', 'x-robots-tag': 'noindex' });
  const page = await assets.fetch(new Request(new URL('/404.html', request.url), { method: request.method === 'HEAD' ? 'HEAD' : 'GET' }));
  if (page.ok) return finish(page, { status: 404 });
  return text(request, 'Page not found.\n', 404, 'text/plain; charset=utf-8');
}
