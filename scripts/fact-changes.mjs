// Proposes change records (src/data/changes.json) by comparing tool files with an earlier commit.
// Usage: node scripts/fact-changes.mjs [--base=origin/main]
// New records are written with "reviewed": false. Check each against its source, set "reviewed": true, and set
// "notify": false if it corrects our own mistake. validate-catalog.mjs fails until every record is reviewed.
// Running it again with the same files adds nothing: records are matched by id.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readTools } from './lib/catalog.mjs';
import { diffTool, mergeChanges } from './lib/changes.mjs';

export const CHANGES_FILE = join(ROOT, 'src/data/changes.json');
const base = process.argv.find((a) => a.startsWith('--base='))?.slice(7) ?? 'origin/main';
if (!/^[\w./-]+$/.test(base)) throw new Error(`Not a git revision: ${base}`);

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const baseFiles = git('ls-tree', '--name-only', `${base}:src/data/tools`).split('\n').filter((f) => f.endsWith('.json'));
const before = new Map(baseFiles.map((f) => [f.replace(/\.json$/, ''), JSON.parse(git('show', `${base}:src/data/tools/${f}`))]));
const after = new Map(readTools().map(({ data }) => [data.slug, data]));
const removedFile = join(ROOT, 'src/data/removed-tools.json');
const removed = existsSync(removedFile) ? JSON.parse(readFileSync(removedFile, 'utf8')) : {};

const proposed = [];
for (const slug of new Set([...before.keys(), ...after.keys()])) proposed.push(...diffTool(before.get(slug), after.get(slug), { removed: removed[slug] }));

const existing = existsSync(CHANGES_FILE) ? JSON.parse(readFileSync(CHANGES_FILE, 'utf8')) : [];
const { all, added } = mergeChanges(existing, proposed);
if (added.length) writeFileSync(CHANGES_FILE, `${JSON.stringify(all, null, 2)}\n`);
console.log(`${added.length} new change record(s) against ${base}${added.length ? '; review each and set "reviewed": true' : ''}.`);
for (const c of added) console.log(`- ${c.id}: ${JSON.stringify(c.from)} → ${JSON.stringify(c.to)}`);
