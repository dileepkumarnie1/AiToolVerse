// Finds trending AI tools and writes them as new catalog files for review in a pull request.
// Nothing is published until a maintainer merges the PR.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PIPELINES_FILE, RIVALS_FILE, ROOT, TOOLS_DIR, readTools, toolSchema, slugify, hostOf, inferCapabilities } from './lib/catalog.mjs';
import { reviewFlags, tidyName, tidyTagline } from './lib/copy-rules.mjs';

const STATE_FILE = join(ROOT, 'src/data/discovery-state.json');
const MAX_NEW = Number(process.env.DISCOVERY_MAX_NEW || 8);
const LOOKBACK_DAYS = Number(process.env.DISCOVERY_LOOKBACK_DAYS || 3);
const RESEEN_AFTER_DAYS = 120;
const PRODUCTHUNT_TOKEN = process.env.PRODUCTHUNT_TOKEN || '';
const SUMMARY_FILE = process.env.DISCOVERY_SUMMARY_FILE || join(tmpdir(), 'discovery-summary.md');
// Comma-separated slugs of the tools added in this run, for the logo step in the workflow.
const SLUGS_FILE = process.env.DISCOVERY_SLUGS_FILE || join(tmpdir(), 'discovery-slugs.txt');
const today = new Date().toISOString().slice(0, 10);

const SKIP_HOSTS = [
  'github.com', 'gitlab.com', 'youtube.com', 'youtu.be', 'x.com', 'twitter.com', 'medium.com', 'substack.com',
  'arxiv.org', 'news.ycombinator.com', 'producthunt.com', 'reddit.com', 'linkedin.com', 'apps.apple.com',
  'play.google.com', 'chromewebstore.google.com', 'huggingface.co', 'docs.google.com', 'notion.site',
  'techcrunch.com', 'theverge.com', 'wikipedia.org', 'vercel.app', 'netlify.app', 'pages.dev', 'github.io',
  // Former tool domains now owned by unrelated sites.
  'magician.design', 'gimmesummary.ai',
];
const AI_SIGNAL = /\b(ai|a\.i\.|gpt|llm|agent|agents|genai|machine learning|neural|copilot|chatbot|generat\w*|diffusion|claude|gemini|openai)\b/i;
const STORY_TITLE = /^(i|we|my|our|how|why|what|when|ask|tell|the story|lessons)\b/i;
const ARTICLE_PATH = /\/(blog|posts?|articles?|news|docs?|papers?|research|p)\//i;

const isSkippedHost = (host) => SKIP_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
const isProductPage = (url) => {
  const { pathname } = new URL(url);
  return !ARTICLE_PATH.test(`${pathname}/`) && pathname.split('/').filter(Boolean).length <= 1;
};
const shortName = (title) => title.split(/\s[–—|-]\s|:\s|,\s|\s\(/)[0].trim();

const decodeEntities = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '')
    .replace(/&gt;/g, '')
    .replace(/&#x?[0-9a-f]+;/gi, ' ');

const clean = (s, max) => {
  const text = decodeEntities(String(s || ''))
    .replace(/<[^>]*>/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
};

const fetchWithTimeout = async (url, init = {}, ms = 8000) => {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
};

/** Reads at most 512 KB of a public https page and returns its final URL, title and description. */
const inspectSite = async (url) => {
  const res = await fetchWithTimeout(url, { headers: { 'user-agent': 'AIToolVerseBot/1.0 (+https://aitoolverse.ai)' } });
  const finalUrl = new URL(res.url);
  if (!res.ok || finalUrl.protocol !== 'https:' || !(res.headers.get('content-type') || '').includes('text/html')) return null;

  const reader = res.body.getReader();
  let html = '';
  const decoder = new TextDecoder();
  while (html.length < 512_000) {
    const { done, value } = await reader.read();
    if (done) break;
    html += decoder.decode(value, { stream: true });
    if (html.includes('</head>')) break;
  }
  reader.cancel().catch(() => {});

  const meta = (name) =>
    html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]+content=["']([^"']*)["']`, 'i'))?.[1] ||
    html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${name}["']`, 'i'))?.[1] ||
    '';
  finalUrl.hash = '';
  [...finalUrl.searchParams.keys()].filter((k) => /^utm_|^ref$/.test(k)).forEach((k) => finalUrl.searchParams.delete(k));
  return {
    url: finalUrl.toString(),
    title: clean(meta('og:site_name') || html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || '', 120),
    description: clean(meta('description') || meta('og:description'), 220),
  };
};

