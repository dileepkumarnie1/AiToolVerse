// Fixes for the agent-ready checker (/agent-ready/): plain steps and copy-paste code for each check that
// did not pass, matched to the site's platform and host where the scan could tell them. Also builds the
// draft llms.txt from the scanned site's own pages. Runs in the browser; all output is shown as text.
import type { CheckResult, ScanReport } from '../../worker/types';

export interface Fix {
  steps: string[];
  code?: { label: string; text: string }[];
}

type Report = Pick<ScanReport, 'finalUrl' | 'host' | 'checkedAt' | 'site'>;

const origin = (r: Report) => new URL(r.finalUrl).origin;

/** Code to add response headers on the site's host, or advice when the platform controls headers. */
function headerCode(r: Report, headers: [string, string][]): Fix['code'] {
  const { hosting, platform } = r.site;
  if (platform === 'Shopify' || platform === 'Wix' || platform === 'Squarespace' || platform === 'Framer' || platform === 'Webflow') return [];
  const blocks: NonNullable<Fix['code']> = [];
  if (hosting === 'Cloudflare' || hosting === 'Netlify')
    blocks.push({ label: `_headers file (${hosting}), in your published folder`, text: `/*\n${headers.map(([k, v]) => `  ${k}: ${v}`).join('\n')}` });
  else if (hosting === 'Vercel')
    blocks.push({
      label: 'vercel.json (Vercel)',
      text: JSON.stringify({ headers: [{ source: '/(.*)', headers: headers.map(([key, value]) => ({ key, value })) }] }, null, 2),
    });
  else if (platform === 'Next.js')
    blocks.push({
      label: 'next.config.js (Next.js)',
      text: `module.exports = {\n  async headers() {\n    return [{ source: '/:path*', headers: [\n${headers.map(([k, v]) => `      { key: '${k}', value: '${v.replace(/'/g, "\\'")}' },`).join('\n')}\n    ] }];\n  },\n};`,
    });
  if (!blocks.length || hosting === 'nginx') blocks.push({ label: 'nginx (inside the server block)', text: headers.map(([k, v]) => `add_header ${k} "${v.replace(/"/g, '\\"')}" always;`).join('\n') });
  if (!blocks.length || hosting === 'Apache' || platform === 'WordPress' || platform === 'Drupal')
    blocks.push({ label: 'Apache (.htaccess)', text: `<IfModule mod_headers.c>\n${headers.map(([k, v]) => `  Header always set ${k} "${v.replace(/"/g, '\\"')}"`).join('\n')}\n</IfModule>` });
  return blocks;
}

const platformControlsHeaders = (r: Report) =>
  ['Shopify', 'Wix', 'Squarespace', 'Framer', 'Webflow'].includes(r.site.platform ?? '')
    ? [`${r.site.platform} sets these headers for you, so you cannot change them directly. Ask its support, or put a service such as Cloudflare in front of your site to add them.`]
    : [];

/** Where a text file at the site's root (llms.txt, robots.txt) goes on this platform. */
function rootFileSteps(r: Report, file: string): string[] {
  switch (r.site.platform) {
    case 'WordPress':
      return [`Upload ${file} to your site's main folder (the one with wp-config.php), using your host's file manager or SFTP. Some SEO plugins can also create it.`];
    case 'Shopify':
      return [`Shopify does not let you upload files to the root of your store. Look for a Shopify app that serves ${file}, or put Cloudflare in front of your store and serve the file from there.`];
    case 'Wix':
    case 'Squarespace':
    case 'Framer':
    case 'Webflow':
      return [`Check your ${r.site.platform} settings for ${file}. If there is no option, ask its support; root files are controlled by the platform.`];
    case 'Next.js':
    case 'Astro':
    case 'Nuxt':
      return [`Save it as public/${file} in your project. ${r.site.platform} publishes the public folder at the root of your site.`];
    default:
      return [`Save it as ${file} in the top folder your website is published from, so it opens at ${origin(r)}/${file}.`];
  }
}

