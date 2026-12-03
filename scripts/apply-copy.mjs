// Applies a copy clean-up batch (scripts/copy-batches/*.mjs) to src/data/tools/*.json.
// Each batch maps a tool slug to the fields to replace. Every result is checked against the
// catalog schema before anything is written, so a bad edit stops the whole batch.
//
//   node scripts/apply-copy.mjs scripts/copy-batches/batch-1.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, toolSchema } from './lib/catalog.mjs';

const file = process.argv[2];
if (!file) throw new Error('Usage: node scripts/apply-copy.mjs <batch file>');
const { default: batch } = await import(pathToFileURL(resolve(file)).href);

const updated = [];
for (const [slug, fields] of Object.entries(batch)) {
  const path = join(ROOT, 'src/data/tools', `${slug}.json`);
  if (!existsSync(path)) throw new Error(`No tool file for "${slug}"`);
  const tool = { ...JSON.parse(readFileSync(path, 'utf8')), ...fields };
  const result = toolSchema.safeParse(tool);
  if (!result.success) throw new Error(`${slug}: ${result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  updated.push([path, tool]);
}
for (const [path, tool] of updated) writeFileSync(path, `${JSON.stringify(tool, null, 2)}\n`);
console.log(`Updated ${updated.length} tools.`);
