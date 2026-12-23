// D10: a dated release review from what this repository, its build and a local browser can measure.
// Writes docs/reviews/<date>.md. Run after a build: npm run build && npm run review (add -- --no-browser to skip the
// accessibility scan). It never reads visitor data: traffic, Search Console and usability results are the owner's,
// stay out of Git, and are listed as not measured here.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execFileSync, spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { FRESH_DAYS, daysSince, isCurrent, today as todayOf } from '../src/lib/offer.ts';

const require = createRequire(import.meta.url);
const TODAY = todayOf();
const noBrowser = process.argv.includes('--no-browser');
const json = (f) => JSON.parse(readFileSync(f, 'utf8'));
const pct = (n, d) => (d ? `${Math.round((n / d) * 100)}%` : 'n/a');
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`;
const out = [];
const line = (s = '') => out.push(s);

// ---------- Evidence: prices and facts ----------
const tools = readdirSync('src/data/tools')
  .filter((f) => f.endsWith('.json'))
  .map((f) => json(`src/data/tools/${f}`))
  .sort((a, b) => b.popularity - a.popularity);
const offerState = (t) => (!t.offer ? 'none' : isCurrent(t.offer.checkedAt, TODAY) ? 'current' : 'stale');
const count = (list, state) => list.filter((t) => offerState(t) === state).length;
const top100 = tools.slice(0, 100);
const factsList = tools.flatMap((t) => Object.entries(t.facts ?? {}).map(([k, v]) => ({ k, v })).filter(({ v }) => v && typeof v === 'object' && v.checkedAt));
const factAges = factsList.map(({ v }) => daysSince(v.checkedAt, TODAY));
const staleOffers = tools.filter((t) => offerState(t) === 'current' && daysSince(t.offer.checkedAt, TODAY) > FRESH_DAYS - 14);
const priceChecks = json('src/data/price-checks.json');
const reasons = Object.values(priceChecks).reduce((m, c) => ((m[c.reason] = (m[c.reason] ?? 0) + 1), m), {});
const changes = json('src/data/changes.json');
const testsDir = 'src/data/tests';
const tests = existsSync(testsDir) ? readdirSync(testsDir).filter((f) => f.endsWith('.json')).map((f) => json(`${testsDir}/${f}`)) : [];
const health = existsSync('data/site-health.json') ? json('data/site-health.json') : null;
const healthCounts = health ? Object.values(health.tools).reduce((m, t) => ((m[t.status] = (m[t.status] ?? 0) + 1), m), {}) : {};

line(`# Release review, ${TODAY}`);
line();
line('Made by `npm run review` (`scripts/release-review.mjs`, D10) from the repository, its build and a local browser.');
line('It holds no visitor data. Traffic, Search Console and usability results are the owner\'s and are not in Git; see "Not measured here".');
line();
line('## Evidence');
line();
line(`A checked price counts as current for ${FRESH_DAYS} days (owner decision H05).`);
line();
line('| Tools | Current checked price | Older check | No check yet |');
line('|---|---|---|---|');
line(`| All ${tools.length} | ${count(tools, 'current')} (${pct(count(tools, 'current'), tools.length)}) | ${count(tools, 'stale')} | ${count(tools, 'none')} |`);
line(`| 100 most popular | ${count(top100, 'current')} (${pct(count(top100, 'current'), 100)}) | ${count(top100, 'stale')} | ${count(top100, 'none')} |`);
line();
line(`- Prices that turn stale within 14 days: ${staleOffers.length}${staleOffers.length ? ` (${staleOffers.slice(0, 10).map((t) => t.slug).join(', ')}${staleOffers.length > 10 ? ', …' : ''})` : ''}.`);
line(`- Why a price is not checked yet (\`price-checks.json\`): ${Object.entries(reasons).map(([r, n]) => `${r} ${n}`).join(', ') || 'none recorded'}.`);
line(`- Other checked facts (privacy and use): ${factsList.length} on ${tools.filter((t) => t.facts).length} tools; oldest ${factAges.length ? Math.max(...factAges) : 'n/a'} days.`);
line(`- Price and fact changes recorded: ${changes.length}, reviewed ${changes.filter((c) => c.reviewed).length}.`);
line(`- Original tool tests published: ${tests.filter((t) => t.reviewedBy).length}; drafts ${tests.filter((t) => !t.reviewedBy).length}. They need a person to run real tools (\`docs/editorial-tests.md\`).`);
if (health)
  line(`- Tool sites (weekly health check, ${health.checkedAt}): ${Object.entries(healthCounts).map(([s, n]) => `${s} ${n}`).join(', ')}. "blocked" means the site refused our checker, not that it is down.`);
