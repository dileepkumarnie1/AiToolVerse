#!/usr/bin/env node
/**
 * Weekly catalog health, layers 2 and 3: turns the review of flagged tools (written by the scheduled Claude
 * agent, docs/health-agent.md) into catalog edits.
 *
 *   node scripts/health-apply.mjs <review.json> [--decision="<comment>"] [--summary=body.md] [--result=result.md] [--logos=slugs.txt]
 *
 * Every edit is derived from the review file by this script, so the pull request's diff and what is finally
 * merged are both reproducible from main + the review file: health-pr.yml applies it to open the pull request,
 * and health-decision.yml applies it again on a fresh main with only the items the owner approved.
 *
 * For each numbered item (every "update" and "remove"):
 * - update: changes the named fields of the entry, checked against the strict schema and house rules.
 * - remove: deletes the entry, its logo and logo listing; puts the replacement in its place in comparison
 *   groups and in pipeline steps the replacement fits (or just drops it); redirects its alternatives and
 *   comparison pages (above the wildcard block in public/_redirects); records it in src/data/removed-tools.json,
 *   which turns its tool page into a "no longer available, use X instead" page (src/pages/tools/[...removed].astro)
 *   and makes dashboards show "no longer listed, try X" for saved copies; and keeps its site out of discovery.
 * "keep" items (false alarms) and rejected items are not flagged again as gone or moved for 8 weeks
 * (data/health-ignore.json, read by scripts/health-check.mjs).
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import { ROOT, RIVALS_FILE, TOOLS_DIR, hostOf, httpsUrl, readTools, toolSchema } from './lib/catalog.mjs';
import { reviewFlags } from './lib/copy-rules.mjs';
import { replaceInPipelines, replaceInRivals, swapInGroup } from './lib/data-edit.mjs';
import { readDecision } from './lib/decision.mjs';
import { siteOf } from './lib/site.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');
const reviewFile = process.argv[2];
const decisionText = arg('decision');
const summaryFile = arg('summary');
const resultFile = arg('result');
const logosFile = arg('logos');
const output = (pairs) => process.env.GITHUB_OUTPUT && writeFileSync(process.env.GITHUB_OUTPUT, Object.entries(pairs).map(([k, v]) => `${k}=${v}\n`).join(''), { flag: 'a' });
const today = new Date().toISOString().slice(0, 10);
const addDays = (date, n) => new Date(Date.parse(date) + n * 864e5).toISOString().slice(0, 10);

const LOGOS_FILE = join(ROOT, 'src/data/logos.json');
const REMOVED_FILE = join(ROOT, 'src/data/removed-tools.json');
const DISCOVERY_STATE = join(ROOT, 'src/data/discovery-state.json');
const REDIRECTS_FILE = join(ROOT, 'public/_redirects');
const IGNORE_FILE = join(ROOT, 'data/health-ignore.json');
const IGNORE_WEEKS = 8;
const readJson = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback);
const fail = (problems) => {
  console.error(`The review can't be applied:\n${problems.map((p) => `- ${p}`).join('\n')}`);
  process.exit(1);
};

// ---------- Read and check the review ----------
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(60);
const plain = (min, max) => z.string().trim().min(min).max(max).refine((s) => !/[<>]/.test(s), 'must not contain < or >');
// Fields a review may change. Written out (not taken from toolSchema) because schema defaults would fill in
// fields the patch doesn't mention; the patched entry is still checked against toolSchema in full.
const patchSchema = z
  .object({
    name: plain(1, 80),
    url: httpsUrl,
    tagline: plain(10, 220),
    about: plain(0, 1500),
    pros: z.array(plain(2, 200)).max(6),
    cons: z.array(plain(2, 200)).max(6),
    capabilities: z.array(z.string()).min(1).max(5),
    pricing: z.enum(['free', 'freemium', 'paid']),
    openSource: z.boolean(),
    skillLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  })
  .partial()
  .strict();
const itemSchema = z
  .object({
    slug,
    finding: z.enum(['gone', 'moved', 'changed']),
    action: z.enum(['keep', 'update', 'remove']),
    reason: plain(10, 400),
    evidence: z.array(httpsUrl).max(4).default([]),
    patch: patchSchema.optional(),
    replacement: slug.nullable().optional(),
  })
  .strict();
const reviewSchema = z.object({ checkedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), items: z.array(itemSchema).max(60) }).strict();

const parsed = reviewSchema.safeParse(readJson(reviewFile, null));
if (!parsed.success) fail(parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`));
const review = parsed.data;

const tools = new Map(readTools().map(({ data }) => [data.slug, data]));
const problems = [];
const seenSlugs = new Set();
for (const it of review.items) {
  const where = `${it.slug} (${it.action})`;
  if (seenSlugs.has(it.slug)) problems.push(`${it.slug} is in the review twice`);
  seenSlugs.add(it.slug);
  if (!tools.has(it.slug)) problems.push(`${where}: no such tool in the catalog`);
  if (it.action === 'update' && (!it.patch || !Object.keys(it.patch).length)) problems.push(`${where}: an update needs a "patch" with the changed fields`);
  if (it.action !== 'update' && it.patch) problems.push(`${where}: only an update has a "patch"`);
  if (it.action === 'remove' && it.replacement === undefined) problems.push(`${where}: a removal needs "replacement" (a listed tool's slug, or null)`);
  if (it.action !== 'remove' && it.replacement !== undefined) problems.push(`${where}: only a removal has a "replacement"`);
}
const removing = new Set(review.items.filter((i) => i.action === 'remove').map((i) => i.slug));
for (const it of review.items.filter((i) => i.action === 'remove' && i.replacement)) {
  if (it.replacement === it.slug) problems.push(`${it.slug}: can't replace a tool with itself`);
  else if (!tools.has(it.replacement)) problems.push(`${it.slug}: replacement "${it.replacement}" is not a listed tool`);
  else if (removing.has(it.replacement)) problems.push(`${it.slug}: replacement "${it.replacement}" is being removed too`);
}
if (problems.length) fail(problems);

// ---------- Which items to apply ----------
const actionable = review.items.filter((i) => i.action !== 'keep').map((it, k) => ({ ...it, n: k + 1 }));
let approved = new Set(actionable.map((a) => a.n));
if (decisionText !== undefined) {
  const d = readDecision(decisionText, actionable.map((a) => a.n));
  if (d.kind === 'none') {
    output({ decision: 'none' });
    process.exit(0);
  }
  if (d.kind === 'invalid') {
    if (resultFile) writeFileSync(resultFile, `Nothing changed: ${d.why}. Comment \`approve all\`, \`approve 1 3\`, \`reject 2\` or \`reject all\`.\n`);
    output({ decision: 'invalid' });
    process.exit(0);
  }
  approved = d.approved;
}
const chosen = actionable.filter((a) => approved.has(a.n));
const rejected = actionable.filter((a) => !approved.has(a.n));

// ---------- Updates ----------
const refreshLogos = [];
const changes = new Map();
const updated = [];
for (const it of chosen.filter((i) => i.action === 'update')) {
  const before = tools.get(it.slug);
  const next = toolSchema.safeParse({ ...before, ...it.patch, reviewedAt: today });
  if (!next.success) {
    problems.push(`${it.slug}: ${next.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  const flags = reviewFlags(next.data);
  if (flags.length) {
    problems.push(`${it.slug}: ${flags.join('; ')}`);
    continue;
  }
  changes.set(it.slug, Object.keys(it.patch).filter((k) => JSON.stringify(before[k]) !== JSON.stringify(it.patch[k])).map((k) => ({ field: k, from: before[k], to: next.data[k] })));
  // Fetch the logo again only for a renamed product. A product that moved to its owner's site keeps its own
  // icon: fetching from the new address would bring the owner's logo (Transifex at xtm.ai, Lens at search.google).
  if (next.data.name !== before.name && hostOf(next.data.url) !== hostOf(before.url)) refreshLogos.push(it.slug);
  updated.push(next.data);
}
// Nothing is written until every update has passed, so a failed run leaves the files as they were.
if (problems.length) fail(problems);
for (const t of updated) writeFileSync(join(TOOLS_DIR, `${t.slug}.json`), `${JSON.stringify(t, null, 2)}\n`);

// ---------- Removals ----------
const rivals = JSON.parse(readFileSync(RIVALS_FILE, 'utf8'));
const pipelines = JSON.parse(readFileSync(join(ROOT, 'src/data/pipelines.json'), 'utf8'));
const removals = chosen.filter((i) => i.action === 'remove');
const destOf = new Map(removals.map((r) => [r.slug, r.replacement ? `/tools/${r.replacement}/` : `/best/${tools.get(r.slug).capabilities[0]}/`]));
const toolPage = (s) => destOf.get(s) ?? `/tools/${s}/`;
const effects = new Map();
const redirects = [];
for (const r of removals) {
  const tool = tools.get(r.slug);
  const repl = r.replacement ? tools.get(r.replacement) : null;
  const dest = destOf.get(r.slug);
  const fits = (step) => Boolean(repl?.capabilities.includes(step.capability));
  const groups = rivals.groups.filter((g) => g.tools.includes(r.slug));
  const steps = pipelines.flatMap((p) => p.steps.map((s, i) => ({ p, s, i })).filter(({ s }) => s.tools.includes(r.slug)));
  effects.set(r.slug, {
    groups: groups.map((g) => ({ label: g.label, swapped: Boolean(repl) && swapInGroup(g.tools, r.slug, repl.slug)[g.tools.indexOf(r.slug)] === repl.slug })),
    steps: steps.map(({ p, s, i }) => ({ label: `${p.title}, step ${i + 1} (${s.title})`, swapped: fits(s) && !s.tools.includes(repl.slug) })),
  });
  // Head-to-head pages that existed for this tool: the first comparedPerGroup tools of each group, pairwise.
  for (const g of groups) {
    const compared = g.tools.slice(0, rivals.comparedPerGroup);
    if (!compared.includes(r.slug)) continue;
    for (const other of compared.filter((s) => s !== r.slug)) redirects.push([`/compare/${[r.slug, other].sort().join('-vs-')}/`, toolPage(other)]);
  }
  // The tool page itself stays, as a status page built from removed-tools.json: people still search for the name.
  redirects.push([`/alternatives/${r.slug}/`, dest]);

  rmSync(join(TOOLS_DIR, `${r.slug}.json`), { force: true });
  rmSync(join(ROOT, 'public/logos', `${r.slug}.webp`), { force: true });
  replaceInRivals(r.slug, repl?.slug ?? null);
  replaceInPipelines(r.slug, repl?.slug ?? null, fits);
}

if (removals.length) {
  writeFileSync(LOGOS_FILE, `${JSON.stringify(readJson(LOGOS_FILE, []).filter((s) => !destOf.has(s)))}\n`);

  // Removed-tool notes for dashboards; earlier notes that pointed at a tool removed now follow its replacement.
  const removed = readJson(REMOVED_FILE, {});
  for (const note of Object.values(removed)) {
    const r = removals.find((x) => x.slug === note.replacement);
    if (r) note.replacement = r.replacement;
  }
  for (const r of removals) {
    const t = tools.get(r.slug);
    removed[r.slug] = { name: t.name, replacement: r.replacement, capability: t.capabilities[0], removedAt: today, reason: r.reason };
  }
  writeFileSync(REMOVED_FILE, `${JSON.stringify(Object.fromEntries(Object.entries(removed).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`);

  // Keep the sites out of discovery.
  const state = readJson(DISCOVERY_STATE, {});
  state.rejected ??= {};
  for (const r of removals) state.rejected[siteOf(hostOf(tools.get(r.slug).url))] = today;
  writeFileSync(DISCOVERY_STATE, `${JSON.stringify(state, null, 2)}\n`);

  // Redirects: existing rules that sent visitors to a removed page now go to its replacement; new rules for the
  // removed pages (with and without the trailing slash) go above the wildcard block.
  const lines = readFileSync(REDIRECTS_FILE, 'utf8').split('\n');
  const retarget = new Map(removals.flatMap((r) => [[`/tools/${r.slug}/`, destOf.get(r.slug)], [`/alternatives/${r.slug}/`, destOf.get(r.slug)]]));
  const sources = new Set();
  const rewritten = lines.map((l) => {
    const m = /^(\S+)(\s+)(\S+)(\s+)(\d{3})\s*$/.exec(l);
    if (!m || l.startsWith('#')) return l;
    sources.add(m[1]);
    const to = retarget.get(m[3]);
    return to ? `${m[1].padEnd(40)}${to.padEnd(46)}${m[5]}` : l;
  });
  const rule = (from, to) => `${from.padEnd(40)}${to.padEnd(46)}301`;
  const added = redirects.flatMap(([from, to]) => [from.replace(/\/$/, ''), from].filter((f) => !sources.has(f)).map((f) => rule(f, to)));
  const wildcard = rewritten.findIndex((l) => l.startsWith('# Wildcard rules stay at the very end'));
  if (wildcard < 0) fail(['public/_redirects: the "# Wildcard rules stay at the very end" marker is missing']);
  const header = '# Removed by the weekly health check (details in src/data/removed-tools.json)';
  const block = [...(rewritten.includes(header) ? [] : [header]), `# ${today}: ${removals.map((r) => r.slug).join(', ')}`, ...added, ''];
  rewritten.splice(wildcard, 0, ...block);
  writeFileSync(REDIRECTS_FILE, rewritten.join('\n'));
}

// ---------- Don't flag kept and rejected tools again for a while ----------
const quiet = [...review.items.filter((i) => i.action === 'keep'), ...rejected].filter((i) => i.finding !== 'changed' && tools.has(i.slug) && !destOf.has(i.slug));
if (quiet.length) {
  const ignore = readJson(IGNORE_FILE, {});
  for (const i of quiet) ignore[i.slug] = addDays(today, IGNORE_WEEKS * 7);
  for (const [s, until] of Object.entries(ignore)) if (until < today) delete ignore[s];
  mkdirSync(dirname(IGNORE_FILE), { recursive: true });
  writeFileSync(IGNORE_FILE, `${JSON.stringify(Object.fromEntries(Object.entries(ignore).sort()), null, 1)}\n`);
}

if (logosFile) writeFileSync(logosFile, refreshLogos.join(','));

// ---------- Pull request text and decision result ----------
const name = (s) => tools.get(s)?.name ?? s;
const show = (v) => (Array.isArray(v) ? v.join(' / ') : String(v));
if (summaryFile) {
  const md = [];
  const keeps = review.items.filter((i) => i.action === 'keep');
  md.push(`## Catalog health review, ${review.checkedAt}`, '');
  md.push(
    actionable.length
      ? `The weekly check flagged ${review.items.length} tool${review.items.length === 1 ? '' : 's'}; the scheduled Claude agent checked each one on its own site. ${actionable.length} change${actionable.length === 1 ? '' : 's'} proposed below; nothing is published until you decide.`
      : `The weekly check flagged ${review.items.length} tool${review.items.length === 1 ? '' : 's'}; all were false alarms, so nothing changes.`,
    '',
  );
  if (actionable.length) {
    md.push('### How to decide', 'Comment on this pull request (the GitHub app works):', '- `approve all` applies every change below', '- `approve 1 3` applies those and skips the rest', '- `reject 2` skips that one and applies the rest', '- `reject all` changes nothing', '', `Skipped tools aren't flagged as gone or moved again for ${IGNORE_WEEKS} weeks.`, '');
  }
  for (const a of actionable) {
    if (a.action === 'update') {
      md.push(`### ${a.n}. Update ${name(a.slug)}`, '', `- **Why:** ${a.reason}`, `- **Page:** https://aitoolverse.ai/tools/${a.slug}/`);
      for (const c of changes.get(a.slug) ?? Object.keys(a.patch).map((k) => ({ field: k, from: tools.get(a.slug)[k], to: a.patch[k] }))) md.push(`- **${c.field}:** ${show(c.from ?? '(none)')} → ${show(c.to)}`);
      if (refreshLogos.includes(a.slug)) md.push('- **Logo:** fetched again from the new address when this is approved.');
    } else {
      const fx = effects.get(a.slug);
      md.push(`### ${a.n}. Remove ${name(a.slug)}`, '', `- **Why:** ${a.reason}`, `- **Page:** https://aitoolverse.ai/tools/${a.slug}/`);
      md.push(`- **Its page says it is gone and points to:** ${a.replacement ? `${name(a.replacement)} (https://aitoolverse.ai/tools/${a.replacement}/)` : `the best-of list for its main use (https://aitoolverse.ai${destOf.get(a.slug) ?? `/best/${tools.get(a.slug).capabilities[0]}/`})`}`);
      if (fx?.groups.length) md.push(`- **Comparison groups:** ${fx.groups.map((g) => `${g.label} (${g.swapped ? `replaced by ${name(a.replacement)}` : 'dropped'})`).join('; ')}`);
      if (fx?.steps.length) md.push(`- **Pipeline steps:** ${fx.steps.map((s) => `${s.label} (${s.swapped ? `replaced by ${name(a.replacement)}` : 'dropped'})`).join('; ')}`);
      md.push(`- Its alternatives and comparison pages redirect; anyone who saved it sees "no longer listed" on their dashboard${a.replacement ? `, pointing to ${name(a.replacement)}` : ''}.`);
    }
    if (a.evidence.length) md.push(`- **Evidence:** ${a.evidence.join(' ; ')}`);
    md.push('');
  }
  if (keeps.length) {
    md.push('<details><summary>Checked and kept (false alarms)</summary>', '');
    for (const k of keeps) md.push(`- ${name(k.slug)} (${k.finding}): ${k.reason}`);
    md.push('', '</details>', '');
  }
  md.push('Checked by the scheduled Claude agent (Claude subscription, no API cost). The changes in this pull request are produced by `scripts/health-apply.mjs` from `data/health-review.json`.');
  writeFileSync(summaryFile, `${md.join('\n')}\n`);
}
const list = (xs) => xs.map((a) => `${a.n} (${a.action} \`${a.slug}\`)`).join(', ');
if (resultFile) {
  writeFileSync(resultFile, [chosen.length ? `Applying ${list(chosen)}.` : 'Applying nothing.', rejected.length ? `Skipped ${list(rejected)}.` : ''].filter(Boolean).join(' ') + '\n');
}
output({ decision: 'apply', approved: chosen.length, rejected: rejected.length, actionable: actionable.length, logos: refreshLogos.join(',') });
console.log(`Applied ${chosen.length} of ${actionable.length} change(s); ${review.items.length - actionable.length} kept.`);