const expiry = (r: Report) => {
  const d = new Date(r.checkedAt);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().replace(/\.\d+Z$/, 'Z');
};

export function fixFor(check: CheckResult, r: Report): Fix | null {
  const site = origin(r);
  switch (check.id) {
    case 'robots':
      return {
        steps: ['Add a robots.txt file. It tells agents and search engines what they may visit and where your sitemap is.', ...rootFileSteps(r, 'robots.txt')],
        code: [{ label: 'robots.txt', text: `User-agent: *\nContent-Signal: search=yes, ai-input=yes\nAllow: /\n\nSitemap: ${site}/sitemap.xml` }],
      };
    case 'ai-agents':
      return {
        steps: [
          'Decide which AI agents you want. Assistants that act for a person (ChatGPT-User, Claude-User, Perplexity-User) visit only when someone asks them to use your site, so blocking them turns customers away.',
          'Training crawlers (GPTBot, ClaudeBot, Google-Extended) are a separate choice: you can keep them blocked and still allow the assistants.',
          'Add these lines near the top of robots.txt, before other groups.',
        ],
        code: [{ label: 'robots.txt: allow assistants acting for people', text: 'User-agent: ChatGPT-User\nUser-agent: Claude-User\nUser-agent: Perplexity-User\nAllow: /' }],
      };
    case 'content-signal':
      return {
        steps: [
          'Add a Content-Signal line under "User-agent: *" in robots.txt. search=yes allows search indexes; ai-input=yes allows AI answers to use your pages.',
          'Add ai-train=yes or ai-train=no only if you have decided about AI training. Leaving it out says nothing either way.',
        ],
        code: [{ label: 'robots.txt', text: 'User-agent: *\nContent-Signal: search=yes, ai-input=yes\nAllow: /' }],
      };
    case 'reachable':
      if (check.status === 'warn')
        return { steps: ['Your robots.txt asks automated visitors like ours not to fetch this page. If you want agents to use it, allow it in robots.txt; otherwise this is working as you set it.'] };
      return {
        steps: [
          'Your bot protection stops honest automated visits. Keep the protection, but let verified agents through.',
          'On Cloudflare: Security → Bots, and allow verified bots. Agents that sign their requests (Web Bot Auth) can then be recognised instead of challenged.',
          'On other services, look for an "allow verified bots" setting. Never switch protection off entirely, and never publish a way to skip it.',
        ],
      };
    case 'captcha':
      return {
        steps: [
          'Show a CAPTCHA only where the risk is real (sign-up, login, checkout, contact forms), not on pages people simply read.',
          'Prefer invisible checks (such as Cloudflare Turnstile in managed mode), and let verified agents that sign their requests skip them.',
          'Never offer a way for agents to solve or bypass the CAPTCHA: that is exactly what attackers want too. For actions, give agents a proper door instead: an API or WebMCP tool that asks the person to approve.',
        ],
      };
    case 'llms-txt':
      return {
        steps: [
          check.status === 'fail' && /web page/.test(check.detail) ? 'Your server answers /llms.txt with an HTML page. Add a real text file there.' : 'Add an llms.txt file: a short guide that tells agents what your site is and where the important pages are.',
          'Start from the draft below. It was built from your own pages: fix the descriptions and remove anything private.',
          ...rootFileSteps(r, 'llms.txt'),
        ],
      };
    case 'llms-full':
      return {
        steps: [
          'Optional: add llms-full.txt with the text of your most important pages in one file (Markdown), so an agent can read your offer without visiting each page.',
          'Keep it to public content you are happy for AI tools to quote. Update it when the pages change.',
          ...rootFileSteps(r, 'llms-full.txt'),
        ],
      };
    case 'sitemap': {
      const how: Record<string, string> = {
        WordPress: 'WordPress makes one at /wp-sitemap.xml (or your SEO plugin makes /sitemap_index.xml). Point robots.txt to it.',
        Shopify: 'Shopify makes /sitemap.xml for you. Point robots.txt to it.',
        'Next.js': 'Add app/sitemap.ts (Next.js builds sitemap.xml from it), then point robots.txt to it.',
        Astro: 'Add the @astrojs/sitemap integration, then point robots.txt to sitemap-index.xml.',
      };
      return {
        steps: [how[r.site.platform ?? ''] ?? 'Publish a sitemap.xml listing your public pages (most site builders and CMSs can make one), then point robots.txt to it.'],
        code: [{ label: 'robots.txt', text: `Sitemap: ${site}/sitemap.xml` }],
      };
    }
    case 'server-text':
      return {
        steps: [
          'Send the page content in the HTML itself. Many agents do not run JavaScript, so a page built only in the browser looks empty to them.',
          r.site.platform === 'Next.js' ? 'In Next.js, render this page on the server or at build time (server components or static generation) instead of only in client components.' : 'Use server-side rendering or pre-render pages at build time. Most frameworks have an option for this; for a plain single-page app, a pre-rendering step works.',
        ],
      };
    case 'title-description':
      return {
        steps: ['Give every page a clear title and a one-sentence description in the <head>.'],
        code: [{ label: 'HTML <head>', text: `<title>${r.site.name} | What you offer</title>\n<meta name="description" content="One sentence on what this page offers and who it is for.">` }],
      };
    case 'lang':
      return { steps: ['Say which language the page is in.'], code: [{ label: 'HTML', text: '<html lang="en">' }] };
    case 'heading':
      return { steps: ['Use one <h1> per page that says what the page is about. Use <h2> and <h3> for sections.'] };
    case 'structured-data':
      return {
        steps: ['Describe your business in JSON-LD (schema.org) in the page <head>. Agents and search engines read it as facts. Change the type to fit: LocalBusiness, Store, Restaurant, SoftwareApplication and so on.'],
        code: [
          {
            label: 'HTML <head>',
            text: `<script type="application/ld+json">\n${JSON.stringify(
              { '@context': 'https://schema.org', '@type': 'Organization', name: r.site.name, url: site, description: r.site.description || 'What you offer, in one sentence.' },
              null,
              2,
            )}\n</script>`,
          },
        ],
      };
    case 'markdown':
      return {
        steps: [
          r.site.hosting === 'Cloudflare'
            ? 'On Cloudflare Pro, Business or Enterprise, turn on Markdown for Agents (Agent Readiness settings): it serves Markdown when an agent asks for it.'
            : 'Publish a Markdown version of important pages (for example /pricing.md) and link it from the page.',
          'Link each Markdown version from its page so agents can find it.',
        ],
        code: [{ label: 'HTML <head>', text: '<link rel="alternate" type="text/markdown" href="/this-page.md">' }],
      };
    case 'img-alt':
      return { steps: ['Give each meaningful image a short alt text. Use alt="" for decoration, so agents skip it.'], code: [{ label: 'HTML', text: '<img src="team.jpg" alt="Our team at the Leeds shop">' }] };
    case 'named-controls':
      return {
        steps: ['Give icon-only buttons and links a name. Agents (and screen readers) use it to know what a control does.'],
        code: [{ label: 'HTML', text: '<button aria-label="Open menu">☰</button>\n<a href="/cart/" aria-label="Shopping cart"><svg …></svg></a>' }],
      };
    case 'api-catalog':
      return {
        steps: ['Point agents to your guide from every response with a Link header. If you have a public API, also publish /.well-known/api-catalog (RFC 9727).', ...platformControlsHeaders(r)],
        code: headerCode(r, [['Link', '</llms.txt>; rel="describedby"; type="text/plain"']]),
      };
    case 'webmcp':
      return {
        steps: [
          'WebMCP lets a page offer actions that browser agents call directly, instead of clicking around. It is new: Chrome supports it in an origin trial (register your site to try it).',
          'Start with read-only tools such as search. For anything that changes data or costs money, mark the tool as consequential so the browser asks the person to confirm.',
          'The simplest start is a form attribute: agents see the form as a tool.',
        ],
        code: [
          { label: 'HTML: a form as a tool', text: '<form action="/search" toolname="search_products" tooldescription="Search our products by name or type.">\n  <input name="q" toolparamdescription="What to search for">\n</form>' },
          {
            label: 'JavaScript: a read-only tool',
            text: `if (document.modelContext?.registerTool) {\n  document.modelContext.registerTool({\n    name: 'search_products',\n    description: 'Search products by name. Returns names, prices and links.',\n    inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },\n    annotations: { readOnlyHint: true },\n    execute: async ({ query }) => (await fetch('/api/search?q=' + encodeURIComponent(query))).json(),\n  });\n}`,
          },
        ],
      };
    case 'labelled-fields':
      return { steps: ['Give every form field a visible label linked to it, so agents know what to type where.'], code: [{ label: 'HTML', text: '<label for="email">Email address</label>\n<input id="email" name="email" type="email" autocomplete="email">' }] };
    case 'login':
      return {
        steps: [
          'Never ask people to give an agent their password or one-time code. Anyone holding those can do everything the person can.',
          'Let people approve an agent instead: an OAuth consent screen that says which agent, what it may do (for example "view orders, book a table, no payments") and until when. The agent gets a key it can use only for that, and the person can cancel it at any time.',
          'Ask the person to confirm anything that cannot be undone, such as payments or deleting data, even when an agent has permission.',
          'Log what each agent does, limit how often it can act, and keep a switch to cut all agents off at once.',
        ],
      };
    case 'https':
      return { steps: ['Serve every page over HTTPS and redirect http:// to https://. Most hosts have a "force HTTPS" switch.'] };
    case 'hsts':
      return { steps: ['Tell browsers to always use HTTPS. Start with a shorter max-age while testing, then raise it.', ...platformControlsHeaders(r)], code: headerCode(r, [['Strict-Transport-Security', 'max-age=31536000; includeSubDomains']]) };
    case 'csp':
      return {
        steps: [
          'A content security policy limits which scripts can run, which blunts many attacks. Start in report-only mode, fix what it reports, then enforce it.',
          'The example is a strict start; add the outside sites your pages really use.',
          ...platformControlsHeaders(r),
        ],
        code: headerCode(r, [['Content-Security-Policy-Report-Only', "default-src 'self'; img-src 'self' data: https:; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"]]),
      };
    case 'framing':
      return { steps: ['Stop other sites from showing your pages in a hidden frame.', ...platformControlsHeaders(r)], code: headerCode(r, [['Content-Security-Policy', "frame-ancestors 'self'"], ['X-Frame-Options', 'SAMEORIGIN']]) };
    case 'nosniff':
      return { steps: ['Stop browsers from guessing file types.', ...platformControlsHeaders(r)], code: headerCode(r, [['X-Content-Type-Options', 'nosniff']]) };
    case 'referrer':
      return { steps: ['Limit what your addresses reveal to other sites.', ...platformControlsHeaders(r)], code: headerCode(r, [['Referrer-Policy', 'strict-origin-when-cross-origin']]) };
    case 'permissions':
      return { steps: ['Switch off browser features your site does not use.', ...platformControlsHeaders(r)], code: headerCode(r, [['Permissions-Policy', 'camera=(), microphone=(), geolocation=()']]) };
    case 'cookies':
      return { steps: ['Mark cookies Secure and SameSite. Add HttpOnly to cookies your scripts do not need to read, such as sessions.'], code: [{ label: 'Set-Cookie header', text: 'Set-Cookie: session=…; Secure; HttpOnly; SameSite=Lax; Path=/' }] };
    case 'security-txt':
      return {
        steps: ['Tell security researchers how to reach you. Put this file at /.well-known/security.txt and use a real address you read.'],
        code: [{ label: '.well-known/security.txt', text: `Contact: mailto:security@${r.host.replace(/^www\./, '')}\nExpires: ${expiry(r)}\nPreferred-Languages: en\nCanonical: ${site}/.well-known/security.txt` }],
      };
    case 'version-leak':
      return {
        steps: ['Hide software versions in your headers, so attackers cannot look up known flaws for them. Keep the software updated too.'],
        code: [
          { label: 'nginx', text: 'server_tokens off;' },
          { label: 'Apache', text: 'ServerTokens Prod\nHeader unset X-Powered-By' },
        ],
      };
    default:
      return null;
  }
}

