// Validates every catalog file and pipeline. Runs before each build and in CI.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PIPELINES_FILE, RIVALS_FILE, TAXONOMY, WEEKLY_DIR, pipelineSchema, readTools, toolSchema, weeklySchema, hostOf } from './lib/catalog.mjs';
import { reviewFlags } from './lib/copy-rules.mjs';

// Tools added on or after this date must meet the house copy rules (scripts/lib/copy-rules.mjs);
// older entries are being cleaned up in batches and are not reported.
const RULES_SINCE = '2026-12-04';

const errors = [];
const slugs = new Set();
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
  const key = `${hostOf(parsed.data.url)}${new URL(parsed.data.url).pathname.replace(/\/$/, '')}`;
  if (hosts.has(key)) console.warn(`warn: ${file} shares URL with ${hosts.get(key)}`);
  hosts.set(key, file);
  if (parsed.data.addedAt >= RULES_SINCE) for (const flag of reviewFlags(parsed.data)) flagged.push(`${file}: ${flag}`);
}
for (const line of flagged) console.warn(`warn: ${line}`);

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

const issues = existsSync(WEEKLY_DIR) ? readdirSync(WEEKLY_DIR).filter((f) => f.endsWith('.json')) : [];
for (const file of issues) {
  const parsed = weeklySchema.safeParse(JSON.parse(readFileSync(join(WEEKLY_DIR, file), 'utf8')));
  if (!parsed.success) {
    errors.push(`weekly ${file}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    continue;
  }
  if (`${parsed.data.slug}.json` !== file) errors.push(`weekly ${file}: slug must match file name`);
  for (const t of parsed.data.tools) if (!slugs.has(t)) errors.push(`weekly ${file}: unknown tool "${t}"`);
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
