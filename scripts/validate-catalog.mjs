// Validates every catalog file and pipeline. Runs before each build and in CI.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { AUDIENCES_FILE, INDIA_FILE, PROMPTS_FILE, audiencesSchema, indiaSchema, promptsSchema, FRESH_DAYS, PIPELINES_FILE, RIVALS_FILE, ROOT, TAXONOMY, WEEKLY_DIR, pipelineSchema, readTools, toolSchema, weeklySchema, hostOf } from './lib/catalog.mjs';
import { reviewFlags } from './lib/copy-rules.mjs';
import { changeSchema } from './lib/changes.mjs';
import { editorialTestSchema } from './lib/editorial.mjs';
import { catalogPages, shadowedPages } from './lib/redirects.mjs';

// Tools added on or after this date must meet the house copy rules (scripts/lib/copy-rules.mjs),
// including a check against the tool's own site (reviewedAt). A tool that breaks them fails the
// build, so an unfinished entry can't be published. Older entries are not checked.
// The discovery bot runs with --drafts: its new entries are drafts for a reviewer to finish, so
// their problems are listed as warnings there and fail CI on the pull request until fixed.
const RULES_SINCE = '2026-12-04';
const DRAFTS = process.argv.includes('--drafts');

const errors = [];
const slugs = new Set();
const readToolBySlug = new Map();
const hosts = new Map();
const flagged = [];