const fromHackerNews = async () => {
  const since = Math.floor(Date.now() / 1000) - LOOKBACK_DAYS * 86400;
  const url = `https://hn.algolia.com/api/v1/search?tags=show_hn&numericFilters=created_at_i>${since},points>=25&hitsPerPage=100`;
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`HN API ${res.status}`);
  const { hits } = await res.json();
  return hits
    .filter((h) => h.url && AI_SIGNAL.test(h.title))
    .map((h) => ({ ...h, title: h.title.replace(/^show hn:\s*/i, '') }))
    .filter((h) => !STORY_TITLE.test(h.title))
    .map((h) => ({
      name: clean(shortName(h.title), 80),
      url: h.url,
      hint: clean(h.title, 220),
      score: h.points,
      source: 'hackernews',
      sourceUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
    }));
};

const fromProductHunt = async () => {
  if (!PRODUCTHUNT_TOKEN) return [];
  const postedAfter = new Date(Date.now() - LOOKBACK_DAYS * 86400_000).toISOString();
  const query = `query($after: DateTime!) { posts(first: 40, order: VOTES, postedAfter: $after, topic: "artificial-intelligence") {
    edges { node { name tagline website url votesCount } } } }`;
  const res = await fetchWithTimeout('https://api.producthunt.com/v2/api/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${PRODUCTHUNT_TOKEN}` },
    body: JSON.stringify({ query, variables: { after: postedAfter } }),
  });
  if (!res.ok) throw new Error(`Product Hunt API ${res.status}`);
  const json = await res.json();
  return (json.data?.posts?.edges || [])
    .filter(({ node }) => node.votesCount >= 50)
    .map(({ node }) => ({
      name: clean(node.name, 80),
      url: node.website,
      hint: clean(node.tagline, 220),
      score: node.votesCount,
      source: 'producthunt',
      sourceUrl: node.url,
    }));
};

