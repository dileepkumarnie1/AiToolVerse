// The agent-ready checker's logic, with no network access: address checks, robots.txt rules, facts read
// from HTML, and the checks and score. worker/scan.ts does the fetching. Plain functions, so they can be
// tested in Node (scripts/agent-check-test.mjs).
import type { CheckResult, ScanReport, ScoredSection, Section, SiteFacts, Status } from './types.ts';

export const USER_AGENT = 'AIToolVerse-catalog-check/1.0 (+https://aitoolverse.ai/agent-ready/)';
const AGENT_TOKEN = 'aitoolverse-catalog-check';

// ---------------------------------------------------------------- addresses

const BLOCKED_SUFFIXES = ['.local', '.internal', '.localhost', '.lan', '.home.arpa', '.onion', '.intranet', '.corp', '.test', '.invalid', '.example'];

/**
 * Turns what the visitor typed into a public web address, or says why not. Only http(s), the default port,
 * a real domain name (no IP addresses, no local names) and no user name or password.
 */
export function normalizeTarget(input: string): URL | { error: string } {
  const raw = input.trim();
  if (!raw) return { error: 'Enter a website address, for example example.com.' };
  if (raw.length > 500) return { error: 'That address is too long.' };
  let url: URL;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { error: 'That does not look like a website address.' };
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return { error: 'Only http and https addresses can be checked.' };
  if (url.username || url.password) return { error: 'Remove the user name or password from the address.' };
  if (url.port) return { error: 'Only websites on the standard port can be checked.' };
  return isPublicHostname(url.hostname) ? (url.hash = '', url) : { error: 'Only public websites can be checked, not IP addresses or local network names.' };
}

// This refuses addresses written as IPs and local names. It cannot see what a public name resolves to
// (127.0.0.1.nip.io and similar point at private addresses): that is safe only because a Cloudflare Worker's
// fetch() cannot reach private networks or metadata endpoints. If this code ever runs elsewhere (Node, a
// tunnel or a VPC binding), resolve the name first and refuse private results.
export function isPublicHostname(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (!host || host.length > 253 || !host.includes('.')) return false;
  if (host.startsWith('[') || /^[\d.]+$/.test(host) || /^0x/i.test(host) || host.includes(':')) return false; // IP addresses in any form
  if (host === 'localhost' || BLOCKED_SUFFIXES.some((s) => host.endsWith(s))) return false;
  const labels = host.split('.');
  if (labels.some((l) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(l) && !/^xn--[a-z0-9-]+$/.test(l))) return false;
  return /^[a-z]{2,63}$|^xn--[a-z0-9-]+$/.test(labels[labels.length - 1]);
}

// ---------------------------------------------------------------- robots.txt

interface RobotsGroup {
  agents: string[];
  rules: { allow: boolean; path: string }[];
}
export interface Robots {
  groups: RobotsGroup[];
  sitemaps: string[];
  contentSignal?: string;
}

export function parseRobots(text: string): Robots {
  const robots: Robots = { groups: [], sitemaps: [] };
  let current: RobotsGroup | undefined;
  let lastWasAgent = false;
  for (const rawLine of text.split(/\r?\n/).slice(0, 5000)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    const match = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!match) continue;
    const key = match[1].toLowerCase();
    const value = match[2].trim();
    if (key === 'user-agent') {
      if (!current || !lastWasAgent) robots.groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if ((key === 'allow' || key === 'disallow') && current) {
      if (value || key === 'allow') current.rules.push({ allow: key === 'allow', path: value });
    } else if (key === 'sitemap' && value) robots.sitemaps.push(value);
    else if (key === 'content-signal' && value) robots.contentSignal ??= value;
  }
  return robots;
}

/**
 * Whether a robots.txt rule matches a path: a prefix match where "*" stands for any run of characters and a
 * final "$" anchors the end. Matched piece by piece with indexOf, never through a RegExp built from the
 * file, so a hostile robots.txt cannot make the check run for minutes (each piece is searched once).
 */
export const ruleMatches = (pattern: string, path: string) => {
  if (!pattern) return false;
  const anchored = pattern.endsWith('$');
  const parts = (anchored ? pattern.slice(0, -1) : pattern).split('*');
  if (!path.startsWith(parts[0])) return false;
  let pos = parts[0].length;
  if (parts.length === 1) return !anchored || pos === path.length;
  for (let k = 1; k < parts.length - 1; k += 1) {
    const at = path.indexOf(parts[k], pos);
    if (at === -1) return false;
    pos = at + parts[k].length;
  }
  const last = parts[parts.length - 1];
  if (!anchored) return path.indexOf(last, pos) !== -1;
  return path.length - last.length >= pos && path.endsWith(last);
};

/** Whether robots.txt lets this agent (a product token such as "GPTBot") fetch this path. */
export function isAllowed(robots: Robots, agent: string, path: string): boolean {
  const token = agent.toLowerCase();
  const named = robots.groups.filter((g) => g.agents.some((a) => a !== '*' && token.includes(a)));
  const groups = named.length ? named : robots.groups.filter((g) => g.agents.includes('*'));
  let best: { allow: boolean; length: number } | undefined;
  for (const rule of groups.flatMap((g) => g.rules)) {
    if (!ruleMatches(rule.path, path)) continue;
    const length = rule.path.length;
    if (!best || length > best.length || (length === best.length && rule.allow)) best = { allow: rule.allow, length };
  }
  return best?.allow ?? true;
}