line();

// ---------- Weight ----------
const assets = (html) => [...new Set([...html.matchAll(/(?:src|href)="(\/_astro\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]))];
const gz = (file) => gzipSync(readFileSync(file)).length;
const PAGES = [...new Set([...readFileSync('tests/visual/pages.ts', 'utf8').matchAll(/path: '([^'?]+)[^']*'/g)].map((m) => m[1]))].filter((p) => p !== '/no-such-page/');
if (!existsSync('dist/index.html')) {
  line('## Page weight');
  line();
  line('Not measured: there is no build. Run `npm run build` first.');
} else {
  line('## Page weight');
  line();
  line('Sizes after gzip, of the HTML and the scripts and styles it names. Islands may load more later; images and fonts are not counted.');
  line();
  line('| Page | HTML | Scripts and styles | Total |');
  line('|---|---|---|---|');
  const rows = PAGES.map((p) => {
    const file = `dist${p}index.html`;
    if (!existsSync(file)) return null;
    const html = readFileSync(file, 'utf8');
    const extra = assets(html).reduce((s, a) => (existsSync(`dist${a}`) ? s + gz(`dist${a}`) : s), 0);
    return { p, html: gz(file), extra };
  }).filter(Boolean);
  rows.sort((a, b) => b.html + b.extra - (a.html + a.extra));
  for (const r of rows) line(`| \`${r.p}\` | ${kb(r.html)} | ${kb(r.extra)} | ${kb(r.html + r.extra)} |`);
  line();
  line('Data files the search and explorers fetch:');
  line();
  line('| File | Size | After gzip |');
  line('|---|---|---|');
  for (const f of readdirSync('dist/data').filter((f) => f.endsWith('.json')).sort())
    line(`| \`/data/${f}\` | ${kb(statSync(`dist/data/${f}`).size)} | ${kb(gz(`dist/data/${f}`))} |`);
}
line();

// ---------- Accessibility ----------
line('## Accessibility');
line();
if (noBrowser || !existsSync('dist/index.html')) {
  line(`Not measured in this run (${noBrowser ? '--no-browser' : 'no build'}).`);
} else {
  const port = 4490;
  const server = spawn(process.execPath, ['scripts/serve-dist.mjs'], { env: { ...process.env, PORT: String(port), SITE_DIR: 'dist' }, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1500));
  try {
    const { chromium } = require('playwright');
    const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }));
    // The site's strict CSP would refuse the injected checker; bypassing it applies to this test browser only.
    const context = await browser.newContext({ bypassCSP: true, viewport: { width: 1280, height: 900 } });
    await context.route('**/*', (route) => (new URL(route.request().url()).hostname === 'localhost' ? route.continue() : route.abort()));
    const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
    const byRule = new Map();
    let checked = 0;
    for (const p of PAGES) {
      const page = await context.newPage();
      await page.goto(`http://localhost:${port}${p}`, { waitUntil: 'load' });
      await page.waitForTimeout(600);
      await page.addScriptTag({ content: axe });
      const result = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }));
      checked++;
      for (const v of result.violations) {
        const r = byRule.get(v.id) ?? { impact: v.impact, help: v.help, pages: new Set(), nodes: 0 };
        r.pages.add(p);
        r.nodes += v.nodes.length;
        byRule.set(v.id, r);
      }
      await page.close();
    }
    await browser.close();
    line(`axe-core ${require('axe-core/package.json').version}, WCAG 2.1 A and AA rules, ${checked} key pages, desktop width, dark look (the default).`);
    line('An automated scan finds only part of the problems; keyboard and screen-reader checks still need a person.');
    line();
    if (!byRule.size) line('No violations found.');
    else {
      const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      line('| Rule | Impact | Pages | Elements | What it means |');
      line('|---|---|---|---|---|');
      for (const [id, r] of [...byRule].sort((a, b) => order[a[1].impact] - order[b[1].impact] || b[1].nodes - a[1].nodes))
        line(`| \`${id}\` | ${r.impact} | ${r.pages.size}: ${[...r.pages].slice(0, 4).map((x) => `\`${x}\``).join(', ')}${r.pages.size > 4 ? ', …' : ''} | ${r.nodes} | ${r.help} |`);
    }
  } finally {
    server.kill();
  }
}
line();

// ---------- Dependencies ----------
const npmJson = (args) => {
  try {
    return JSON.parse(execFileSync('npm', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }) || '{}');
  } catch (e) {
    try {
      return JSON.parse(e.stdout || '{}'); // npm audit and outdated exit non-zero when they find something
    } catch {
      return null;
    }
  }
};
const auditOf = (omitDev) => npmJson(['audit', '--json', ...(omitDev ? ['--omit=dev'] : [])]);
const prodAudit = auditOf(true);
const prod = prodAudit?.metadata?.vulnerabilities;
const all = auditOf(false)?.metadata?.vulnerabilities;
// Each high or critical package with the chain that brings it in, so a build-time-only one is not mistaken for code visitors run.
const chain = (name, seen = new Set()) => {
  const v = prodAudit?.vulnerabilities?.[name];
  if (!v || seen.has(name)) return [name];
  seen.add(name);
  const parent = Object.values(prodAudit.vulnerabilities).find((x) => x.via.includes(name));
  return parent ? [...chain(parent.name, seen), name] : [name];
};
const serious = Object.values(prodAudit?.vulnerabilities ?? {}).filter((v) => ['high', 'critical'].includes(v.severity) && v.via.some((x) => typeof x === 'object'));
const outdated = npmJson(['outdated', '--json']);
const sev = (v) => (v ? ['critical', 'high', 'moderate', 'low'].map((k) => `${k} ${v[k] ?? 0}`).join(', ') : 'could not run');
const ecosystems = [...readFileSync('.github/dependabot.yml', 'utf8').matchAll(/package-ecosystem:\s*(\S+)/g)].map((m) => m[1]);
line('## Dependencies');
line();
line(`- Known vulnerabilities in the site's own dependencies (\`npm audit --omit=dev\`): ${sev(prod)}. Most of them run only when the site is built; the site visitors get is static files.`);
for (const v of serious)
  line(`  - \`${chain(v.name).join(' → ')}\` (${v.severity}): ${v.via.filter((x) => typeof x === 'object').map((x) => x.title).slice(0, 2).join('; ')}${v.via.length > 2 ? '; …' : ''}.`);
