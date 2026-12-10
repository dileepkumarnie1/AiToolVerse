// Turns the full-site check (site-diff.json) and Playwright's results (test-results/results.json) into the
// PR comment for the visual check.
// Usage: node scripts/visual-summary.mjs <report-url> > comment.md
// Exits 1 when the site check or a smoke test failed; screenshot differences alone exit 0.
import { existsSync, readFileSync } from 'node:fs';

const reportUrl = process.argv[2] || '';
const results = existsSync('test-results/results.json') ? JSON.parse(readFileSync('test-results/results.json', 'utf8')) : { suites: [] };
const site = existsSync('site-diff.json') ? JSON.parse(readFileSync('site-diff.json', 'utf8')) : null;
const cell = (s) => String(s).replace(/\|/g, '\\|');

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

// 1. Every page, link and data file.
if (!site) {
  out.push('❌ **The full-site check did not run.** See the workflow log.');
} else {
  const p = site.pages;
  if (site.failures.length) {
    out.push(`❌ **${site.failures.length} problem${site.failures.length === 1 ? '' : 's'} across the site compared with main.** Fix before merging.`, '', '| Problem | Page or link | Detail |', '|---|---|---|');
    for (const f of site.failures.slice(0, 40)) out.push(`| ${f.kind} | \`${cell(f.page)}\` | ${cell(f.detail)} |`);
    if (site.failures.length > 40) out.push(`| … | ${site.failures.length - 40} more | see the workflow log |`);
  } else {
    out.push(
      `✅ **Every page and link still works.** All ${p.main} pages of main are here${p.redirected ? ` (${p.redirected} now redirect)` : ''}${p.added ? `, plus ${p.added} new` : ''}; ${site.linksChecked} internal links, images and files checked; no page lost its heading or content.`,
    );
  }
  if (site.warnings.length) {
    out.push('', `⚠️ **Removed on purpose** (label \`content-removal-ok\`):`, '');
    for (const w of site.warnings.slice(0, 20)) out.push(`- ${w.kind}: \`${w.page}\` (${w.detail})`);
  }
  if (site.changed.length) {
    out.push('', `<details><summary>${site.changed.length} page${site.changed.length === 1 ? '' : 's'} with changed content (expected for this PR?)</summary>`, '');
    for (const c of site.changed.slice(0, 30))
      out.push(`- \`${c.page}\`: text ${c.text >= 0 ? '+' : ''}${c.text} characters${c.removed ? `, ${c.removed} links removed` : ''}${c.added ? `, ${c.added} links added` : ''}`);
    if (site.changed.length > 30) out.push(`- … and ${site.changed.length - 30} more`);
    out.push('', '</details>');
  } else {
    out.push('', 'No page content changed.');
  }
}
out.push('');

// 2. Smoke tests.
const ran = existsSync('test-results/results.json');
out.push(
  !ran
    ? '❌ **The browser tests did not run.** See the workflow log.'
    : broken.length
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
} else if (ran) {
  out.push(`✅ **All ${visual.length} screenshots match main.**`);
}
if (flaky.length) out.push('', `_${flaky.length} test${flaky.length === 1 ? '' : 's'} passed only on a retry._`);
if (reportUrl) out.push('', `Side-by-side images (main, this PR, difference): [download the report](${reportUrl}), unzip it and open \`index.html\`.`);

console.log(out.join('\n'));
process.exitCode = !ran || broken.length || !site || site.failures.length ? 1 : 0;