/** AI agents worth checking, with whether they act for a person right now or collect data. */
export const AI_AGENTS: { token: string; label: string; onBehalfOfUser: boolean }[] = [
  { token: 'ChatGPT-User', label: 'ChatGPT (acting for a user)', onBehalfOfUser: true },
  { token: 'OAI-SearchBot', label: 'ChatGPT search', onBehalfOfUser: false },
  { token: 'GPTBot', label: 'OpenAI training (GPTBot)', onBehalfOfUser: false },
  { token: 'Claude-User', label: 'Claude (acting for a user)', onBehalfOfUser: true },
  { token: 'Claude-SearchBot', label: 'Claude search', onBehalfOfUser: false },
  { token: 'ClaudeBot', label: 'Anthropic training (ClaudeBot)', onBehalfOfUser: false },
  { token: 'Perplexity-User', label: 'Perplexity (acting for a user)', onBehalfOfUser: true },
  { token: 'PerplexityBot', label: 'Perplexity search', onBehalfOfUser: false },
  { token: 'Google-Extended', label: 'Gemini training (Google-Extended)', onBehalfOfUser: false },
  { token: 'Googlebot', label: 'Google Search', onBehalfOfUser: false },
  { token: 'Bingbot', label: 'Bing and Copilot', onBehalfOfUser: false },
  { token: 'Applebot-Extended', label: 'Apple Intelligence training', onBehalfOfUser: false },
];

export const robotsAllowsUs = (robots: Robots, path: string) => isAllowed(robots, AGENT_TOKEN, path);

// ---------------------------------------------------------------- HTML facts

