// The live site check's report (issue body and email), from live-pages.json and Playwright's
// test-results/results.json. The first line starts with ✅ when the site is healthy, ❌ when not.
// Reads DEPLOY (failed | timeout | empty), EVENT and RUN_URL from the environment.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const read = (f) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null);
const pages = read('live-pages.json');
const results = read('test-results/results.json');
const { DEPLOY = '', EVENT = '', RUN_URL = '' } = process.env;

const tests = [];
const walk = (suite) => {
  for (const s of suite.suites ?? []) walk(s);
  for (const spec of suite.specs ?? [])
    for (const t of spec.tests ?? []) {
      const err = (t.results?.at(-1)?.error?.message ?? '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').find((l) => l.trim()) ?? '';
      tests.push({ title: spec.title, project: t.projectName, status: t.status, err });
    }
};
if (results) for (const s of results.suites ?? []) walk(s);
const broken = tests.filter((t) => t.status === 'unexpected');
const ran = tests.filter((t) => t.status !== 'skipped').length;

const problems = [];
if (DEPLOY === 'failed') problems.push('**Cloudflare failed to deploy the latest commit**, so the site still shows the previous version.');
if (DEPLOY === 'timeout') problems.push('Cloudflare had not finished deploying after 20 minutes; the checks ran on whatever is live.');
if (!pages) problems.push('The page check did not run.');
else if (pages.failures.length) problems.push(`**${pages.failures.length} of ${pages.pages} live pages or data files failed.**`);
if (!results) problems.push('The browser smoke tests did not run.');
else if (broken.length) problems.push(`**${broken.length} of ${ran} browser smoke tests failed.**`);
else if (ran === 0) problems.push('No browser smoke tests ran.');

let commit = '';
try {
  commit = execSync('git log -1 --format="%h %s"', { encoding: 'utf8' }).trim();
} catch {}

const out = [];
if (!problems.length || (problems.length === 1 && DEPLOY === 'timeout' && pages && !pages.failures.length && results && !broken.length)) {
  out.push(`✅ **aitoolverse.ai is healthy.** ${pages.pages} pages and data files load; ${ran} browser smoke tests passed.`);
  if (DEPLOY === 'timeout') out.push('', problems[0]);
} else {
  out.push('❌ **The live site check found a problem on aitoolverse.ai.**', '');
  for (const p of problems) out.push(`- ${p}`);
  if (pages?.failures.length) {
    out.push('', '| Page | Problem |', '|---|---|');
    for (const f of pages.failures.slice(0, 40)) out.push(`| ${f.url} | ${f.problem} |`);
    if (pages.failures.length > 40) out.push(`| … | ${pages.failures.length - 40} more in the run log |`);
  }
  if (broken.length) {
    out.push('', '| Smoke test | Screen | First error |', '|---|---|---|');
    for (const t of broken) out.push(`| ${t.title} | ${t.project} | ${t.err.replace(/\|/g, '\\|').slice(0, 160)} |`);
  }
  out.push(
    '',
    '**What to do:** to restore the site at once, roll back to the previous deployment in the Cloudflare dashboard (Workers → aitoolverse → Deployments), or revert the merge below. Then the fix goes through a normal PR. This issue closes itself when the next check passes.',
  );
}
out.push('', `Checked after: ${EVENT === 'push' ? 'deploy of' : EVENT === 'schedule' ? 'daily check, main at' : `${EVENT || 'manual run'}, at`} \`${commit}\``);
if (RUN_URL) out.push(`Run: ${RUN_URL}`);
console.log(out.join('\n'));
