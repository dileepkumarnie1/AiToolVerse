#!/usr/bin/env node
/**
 * Checks tool entries against their own sites, for the periodic catalog review (see .claude/skills/add-tool).
 * Fetches each home page with an honest user agent and records the final address, status, title and
 * description, so a reviewer can compare them with our tagline. Sites that block scripts are only listed;
 * never work around a block.
 *
 *   node scripts/check-sites.mjs --from=150 --count=150 [--out=report.json]
 *   node scripts/check-sites.mjs --only=slug-a,slug-b   (recheck specific tools)
 *
 * Tools are ordered by popularity (ties by slug), skipping the ones listed in --exclude (comma separated).
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const from = Number(arg('from', 0));
const count = Number(arg('count', 150));
const out = arg('out', 'site-check.json');
const exclude = new Set(arg('exclude', '').split(',').filter(Boolean));
const only = new Set(arg('only', '').split(',').filter(Boolean));

const dir = 'src/data/tools';
const tools = readdirSync(dir)
  .map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')))
  .filter((t) => !exclude.has(t.slug) && (!only.size || only.has(t.slug)))
  .sort((a, b) => b.popularity - a.popularity || a.slug.localeCompare(b.slug))
  .slice(only.size ? 0 : from, only.size ? undefined : from + count);

const UA = 'AIToolVerse-catalog-check/1.0 (+https://aitoolverse.ai/about/)';
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#0?39;|&#x27;|&rsquo;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const pick = (html, ...res) => {
  for (const re of res) {
    const m = html.match(re)?.[1];
    if (m) return decode(m).slice(0, 300);
  }
  return '';
};

const results = [];
let next = 0;
const worker = async () => {
  while (next < tools.length) {
    const t = tools[next++];
    const r = { slug: t.slug, name: t.name, popularity: t.popularity, url: t.url, tagline: t.tagline, reviewedAt: t.reviewedAt };
    try {
      const res = await fetch(t.url, { redirect: 'follow', headers: { 'user-agent': UA, accept: 'text/html' }, signal: AbortSignal.timeout(20000) });
      const html = (await res.text()).slice(0, 400000);
      Object.assign(r, {
        status: res.status,
        finalUrl: res.url,
        title: pick(html, /<title[^>]*>([^<]*)<\/title>/i),
        description: pick(
          html,
          /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)/i,
          /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i,
          /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)/i,
        ),
      });
    } catch (e) {
      r.error = String(e.cause?.code || e.name || e).slice(0, 60);
    }
    results.push(r);
  }
};
await Promise.all(Array.from({ length: 8 }, worker));
results.sort((a, b) => b.popularity - a.popularity || a.slug.localeCompare(b.slug));
writeFileSync(out, JSON.stringify(results, null, 1));
const blocked = results.filter((r) => r.error || (r.status && r.status >= 400));
console.log(`${results.length} checked (positions ${from + 1}-${from + results.length}); ${blocked.length} blocked or failing: ${blocked.map((r) => r.slug).join(', ')}`);
