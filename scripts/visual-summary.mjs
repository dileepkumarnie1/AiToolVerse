// Turns Playwright's JSON results (test-results/results.json) into the PR comment for the visual check.
// Usage: node scripts/visual-summary.mjs <report-url> > comment.md
// Exits 1 when a smoke test failed (a broken page); screenshot differences alone exit 0.
import { readFileSync } from 'node:fs';

const reportUrl = process.argv[2] || '';
const results = JSON.parse(readFileSync('test-results/results.json', 'utf8'));

const rows = [];
const walk = (suite, file) => {
  for (const s of suite.suites ?? []) walk(s, s.file ?? file);
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      const last = t.results?.at(-1);
      rows.push({
        file: spec.file ?? file,
        title: spec.title,
        project: t.projectName,
        status: t.status, // expected | unexpected | flaky | skipped
        error: (last?.error?.message ?? '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').find((l) => l.trim()) ?? '',
      });
    }
  }
};
for (const s of results.suites ?? []) walk(s, s.file);

const smoke = rows.filter((r) => r.file.includes('smoke'));
const visual = rows.filter((r) => r.file.includes('visual.spec'));
const broken = smoke.filter((r) => r.status === 'unexpected');
const changed = visual.filter((r) => r.status === 'unexpected');
const flaky = rows.filter((r) => r.status === 'flaky');

const out = ['<!-- visual-check -->', '## Visual check', ''];
out.push(
  broken.length
    ? `❌ **${broken.length} smoke test${broken.length === 1 ? '' : 's'} failed.** Something is broken; fix before merging.`
    : `✅ **Smoke tests passed** (${smoke.filter((r) => r.status !== 'skipped').length} checks: pages load, no errors, no sideways scrolling, search, menu, dashboard).`,
);
if (broken.length) {
  out.push('', '| Test | Screen | First error |', '|---|---|---|');
  for (const r of broken) out.push(`| ${r.title} | ${r.project} | ${r.error.replace(/\|/g, '\\|').slice(0, 160)} |`);
}
out.push('');
if (changed.length) {
  out.push(
    `⚠️ **${changed.length} screenshot${changed.length === 1 ? '' : 's'} differ from main.** Expected if this PR changes how they look; otherwise a regression.`,
    '',
    '| Page | Screen |',
    '|---|---|',
  );
  for (const r of changed) out.push(`| ${r.title.replace(/ looks the same$/, '')} | ${r.project} |`);
} else {
  out.push(`✅ **All ${visual.length} screenshots match main.**`);
}
if (flaky.length) out.push('', `_${flaky.length} test${flaky.length === 1 ? '' : 's'} passed only on a retry._`);
if (reportUrl) out.push('', `Side-by-side images (main, this PR, difference): [download the report](${reportUrl}), unzip it and open \`index.html\`.`);

console.log(out.join('\n'));
process.exitCode = broken.length ? 1 : 0;