export function parseAttrs(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const body = tag.replace(/^<\s*[a-z0-9-]+/i, '').replace(/\/?>$/, '');
  for (const m of body.matchAll(/([a-z_:][a-z0-9_:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/gi)) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };
export const decodeEntities = (s: string) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi, (all, code: string) => {
    const lower = code.toLowerCase();
    if (lower.startsWith('#x')) return safeChar(parseInt(lower.slice(2), 16), all);
    if (lower.startsWith('#')) return safeChar(parseInt(lower.slice(1), 10), all);
    return ENTITIES[lower] ?? all;
  });
const safeChar = (n: number, fallback: string) => (Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : fallback);

// The readers below go through the page once, with indexOf, instead of with regular expressions such as
// /<a\b[^>]*>[\s\S]*?<\/a>/: on a crafted page (thousands of tags never closed) those scan to the end again
// for every tag and take seconds, far beyond a Worker's CPU time. Each reader also stops after MAX_TAGS.
const MAX_TAGS = 3000;
const MAX_TAG_LENGTH = 4000;
const isWordChar = (c: number) => (c >= 48 && c <= 57) || (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95;

interface Tag {
  start: number;
  end: number;
  /** Everything between the name and ">". */
  attrs: string;
}
/** Opening tags <name ...>, in order. A "<name" whose ">" is far away (or missing) is not a tag. */
function openTags(html: string, name: string, lower = html.toLowerCase()): Tag[] {
  const needle = `<${name}`;
  const out: Tag[] = [];
  let i = 0;
  while (out.length < MAX_TAGS && (i = lower.indexOf(needle, i)) !== -1) {
    const after = i + needle.length;
    if (after < lower.length && isWordChar(lower.charCodeAt(after))) {
      i = after;
      continue;
    }
    const end = html.indexOf('>', after);
    if (end === -1) break; // no ">" anywhere after: no later tag can close either
    if (end - after > MAX_TAG_LENGTH) {
      i = after;
      continue;
    }
    out.push({ start: i, end: end + 1, attrs: html.slice(after, end) });
    i = end + 1;
  }
  return out;
}
/** Start and end of every closing tag </name>, </name  >, in order. */
function closeTags(lower: string, name: string): { start: number; end: number }[] {
  const needle = `</${name}`;
  const out: { start: number; end: number }[] = [];
  let i = 0;
  while ((i = lower.indexOf(needle, i)) !== -1) {
    let k = i + needle.length;
    while (k < lower.length && /\s/.test(lower[k])) k += 1;
    if (lower[k] === '>') out.push({ start: i, end: k + 1 });
    i = k;
  }
  return out;
}
const tags = (html: string, name: string) => openTags(html, name).map((t) => html.slice(t.start, t.end));
/** Every opening tag of any element, up to MAX_TAGS, read the same way as openTags. */
function anyOpenTags(html: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (out.length < MAX_TAGS && (i = html.indexOf('<', i)) !== -1) {
    const c = html.charCodeAt(i + 1) | 32;
    if (c < 97 || c > 122) {
      i += 1;
      continue;
    }
    const end = html.indexOf('>', i + 1);
    if (end === -1) break;
    if (end - i > MAX_TAG_LENGTH) {
      i += 1;
      continue;
    }
    out.push(html.slice(i, end + 1));
    i = end + 1;
  }
  return out;
}
/** A WebMCP form (<form toolname=…>) or a script that registers tools with the browser. */
export const hasWebMcpMarkup = (html: string) =>
  tags(html, 'form').some((t) => /\btoolname\s*=/i.test(t)) || /modelContext\s*\.\s*registerTool/i.test(html);
/** <name ...>inner</name> pairs, each closed by the first closing tag after it (like a lazy match). */
function blocks(html: string, name: string) {
  const lower = html.toLowerCase();
  const closes = closeTags(lower, name);
  const out: { open: string; inner: string; start: number; end: number }[] = [];
  let c = 0;
  let from = 0;
  for (const t of openTags(html, name, lower)) {
    if (t.start < from) continue;
    while (c < closes.length && closes[c].start < t.end) c += 1;
    if (c >= closes.length) break;
    out.push({ open: `<${name}${t.attrs}>`, inner: html.slice(t.end, closes[c].start), start: t.start, end: closes[c].end });
    from = closes[c].end;
  }
  return out;
}
/** The page without the given elements (script, style…) and comments, each replaced by a space. */
function withoutElements(html: string, names: string[]) {
  let out = html;
  for (const name of names) {
    const found = blocks(out, name);
    if (!found.length) continue;
    let next = '';
    let at = 0;
    for (const b of found) {
      next += out.slice(at, b.start) + ' ';
      at = b.end;
    }
    out = next + out.slice(at);
  }
  let next = '';
  let at = 0;
  for (let i = out.indexOf('<!--'); i !== -1; i = out.indexOf('<!--', at)) {
    const end = out.indexOf('-->', i + 4);
    if (end === -1) break;
    next += out.slice(at, i) + ' ';
    at = end + 3;
  }
  return next + out.slice(at);
}
/** Text with every tag replaced by a space. */
const plainText = (html: string) => {
  let text = '';
  let at = 0;
  for (let i = html.indexOf('<'); i !== -1; i = html.indexOf('<', at)) {
    const end = html.indexOf('>', i + 1);
    if (end === -1) break;
    text += html.slice(at, i) + ' ';
    at = end + 1;
  }
  return decodeEntities(text + html.slice(at)).replace(/\s+/g, ' ').trim();
};
/** An aria-label="…" with something in it, found without a regular expression that could rescan. */
const hasAriaLabel = (html: string) => {
  const lower = html.toLowerCase();
  for (let i = lower.indexOf('aria-label="'); i !== -1; i = lower.indexOf('aria-label="', i + 1)) {
    const close = lower.indexOf('"', i + 12);
    if (close === -1) return false;
    if (close > i + 12) return true;
  }
  return false;
};

export interface HtmlFacts {
  title: string;
  description: string;
  siteName: string;
  lang: string;
  textLength: number;
  appShell: boolean;
  h1Count: number;
  jsonLdTypes: string[];
  microdata: boolean;
  markdownLink: boolean;
  images: number;
  imagesWithoutAlt: number;
  unnamedControls: number;
  fields: number;
  unlabelledFields: number;
  passwordField: boolean;
  oneTimeCodeField: boolean;
  captcha: string[];
  webmcp: boolean;
  navLinks: { text: string; url: string }[];
  /** A docs. or developer(s). host of the same site that the menu links to. */
  docsHost?: string;
  platform?: string;
}

/** docs.example.com for a page on example.com or www.example.com; nothing for other sites. */
export function docsHostOf(target: URL, pageUrl: URL): string | undefined {
  if (target.protocol !== 'https:' || target.hostname === pageUrl.hostname) return undefined;
  const base = pageUrl.hostname.replace(/^www\./, '');
  const m = /^(docs|developers?|dev|api-docs)\.(.+)$/.exec(target.hostname);
  return m && m[2] === base ? target.hostname : undefined;
}

const CAPTCHA_MARKERS: [RegExp, string][] = [
  [/google\.com\/recaptcha|recaptcha\/api\.js|g-recaptcha/i, 'reCAPTCHA'],
  [/hcaptcha\.com|h-captcha/i, 'hCaptcha'],
  [/challenges\.cloudflare\.com\/turnstile|cf-turnstile/i, 'Cloudflare Turnstile'],
  [/arkoselabs|funcaptcha/i, 'Arkose'],
  [/px-captcha|perimeterx/i, 'HUMAN (PerimeterX)'],
];

// Only real widgets count: script and frame sources, and the widget elements themselves. Text elsewhere,
// such as a security policy that allows a CAPTCHA provider, is not a CAPTCHA.
function captchaWidgets(html: string): string[] {
  const sources = [...tags(html, 'script'), ...tags(html, 'iframe')].map((t) => parseAttrs(t).src ?? '').join(' ');
  const widgets = anyOpenTags(html)
    .filter((t) => /captcha|turnstile/i.test(t) && /\b(g-recaptcha|h-captcha|cf-turnstile)\b/i.test(parseAttrs(t).class ?? ''))
    .join(' ');
  return CAPTCHA_MARKERS.filter(([re]) => re.test(sources) || re.test(widgets)).map(([, name]) => name);
}

const PLATFORMS: [RegExp, string][] = [
  [/wp-content\/|wp-includes\/|content="WordPress/i, 'WordPress'],
  [/cdn\.shopify\.com|Shopify\.theme/i, 'Shopify'],
  [/static\.wixstatic\.com|wix\.com\/|_wixCIDX/i, 'Wix'],
  [/squarespace\.com|static1\.squarespace/i, 'Squarespace'],
  [/data-wf-page|webflow\.(com|io)/i, 'Webflow'],
  [/framerusercontent\.com|data-framer/i, 'Framer'],
  [/__NEXT_DATA__|\/_next\/static\//, 'Next.js'],
  [/\/_astro\//, 'Astro'],
  [/content="Ghost|ghost\.io/i, 'Ghost'],
  [/content="Drupal|\/sites\/default\/files\//i, 'Drupal'],
  [/__NUXT__|\/_nuxt\//, 'Nuxt'],
];

export function htmlFacts(html: string, pageUrl: URL): HtmlFacts {
  const head = html.slice(0, 200_000);
  const metas = tags(head, 'meta').map(parseAttrs);
  const meta = (key: string) => metas.find((m) => (m.name ?? m.property ?? '').toLowerCase() === key)?.content?.trim() ?? '';
  const title = blocks(head, 'title')[0]?.inner;
  const withoutCode = withoutElements(html, ['script', 'style', 'svg', 'template']);
  const body = openTags(withoutCode, 'body')[0];
  const text = plainText(body ? withoutCode.slice(body.end) : withoutCode);

  const jsonLdTypes = new Set<string>();
  for (const block of blocks(html, 'script')) {
    if (!/application\/ld\+json/i.test(block.open)) continue;
    try {
      const collect = (node: unknown): void => {
        if (Array.isArray(node)) return node.slice(0, 50).forEach(collect);
        if (node && typeof node === 'object') {
          const obj = node as Record<string, unknown>;
          const type = obj['@type'];
          (Array.isArray(type) ? type : [type]).forEach((t) => typeof t === 'string' && jsonLdTypes.add(t.slice(0, 40)));
          if (obj['@graph']) collect(obj['@graph']);
        }
      };
      collect(JSON.parse(block.inner));
    } catch {
      jsonLdTypes.add('(invalid JSON-LD)');
    }
  }

  const images = tags(withoutCode, 'img').map(parseAttrs);
  const named = (open: string, inner: string) => {
    const a = parseAttrs(open);
    if (a['aria-label']?.trim() || a['aria-labelledby'] || a.title?.trim()) return true;
    if (plainText(inner)) return true;
    return tags(inner, 'img').some((img) => parseAttrs(img).alt?.trim()) || hasAriaLabel(inner);
  };
  // Controls hidden from people and agents (aria-hidden="true" or hidden) need no name.
  const shown = (b: { open: string }) => {
    const a = parseAttrs(b.open);
    return a['aria-hidden']?.trim().toLowerCase() !== 'true' && !('hidden' in a);
  };
  const controls = [...blocks(withoutCode, 'button'), ...blocks(withoutCode, 'a').filter((b) => 'href' in parseAttrs(b.open))].filter(shown);
  const unnamedControls = controls.filter((c) => !named(c.open, c.inner)).length;

  const labelFor = new Set(tags(withoutCode, 'label').map((l) => parseAttrs(l).for).filter(Boolean));
  const wrappingLabels = tags(withoutCode, 'label').filter((l) => !parseAttrs(l).for).length;
  const fieldTags = [...tags(withoutCode, 'input'), ...tags(withoutCode, 'select'), ...tags(withoutCode, 'textarea')].map(parseAttrs);
  const fields = fieldTags.filter((f) => !/^(hidden|submit|button|reset|image)$/i.test(f.type ?? ''));
  const unlabelled = fields.filter((f) => !(f['aria-label']?.trim() || f['aria-labelledby'] || f.title?.trim() || f.placeholder?.trim() || (f.id && labelFor.has(f.id)))).length;

  const navHtml = [...blocks(withoutCode, 'nav'), ...blocks(withoutCode, 'header')].map((b) => b.inner).join(' ');
  const linkSource = navHtml.trim() ? navHtml : withoutCode;
  const navLinks: { text: string; url: string }[] = [];
  const seen = new Set<string>();
  let docsHost: string | undefined;
  for (const a of blocks(linkSource, 'a')) {
    const href = parseAttrs(a.open).href;
    const label = plainText(a.inner) || parseAttrs(a.open)['aria-label'] || '';
    if (!href || label.length < 2 || label.length > 60) continue;
    try {
      const target = new URL(href, pageUrl);
      docsHost ??= docsHostOf(target, pageUrl);
      if (target.hostname !== pageUrl.hostname || !/^https?:$/.test(target.protocol)) continue;
      target.hash = '';
      if (seen.has(target.href)) continue;
      seen.add(target.href);
      navLinks.push({ text: label, url: target.href });
    } catch {
      // A broken link: skip it.
    }
    if (navLinks.length >= 30) break;
  }

  return {
    title: title !== undefined ? plainText(title).slice(0, 200) : '',
    description: (meta('description') || meta('og:description')).slice(0, 400),
    siteName: (meta('og:site_name') || meta('application-name')).slice(0, 100),
    lang: (parseAttrs(tags(head, 'html')[0] ?? '<html>').lang ?? '').slice(0, 20),
    textLength: text.length,
    appShell: text.length < 200 && tags(html, 'div').some((d) => /^(root|app|__next|__nuxt|svelte)$/i.test(parseAttrs(d).id ?? '')),
    h1Count: tags(withoutCode, 'h1').length,
    jsonLdTypes: [...jsonLdTypes].slice(0, 12),
    microdata: /\bitemscope\b/i.test(withoutCode),
    markdownLink: tags(head, 'link').map(parseAttrs).some((l) => /alternate/i.test(l.rel ?? '') && /markdown/i.test(l.type ?? '')),
    images: images.length,
    imagesWithoutAlt: images.filter((i) => !('alt' in i)).length,
    unnamedControls,
    fields: fields.length,
    unlabelledFields: Math.max(0, unlabelled - wrappingLabels),
    passwordField: fields.some((f) => (f.type ?? '').toLowerCase() === 'password'),
    oneTimeCodeField: fields.some((f) => /one-time-code/i.test(f.autocomplete ?? '') || /\botp\b|one[-_]?time/i.test(`${f.name ?? ''} ${f.id ?? ''}`)),
    captcha: captchaWidgets(html),
    webmcp: hasWebMcpMarkup(html),
    navLinks,
    docsHost,
    platform: PLATFORMS.find(([re]) => re.test(html))?.[1],
  };
}

/**
 * Who serves a page, from its response headers. Only headers the site's own host sets count: the checker runs on
 * Cloudflare, and Cloudflare adds `cf-ray` to every page the Worker fetches, so `cf-ray` alone says nothing about the
 * site. A site behind Cloudflare still answers `server: cloudflare`.
 */
export function hostingFrom(headers: Record<string, string>): string | undefined {
  const server = (headers.server ?? '').toLowerCase();
  if (headers['x-vercel-id']) return 'Vercel';
  if (headers['x-nf-request-id'] || server.includes('netlify')) return 'Netlify';
  if (server.includes('cloudflare')) return 'Cloudflare';
  if (server.includes('github')) return 'GitHub Pages';
  if (headers['x-amz-cf-id'] || server.includes('cloudfront')) return 'AWS CloudFront';
  if (server.includes('nginx')) return 'nginx';
  if (server.includes('apache')) return 'Apache';
  if (server.includes('microsoft-iis')) return 'IIS';
  return undefined;
}

// ---------------------------------------------------------------- checks

/** How much of a page's HTML is read (bytes): parsing stays well inside the free plan's CPU limit. */
export const PAGE_CAP = 250_000;
const CAP_KB = PAGE_CAP / 1000;

export interface Fetched {
  url: string;
  status: number;
  headers: Record<string, string>;
  setCookies: string[];
  body: string;
  /** The body was cut at the size cap: something missing may simply be further down. */
  truncated?: boolean;
  error?: string;
}

/** The page's own script files (same site), at most `limit`: WebMCP tools are often registered from one. */
export function scriptSources(html: string, pageUrl: URL, limit = 3): string[] {
  const urls: string[] = [];
  for (const tag of tags(html, 'script')) {
    const src = parseAttrs(tag).src;
    if (!src) continue;
    try {
      const url = new URL(src, pageUrl);
      if (url.hostname === pageUrl.hostname && /^https?:$/.test(url.protocol) && !urls.includes(url.href)) urls.push(url.href);
    } catch {
      /* not an address */
    }
    if (urls.length >= limit) break;
  }
  return urls;
}

/** A script that registers WebMCP tools (minified code keeps these names). */
export const scriptHasWebmcp = (js: string) => /modelContext/.test(js) && /registerTool/.test(js);

export interface RawScan {
  target: URL;
  checkedAt: string;
  robots: Fetched;
  /** Undefined when robots.txt asks us not to fetch the page. */
  page?: Fetched;
  markdown?: Fetched;
  llms: Fetched;
  llmsFull: Fetched;
  sitemap?: Fetched;
  /** The first child sitemap, when the sitemap is an index of sitemaps. */
  sitemapPages?: Fetched;
  apiCatalog: Fetched;
  securityTxt: Fetched;
  httpProbe?: Fetched;
  /** The page's own script files, read only when the HTML itself shows no WebMCP tools. */
  scripts?: Fetched[];
}

const ok = (f?: Fetched) => !!f && f.status >= 200 && f.status < 300;
const isHtml = (f: Fetched) => /text\/html/i.test(f.headers['content-type'] ?? '') || /^\s*<(!doctype|html)/i.test(f.body);
const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
/** "has" for one, "have" for more: "1 of 4 images has no alt", "3 of 4 images have no alt". */
const has = (n: number) => (n === 1 ? 'has' : 'have');

export function isChallenge(f: Fetched): boolean {
  if (f.headers['cf-mitigated'] === 'challenge') return true;
  if (![403, 429, 503].includes(f.status)) return false;
  return /just a moment|attention required|_cf_chl|checking your browser|px-captcha|captcha-delivery|access denied/i.test(f.body);
}

export function buildReport(raw: RawScan): ScanReport {
  const checks: CheckResult[] = [];
  const add = (section: Section, id: string, status: Status, title: string, detail: string, weight = 2) =>
    checks.push({ id, section, status, title, detail, weight: status === 'info' ? 0 : weight });
  // New standards most sites don't use yet: credit when present, no points lost when missing.
  // A missing one stays a "warn" with weight 0, so its fix is still shown but the score is not pulled down.
  const emerging = (section: Section, id: string, found: boolean, title: string, detail: string, weight: number) =>
    checks.push({ id, section, status: found ? 'pass' : 'warn', title, detail, weight: found ? weight : 0, emerging: true });

  const robots = ok(raw.robots) && !isHtml(raw.robots) ? parseRobots(raw.robots.body) : undefined;
  const page = raw.page;
  const facts = page && ok(page) && isHtml(page) ? htmlFacts(page.body, new URL(page.url)) : undefined;
  const finalUrl = new URL(page?.url ?? raw.target.href);

  // Access
  if (robots) add('access', 'robots', 'pass', 'robots.txt found', 'Agents can read your rules for what they may visit.', 1);
  else if (ok(raw.robots)) add('access', 'robots', 'warn', 'robots.txt is a web page', 'Your /robots.txt returns an HTML page instead of a text file, so agents cannot read your rules.', 1);
  else add('access', 'robots', 'warn', 'No robots.txt', 'Without it agents may visit everything, but they get no rules and no pointer to your sitemap.', 1);

  const blocked = robots ? AI_AGENTS.filter((a) => !isAllowed(robots, a.token, finalUrl.pathname || '/')) : [];
  const blockedUsers = blocked.filter((a) => a.onBehalfOfUser);
  if (!blocked.length) add('access', 'ai-agents', 'pass', 'AI agents are allowed', `None of the ${AI_AGENTS.length} AI agents we test are blocked from this page.`, 3);
  else if (blockedUsers.length)
    add('access', 'ai-agents', 'fail', 'Assistants acting for people are blocked', `robots.txt blocks ${blocked.map((a) => a.label).join(', ')}. People who ask an assistant to use your site will be turned away.`, 3);
  else
    add('access', 'ai-agents', 'warn', 'Some AI crawlers are blocked', `robots.txt blocks ${blocked.map((a) => a.label).join(', ')}. That can be a deliberate choice; assistants acting for people are still allowed.`, 3);

  if (robots?.contentSignal) add('access', 'content-signal', 'pass', 'Content signals set', `robots.txt says: ${robots.contentSignal.slice(0, 120)}`, 1);
  else add('access', 'content-signal', 'warn', 'No content signals', 'robots.txt does not say whether search, AI answers or AI training may use your pages.', 1);

  if (!page) add('access', 'reachable', 'warn', 'Not checked: robots.txt forbids it', 'Your robots.txt asks our checker not to fetch this page, so we did not. Page checks are skipped.', 3);
  else if (isChallenge(page)) add('access', 'reachable', 'fail', 'Agents meet a bot wall', `Our honest visit got a challenge page (HTTP ${page.status}). Many AI agents will be stopped here.`, 3);
  else if (!ok(page)) add('access', 'reachable', 'fail', 'The page did not load', page.error ? `The visit failed: ${page.error}.` : `The page answered HTTP ${page.status}.`, 3);
  else add('access', 'reachable', 'pass', 'Agents can load the page', 'An honest automated visit got the page without a challenge.', 3);

  if (facts) {
    if (facts.captcha.length)
      add('access', 'captcha', 'warn', 'CAPTCHA on the page', `Found ${facts.captcha.join(', ')}. If it shows a puzzle, agents are stopped: they cannot solve it, and should not. Invisible checks may let them through or block them silently.`, 2);
    else add('access', 'captcha', 'pass', 'No CAPTCHA on the page', 'Nothing on this page stops an agent with a puzzle.', 2);
  }

  // Readable
  const textFile = (f: Fetched) => ok(f) && !isHtml(f);
  if (textFile(raw.llms) && /^\s*#\s+\S/.test(raw.llms.body)) add('readable', 'llms-txt', 'pass', 'llms.txt found', 'Agents get a short guide to your site.', 3);
  else if (ok(raw.llms) && isHtml(raw.llms)) add('readable', 'llms-txt', 'fail', 'llms.txt is a web page', 'Your /llms.txt returns an HTML page, often a catch-all page. Agents need a plain text file.', 3);
  else if (textFile(raw.llms)) add('readable', 'llms-txt', 'warn', 'llms.txt does not start with a title', 'The file exists but should start with "# Your site name".', 3);
  else add('readable', 'llms-txt', 'fail', 'No llms.txt', 'Agents get no short guide to your site. We drafted one for you below.', 3);

  const full = textFile(raw.llmsFull);
  emerging('readable', 'llms-full', full, full ? 'llms-full.txt found' : 'No llms-full.txt (emerging)', full ? 'Agents can read your main content in one file.' : 'Emerging, not scored: one text file with your main content saves agents many page visits.', 1);

  const sitemapOk = ok(raw.sitemap) && /<(urlset|sitemapindex)\b/i.test(raw.sitemap?.body ?? '');
  if (sitemapOk) add('readable', 'sitemap', 'pass', 'Sitemap found', `Agents can find your pages${robots?.sitemaps.length ? ', and robots.txt points to it' : ''}.`, 2);
  else add('readable', 'sitemap', 'warn', 'No sitemap found', 'We found no sitemap in robots.txt or at /sitemap.xml, so agents must guess your pages.', 2);

  if (facts) {
    if (facts.textLength >= 500) add('readable', 'server-text', 'pass', 'Content is in the HTML', `About ${facts.textLength.toLocaleString('en')} characters of text arrive without running JavaScript.`, 3);
    else if (facts.appShell || facts.textLength < 150)
      add('readable', 'server-text', 'fail', 'Content needs JavaScript', `Only ${facts.textLength} characters of text arrive before JavaScript runs. Many agents read the HTML only and see an empty page.`, 3);
    else add('readable', 'server-text', 'warn', 'Little text in the HTML', `Only ${facts.textLength} characters of text arrive without JavaScript.`, 3);

    if (facts.title && facts.description) add('readable', 'title-description', 'pass', 'Title and description set', `"${facts.title.slice(0, 80)}"`, 2);
    else add('readable', 'title-description', facts.title || facts.description ? 'warn' : 'fail', 'Title or description missing', `${facts.title ? 'A title is set' : 'No title'}; ${facts.description ? 'a description is set' : 'no meta description'}.`, 2);

    add('readable', 'lang', facts.lang ? 'pass' : 'warn', facts.lang ? 'Language declared' : 'No language declared', facts.lang ? `The page says it is in "${facts.lang}".` : 'The <html> tag has no lang attribute.', 1);

    if (facts.h1Count === 1) add('readable', 'heading', 'pass', 'One main heading', 'Agents can tell what the page is about.', 1);
    else if (!facts.h1Count && page?.truncated) add('readable', 'heading', 'info', 'Main heading not checked', `The page is larger than ${CAP_KB} KB; no h1 heading was in the part we read.`, 0);
    else add('readable', 'heading', 'warn', facts.h1Count ? 'Several main headings' : 'No main heading', `Found ${plural(facts.h1Count, 'h1 heading')}; one is clearest.`, 1);

    if (facts.jsonLdTypes.length || facts.microdata)
      add('readable', 'structured-data', 'pass', 'Structured data found', facts.jsonLdTypes.length ? `Types: ${facts.jsonLdTypes.join(', ')}.` : 'Microdata is used.', 2);
    else if (page?.truncated) add('readable', 'structured-data', 'info', 'Structured data not checked', `The page is larger than ${CAP_KB} KB; none was in the part we read.`, 0);
    else add('readable', 'structured-data', 'warn', 'No structured data', 'Facts such as your business, products or prices are not marked up for machines (schema.org).', 2);

    const mdServed = raw.markdown && ok(raw.markdown) && /text\/markdown/i.test(raw.markdown.headers['content-type'] ?? '');
    if (mdServed || facts.markdownLink)
      add('readable', 'markdown', 'pass', 'Markdown version available', mdServed ? 'Asking for Markdown returns Markdown.' : 'The page links to a Markdown version.', 2);
    else add('readable', 'markdown', 'warn', 'No Markdown version', 'Agents read Markdown faster and more cheaply than HTML.', 2);

    const missing = facts.imagesWithoutAlt;
    if (!facts.images || missing / facts.images <= 0.1) add('readable', 'img-alt', 'pass', 'Images are described', facts.images ? `${facts.images - missing} of ${plural(facts.images, 'image')} ${has(facts.images - missing)} alt text.` : 'No images on the page.', 1);
    else add('readable', 'img-alt', 'warn', 'Images without descriptions', `${missing} of ${plural(facts.images, 'image')} ${has(missing)} no alt attribute.`, 1);

    if (!facts.unnamedControls) add('readable', 'named-controls', 'pass', 'Buttons and links have names', 'Agents can tell what each one does.', 2);
    else add('readable', 'named-controls', 'warn', 'Unnamed buttons or links', `${plural(facts.unnamedControls, 'button or link', 'buttons or links')} ${has(facts.unnamedControls)} no text or label. Agents cannot tell what ${facts.unnamedControls === 1 ? 'it does' : 'they do'}.`, 2);
  }

  // Usable
  const linkHeader = page?.headers.link ?? '';
  const apiLinked = /rel="?(api-catalog|service-desc|describedby)/i.test(linkHeader);
  const catalog = (ok(raw.apiCatalog) && /linkset|"href"/i.test(raw.apiCatalog.body) && !isHtml(raw.apiCatalog)) || apiLinked;
  emerging(
    'usable',
    'api-catalog',
    catalog,
    catalog ? 'Machine-readable entry points' : 'No API catalog or Link header (emerging)',
    catalog ? (apiLinked ? 'Your responses link agents to your guide or API.' : 'An API catalog is published at /.well-known/api-catalog.') : 'Emerging, not scored: your responses give agents no pointer to your data or API.',
    1,
  );

  if (facts) {
    const inScript = !facts.webmcp && !!raw.scripts?.some((f) => ok(f) && scriptHasWebmcp(f.body));
    const found = facts.webmcp || inScript;
    emerging(
      'usable',
      'webmcp',
      found,
      found ? 'WebMCP tools found' : 'No WebMCP tools (emerging)',
      found
        ? inScript
          ? "Your page's own script offers actions that browser agents can call directly."
          : 'The page offers actions that browser agents can call directly.'
        : 'Emerging, not scored: browser agents must click through your pages. WebMCP lets you offer actions directly.',
      2,
    );

    if (facts.docsHost)
      add('readable', 'docs-host', 'info', `Docs on ${facts.docsHost}`, `Your menu links to ${facts.docsHost}. Agents often read docs there, so check ${facts.docsHost} too.`);

    if (!facts.fields) add('usable', 'labelled-fields', 'pass', 'No form fields to label', 'This page has no form fields.', 1);
    else if (!facts.unlabelledFields) add('usable', 'labelled-fields', 'pass', 'Form fields are labelled', facts.fields === 1 ? 'The form field has a label.' : `All ${plural(facts.fields, 'field')} have a label.`, 2);
    else add('usable', 'labelled-fields', 'warn', 'Form fields without labels', `${facts.unlabelledFields} of ${plural(facts.fields, 'field')} ${has(facts.unlabelledFields)} no label, so agents must guess what to type.`, 2);

    if (facts.passwordField || facts.oneTimeCodeField)
      add('usable', 'login', 'info', facts.oneTimeCodeField ? 'Sign-in with a one-time code' : 'Sign-in form on the page', 'Agents should never be given passwords or one-time codes. See the fix for a safe way to let people approve an agent.');
  }

  // Security headers (a quick look at public headers, not an audit)
  const h = page && ok(page) ? page.headers : undefined;
  if (h) {
    const https = finalUrl.protocol === 'https:';
    const probe = raw.httpProbe;
    const redirects = !probe || probe.status === 0 || (probe.status >= 300 && probe.status < 400 && /^https:/i.test(probe.headers.location ?? ''));
    add('security', 'https', https && redirects ? 'pass' : 'fail', https && redirects ? 'HTTPS everywhere' : 'Not HTTPS everywhere', https ? (redirects ? 'The site uses HTTPS and http:// redirects to it.' : 'http:// does not redirect to https://.') : 'The page is served without HTTPS.');
    const hsts = /max-age=(\d+)/i.exec(h['strict-transport-security'] ?? '');
    add('security', 'hsts', hsts && +hsts[1] >= 15552000 ? 'pass' : hsts ? 'warn' : 'fail', 'Strict-Transport-Security', hsts ? `max-age is ${hsts[1]} seconds${+hsts[1] < 15552000 ? '; 6 months or more is advised' : ''}.` : 'Browsers are not told to always use HTTPS.');
    const csp = h['content-security-policy'];
    add('security', 'csp', csp ? 'pass' : h['content-security-policy-report-only'] ? 'warn' : 'fail', 'Content-Security-Policy', csp ? 'A content security policy is set.' : 'No content security policy limits what scripts may run.');
    const framed = /frame-ancestors/i.test(csp ?? '') || /deny|sameorigin/i.test(h['x-frame-options'] ?? '');
    add('security', 'framing', framed ? 'pass' : 'fail', 'Framing protection', framed ? 'Other sites cannot show your pages in a frame.' : 'Other sites can show your pages in a hidden frame (clickjacking).');
    add('security', 'nosniff', /nosniff/i.test(h['x-content-type-options'] ?? '') ? 'pass' : 'fail', 'X-Content-Type-Options', /nosniff/i.test(h['x-content-type-options'] ?? '') ? 'Set to nosniff.' : 'Not set to nosniff.');
    add('security', 'referrer', h['referrer-policy'] ? 'pass' : 'warn', 'Referrer-Policy', h['referrer-policy'] ? `Set to ${h['referrer-policy'].slice(0, 60)}.` : 'Not set.');
    add('security', 'permissions', h['permissions-policy'] ? 'pass' : 'warn', 'Permissions-Policy', h['permissions-policy'] ? 'Set.' : 'Not set: browser features such as camera are not limited.');
    const cookies = page?.setCookies ?? [];
    const weak = cookies.filter((c) => !/;\s*secure/i.test(c) || !/;\s*samesite=/i.test(c));
    add('security', 'cookies', !cookies.length || !weak.length ? 'pass' : 'warn', 'Cookie flags', !cookies.length ? 'No cookies set on this page.' : weak.length ? `${weak.length} of ${plural(cookies.length, 'cookie')} ${weak.length === 1 ? 'lacks' : 'lack'} Secure or SameSite.` : cookies.length === 1 ? 'The cookie has Secure and SameSite.' : `All ${plural(cookies.length, 'cookie')} have Secure and SameSite.`);
    const sec = ok(raw.securityTxt) && /^contact:/im.test(raw.securityTxt.body);
    add('security', 'security-txt', sec ? 'pass' : 'warn', 'security.txt', sec ? 'Researchers know how to report a problem.' : 'No /.well-known/security.txt telling researchers how to report a problem.');
    const leak = [h.server, h['x-powered-by']].filter((v): v is string => !!v && /\d+\.\d+/.test(v));
    add('security', 'version-leak', leak.length ? 'warn' : 'pass', 'Software versions hidden', leak.length ? `Headers reveal: ${leak.join(', ').slice(0, 80)}.` : 'Headers do not reveal software versions.');
  }

  const sectionScore = (section: ScoredSection) => {
    const scored = checks.filter((c) => c.section === section && c.weight > 0);
    const total = scored.reduce((s, c) => s + c.weight, 0);
    const got = scored.reduce((s, c) => s + c.weight * (c.status === 'pass' ? 1 : c.status === 'warn' ? 0.5 : 0), 0);
    return { total, got };
  };
  const parts = (['access', 'readable', 'usable'] as const).map((s) => [s, sectionScore(s)] as const);
  const total = parts.reduce((s, [, p]) => s + p.total, 0);
  const got = parts.reduce((s, [, p]) => s + p.got, 0);
  const security = checks.filter((c) => c.section === 'security');

  const site: SiteFacts = {
    name: facts?.siteName || facts?.title.split(/\s[|–—-]\s/)[0]?.trim() || finalUrl.hostname,
    description: facts?.description ?? '',
    lang: facts?.lang || undefined,
    navLinks: facts?.navLinks ?? [],
    sitemapUrls: sitemapOk ? sitemapUrls((ok(raw.sitemapPages) ? raw.sitemapPages! : raw.sitemap!).body, finalUrl.hostname) : [],
    blockedAgents: blocked.map((a) => a.label),
    platform: facts?.platform,
    hosting: page && ok(page) ? hostingFrom(page.headers) : undefined, // a block page's headers say who blocked, not who hosts
    docsHost: facts?.docsHost,
  };

  // When the page itself could not be read, the score rests on a few site files only: say so.
  const partial = !page
    ? 'Your robots.txt asks our checker not to read this page, so the score uses only robots.txt, llms.txt and the sitemap.'
    : isChallenge(page)
      ? `${finalUrl.hostname} showed our checker a bot wall (HTTP ${page.status}), so we could not read the page. Many AI agents will be stopped the same way. The score uses only robots.txt, llms.txt and the sitemap.`
      : !ok(page)
        ? `${finalUrl.hostname} answered HTTP ${page.status}${page.status === 429 ? ' (too many requests)' : ''} to our checker, so we could not read the page. Large sites often limit automated visits from cloud servers; AI agents may get the same answer, or may be let through. The score uses only robots.txt, llms.txt and the sitemap.`
        : undefined;

  return {
    url: raw.target.href,
    finalUrl: finalUrl.href,
    host: finalUrl.hostname,
    checkedAt: raw.checkedAt,
    score: total ? Math.round((got / total) * 100) : 0,
    sections: Object.fromEntries(parts.map(([s, p]) => [s, p.total ? Math.round((p.got / p.total) * 100) : 0])) as Record<ScoredSection, number>,
    security: { passed: security.filter((c) => c.status === 'pass').length, total: security.length },
    checks,
    site,
    ...(partial ? { partial } : {}),
  };
}

export function sitemapUrls(xml: string, hostname: string): string[] {
  const urls: string[] = [];
  for (const m of xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)) {
    try {
      const url = new URL(decodeEntities(m[1]));
      if (url.hostname === hostname && /^https?:$/.test(url.protocol) && !/\.xml(\.gz)?$/i.test(url.pathname)) urls.push(url.href);
    } catch {
      // Not an address: skip it.
    }
    if (urls.length >= 200) break;
  }
  return urls;
}

/**
 * The rate-limit key for a visitor: the IPv4 address, or the first 64 bits of an IPv6 one. One IPv6 connection
 * usually holds a whole /64, so keying by the full address would give one visitor endless fresh limits.
 */
export function rateKey(ip: string): string {
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.toLowerCase().split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const groups = ip.includes('::') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right] : left;
  return `${groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}
