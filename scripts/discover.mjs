// Finds new AI tools worth adding and writes them as finished catalog entries for review in a pull request.
// Nothing is published until the owner approves it (see .github/workflows/discovery-decision.yml).
//
//   1. Collect  candidates from Hacker News (Show HN and front-page stories) and Product Hunt.
//   2. Filter   out tools already listed, suggested in the last 120 days, rejected before, or not a product site.
//   3. Score    by community interest, a bonus for thin catalog categories, a penalty for developer tooling.
//   3b. Scout   when launches are thin: Claude searches for established, well-reviewed tools in the catalog's
//               thinnest categories, which then go through the same checks.
//   4. Research the best few with Claude (scripts/lib/research.mjs): reads the tool's own site, looks for
//               independent coverage, decides if it belongs and writes the entry to the add-tool rules.
//   5. Keep     at most DISCOVERY_MAX_NEW (3) that pass the catalog schema and house rules. Never pads.
//
// Without ANTHROPIC_API_KEY it stops after step 3 and prints the shortlist, writing nothing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PIPELINES_FILE, RIVALS_FILE, ROOT, TAXONOMY, TOOLS_DIR, hostOf, inferCapabilities, readTools, slugify, toolSchema } from './lib/catalog.mjs';
import { reviewFlags, tidyName } from './lib/copy-rules.mjs';
import { MODEL, answeredSites, estimateCost, makeClient, research, researchSchema, scout } from './lib/research.mjs';
import { brandOf, readSite, siteOf } from './lib/site.mjs';
import { addToPipelineStep, addToRivalGroup } from './lib/data-edit.mjs';

const STATE_FILE = join(ROOT, 'src/data/discovery-state.json');
const MAX_NEW = Number(process.env.DISCOVERY_MAX_NEW || 3);
const MAX_RESEARCH = Number(process.env.DISCOVERY_MAX_RESEARCH || 6);
const LOOKBACK_DAYS = Number(process.env.DISCOVERY_LOOKBACK_DAYS || 3);
const RESEEN_AFTER_DAYS = 120;
const PRODUCTHUNT_TOKEN = process.env.PRODUCTHUNT_TOKEN || '';
const SUMMARY_FILE = process.env.DISCOVERY_SUMMARY_FILE || join(tmpdir(), 'discovery-summary.md');
const SLUGS_FILE = process.env.DISCOVERY_SLUGS_FILE || join(tmpdir(), 'discovery-slugs.txt');
const REPORT_FILE = process.env.DISCOVERY_REPORT_FILE || join(tmpdir(), 'discovery-report.md');
const today = new Date().toISOString().slice(0, 10);
// Where the Cloudflare preview of the discovery branch serves pages. Cloudflare names a preview after
// its branch with every character other than a-z and 0-9 turned into "-": the API workflow pushes
// discovery/new-tools, the scheduled agent pushes claude/discovery-<date>.
const BRANCH = process.env.DISCOVERY_BRANCH || (process.env.DISCOVERY_ANSWERS ? `claude/discovery-${today}` : 'discovery/new-tools');
const PREVIEW = process.env.DISCOVERY_PREVIEW_URL
  || `https://${BRANCH.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-aitoolverse.dileepkumarnie1.workers.dev`;

const SKIP_HOSTS = [
  'github.com', 'gitlab.com', 'youtube.com', 'youtu.be', 'x.com', 'twitter.com', 'medium.com', 'substack.com',
  'arxiv.org', 'news.ycombinator.com', 'producthunt.com', 'reddit.com', 'linkedin.com', 'apps.apple.com',
  'play.google.com', 'chromewebstore.google.com', 'huggingface.co', 'docs.google.com', 'notion.site',
  'techcrunch.com', 'theverge.com', 'wikipedia.org', 'vercel.app', 'netlify.app', 'pages.dev', 'github.io',
  'bloomberg.com', 'nytimes.com', 'wsj.com', 'reuters.com', 'ft.com', 'theguardian.com', 'bbc.co.uk', 'arstechnica.com',
  // Former tool domains now owned by unrelated sites.
  'magician.design', 'gimmesummary.ai',
];
const AI_SIGNAL = /\b(ai|a\.i\.|gpt|llm|agent|agents|genai|machine learning|neural|copilot|chatbot|generat\w*|diffusion|claude|gemini|openai)\b/i;
const STORY_TITLE = /^(i|we|my|our|how|why|what|when|ask|tell|the story|lessons)\b/i;
const ARTICLE_PATH = /\/(blog|posts?|articles?|news|docs?|papers?|research|p)\//i;
// Signs of a tool for developers or operators rather than everyday users.
const DEV_SIGNAL = /\b(cli|command[- ]line|terminal|sdk|api|self-host\w*|kubernetes|k8s|devops|docker|server|framework|library|open[- ]weights?|benchmark|mcp|inference engine|vector (db|database)|llmops|observability)\b/i;

