// Tests for D08: the catalog feed (src/lib/feed.ts) and the editorial test template (scripts/lib/editorial.mjs).
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:feed`.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { BULK_DAY, buildFeed, FEED_LIMIT, feedRss, importDate } from '../src/lib/feed.ts';
import { editorialTestSchema } from './lib/editorial.mjs';
import { countBySource, describeChange, describeEvent, groupByDay } from '../src/lib/changesView.ts';

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error(`✗ ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
};

const TODAY = '2026-12-16';
const change = (over = {}) => ({ id: 'otter:pricing@2026-12-10', slug: 'otter', field: 'pricing', type: 'access', from: 'paid', to: 'freemium', date: '2026-12-10', source: 'https://otter.ai/pricing', notify: true, reviewed: true, ...over });
const input = (over = {}) => ({
  tools: [
    { slug: 'old', name: 'Old', addedAt: '2026-01-01' },
    { slug: 'otter', name: 'Otter', addedAt: '2026-01-01' },
    { slug: 'newer', name: 'Newer', addedAt: '2026-12-14' },
    { slug: 'newest', name: 'Newest', addedAt: '2026-12-15' },
  ],
  changes: [change()],
  removed: { gone: { name: 'Gone', replacement: 'otter', removedAt: '2026-12-12', reason: 'Shut down.' } },
  weekly: [{ slug: '2026-12-13', date: '2026-12-13', title: 'This week in AI: 13 December 2026' }],
  importedOn: '2026-01-01',
  ...over,
});

test('newest first, with a repeatable order', () => {
  const a = buildFeed(input(), { today: TODAY });
  assert.deepEqual(a.map((e) => e.id), ['added:newest@2026-12-15', 'added:newer@2026-12-14', 'weekly:2026-12-13', 'removed:gone@2026-12-12', 'change:otter:pricing@2026-12-10']);
  const shuffled = input();
  shuffled.tools.reverse();
  assert.deepEqual(buildFeed(shuffled, { today: TODAY }), a);
});

test('same-day events order by source, then id', () => {
  const i = input({ changes: [change({ id: 'newer:x@2026-12-14', slug: 'newer', date: '2026-12-14' })] });
  const day = buildFeed(i, { today: TODAY }).filter((e) => e.date === '2026-12-14').map((e) => e.source);
  assert.deepEqual(day, ['verified-change', 'catalog-added']);
});

test('the starting catalog is not news', () => {
  assert.equal(importDate(input().tools), '2026-01-01');
  assert.ok(!buildFeed(input(), { today: TODAY }).some((e) => e.id.startsWith('added:old')));
});

test('a bulk import day is one summary event', () => {
  const many = Array.from({ length: BULK_DAY + 1 }, (_, i) => ({ slug: `bulk-${i}`, name: `Bulk ${i}`, addedAt: '2026-12-04' }));
  const few = Array.from({ length: BULK_DAY }, (_, i) => ({ slug: `few-${i}`, name: `Few ${i}`, addedAt: '2026-12-05' }));
  const f = buildFeed(input({ tools: [...input().tools, ...many, ...few] }), { today: TODAY });
  const bulk = f.filter((e) => e.date === '2026-12-04');
  assert.deepEqual(bulk, [{ id: 'imported@2026-12-04', source: 'catalog-added', date: '2026-12-04', name: `${BULK_DAY + 1} tools`, path: '/tools/', count: BULK_DAY + 1 }]);
  assert.equal(f.filter((e) => e.date === '2026-12-05').length, BULK_DAY);
});

test('days and limit bound the feed; FEED_LIMIT is the ceiling', () => {
  assert.deepEqual(buildFeed(input(), { today: TODAY, days: 3 }).map((e) => e.date), ['2026-12-15', '2026-12-14']);
  assert.equal(buildFeed(input(), { today: TODAY, limit: 2 }).length, 2);
  const lots = Array.from({ length: 150 }, (_, i) => ({ slug: `w${i}`, date: '2026-12-01', title: `W${i}` }));
  assert.equal(buildFeed(input({ weekly: lots }), { today: TODAY, limit: 1000 }).length, FEED_LIMIT);
});

test('no future dates and no malformed dates', () => {
  const f = buildFeed(input({ weekly: [{ slug: 'next', date: '2026-12-20', title: 'Next' }, { slug: 'bad', date: '13/12/2026', title: 'Bad' }] }), { today: TODAY });
  assert.ok(!f.some((e) => e.id === 'weekly:next' || e.id === 'weekly:bad'));
});