line(`- Including build and test tools: ${sev(all)}.`);
line(`- Packages with a newer version: ${outdated ? Object.keys(outdated).length : 'could not run'}. Dependabot opens weekly update PRs for: ${ecosystems.join(', ')}.`);
line();

// ---------- Not measured here ----------
line('## Not measured here');
line();
line('These need the owner\'s accounts or people, and their results stay out of public Git:');
line();
line('- **Traffic before and after the redesign**: Cloudflare Web Analytics (cookie-free page counts). Compare matched weeks, and leave out `AIToolVerse-catalog-check`, the live check\'s own visits. Page counts alone do not show that a comparison was finished.');
line('- **Search Console and Bing**: waits on owner decision H06.');
line('- **Searches with no results, comparisons reaching two picks, outbound visits, saves, finished pipelines, repeat visits**: not measurable, because the site has no trackers and records no searches (by design). The usability test below stands in for them.');
line('- **Usability test**: three tasks with first-time testers (`docs/usability-test.md`). Not yet run.');
line('- **Backups and deployment settings**: owner-confirmed only. Firestore on the free Spark plan has no managed backups; Cloudflare keeps earlier deployments for rollback.');
line();
line('This review is a measurement, not a verdict: building and passing checks does not make the project complete.');

mkdirSync('docs/reviews', { recursive: true });
const file = `docs/reviews/${TODAY}.md`;
writeFileSync(file, `${out.join('\n')}\n`);
console.log(`Wrote ${file}`);