const main = async () => {
  const existing = readTools().map((t) => t.data);
  const knownHosts = new Set(existing.map((t) => hostOf(t.url)));
  const knownSlugs = new Set(existing.map((t) => t.slug));
  const state = existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : { seen: {} };
  const cutoff = new Date(Date.now() - RESEEN_AFTER_DAYS * 86400_000).toISOString().slice(0, 10);

  const results = await Promise.allSettled([fromProductHunt(), fromHackerNews()]);
  results.filter((r) => r.status === 'rejected').forEach((r) => console.warn(`source failed: ${r.reason}`));
  const candidates = results
    .flatMap((r) => (r.status === 'fulfilled' ? r.value : []))
    .sort((a, b) => b.score - a.score);

  const added = [];
  for (const c of candidates) {
    if (added.length >= MAX_NEW) break;
    let host;
    try {
      host = hostOf(c.url);
      if (new URL(c.url).protocol !== 'https:') continue;
    } catch {
      continue;
    }
    if (!host || knownHosts.has(host) || isSkippedHost(host) || (state.seen[host] && state.seen[host] > cutoff)) continue;
    state.seen[host] = today;

    let site;
    try {
      site = await inspectSite(c.url);
    } catch {
      continue;
    }
    if (!site || isSkippedHost(hostOf(site.url)) || knownHosts.has(hostOf(site.url)) || !isProductPage(site.url)) continue;

    const text = [c.name, c.hint, site.title, site.description];
    if (!AI_SIGNAL.test(text.join(' '))) continue;
    const capabilities = inferCapabilities(text).slice(0, 3);
    if (capabilities.length === 0) continue;

    const name = tidyName(site.title && site.title.length <= 30 ? shortName(site.title) : c.name);
    // Slug from the product name, not the post title ("Show HN: a GUI for …" made 50-character slugs).
    let slug = slugify(name);
    if (!slug || slug.length > 40 || knownSlugs.has(slug)) slug = slugify(host.split('.')[0]);
    if (!slug || knownSlugs.has(slug)) slug = slugify(`${name}-${host.split('.')[0]}`);
    if (!slug || slug.length > 40 || knownSlugs.has(slug)) continue;
    // A draft for the reviewer: the first sentence of the site's description, preferring one that is
    // already under 140 characters (the house rule); longer ones are flagged in the PR checklist.
    const firstSentence = (d) => tidyTagline(String(d || '').split(/(?<=[.!?])\s/)[0], name);
    const drafts = [site.description, c.hint].map(firstSentence).filter((d) => d.length >= 10 && d.length <= 220);
    const tagline = drafts.find((d) => d.length <= 140) ?? drafts[0] ?? clean(c.hint, 220);
    const tool = {
      slug,
      name,
      url: site.url,
      tagline,
      pros: [],
      cons: [],
      capabilities,
      pricing: 'freemium',
      openSource: /\bopen[- ]source\b/i.test(text.join(' ')),
      skillLevel: capabilities.some((x) => ['developer-api', 'code-assistant'].includes(x)) ? 'advanced' : 'beginner',
      // New and unproven: the add-tool guide's niche/new band (45-64), so a launch-day spike can't
      // outrank a category's established tools. A reviewer can raise it with good reason.
      popularity: Math.min(64, 50 + Math.round(Math.log2(Math.max(1, c.score)))),
      addedAt: today,
      source: c.source,
      sourceUrl: c.sourceUrl,
    };
    const parsed = toolSchema.safeParse(tool);
    if (!parsed.success) continue;

    writeFileSync(join(TOOLS_DIR, `${slug}.json`), `${JSON.stringify(parsed.data, null, 2)}\n`);
    knownHosts.add(host);
    knownSlugs.add(slug);
    added.push({ ...parsed.data, score: c.score });
  }

  // With nothing to review, leave the repo untouched so no empty pull request is opened;
  // an open discovery PR pauses every later run.
  if (added.length > 0) writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`);

  const rows = added.map(
    (t) => `| [${t.name}](${t.url}) | ${t.tagline.replace(/\|/g, '/')} | ${t.capabilities.join(', ')} | [${t.source}](${t.sourceUrl}) (${t.score}) | \`src/data/tools/${t.slug}.json\` |`,
  );

  // Where each new tool will show up, and what a reviewer still has to do (see .claude/skills/add-tool/SKILL.md).
  const pipelines = JSON.parse(readFileSync(PIPELINES_FILE, 'utf8'));
  const rivals = JSON.parse(readFileSync(RIVALS_FILE, 'utf8'));
  const bySlug = new Map(existing.map((t) => [t.slug, t]));
  const checklists = added.map((t) => {
    // Pipeline pages list the 4 most popular other tools with the step's capability (stepAlternatives in src/lib/catalog.ts).
    const all = [...existing, ...added].sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
    const shownIn = [];
    const eligibleIn = [];
    for (const p of pipelines) {
      const steps = p.steps.filter((s) => t.capabilities.includes(s.capability));
      if (steps.length === 0) continue;
      const shown = steps.some((s) => all.filter((x) => x.capabilities.includes(s.capability) && !s.tools.includes(x.slug)).slice(0, 4).some((x) => x.slug === t.slug));
      (shown ? shownIn : eligibleIn).push(p.title);
    }
    const list = (titles) => `${titles.slice(0, 5).join('; ')}${titles.length > 5 ? ` and ${titles.length - 5} more` : ''}`;
    const groups = rivals.groups
      .filter((g) => g.tools.some((slug) => bySlug.get(slug)?.capabilities[0] === t.capabilities[0]))
      .map((g) => g.label)
      .slice(0, 3);
    return [
      `### ${t.name} (\`${t.slug}\`)`,
      ...reviewFlags(t).map((f) => `- [ ] ${f}`),
      '- [ ] check `pricing`, `openSource`, `skillLevel` and that the first capability is the right category',
      '- [ ] logo: check `public/logos/' + t.slug + '.webp` looks right, or delete it to keep the monogram',
      groups.length
        ? `- [ ] comparisons: if it is a real rival, add it to one of these groups in \`src/data/rivals.json\`: ${groups.join('; ')}`
        : '- [ ] comparisons: no matching group in `src/data/rivals.json`; leave it out unless it has clear rivals',
      shownIn.length ? `- shown as an alternative in: ${list(shownIn)}` : null,
      eligibleIn.length
        ? `- [ ] pipelines: matches a step in ${list(eligibleIn)}, but is not among the 4 most popular alternatives there; add its slug to that step's \`tools\` in \`src/data/pipelines.json\` only if it is a top pick`
        : null,
      shownIn.length || eligibleIn.length ? null : '- not used by any pipeline step yet',
      '',
    ]
      .filter((line) => line !== null)
      .join('\n');
  });
  writeFileSync(
    SUMMARY_FILE,
    [
      `## ${added.length} new AI tool candidate(s) — ${today}`,
      '',
      'Nothing is published until this PR is merged.',
      '',
      '**To review:** open each site. To reject a tool, delete its file (and its logo) in this PR. Work through each checklist below, following `.claude/skills/add-tool/SKILL.md`, then merge.',
      '',
      '**CI fails on this PR until every entry meets the house rules** (an about, 2 to 4 pros and at least one con, a short plain tagline, and `reviewedAt` once you have checked the tool on its own site). Merging before that would also fail the site build, so nothing half-finished is published.',
      '',
      '| Tool | Tagline | Capabilities | Source (score) | File |',
      '|---|---|---|---|---|',
      ...rows,
      '',
      '## Review checklists',
      '',
      ...checklists,
    ].join('\n'),
  );
  writeFileSync(SLUGS_FILE, added.map((t) => t.slug).join(','));
  console.log(`Added ${added.length} candidate(s). Summary: ${SUMMARY_FILE}`);
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
