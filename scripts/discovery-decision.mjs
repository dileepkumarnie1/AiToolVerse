#!/usr/bin/env node
/**
 * Applies the owner's decision on a discovery pull request (run by .github/workflows/discovery-decision.yml on
 * the pull request's branch). Rejected tools are removed everywhere the bot put them (tool file, logo, logo
 * list, comparison group, pipeline step) and their site goes on the permanent reject list, so it is never
 * suggested again. Approved tools stay as they are.
 *
 *   node scripts/discovery-decision.mjs "<comment>" <pr-body.md> <result.md>
 *
 * Decisions (first line of the comment, any case, an optional leading "/"):
 *   approve all | approve       publish every tool
 *   approve 1 3                 publish 1 and 3, reject the rest
 *   reject 2                    reject 2, publish the rest
 *   reject all | reject         publish nothing
 * Exit code 0 with "decision=none" in GITHUB_OUTPUT when the comment is not a decision.
 */
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, TOOLS_DIR } from './lib/catalog.mjs';
import { removeFromPipelines, removeFromRivals } from './lib/data-edit.mjs';

const [comment = '', bodyFile, resultFile] = process.argv.slice(2);
const output = (pairs) => process.env.GITHUB_OUTPUT && writeFileSync(process.env.GITHUB_OUTPUT, Object.entries(pairs).map(([k, v]) => `${k}=${v}\n`).join(''), { flag: 'a' });
const STATE_FILE = join(ROOT, 'src/data/discovery-state.json');
const LOGOS_FILE = join(ROOT, 'src/data/logos.json');
const today = new Date().toISOString().slice(0, 10);

const batch = JSON.parse(readFileSync(bodyFile, 'utf8').match(/<!-- discovery-batch: (\[.*?\]) -->/)?.[1] ?? '[]').filter(
  (b) => Number.isInteger(b.n) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(b.slug) && /^[a-z0-9.-]+$/.test(b.site),
);

const line = comment.split(/\r?\n/).map((l) => l.trim()).find(Boolean)?.toLowerCase().replace(/^\//, '') ?? '';
const m = /^(approve|approved|lgtm|publish|reject|rejected)\b(.*)$/.exec(line);
if (!m) {
  output({ decision: 'none' });
  process.exit(0);
}
const approving = !m[1].startsWith('reject');
const rest = m[2].replace(/[.!]+$/, '').trim();
const numbers = [...rest.matchAll(/\d+/g)].map((x) => Number(x[0]));
const unknown = numbers.filter((n) => !batch.some((b) => b.n === n));
if (unknown.length || (rest && !/^all$/.test(rest) && !numbers.length)) {
  const why = unknown.length && !batch.length ? 'this pull request has no tools to choose from' : unknown.length ? `there is no tool ${unknown.join(', ')}` : `"${rest}" is not a list of numbers`;
  writeFileSync(resultFile, `Nothing changed: ${why}. Comment \`approve all\`, \`approve 1 3\`, \`reject 2\` or \`reject all\`.\n`);
  output({ decision: 'invalid' });
  process.exit(0);
}
const listed = new Set(numbers);
const approved = batch.filter((b) => (rest === '' || rest === 'all' ? approving : approving === listed.has(b.n)));
const rejected = batch.filter((b) => !approved.includes(b));

const state = existsSync(STATE_FILE) ? JSON.parse(readFileSync(STATE_FILE, 'utf8')) : {};
state.seen ??= {};
state.rejected ??= {};
let logos = JSON.parse(readFileSync(LOGOS_FILE, 'utf8'));
for (const b of rejected) {
  rmSync(join(TOOLS_DIR, `${b.slug}.json`), { force: true });
  rmSync(join(ROOT, 'public/logos', `${b.slug}.webp`), { force: true });
  logos = logos.filter((s) => s !== b.slug);
  removeFromRivals(b.slug);
  removeFromPipelines(b.slug);
  state.rejected[b.site] = today;
}
writeFileSync(LOGOS_FILE, `${JSON.stringify(logos)}\n`);
writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`);

const names = (list) => list.map((b) => `${b.n} (\`${b.slug}\`)`).join(', ');
writeFileSync(
  resultFile,
  [
    approved.length ? `Publishing ${names(approved)}.` : 'Publishing nothing.',
    rejected.length ? `Rejected ${names(rejected)}: removed from this pull request, and their sites won't be suggested again.` : '',
  ]
    .filter(Boolean)
    .join(' ') + '\n',
);
output({ decision: 'apply', approved: approved.length, rejected: rejected.length });
console.log(readFileSync(resultFile, 'utf8'));