const isSkippedHost = (host) => SKIP_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
const isProductPage = (url) => {
  const { pathname } = new URL(url);
  return !ARTICLE_PATH.test(`${pathname}/`) && pathname.split('/').filter(Boolean).length <= 1;
};
const shortName = (title) => title.split(/\s[–—|-]\s|:\s|,\s|\s\(/)[0].trim();
const clean = (s, max) => {
  const text = String(s || '').replace(/<[^>]*>/g, ' ').replace(/[<>]/g, '').replace(/&[#\w]+;/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
};
const getJson = async (url, init) => {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res.json();
};

// ---------- 1. Collect ----------
const fromHackerNews = async () => {
  const since = Math.floor(Date.now() / 1000) - LOOKBACK_DAYS * 86400;
  const api = 'https://hn.algolia.com/api/v1/search';
  const [show, front] = await Promise.all([
    getJson(`${api}?tags=show_hn&numericFilters=created_at_i>${since},points>=20&hitsPerPage=100`),
    getJson(`${api}?tags=story&numericFilters=created_at_i>${since},points>=150&hitsPerPage=100`),
  ]);
  return [...show.hits, ...front.hits]
    .filter((h) => h.url && AI_SIGNAL.test(h.title))
    .map((h) => ({ ...h, title: h.title.replace(/^(show|launch) hn:\s*/i, '') }))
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
  const json = await getJson('https://api.producthunt.com/v2/api/graphql', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${PRODUCTHUNT_TOKEN}` },
    body: JSON.stringify({ query, variables: { after: postedAfter } }),
  });
  return (json.data?.posts?.edges || [])
    .filter(({ node }) => node.votesCount >= 50)
    .map(({ node }) => ({ name: clean(node.name, 80), url: node.website, hint: clean(node.tagline, 220), score: node.votesCount, source: 'producthunt', sourceUrl: node.url }));
};

const main = async () => {
  const existing = readTools().map((t) => t.data);
  const knownBrands = new Set(existing.map((t) => brandOf(hostOf(t.url))));
  const knownSlugs = new Set(existing.map((t) => t.slug));
  const state = existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : {};
  state.seen ??= {};
  state.rejected ??= {};
  const cutoff = new Date(Date.now() - RESEEN_AFTER_DAYS * 86400_000).toISOString().slice(0, 10);
  const skip = (host) => {
    const site = siteOf(host);
    return !host || isSkippedHost(host) || knownBrands.has(brandOf(host)) || state.rejected[site] || (state.seen[site] && state.seen[site] > cutoff);
  };

  const results = await Promise.allSettled([fromProductHunt(), fromHackerNews()]);
  results.filter((r) => r.status === 'rejected').forEach((r) => console.warn(`source failed: ${r.reason}`));
  const raw = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));

  // ---------- 2. Filter (merging a product posted on both sites) ----------
  const byHost = new Map();
  for (const c of raw) {
    let host;
    try {
      if (new URL(c.url).protocol !== 'https:') continue;
      host = hostOf(c.url);
    } catch {
      continue;
    }
    if (skip(host)) continue;
    const prev = byHost.get(siteOf(host));
    if (prev) {
      prev.sources.push({ source: c.source, sourceUrl: c.sourceUrl, score: c.score });
      if (c.score > prev.score) Object.assign(prev, { score: c.score, hint: c.hint });
    } else byHost.set(siteOf(host), { ...c, host, sources: [{ source: c.source, sourceUrl: c.sourceUrl, score: c.score }] });
  }

  // Category sizes, for the thin-category bonus.
  const catOf = new Map(TAXONOMY.capabilities.map((c) => [c.id, c.category]));
  const perCategory = new Map(TAXONOMY.categories.map((c) => [c.id, 0]));
  for (const t of existing) perCategory.set(catOf.get(t.capabilities[0]), (perCategory.get(catOf.get(t.capabilities[0])) ?? 0) + 1);
  const biggest = Math.max(...perCategory.values());
  const catName = new Map(TAXONOMY.categories.map((c) => [c.id, c.label ?? c.name ?? c.id]));
  const thin = [...perCategory.entries()].sort((a, b) => a[1] - b[1]).slice(0, 4).map(([id]) => catName.get(id));

  // Read each remaining site once (honest user agent); drop dead, blocked or non-product pages.
  const pool = [...byHost.values()].sort((a, b) => b.score - a.score).slice(0, 30);
  const answered = answeredSites();
  const shortlist = [];
  const consider = async (c) => {
    const site = await readSite(c.url, { timeout: 12000 });
    // In answers mode the agent has already read the site with its own web tools; a sandbox that can't reach
    // the site from here (network error, not an HTTP answer from the site) shouldn't discard that research.
    if (answered && site.status === 'down' && !site.http) Object.assign(site, { status: 'ok', finalHost: c.host });
    if (site.status !== 'ok') return;
    const finalUrl = new URL(c.url);
    finalUrl.host = site.finalHost || finalUrl.host;
    if (isSkippedHost(site.finalHost) || skip(site.finalHost) || !isProductPage(finalUrl.href)) return;
    if (shortlist.some((s) => s.site === siteOf(site.finalHost || c.host))) return;
    const text = `${c.name} ${c.hint} ${site.title} ${site.description}`;
    if (c.source !== 'research' && !AI_SIGNAL.test(`${text} ${site.text.slice(0, 3000)}`)) return;

    // ---------- 3. Score ----------
    const caps = inferCapabilities([c.name, c.hint, site.title, site.description]);
    const category = catOf.get(caps[0]);
    const interest = Math.log2(Math.max(2, c.score)) * (c.source === 'producthunt' ? 0.9 : 1);
    const crossPosted = c.sources.length > 1 ? 2 : 0;
    const gap = category ? 2 * (1 - (perCategory.get(category) ?? 0) / biggest) : 0;
    const developer = DEV_SIGNAL.test(text) || ['developer-api', 'code-assistant'].includes(caps[0]) ? -3 : 0;
    shortlist.push({
      ...c,
      url: `https://${site.finalHost || c.host}${new URL(c.url).pathname === '/' ? '/' : new URL(c.url).pathname}`,
      site: siteOf(site.finalHost || c.host),
      title: site.title,
      category,
      points: Math.round((interest + crossPosted + gap + developer) * 10) / 10,
      similar: existing.filter((t) => catOf.get(t.capabilities[0]) === category).slice(0, 8).map((t) => t.name),
    });
  };
  for (const c of pool) await consider(c);
  console.log(`Collected ${raw.length}, ${byHost.size} new sites, ${shortlist.length} product pages.`);

  const client = makeClient();
  const total = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, searches: 0, fetches: 0 };
  const add = (u) => u && Object.keys(total).forEach((k) => (total[k] += u[k] ?? 0));

  // ---------- 3b. Scout the thin categories when launches don't give enough ----------
  const good = shortlist.filter((c) => c.points > 4);
  if (client && (answered || good.length < MAX_RESEARCH)) {
    try {
      const found = await scout(client, { thin, listed: existing.map((t) => t.name), count: MAX_RESEARCH - good.length + 1 });
      add(found.usage);
      console.log(`Scouting the thin categories (${thin.join(', ')}) suggested: ${found.tools.map((t) => t.name).join(', ') || 'nothing'}`);
      for (const t of found.tools) {
        let host;
        try {
          if (new URL(t.url).protocol !== 'https:') continue;
          host = hostOf(t.url);
        } catch {
          continue;
        }
        if (skip(host)) continue;
        // No community score; it ranks on the thin-category bonus plus a fixed base for being well regarded.
        await consider({ name: clean(t.name, 80), url: t.url, host, hint: clean(t.why, 220), score: 64, source: 'research', sourceUrl: undefined, sources: [{ source: 'research', score: 0 }] });
      }
    } catch (e) {
      console.warn(`scouting failed: ${e.status ?? ''} ${e.message ?? e}`);
    }
  }

  shortlist.sort((a, b) => b.points - a.points);
  // --shortlist=file: write the shortlist for the scheduled agent to research, then stop.
  const shortlistFile = process.argv.find((a) => a.startsWith('--shortlist='))?.split('=')[1];
  if (shortlistFile) {
    const rivalsData = JSON.parse(readFileSync(RIVALS_FILE, 'utf8'));
    const pipelinesData = JSON.parse(readFileSync(PIPELINES_FILE, 'utf8'));
    const ctx = { rivalLabels: rivalsData.groups.map((g) => g.label), pipelineSteps: pipelinesData.flatMap((p) => p.steps.map((s, i) => `${p.slug}#${i + 1}: ${s.title}`)) };
    writeFileSync(
      shortlistFile,
      `${JSON.stringify({ today, thinCategories: thin, candidates: shortlist.slice(0, MAX_RESEARCH).map(({ name, url, site, hint, sources, points, category, similar }) => ({ name, url, site, hint, sources, points, category, similar })), answerSchema: researchSchema(ctx) }, null, 1)}\n`,
    );
    console.log(`Shortlist of ${Math.min(shortlist.length, MAX_RESEARCH)} written to ${shortlistFile}.`);
    return;
  }
  // In answers mode, research exactly the candidates the agent wrote answers for.
  const toResearch = answered ? shortlist.filter((c) => answered.includes(c.site)) : shortlist.slice(0, MAX_RESEARCH);
  console.log('Shortlist:');
  toResearch.forEach((c, i) => console.log(`  ${i + 1}. ${c.name} (${c.url}) ${c.points} points, ${c.sources.map((s) => `${s.source} ${s.score}`).join(' + ')}`));
  if (!client) {
    console.log('ANTHROPIC_API_KEY is not set: stopping before research. Nothing written.');
    return;
  }

  // ---------- 4. Research ----------
  const pipelines = JSON.parse(readFileSync(PIPELINES_FILE, 'utf8'));
  const rivals = JSON.parse(readFileSync(RIVALS_FILE, 'utf8'));
  const ctx = {
    rivalLabels: rivals.groups.map((g) => g.label),
    pipelineSteps: pipelines.flatMap((p) => p.steps.map((s, i) => `${p.slug}#${i + 1}: ${s.title}`)),
    thin,
  };
  const researched = [];
  for (const c of toResearch) {
    if (researched.filter((r) => r.ok).length >= MAX_NEW + 1) break; // enough good ones to choose from
    state.seen[c.site] = today;
    let out;
    try {
      out = await research(client, c, { ...ctx, similar: c.similar });
    } catch (e) {
      out = { error: `API error: ${e.status ?? ''} ${e.message ?? e}`.slice(0, 160) };
    }
    add(out.usage);
    const r = { candidate: c, ...out, ok: false, problems: [] };
    researched.push(r);
    if (out.error) {
      r.problems.push(out.error);
      continue;
    }
    if (out.result.verdict !== 'include') {
      r.problems.push(`excluded: ${out.result.reason}`);
      continue;
    }

    // ---------- 5. Validate the entry like a hand-written one ----------
    const e = out.result.entry;
    const name = tidyName(e.name);
    let slug = slugify(name);
    if (!slug || slug.length > 40 || knownSlugs.has(slug)) slug = slugify(c.site.split('.')[0]);
    if (!slug || knownSlugs.has(slug)) slug = slugify(`${name}-${c.site.split('.')[0]}`);
    let entryHost = '';
    try {
      entryHost = hostOf(e.url);
    } catch {}
    if (brandOf(entryHost) !== brandOf(c.site)) r.problems.push(`its url (${e.url}) is not the candidate's own site`);
    const tool = {
      slug,
      name,
      url: e.url,
      tagline: e.tagline,
      about: e.about,
      pros: e.pros.slice(0, 4),
      cons: e.cons.slice(0, 3),
      capabilities: [...new Set(e.capabilities)].slice(0, 5),
      pricing: e.pricing,
      openSource: e.openSource,
      skillLevel: e.skillLevel,
      // New and unproven: the add-tool guide's niche/new band (45-64), so a launch spike can't outrank a category's leaders.
      popularity: Math.min(64, 50 + Math.round(Math.log2(Math.max(1, c.score)))),
      addedAt: today,
      reviewedAt: today,
      source: c.source,
      sourceUrl: c.sourceUrl,
    };
    const parsed = toolSchema.safeParse(tool);
    if (!parsed.success) r.problems.push(`schema: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    else r.problems.push(...reviewFlags(parsed.data));
    if (slug.length > 40 || knownSlugs.has(slug)) r.problems.push('no free slug');
    if (r.problems.length) continue;
    r.ok = true;
    r.tool = parsed.data;
    knownSlugs.add(slug);
  }

  // ---------- Pick the best few ----------
  const chosen = researched
    .filter((r) => r.ok)
    .sort((a, b) => b.result.usefulness - a.result.usefulness || b.candidate.points - a.candidate.points)
    .slice(0, MAX_NEW);
  for (const r of chosen) {
    writeFileSync(join(TOOLS_DIR, `${r.tool.slug}.json`), `${JSON.stringify(r.tool, null, 2)}\n`);
    // Rival group: added at the end, so it is listed as a rival without new head-to-head pages.
    if (r.result.rivalGroup && !addToRivalGroup(r.result.rivalGroup, r.tool.slug)) r.result.rivalGroup = null;
    // Pipeline step: only where that step lists fewer than 3 picks and the tool has the step's capability.
    const m = /^(.+)#(\d+):/.exec(r.result.pipelineStep ?? '');
    const step = m && pipelines.find((p) => p.slug === m[1])?.steps[Number(m[2]) - 1];
    if (!(step && step.tools.length < 3 && r.tool.capabilities.includes(step.capability) && addToPipelineStep(m[1], Number(m[2]) - 1, r.tool.slug))) r.result.pipelineStep = null;
  }
  // Every researched site is remembered, so it isn't paid for again within 120 days.
  if (researched.length) writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`);
  writeFileSync(SLUGS_FILE, chosen.map((r) => r.tool.slug).join(','));

  // ---------- Pull request body and email (same text) ----------
  const cost = estimateCost(total);
  const batch = chosen.map((r, i) => ({ n: i + 1, slug: r.tool.slug, site: r.candidate.site }));
  const md = [];
  md.push(`## ${chosen.length} new AI tool${chosen.length === 1 ? '' : 's'} for review, ${today}`, '');
  md.push('Each one was researched on its own site and written to the catalog rules. Nothing is published until you decide.', '');
  md.push('### How to decide', 'Comment on this pull request (the GitHub app works):', '- `approve all` publishes every tool below', '- `approve 1 3` publishes those and rejects the rest', '- `reject 2` rejects that one and publishes the rest', '- `reject all` publishes nothing', '', 'Rejected sites are never suggested again.', '');
  chosen.forEach((r, i) => {
    const t = r.tool;
    md.push(`### ${i + 1}. ${t.name}`);
    md.push(`${r.result.everydayUse}`, '');
    md.push(`- **Site:** ${t.url}`);
    md.push(`- **How it will look:** ${PREVIEW}/tools/${t.slug}/ (preview, ready a few minutes after this pull request opens)`);
    md.push(
      r.candidate.source === 'research'
        ? '- **Found by:** searching for well-reviewed tools in a thin category'
        : `- **Found on:** ${r.candidate.sources.map((s) => `${s.source === 'hackernews' ? 'Hacker News' : 'Product Hunt'} (${s.score}) ${s.sourceUrl}`).join(', ')}`,
    );
    md.push(`- **Category:** ${catName.get(catOf.get(t.capabilities[0]))}; **pricing:** ${t.pricing}; **skill level:** ${t.skillLevel}${t.openSource ? '; open source' : ''}`);
    md.push(`- **Tagline:** ${t.tagline}`);
    md.push(`- **For:** ${t.pros.join(' ')}`);
    md.push(`- **Against:** ${t.cons.join(' ')}`);
    md.push(`- **Why it belongs:** ${r.result.reason}`);
    if (r.result.evidence?.length) md.push(`- **Independent coverage:** ${r.result.evidence.map((e) => `${e.note} (${e.url})`).join('; ')}`);
    if (r.result.rivalGroup) md.push(`- **Compared with:** listed in "${r.result.rivalGroup}"`);
    if (r.result.pipelineStep) md.push(`- **Pipeline:** added to step ${r.result.pipelineStep}`);
    if (r.result.unverified?.length) md.push(`- **Could not confirm:** ${r.result.unverified.join('; ')}`);
    md.push('');
  });
  const passed = researched.filter((r) => !r.ok);
  if (passed.length) {
    md.push('<details><summary>Also researched and left out</summary>', '');
    passed.forEach((r) => md.push(`- ${r.candidate.name} (${r.candidate.url}): ${r.problems.slice(0, 2).join('; ')}`));
    md.push('', '</details>', '');
  }
  md.push(
    answered
      ? `Researched by the scheduled Claude agent (Claude subscription, no API cost): ${researched.length} candidates.`
      : `Research used ${MODEL}: ${researched.length} candidates, about $${cost.toFixed(2)}.`,
  );
  md.push(`<!-- discovery-batch: ${JSON.stringify(batch)} -->`);
  writeFileSync(SUMMARY_FILE, `${md.join('\n')}\n`);

  // A short run report for the workflow log, written even when nothing is chosen.
  writeFileSync(
    REPORT_FILE,
    [`Discovery ${today}: ${chosen.length} chosen from ${researched.length} researched (${shortlist.length} on the shortlist)${answered ? '' : `, about $${cost.toFixed(2)}`}.`, '', ...researched.map((r) => `- ${r.ok ? (chosen.includes(r) ? 'chosen' : 'good, not needed') : 'left out'}: ${r.candidate.name} (${r.candidate.url}) ${r.problems.slice(0, 2).join('; ')}`)].join('\n'),
  );
  console.log(readFileSync(REPORT_FILE, 'utf8'));
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
