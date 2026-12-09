#!/usr/bin/env node
/**
 * Weekly catalog health check (layer 1: plain code, no AI). Visits every listed tool's own site and compares it
 * with last week's visit, to find tools that have gone, moved or changed.
 *
 *   node scripts/health-check.mjs [--only=slug-a,slug-b] [--report=report.md] [--flagged=data/health-flagged.json]
 *
 * State lives in data/site-health.json and the flagged list in data/health-flagged.json, both committed by the
 * weekly workflow (not part of the site build). The scheduled Claude agent reviews the flagged list
 * (docs/health-agent.md) and scripts/health-apply.mjs turns its review into a pull request.
 *
 * Findings:
 * - gone:     parked or "for sale" page, a shutdown notice, or down two weeks running
 * - moved:    the address now lands on a different site (renamed, acquired) two weeks running
 * - changed:  the page title or description differs from last week (copy may need an update)
 * - watching: down this week only (a second failure next week makes it "gone")
 * - blocked:  refuses scripts, so it can't be checked; counted, never worked around
 *
 * A failing site is retried once after a pause before it counts. Nothing in the catalog is changed here: the
 * report is for review, and later layers propose the edits as a pull request.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { brandOf, pool, readSite } from './lib/site.mjs';

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback;
const only = new Set(arg('only', '').split(',').filter(Boolean));
const reportFile = arg('report', process.env.HEALTH_REPORT_FILE || 'health-report.md');
const flaggedFile = arg('flagged', process.env.HEALTH_FLAGGED_FILE || 'data/health-flagged.json');
const STATE_FILE = 'data/site-health.json';
// Tools the owner or the review kept despite a flag (scripts/health-apply.mjs): not reported as gone or moved
// again until the date given, so a site that redirects to its parent company isn't raised every week.
const IGNORE_FILE = 'data/health-ignore.json';
const today = new Date().toISOString().slice(0, 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const tools = readdirSync('src/data/tools')
  .map((f) => JSON.parse(readFileSync(`src/data/tools/${f}`, 'utf8')))
  .filter((t) => !only.size || only.has(t.slug))
  .sort((a, b) => b.popularity - a.popularity || a.slug.localeCompare(b.slug));

const previous = existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : { checkedAt: null, tools: {} };
const firstRun = !previous.checkedAt;
const ignored = existsSync(IGNORE_FILE) ? JSON.parse(readFileSync(IGNORE_FILE, 'utf8')) : {};
const fingerprint = (r) => createHash('sha1').update(`${r.title}\n${r.description}`.toLowerCase()).digest('hex').slice(0, 12);
// Moved = lands on a different brand. The same name on another ending (kayak.com -> kayak.co.in for a
// visitor abroad, factory.ai -> factory.com) is not a move.
// Not moves either: a product page moving under its parent's site keeps its name in the address
// (alexa.com -> alexa.amazon.com), and companies that own their ending move between their own sites
// (lens.google -> search.google).
const OWN_ENDINGS = new Set(['google', 'amazon', 'apple', 'microsoft', 'youtube', 'meta', 'aws', 'azure']);
const ending = (host) => host.toLowerCase().split('.').at(-1);
const moved = (tool, r) => {
  if (!r.finalHost) return false;
  const from = new URL(tool.url).host;
  const brand = brandOf(from);
  if (brandOf(r.finalHost) === brand || r.finalHost.toLowerCase().split('.').includes(brand)) return false;
  return !(OWN_ENDINGS.has(ending(from)) && ending(from) === ending(r.finalHost));
};

console.log(`Checking ${tools.length} tools...`);
let results = await pool(tools, 10, (t) => readSite(t.url));

// Retry anything that looked down or moved once, after a pause, so a blip doesn't count.
const retry = tools.map((t, i) => i).filter((i) => results[i].status === 'down' || moved(tools[i], results[i]));
if (retry.length) {
  console.log(`Retrying ${retry.length} after a pause...`);
  await sleep(60000);
  const again = await pool(retry, 5, (i) => readSite(tools[i].url));
  retry.forEach((i, k) => (results[i] = again[k]));
}

const state = { checkedAt: today, tools: {} };
const found = { gone: [], moved: [], changed: [], watching: [], blocked: [] };

tools.forEach((t, i) => {
  const r = results[i];
  const before = previous.tools[t.slug] ?? {};
  // Some large sites stall scripts instead of refusing them. A timeout from a site we have never reached is
  // treated as "can't check", not as down; once a site has worked, a timeout counts like any other failure.
  if (r.status === 'down' && r.error === 'TimeoutError' && !before.lastOk) r.status = 'blocked';
  const isMoved = r.status === 'ok' && moved(t, r);
  const problem = r.status === 'down' || r.status === 'parked' || r.status === 'shutdown' || isMoved;
  const strikes = problem ? (before.strikes ?? 0) + 1 : 0;
  const entry = {
    status: isMoved ? 'moved' : r.status,
    strikes,
    finalHost: r.finalHost,
    // Keep last week's text when this week's visit got nothing, so a bad week doesn't look like a change.
    title: r.status === 'ok' ? r.title : (before.title ?? ''),
    description: r.status === 'ok' ? r.description : (before.description ?? ''),
    fp: r.status === 'ok' ? fingerprint(r) : (before.fp ?? ''),
    lastOk: r.status === 'ok' ? today : (before.lastOk ?? null),
  };
  state.tools[t.slug] = entry;

  // A line of the page's own text, so a reviewer sees why without opening it ("temporarily disabled...").
  const snippet = r.status === 'ok' ? '' : r.text.slice(0, 220);
  const item = { slug: t.slug, name: t.name, url: t.url, popularity: t.popularity, status: entry.status, error: r.error, finalHost: r.finalHost, strikes, lastOk: entry.lastOk, snippet };
  if (r.status === 'blocked') found.blocked.push(item);
  else if (problem && ignored[t.slug] >= today) return;
  else if (r.status === 'parked' || r.status === 'shutdown' || (r.status === 'down' && strikes >= 2)) found.gone.push(item);
  else if (isMoved && strikes >= 2) found.moved.push(item);
  else if (problem) found.watching.push(item);
  else if (!firstRun && before.fp && entry.fp !== before.fp) {
    found.changed.push({ ...item, before: { title: before.title, description: before.description }, after: { title: r.title, description: r.description } });
  }
});

mkdirSync('data', { recursive: true });
writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 1)}\n`);
writeFileSync(flaggedFile, `${JSON.stringify({ checkedAt: today, gone: found.gone, moved: found.moved, changed: found.changed }, null, 1)}\n`);

// ---------- Report (markdown, used for the email and the workflow summary) ----------
const why = (x) =>
  x.status === 'parked' ? 'parked or for-sale page' : x.status === 'shutdown' ? 'shutdown notice on the site' : x.status === 'moved' ? `now goes to ${x.finalHost}` : `${x.error || 'not responding'}, ${x.strikes === 1 ? 'this week' : `${x.strikes} weeks running`}`;
const line = (x) =>
  `- **${x.name}** (${x.url}): ${why(x)}${x.status === 'down' && x.lastOk ? `; last seen working ${x.lastOk}` : ''}. https://aitoolverse.ai/tools/${x.slug}/` +
  (x.snippet ? `\n  - the site says: "${x.snippet}${x.snippet.length >= 220 ? '...' : ''}"` : '');
const ok = tools.length - found.gone.length - found.moved.length - found.watching.length - found.blocked.length;

const md = [];
md.push(`# Catalog health check, ${today}`, '');
md.push(`${tools.length} tools checked: ${ok} working, ${found.gone.length} likely gone, ${found.moved.length} moved, ${found.changed.length} changed, ${found.watching.length} being watched, ${found.blocked.length} can't be checked (they refuse scripts).`, '');
if (firstRun) md.push('This is the first run, so it only records each site as a baseline. Changes are reported from next week.', '');
if (found.gone.length) md.push('## Likely gone', 'These need a decision: remove the tool (and replace it in pipelines and comparisons) or correct its address.', '', ...found.gone.map(line), '');
if (found.moved.length) md.push('## Moved to another site', 'Renamed, acquired or redirected. Check whether the entry should follow the new site or be removed.', '', ...found.moved.map(line), '');
if (found.changed.length) {
  md.push('## Changed since last week', 'The home page title or description changed. Usually harmless; worth a look when the product itself changed.', '');
  for (const c of found.changed.slice(0, 40)) {
    md.push(`- **${c.name}** (${c.url})`, `  - was: ${c.before.title || '(no title)'}: ${c.before.description || '(no description)'}`, `  - now: ${c.after.title || '(no title)'}: ${c.after.description || '(no description)'}`);
  }
  if (found.changed.length > 40) md.push(`- ...and ${found.changed.length - 40} more (see the workflow run).`);
  md.push('');
}
if (found.watching.length) md.push('## Watching', "Failed this week only. If they fail again next week they move to \"Likely gone\" or \"Moved\".", '', ...found.watching.map(line), '');
if (!found.gone.length && !found.moved.length && !found.changed.length && !found.watching.length) md.push('Nothing needs attention this week.', '');
if (found.blocked.length) md.push(`Can't be checked: ${found.blocked.length} sites block automated visits (${found.blocked.slice(0, 12).map((b) => b.name).join(', ')}${found.blocked.length > 12 ? ', ...' : ''}). They are checked by hand from docs/manual-check-list.md.`);
writeFileSync(reportFile, `${md.join('\n')}\n`);

console.log(md.slice(0, 4).join('\n'));
const attention = found.gone.length + found.moved.length + found.changed.length;
if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `attention=${attention}\nfirst_run=${firstRun}\n`, { flag: 'a' });