test('unreviewed and correction records stay out', () => {
  const f = buildFeed(input({ changes: [change({ reviewed: false }), change({ id: 'otter:x@2026-12-11', notify: false })] }), { today: TODAY });
  assert.ok(!f.some((e) => e.source === 'verified-change'));
});

test('changes carry their attribution', () => {
  const e = buildFeed(input(), { today: TODAY }).find((x) => x.source === 'verified-change');
  assert.deepEqual(e.change, { field: 'pricing', type: 'access', from: 'paid', to: 'freemium', source: 'https://otter.ai/pricing' });
  assert.equal(e.path, '/tools/otter/');
});

test('a deleted slug never gets a link; its removal points to the replacement', () => {
  const i = input({ changes: [change({ id: 'gone:status@2026-12-12', slug: 'gone', field: 'status', type: 'status', from: 'listed', to: 'removed', date: '2026-12-12' })] });
  const f = buildFeed(i, { today: TODAY });
  assert.ok(f.every((e) => !e.path.includes('/tools/gone/')));
  const r = f.find((e) => e.source === 'health-removal');
  assert.equal(r.path, '/tools/otter/');
  assert.deepEqual(r.removal, { reason: 'Shut down.', replacement: 'otter' });
  assert.equal(f.filter((e) => e.name === 'Gone').length, 1, 'a removal is told once');
  // A replacement that has itself gone is dropped, not linked.
  const lost = buildFeed(input({ removed: { gone: { name: 'Gone', replacement: 'missing', removedAt: '2026-12-12' } } }), { today: TODAY });
  assert.equal(lost.find((e) => e.source === 'health-removal').path, '/tools/');
});

test('weekly issues are marked as attention, not picks', () => {
  const xml = feedRss(buildFeed(input(), { today: TODAY }), 'https://aitoolverse.ai');
  assert.match(xml, /<category>weekly-issue<\/category>/);
  assert.match(xml, /Ranked by attention, not quality/);
  assert.ok(!/popular/i.test(xml), 'no popularity claim');
});

test('RSS is well-formed text with stable guids and escaped values', () => {
  const xml = feedRss(buildFeed(input({ tools: [...input().tools, { slug: 'amp', name: 'A & B <x>', addedAt: '2026-12-15' }] }), { today: TODAY }), 'https://aitoolverse.ai');
  assert.match(xml, /<guid isPermaLink="false">added:amp@2026-12-15<\/guid>/);
  assert.match(xml, /A &amp; B &lt;x&gt;/);
  assert.ok(!/<x>/.test(xml));
  assert.equal((xml.match(/<item>/g) ?? []).length, (xml.match(/<\/item>/g) ?? []).length);
});

test('real catalog: every event links to a live page and ids are unique', () => {
  const dir = new URL('../src/data/tools/', import.meta.url);
  const tools = readdirSync(dir).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
  const listed = new Set(tools.map((t) => t.slug));
  const wdir = new URL('../src/data/weekly/', import.meta.url);
  const weekly = readdirSync(wdir).map((f) => JSON.parse(readFileSync(new URL(f, wdir), 'utf8')));
  const f = buildFeed(
    {
      tools: tools.map((t) => ({ slug: t.slug, name: t.name, addedAt: t.addedAt })),
      changes: JSON.parse(readFileSync(new URL('../src/data/changes.json', import.meta.url), 'utf8')),
      removed: JSON.parse(readFileSync(new URL('../src/data/removed-tools.json', import.meta.url), 'utf8')),
      weekly,
      importedOn: importDate(tools),
    },
    { today: TODAY },
  );
  assert.ok(f.length > 0);
  assert.equal(new Set(f.map((e) => e.id)).size, f.length);
  for (const e of f) {
    const m = e.path.match(/^\/tools\/([^/]+)\/$/);
    if (m) assert.ok(listed.has(m[1]), `${e.id} links to ${e.path}`);
    else assert.ok(['/tools/', ...weekly.map((w) => `/weekly/${w.slug}/`)].includes(e.path), `${e.id} links to ${e.path}`);
  }
});

// ---------- editorial test template ----------

