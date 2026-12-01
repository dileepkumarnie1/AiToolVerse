// Writes the description for an automated content pull request. GitHub emails it to the reviewer,
// so it is written to be read in a mail client: what will change on the site, and how to approve it.
//
//   node scripts/pr-body.mjs trends <out.md>                    the Trending refresh (src/data/trends.json)
//   node scripts/pr-body.mjs weekly <issue.json> <out.md>       a "This week in AI" draft
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, readTools, hostOf } from './lib/catalog.mjs';

const [kind, ...args] = process.argv.slice(2);
const tools = new Map(readTools().map((t) => [t.data.slug, t.data]));
const nameOf = (slug) => tools.get(slug)?.name ?? slug;
const fmt = (n) => n.toLocaleString('en');
const longDate = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const HOW_TO = [
  '---',
  '### To publish',
  '- **Reply `approve` to GitHub\'s notification email** for this pull request, or',
  '- **approve the pull request** on GitHub (Review changes → Approve, one tap in the mobile app), or comment `approve`.',
  '- Reply or comment `reject` to close it without publishing.',
  '',
  'Approving merges it into `main`, and Cloudflare deploys the site a few minutes later.',
  'The Cloudflare preview of this branch is linked in the checks on this pull request.',
];

/** Entries in rank order with repeats removed: one product listed twice shares a website or a top story. */
const distinct = (ranked) => {
  const seen = new Set();
  return ranked.filter(([slug, t]) => {
    const tool = tools.get(slug);
    if (!tool) return false;
    const keys = [`${hostOf(tool.url)}${new URL(tool.url).pathname.replace(/\/+$/, '')}`, `story:${t.top.id}`];
    if (keys.some((k) => seen.has(k))) return false;
    keys.forEach((k) => seen.add(k));
    return true;
  });
};

const trendsBody = () => {
  const data = JSON.parse(readFileSync(join(ROOT, 'src/data/trends.json'), 'utf8'));
  const top = distinct(Object.entries(data.tools)).slice(0, 10);
  const before = new Map(distinct(Object.entries(data.previous?.tools ?? {})).map(([slug], i) => [slug, i + 1]));
  const move = (slug, rank) => {
    if (!data.previous) return '';
    if (!before.has(slug)) return 'new';
    const was = before.get(slug);
    if (was === rank) return '–';
    return was > rank ? `↑ ${was - rank}` : `↓ ${rank - was}`;
  };
  const rows = top.map(([slug, t], i) => `| ${i + 1} | ${nameOf(slug)} | ${fmt(t.points)} | ${move(slug, i + 1)} |`);
  const entered = Object.keys(data.tools).filter((s) => data.previous && !data.previous.tools[s]);
  return [
    `Fresh **Trending now** ranking from ${data.source}, ${data.windowDays} days to ${longDate(data.updatedAt)}.`,
    data.previous ? `Movement is compared with the published ranking of ${longDate(data.previous.updatedAt)}.` : '',
    '',
    '| # | Tool | Points | Since last |',
    '|---|---|---:|:---:|',
    ...rows,
    '',
    `${Object.keys(data.tools).length} catalog tools were discussed${entered.length ? `; ${entered.length} are new to the list` : ''}.`,
    '',
    ...HOW_TO,
  ].join('\n');
};

const weeklyBody = (file) => {
  const issue = JSON.parse(readFileSync(file, 'utf8'));
  return [
    `Draft of **${issue.title}** (issue ${issue.number}), to appear at \`/weekly/${issue.slug}/\` and at the top of \`/weekly/\`.`,
    '',
    `> ${issue.intro}`,
    '',
    '### In the news',
    ...issue.news.map((n, i) => `${i + 1}. [${n.title.replace(/[[\]\\]/g, '\\$&')}](${n.url}) · ${n.source}${n.points ? ` · ${fmt(n.points)} points` : ''}`),
    '',
    '### Tools in the conversation',
    issue.tools.length ? issue.tools.map(nameOf).join(', ') : '_None_',
    '',
    `To change the title, intro or stories first, edit \`src/data/weekly/${issue.slug}.json\` on this branch, then approve.`,
    '',
    ...HOW_TO,
  ].join('\n');
};

if (kind === 'trends' && args[0]) writeFileSync(args[0], `${trendsBody()}\n`);
else if (kind === 'weekly' && args[1]) writeFileSync(args[1], `${weeklyBody(args[0])}\n`);
else {
  console.error('Usage: pr-body.mjs trends <out.md> | weekly <issue.json> <out.md>');
  process.exit(1);
}