for (const { file, data } of readTools()) {
  const parsed = toolSchema.safeParse(data);
  if (!parsed.success) {
    errors.push(`${file}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  if (`${parsed.data.slug}.json` !== file) errors.push(`${file}: slug must match file name`);
  if (slugs.has(parsed.data.slug)) errors.push(`${file}: duplicate slug`);
  slugs.add(parsed.data.slug);
  readToolBySlug.set(parsed.data.slug, parsed.data);
  const key = `${hostOf(parsed.data.url)}${new URL(parsed.data.url).pathname.replace(/\/$/, '')}`;
  if (hosts.has(key)) console.warn(`warn: ${file} shares URL with ${hosts.get(key)}`);
  hosts.set(key, file);
  if (parsed.data.addedAt >= RULES_SINCE) for (const flag of reviewFlags(parsed.data)) flagged.push(`${file}: ${flag}`);
}
for (const line of flagged) {
  if (DRAFTS) console.warn(`warn: ${line}`);
  else errors.push(line);
}

// Comparison groups and featured matchups may only name tools that exist.
const rivals = JSON.parse(readFileSync(RIVALS_FILE, 'utf8'));
for (const group of rivals.groups) {
  for (const t of group.tools) if (!slugs.has(t)) errors.push(`rivals.json: group "${group.label}" names unknown tool "${t}"`);
}
for (const pair of rivals.headline) {
  for (const t of pair) if (!slugs.has(t)) errors.push(`rivals.json: headline matchup names unknown tool "${t}"`);
  if (!rivals.groups.some((g) => pair.every((t) => g.tools.slice(0, rivals.comparedPerGroup).includes(t)))) {
    errors.push(`rivals.json: headline matchup ${pair.join(' vs ')} must be two of the first ${rivals.comparedPerGroup} tools in one group`);
  }
}

// D20: audiences, India notes and prompts may only name tools, pipelines, capabilities and prompts that exist.
{
  const pipelineSlugs = new Set(JSON.parse(readFileSync(PIPELINES_FILE, 'utf8')).map((p) => p.slug));
  const report = (file, result) => {
    if (!result.success) for (const issue of result.error.issues) errors.push(`${file}: ${issue.path.join('.')}: ${issue.message}`);
    return result.success ? result.data : null;
  };
  const prompts = report('prompts.json', promptsSchema.safeParse(JSON.parse(readFileSync(PROMPTS_FILE, 'utf8')))) ?? [];
  const promptIds = new Set();
  for (const p of prompts) {
    if (promptIds.has(p.id)) errors.push(`prompts.json: duplicate id "${p.id}"`);
    promptIds.add(p.id);
    if (p.pipeline && !pipelineSlugs.has(p.pipeline)) errors.push(`prompts.json: "${p.id}" names unknown pipeline "${p.pipeline}"`);
    for (const t of p.tools) {
      const tool = readToolBySlug.get(t);
      if (!tool) errors.push(`prompts.json: "${p.id}" names unknown tool "${t}"`);
      else if (!tool.capabilities.includes(p.capability)) errors.push(`prompts.json: "${p.id}": ${t} is not listed for ${p.capability}`);
    }
  }
  const audiences = report('audiences.json', audiencesSchema.safeParse(JSON.parse(readFileSync(AUDIENCES_FILE, 'utf8')))) ?? [];
  const audienceIds = new Set();
  for (const a of audiences) {
    if (audienceIds.has(a.id)) errors.push(`audiences.json: duplicate id "${a.id}"`);
    audienceIds.add(a.id);
    for (const t of a.tools) if (!slugs.has(t)) errors.push(`audiences.json: "${a.id}" names unknown tool "${t}"`);
    for (const t of a.pipelines) if (!pipelineSlugs.has(t)) errors.push(`audiences.json: "${a.id}" names unknown pipeline "${t}"`);
    for (const t of a.prompts) if (!promptIds.has(t)) errors.push(`audiences.json: "${a.id}" names unknown prompt "${t}"`);
    if (new Set(a.tools).size !== a.tools.length) errors.push(`audiences.json: "${a.id}" lists a tool twice`);
  }
  const india = report('india.json', indiaSchema.safeParse(JSON.parse(readFileSync(INDIA_FILE, 'utf8'))));
  for (const { slug } of india?.tools ?? []) if (!slugs.has(slug)) errors.push(`india.json: names unknown tool "${slug}"`);
}

// public/_redirects: Cloudflare rejects the whole deploy on one malformed line, so check the format here.
// Each rule is "source destination [status]"; redirects to a tool page must name a tool that exists.
const redirectLines = readFileSync(join(ROOT, 'public/_redirects'), 'utf8').split('\n');
let redirectRules = 0;
// Cloudflare treats every rule after the first wildcard or placeholder as "dynamic" and allows only 100,
// so wildcard rules belong at the end of the file.
let dynamicRules = 0;
redirectLines.forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith('#')) return;
  redirectRules += 1;
  const parts = line.split(/\s+/);
  const where = `_redirects line ${i + 1}`;
  if (parts.length < 2 || parts.length > 3) return errors.push(`${where}: expected "source destination [status]", got "${line}"`);
  const [from, to, status] = parts;
  if (dynamicRules || /[*:]/.test(from)) dynamicRules += 1;
  if (!from.startsWith('/')) errors.push(`${where}: source must start with /`);
  if (!/^(\/|https:\/\/)/.test(to)) errors.push(`${where}: destination must start with / or https://`);
  if (status && !['200', '301', '302', '303', '307', '308'].includes(status)) errors.push(`${where}: unknown status "${status}"`);
  const target = to.match(/^\/tools\/([a-z0-9-]+)\/$/);
  if (target && !slugs.has(target[1])) errors.push(`${where}: redirects to unknown tool "${target[1]}"`);
});
// A rule whose source is a page the build creates would hide that page on the live site.
errors.push(...shadowedPages(redirectLines.join('\n'), catalogPages([...readToolBySlug.values()], rivals)));
if (redirectRules > 2000) errors.push(`_redirects has ${redirectRules} rules; Cloudflare allows 2000`);
if (dynamicRules > 100) errors.push(`_redirects has ${dynamicRules} rules from the first wildcard on; Cloudflare allows 100. Move wildcard rules to the end of the file`);

const pipelines = JSON.parse(readFileSync(PIPELINES_FILE, 'utf8'));
const pipelineSlugs = new Set();
for (const p of pipelines) {
  const parsed = pipelineSchema.safeParse(p);
  if (!parsed.success) {
    errors.push(`pipeline ${p.slug}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  if (pipelineSlugs.has(p.slug)) errors.push(`pipeline ${p.slug}: duplicate slug`);
  pipelineSlugs.add(p.slug);
  for (const step of p.steps) {
    for (const t of step.tools) if (!slugs.has(t)) errors.push(`pipeline ${p.slug}: unknown tool "${t}"`);
  }
}

// src/data/removed-tools.json: tools taken off the catalog by the weekly health check (scripts/health-apply.mjs).
// Dashboards use it to explain saved tools that are gone, so a replacement must still be listed.
const REMOVED_FILE = join(ROOT, 'src/data/removed-tools.json');
const removed = existsSync(REMOVED_FILE) ? JSON.parse(readFileSync(REMOVED_FILE, 'utf8')) : {};
const capabilityIds = new Set(TAXONOMY.capabilities.map((c) => c.id));
for (const [slug, note] of Object.entries(removed)) {
  const where = `removed-tools.json "${slug}"`;
  if (slugs.has(slug)) errors.push(`${where}: still listed in src/data/tools`);
  if (typeof note.name !== 'string' || !note.name || /[<>]/.test(note.name)) errors.push(`${where}: needs a plain "name"`);
  if (note.replacement !== null && !slugs.has(note.replacement)) errors.push(`${where}: replacement "${note.replacement}" is not a listed tool`);
  if (!capabilityIds.has(note.capability)) errors.push(`${where}: unknown capability "${note.capability}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(note.removedAt ?? '')) errors.push(`${where}: "removedAt" must be a date`);
}

// src/data/price-checks.json (U21): why a tool's price is not checked yet. Each entry must name a listed tool
// that has no current checked offer (once its price is recorded, the entry goes), a known reason and a date.
const PRICE_CHECKS_FILE = join(ROOT, 'src/data/price-checks.json');
const priceChecks = existsSync(PRICE_CHECKS_FILE) ? JSON.parse(readFileSync(PRICE_CHECKS_FILE, 'utf8')) : {};
const PRICE_REASONS = ['needs-browser', 'needs-sign-in', 'no-public-price', 'region-only', 'page-missing'];
for (const [slug, check] of Object.entries(priceChecks)) {
  const where = `price-checks.json "${slug}"`;
  if (!slugs.has(slug)) { errors.push(`${where}: not a listed tool`); continue; }
  if (!PRICE_REASONS.includes(check.reason)) errors.push(`${where}: unknown reason "${check.reason}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(check.tried ?? '') || Number.isNaN(Date.parse(check.tried))) errors.push(`${where}: "tried" must be a date`);
  if (typeof check.note !== 'string' || check.note.length < 10 || check.note.length > 200 || /[<>]/.test(check.note)) errors.push(`${where}: needs a plain "note" (10 to 200 characters)`);
  const extra = Object.keys(check).filter((k) => !['reason', 'tried', 'note'].includes(k));
  if (extra.length) errors.push(`${where}: unknown keys ${extra.join(', ')}`);
  const offer = readToolBySlug.get(slug)?.offer;
  if (offer && (Date.now() - Date.parse(offer.checkedAt)) / 86_400_000 <= FRESH_DAYS) errors.push(`${where}: the tool now has a current checked offer; remove this entry`);
}

// src/data/changes.json: dated changes to verified facts (scripts/fact-changes.mjs). Every record must be
// reviewed, unique and about a tool that is listed or was removed.
const CHANGES_FILE = join(ROOT, 'src/data/changes.json');
const changes = existsSync(CHANGES_FILE) ? JSON.parse(readFileSync(CHANGES_FILE, 'utf8')) : [];
const changeIds = new Set();
changes.forEach((c, i) => {
  const parsed = changeSchema.safeParse(c);
  const where = `changes.json #${i + 1} (${c?.id ?? 'no id'})`;
  if (!parsed.success) return errors.push(`${where}: ${parsed.error.issues.map((x) => `${x.path.join('.')} ${x.message}`).join('; ')}`);
  if (changeIds.has(c.id)) errors.push(`${where}: duplicate id`);
  changeIds.add(c.id);
  if (!slugs.has(c.slug) && !removed[c.slug]) errors.push(`${where}: unknown tool "${c.slug}"`);
  if (c.replacement && !slugs.has(c.replacement)) errors.push(`${where}: replacement "${c.replacement}" is not a listed tool`);
  if (!c.reviewed) errors.push(`${where}: not reviewed yet. Check it against its source, then set "reviewed": true`);
});

const issues = existsSync(WEEKLY_DIR) ? readdirSync(WEEKLY_DIR).filter((f) => f.endsWith('.json')) : [];
for (const file of issues) {
  const parsed = weeklySchema.safeParse(JSON.parse(readFileSync(join(WEEKLY_DIR, file), 'utf8')));
  if (!parsed.success) {
    errors.push(`weekly ${file}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  if (`${parsed.data.slug}.json` !== file) errors.push(`weekly ${file}: slug must match file name`);
  // Past issues keep naming tools that were removed later; the issue page simply leaves them out.
  for (const t of parsed.data.tools) if (!slugs.has(t) && !removed[t]) errors.push(`weekly ${file}: unknown tool "${t}"`);
}

// src/data/tests/<slug>.json: original editorial tests (D08, docs/editorial-tests.md). Every tool must be
// listed and tagged with the tested capability; a draft (no reviewedBy) is allowed but never published.
const TESTS_DIR = join(ROOT, 'src/data/tests');
const tests = existsSync(TESTS_DIR) ? readdirSync(TESTS_DIR).filter((f) => f.endsWith('.json')) : [];
for (const file of tests) {
  const parsed = editorialTestSchema.safeParse(JSON.parse(readFileSync(join(TESTS_DIR, file), 'utf8')));
  if (!parsed.success) {
    errors.push(`test ${file}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  const t = parsed.data;
  if (`${t.slug}.json` !== file) errors.push(`test ${file}: slug must match file name`);
  if (!capabilityIds.has(t.capability)) errors.push(`test ${file}: unknown capability "${t.capability}"`);
  for (const r of t.runs) {
    const tool = readToolBySlug.get(r.tool);
    if (!tool) errors.push(`test ${file}: unknown tool "${r.tool}"`);
    else if (!tool.capabilities.includes(t.capability)) errors.push(`test ${file}: "${r.tool}" is not listed for ${t.capability}`);
  }
}

const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
for (const group of ['goals', 'tasks', 'interests']) {
  for (const { id } of TAXONOMY[group]) {
    if (!rules.includes(`'${id}'`)) errors.push(`firestore.rules: ${group} id "${id}" is missing from validProfile()`);
  }
}

if (errors.length) {
  console.error(`Catalog validation failed (${errors.length}):\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`Catalog OK: ${slugs.size} tools, ${pipelineSlugs.size} pipelines, ${issues.length} weekly issues`);
// Coverage of verified facts: how much of the catalog has checked evidence (D02 tracks this).
const all = readTools().map((t) => t.data);
const withOffer = all.filter((t) => t.offer).length;
const withPrices = all.filter((t) => t.offer?.plans?.some((p) => p.amount > 0)).length;
const withFacts = all.filter((t) => t.facts && Object.keys(t.facts).length).length;
console.log(`Verified facts: ${withOffer} tools with a checked offer (${withPrices} with prices), ${withFacts} with checked facts, ${changes.length} change records`);
// H05: an offer counts as current for FRESH_DAYS. Older ones are listed for a recheck, not failed.
const now = Date.now();
const stale = all.filter((t) => t.offer && (now - Date.parse(t.offer.checkedAt)) / 86_400_000 > FRESH_DAYS).map((t) => `${t.slug} (${t.offer.checkedAt})`);
console.log(`Current offers (checked within ${FRESH_DAYS} days): ${withOffer - stale.length} of ${withOffer}`);
if (stale.length) console.warn(`Recheck, older than ${FRESH_DAYS} days: ${stale.join(', ')}`);