/** A draft llms.txt from the scanned site's own title, description, navigation and sitemap. */
export function draftLlmsTxt(r: Report): string {
  const { name, description, navLinks, sitemapUrls } = r.site;
  const clean = (s: string) => s.replace(/[\r\n]+/g, ' ').replace(/[[\]]/g, '').trim();
  const main = navLinks.slice(0, 15);
  const mainUrls = new Set(main.map((l) => l.url));
  // Legal and policy pages tell an assistant little about the offer; product, pricing and docs pages tell it most.
  const legal = /\/(legal|privacy|terms|tos|cookies?|policy|policies|gdpr|dpa|imprint|impressum|disclaimer|licen[cs]e|compliance|accessibility-statement)(\/|[-_.]|$)/i;
  const useful = /\/(pricing|plans|products?|features?|solutions|docs|documentation|guides?|api|developers?|integrations|use-cases|customers|about|contact|support|help)(\/|[-_.]|$)/i;
  const others = sitemapUrls
    .filter((u) => !mainUrls.has(u) && new URL(u).pathname !== '/' && !legal.test(new URL(u).pathname))
    .map((u, i) => ({ u, i, rank: useful.test(new URL(u).pathname) ? 0 : 1 }))
    .sort((a, b) => a.rank - b.rank || a.i - b.i)
    .slice(0, 20)
    .map((x) => x.u);
  const titleOf = (url: string) => {
    const last = decodeURIComponent(new URL(url).pathname).split('/').filter(Boolean).pop() ?? url;
    return clean(last.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ')).replace(/^./, (c) => c.toUpperCase()) || url;
  };
  const lines = [
    `# ${clean(name)}`,
    '',
    `> ${clean(description) || `One sentence on what ${clean(name)} offers and who it is for.`}`,
    '',
    'Add two or three sentences here: what you sell or do, where, and anything an assistant should know before recommending you (prices, hours, delivery areas).',
    '',
    '## Main pages',
    '',
    ...(main.length ? main.map((l) => `- [${clean(l.text)}](${l.url}): what this page is for`) : [`- [Home](${origin(r)}/): what this page is for`]),
  ];
  if (others.length) lines.push('', '## More pages', '', ...others.map((u) => `- [${titleOf(u)}](${u})`));
  return `${lines.join('\n')}\n`;
}

export const verdict = (score: number) =>
  score >= 85 ? 'Agent-ready' : score >= 70 ? 'Mostly ready' : score >= 50 ? 'Partly ready' : 'Not ready yet';

/** The address that re-runs this check: shared links and the report point to it. */
export function shareUrl(r: Pick<ScanReport, 'finalUrl'>): string {
  const u = new URL(r.finalUrl);
  return `https://aitoolverse.ai/agent-ready/?url=${encodeURIComponent(u.host + (u.pathname === '/' ? '' : u.pathname))}`;
}

/** A short summary for WhatsApp and email. */
export function shareText(r: ScanReport): string {
  const toFix = r.checks.filter((c) => c.section !== 'security' && (c.status === 'fail' || c.status === 'warn'));
  return [
    r.partial ? `${r.host}: partial result (${r.score}/100) on the AIToolVerse Agent check. The page itself could not be read.` : `${r.host} scored ${r.score}/100 on the AIToolVerse Agent check (${verdict(r.score)}).`,
    `Find ${r.sections.access} · Read ${r.sections.readable} · Use ${r.sections.usable} · Security headers ${r.security.total ? `${r.security.passed}/${r.security.total}` : 'not checked'}`,
    ...(toFix.length ? ['', 'To fix first:', ...toFix.slice(0, 5).map((c) => `- ${c.title}`)] : []),
    '',
    `Full results and fixes: ${shareUrl(r)}`,
  ].join('\n');
}

/** A fenced code block that survives code containing backticks. */
const fence = (text: string, lang = '') => {
  const longest = Math.max(2, ...[...text.matchAll(/`+/g)].map((m) => m[0].length));
  const ticks = '`'.repeat(longest + 1);
  return `${ticks}${lang}\n${text.replace(/\n$/, '')}\n${ticks}`;
};
const langOf = (label: string) => (/html/i.test(label) ? 'html' : /javascript|next\.config/i.test(label) ? 'js' : /vercel\.json|json/i.test(label) ? 'json' : /nginx/i.test(label) ? 'nginx' : /apache|htaccess/i.test(label) ? 'apache' : '');

/**
 * The whole result as a Markdown file: scores, every fix with its steps and code (fenced, so it pastes
 * into an editor unchanged), what already works, and the draft llms.txt.
 */
export function reportMarkdown(r: ScanReport): string {
  const date = new Date(r.checkedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const order = { fail: 0, warn: 1, info: 2, pass: 3 } as const;
  const sorted = [...r.checks].sort((a, b) => order[a.status] - order[b.status] || b.weight - a.weight);
  const mark = { pass: '✓', warn: '!', fail: '✗', info: 'i' } as const;
  const out: string[] = [
    `# Agent check: ${r.host}`,
    '',
    `**${r.score}/100 · ${r.partial ? 'Partial check' : verdict(r.score)}** · checked ${date} by the AIToolVerse Agent check (${shareUrl(r)})`,
    '',
    ...(r.partial ? [`> **Partial result.** ${r.partial}`, ''] : []),
    '| Find | Read | Use | Security headers |',
    '|---|---|---|---|',
    `| ${r.sections.access} | ${r.sections.readable} | ${r.sections.usable} | ${r.security.total ? `${r.security.passed} of ${r.security.total}` : 'not checked'} |`,
    '',
    [r.site.platform && `Built with ${r.site.platform}`, r.site.hosting && `served by ${r.site.hosting}`].filter(Boolean).join(', ') || '',
  ];
  const fixSection = (title: string, checks: CheckResult[]) => {
    if (!checks.length) return;
    out.push('', `## ${title}`);
    for (const c of checks) {
      out.push('', `### ${mark[c.status]} ${c.title}`, '', c.detail);
      const fix = fixFor(c, r);
      if (!fix) continue;
      if (fix.steps.length) out.push('', ...fix.steps.map((s, i) => `${i + 1}. ${s}`));
      for (const block of fix.code ?? []) out.push('', `**${block.label}**`, '', fence(block.text, langOf(block.label)));
    }
  };
  fixSection('What to fix first', sorted.filter((c) => c.section !== 'security' && (c.status === 'fail' || c.status === 'warn')));
  fixSection('Security headers to add', sorted.filter((c) => c.section === 'security' && c.status !== 'pass'));
  const notes = sorted.filter((c) => c.status === 'info');
  if (notes.length) out.push('', '## Good to know', '', ...notes.map((c) => `- **${c.title}:** ${c.detail}`));
  const passed = sorted.filter((c) => c.status === 'pass');
  if (passed.length) out.push('', '## Already working', '', ...passed.map((c) => `- ✓ ${c.title}`));
  out.push('', '## Draft llms.txt', '', `Check the wording, then publish it at ${origin(r)}/llms.txt.`, '', fence(draftLlmsTxt(r), 'markdown'));
  out.push('', '---', '', 'One page, checked once from a cloud server: a guide, not a guarantee. Real agents and visitors may be treated differently. A quick look at public pages and headers, not a security audit; no scan can prove a site cannot be hacked.', '');
  return out.join('\n');
}