const run = (tool, over = {}) => ({ tool, plan: 'Free', version: 'Web app, 16 Dec 2026', date: '2026-12-16', settings: 'Default settings, English', minutes: 12, cost: { amount: 0, currency: 'USD' }, notes: 'Summary covered all five agenda items.', ...over });
const draft = {
  slug: 'meeting-notes-weekly-standup',
  title: 'Meeting notes from one weekly stand-up',
  capability: 'meeting-notes',
  task: 'Write notes and action items from a 20-minute team stand-up.',
  brief: 'Summarise this meeting in five bullet points and list every action item with its owner.',
  input: { origin: 'original', description: 'A scripted 20-minute stand-up we recorded ourselves with three volunteers.' },
  rubric: [{ id: 'actions', criterion: 'Action items found', scale: 'Count found of 6' }],
  runs: [run('otter-ai'), run('fireflies-ai', { scores: { actions: 5 } })],
  limitations: 'One meeting, one language, free plans only, one tester.',
  displayRights: 'Our own recording and our own screenshots of each tool.',
  evidence: 'https://example.com/evidence/meeting-notes',
};

test('a complete draft passes; sign-off needs both name and date', () => {
  assert.ok(editorialTestSchema.safeParse(draft).success);
  assert.ok(!editorialTestSchema.safeParse({ ...draft, reviewedBy: 'A. Reviewer' }).success);
  assert.ok(editorialTestSchema.safeParse({ ...draft, reviewedBy: 'A. Reviewer', reviewedAt: '2026-12-16' }).success);
});

test('the template refuses missing evidence, unknown rubric scores, repeats and unlicensed input', () => {
  const bad = (over) => !editorialTestSchema.safeParse({ ...draft, ...over }).success;
  assert.ok(bad({ evidence: undefined }));
  assert.ok(bad({ runs: [run('otter-ai'), run('fireflies-ai', { scores: { speed: 9 } })] }));
  assert.ok(bad({ runs: [run('otter-ai'), run('otter-ai')] }));
  assert.ok(bad({ runs: [run('otter-ai')] }), 'a test compares at least two tools');
  assert.ok(bad({ input: { origin: 'licensed', description: 'A stock recording from a library.' } }));
  assert.ok(bad({ runs: [run('otter-ai', { cost: { amount: 9.5, currency: 'USD' } }), run('fireflies-ai')] }));
  assert.ok(bad({ runs: [run('otter-ai', { plan: undefined }), run('fireflies-ai')] }), 'the plan is required');
  assert.ok(bad({ limitations: undefined }));
});

// U09a: the /changes/ page words.
test('changes view: plan prices keep their own currency', () => {
  const field = 'offer.plans[Premium (India)|month|INR|IN]';
  assert.equal(describeChange({ field, type: 'plan', from: null, to: 39884 }), 'New plan: Premium (India), ₹398.84.');
  assert.equal(describeChange({ field, type: 'plan', from: 39884, to: 49900 }), 'Premium (India): ₹398.84 → ₹499.');
  assert.equal(describeChange({ field, type: 'plan', from: 39884, to: null }), 'Plan dropped: Premium (India).');
  assert.equal(describeChange({ field: 'offer.plans[Pro|month|USD]', type: 'plan', from: 2000, to: 0 }), 'Pro: $20 → free.');
  assert.equal(describeChange({ field: 'pricing', type: 'access', from: 'paid', to: 'freemium' }), 'Pricing: paid → freemium.');
  assert.equal(describeChange({ field: 'facts.trainsOnUserData', type: 'fact', from: true, to: false }), 'Trains on user data: yes → no.');
});

test('changes view: weekly issues say they are attention, removals name the replacement', () => {
  const names = new Map([['otter', 'Otter']]);
  const feed = buildFeed(input(), { today: TODAY });
  const weekly = feed.find((e) => e.source === 'weekly-issue');
  assert.match(describeEvent(weekly, names), /Hacker News.*not a recommendation/);
  const gone = feed.find((e) => e.source === 'health-removal');
  assert.equal(describeEvent(gone, names), 'Shut down. Try Otter instead.');
});

test('changes view: days keep the feed order and counts skip empty kinds', () => {
  const feed = buildFeed(input(), { today: TODAY });
  const days = groupByDay(feed);
  assert.deepEqual(days.map((d) => d.date), [...new Set(feed.map((e) => e.date))]);
  assert.equal(days.flatMap((d) => d.events).length, feed.length);
  const counts = countBySource(feed);
  assert.ok(counts.every((c) => c.count > 0));
  assert.equal(counts.reduce((n, c) => n + c.count, 0), feed.length);
  const bulk = [{ id: 'import:x', source: 'catalog-added', date: '2026-12-01', name: '50 tools', path: '/tools/', count: 50 }, ...feed];
  assert.equal(countBySource(bulk).find((c) => c.source === 'catalog-added').count, counts.find((c) => c.source === 'catalog-added').count + 50);
});

console.log(`${passed} feed and editorial tests passed${process.exitCode ? ' (with failures)' : ''}`);
