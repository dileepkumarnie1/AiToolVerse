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

// Markdown for agents (worker/pages.ts): once /index.md is published, the home page and a missing page must
// answer an agent that asks for Markdown in Markdown, and a browser in HTML. /index.md is a static file, so it
// stays up even when the Worker's routing breaks, which is exactly what this catches.
const probe = async (url, accept) => {
  try {
    const res = await fetch(url, { headers: { ...headers, accept }, redirect: 'follow', signal: AbortSignal.timeout(20_000) });
    return { status: res.status, type: res.headers.get('content-type') ?? '', vary: res.headers.get('vary') ?? '', body: await res.text() };
  } catch (err) {
    return { status: 0, type: '', vary: '', body: '', error: String(err?.cause?.code || err?.message || err) };
  }
};
if ((await probe(`${site}/index.md`, 'text/markdown')).status === 200) {
  const agent = 'text/markdown, text/html, */*';
  const expect = (url, r, status, type, test) => {
    const ok = r.status === status && r.type.startsWith(type) && /\baccept\b/i.test(r.vary) && test(r.body);
    if (!ok) failures.push({ url, problem: `expected ${status} ${type} with Vary: Accept, got ${r.status || r.error} ${r.type} (Vary: ${r.vary || 'none'})` });
  };
  expect(`${site}/ (Accept: ${agent})`, await probe(`${site}/`, agent), 200, 'text/markdown', (b) => b.startsWith('# '));
  expect(`${site}/ (Accept: text/html)`, await probe(`${site}/`, 'text/html'), 200, 'text/html', (b) => /<h1\b/i.test(b));
  const missing = `${site}/__live-check-missing-page__/`;
  expect(`${missing} (Accept: text/markdown)`, await probe(missing, 'text/markdown'), 404, 'text/markdown', (b) => b.includes('/llms.txt'));
  expect(`${missing} (Accept: text/html)`, await probe(missing, 'text/html'), 404, 'text/html', (b) => /<h1\b/i.test(b));
  console.log('Markdown negotiation: 4 probes run.');
}

writeFileSync('live-pages.json', JSON.stringify({ site, pages: urls.length, failures }, null, 2));
console.log(`${urls.length} live pages and data files checked, ${failures.length} failed.`);
for (const f of failures.slice(0, 50)) console.log(`FAIL ${f.url}: ${f.problem}`);
process.exitCode = failures.length ? 1 : 0;
