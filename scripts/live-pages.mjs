// Live check, part 1: every page in the live sitemap loads and still has its heading.
// Usage: node scripts/live-pages.mjs [site]   (default https://aitoolverse.ai; writes live-pages.json)
// Also checks the data files the search, tool explorer and dashboard load. Exits 1 on any failure.
import { writeFileSync } from 'node:fs';

const site = (process.argv[2] || 'https://aitoolverse.ai').replace(/\/$/, '');
// The same honest user agent as the health check: this is our own site, checked by our own script.
const headers = { 'user-agent': 'AIToolVerse-catalog-check/1.0 (+https://aitoolverse.ai/about/)' };
const CONCURRENCY = 6;

const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers, redirect: 'follow', signal: AbortSignal.timeout(20_000) });
      return { status: res.status, body: await res.text(), final: res.url };
    } catch (err) {
      if (i >= tries) return { status: 0, body: '', error: String(err?.cause?.code || err?.message || err) };
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
};

const locs = (xml) => [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);

const index = await get(`${site}/sitemap-index.xml`);
if (index.status !== 200) {
  writeFileSync('live-pages.json', JSON.stringify({ site, pages: 0, failures: [{ url: `${site}/sitemap-index.xml`, problem: `HTTP ${index.status} ${index.error ?? ''}`.trim() }] }, null, 2));
  console.log(`FAIL sitemap: HTTP ${index.status}`);
  process.exit(1);
}
const pages = [];
for (const map of locs(index.body)) pages.push(...locs((await get(map)).body));
// Check the live site's own pages even if the sitemap names the domain differently (www, trailing slash).
const urls = [...new Set(pages.map((u) => site + new URL(u).pathname))];
urls.push(`${site}/data/tools.json`, `${site}/data/pipelines.json`);

const failures = [];
let next = 0;
const worker = async () => {
  while (next < urls.length) {
    const url = urls[next++];
    const r = await get(url);
    if (r.status !== 200) failures.push({ url, problem: r.status ? `HTTP ${r.status}` : `no response (${r.error})` });
    else if (url.endsWith('.json')) {
      try {
        const n = JSON.parse(r.body).length;
        if (!(n > 0)) failures.push({ url, problem: 'empty data file' });
      } catch {
        failures.push({ url, problem: 'not valid JSON' });
      }
    } else if (!/<h1\b/i.test(r.body)) failures.push({ url, problem: 'page has no heading (blank or error page?)' });
  }
};
await Promise.all(Array.from({ length: CONCURRENCY }, worker));

writeFileSync('live-pages.json', JSON.stringify({ site, pages: urls.length, failures }, null, 2));
console.log(`${urls.length} live pages and data files checked, ${failures.length} failed.`);
for (const f of failures.slice(0, 50)) console.log(`FAIL ${f.url}: ${f.problem}`);
process.exitCode = failures.length ? 1 : 0;
