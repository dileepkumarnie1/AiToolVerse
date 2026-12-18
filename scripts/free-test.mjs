// Tests for D16: verified free-plan lists (src/lib/freeList.ts), with fixtures and the real catalog.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FREE_LIST_MIN, freeList, paidFrom } from '../src/lib/freeList.ts';
import { freeAnswer, freeRow, titleYear, wordCount } from '../src/lib/freeView.ts';

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (e) {
    process.exitCode = 1;
    console.error(`✗ ${name}\n  ${e.message}`);
  }
};

const on = '2026-12-18';
const offer = (access, extra = {}) => ({ access, billing: 'subscription', source: 'https://example.com/pricing', checkedAt: '2026-12-10', ...extra });
const plan = (name, amount, period = 'month', more = {}) => ({ name, amount, currency: 'USD', period, unit: 'person', ...more });
const tool = (slug, capabilities, o, popularity = 50, pricing = 'freemium') => ({ slug, capabilities, pricing, popularity, offer: o });

test('only current free or free-plan offers are listed; the rest are left out, never counted as free', () => {
  const tools = [
    tool('plan', ['writing'], offer('free-plan', { freeLimits: '10 docs a month' })),
    tool('free', ['writing'], offer('free'), 50, 'free'),
    tool('stale', ['writing'], offer('free-plan', { checkedAt: '2026-09-01' })),
    tool('trial', ['writing'], offer('trial', { trial: { days: 14 } }), 50, 'paid'),
    tool('credits', ['writing'], offer('credits'), 50, 'paid'),
    tool('paid', ['writing'], offer('paid'), 50, 'paid'),
    tool('unknown', ['writing'], offer('unknown')),
    tool('missing', ['writing'], undefined),
  ];
  const r = freeList(tools, ['writing'], on, { min: 1 });
  assert.equal(r.status, 'ok');
  assert.deepEqual(r.entries.map((e) => e.slug).sort(), ['free', 'plan']);
  const p = r.entries.find((e) => e.slug === 'plan');
  assert.equal(p.freeLimits, '10 docs a month');
  assert.equal(p.checkedAt, '2026-12-10');
  assert.equal(p.source, 'https://example.com/pricing');
});

test('order: main job, then stated limits, then newer check; popularity only breaks ties, then the name', () => {
  const tools = [
    tool('side-job', ['chat', 'writing'], offer('free-plan', { freeLimits: 'x' }), 99),
    tool('no-limits', ['writing'], offer('free-plan'), 99),
    tool('older', ['writing'], offer('free-plan', { freeLimits: 'x', checkedAt: '2026-12-01' }), 99),
    tool('b-tie', ['writing'], offer('free-plan', { freeLimits: 'x' }), 40),
    tool('a-tie', ['writing'], offer('free-plan', { freeLimits: 'x' }), 40),
    tool('popular', ['writing'], offer('free-plan', { freeLimits: 'x' }), 80),
  ];
  const r = freeList(tools, ['writing'], on, { min: 1 });
  assert.deepEqual(r.entries.map((e) => e.slug), ['popular', 'a-tie', 'b-tie', 'older', 'no-limits', 'side-job']);
  assert.equal(r.entries.at(-1).mainJob, false);
});

test('a category list takes only tools whose main job is in it', () => {
  const tools = [tool('main', ['image-gen'], offer('free')), tool('side', ['chat', 'image-gen'], offer('free'))];
  assert.deepEqual(freeList(tools, ['image-gen', 'image-edit'], on, { mainOnly: true, min: 1 }).entries.map((e) => e.slug), ['main']);
});

test('below the minimum the list says "not enough", with what it found', () => {
  const tools = [tool('one', ['writing'], offer('free'))];
  const r = freeList(tools, ['writing'], on);
  assert.equal(r.status, 'not-enough');
  assert.equal(r.min, FREE_LIST_MIN);
  assert.equal(r.entries.length, 1);
});

test('paid from: the cheapest current per-person plan, no regional, usage or team prices', () => {
  const o = offer('free-plan', { plans: [plan('Pro', 2000), plan('Year', 18000, 'year'), plan('IN', 500, 'month', { region: 'IN' }), plan('Team', 100, 'month', { unit: 'team' }), plan('API', 1, 'usage', { unit: 'usage' })] });
  assert.equal(paidFrom(o, on).name, 'Year');
  assert.equal(paidFrom({ ...o, checkedAt: '2026-01-01' }, on), undefined);
  const r = freeList([tool('t', ['writing'], o)], ['writing'], on, { min: 1 });
  assert.equal(r.entries[0].paidFrom.name, 'Year');
});

// The real catalog: every listed tool really has a current free offer, and the lists hold together.
const dir = new URL('../src/data/tools/', import.meta.url);
const real = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const taxonomy = JSON.parse(readFileSync(new URL('../src/data/taxonomy.json', import.meta.url), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
test('real catalog: lists only hold current free offers, and some capabilities reach the minimum', () => {
  let ok = 0;
  for (const c of taxonomy.capabilities) {
    const r = freeList(real, [c.id], today);
    for (const e of r.entries) {
      const t = real.find((x) => x.slug === e.slug);
      assert.ok(['free', 'free-plan'].includes(t.offer.access), e.slug);
      assert.notEqual(t.pricing, 'paid', `${e.slug} is listed free but its catalog label is paid`);
    }
    if (r.status === 'ok') ok++;
  }
  assert.ok(ok > 0, 'no capability has enough verified free tools');
  console.log(`  ${ok} of ${taxonomy.capabilities.length} capabilities have at least ${FREE_LIST_MIN} verified free tools`);
});

// U16 wording.
const entry = (over = {}) => ({ slug: 'x', access: 'free-plan', mainJob: true, checkedAt: '2026-12-01', source: 'https://x.example/pricing', ...over });
test('U16 rows: limits and paid price are worded, nothing missing is called free', () => {
  assert.equal(freeRow(entry()).limits, 'Free plan, limits not stated');
  assert.equal(freeRow(entry({ access: 'free' })).limits, 'Free tool, no limits stated');
  assert.equal(freeRow(entry({ freeLimits: '10 exports a month' })).limits, '10 exports a month');
  assert.equal(freeRow(entry()).paid, 'No paid plan checked');
  const plan = { name: 'Pro', amount: 1200, currency: 'USD', period: 'month', unit: 'person', annualCommitment: true };
  assert.equal(freeRow(entry({ paidFrom: plan })).paid, 'From $12/month (billed yearly)');
  assert.equal(freeRow(entry({ paidFrom: { ...plan, amount: 9900, period: 'year', annualCommitment: false } })).paid, 'From $99/year');
});
test('U16 answer: 40 to 60 words for short and long jobs and names', () => {
  const cases = [
    ['chat', ['A', 'B', 'C', 'D', 'E']],
    ['image generation and editing tools for teams', ['Adobe Firefly Image Model', 'Microsoft Designer Studio', 'Leonardo AI Canvas Pro', 'D', 'E']],
  ];
  for (const [job, names] of cases) {
    for (const main of [true, false]) {
      const text = freeAnswer(job, names, names.map(() => entry({ mainJob: main })));
      const n = wordCount(text);
      assert.ok(n >= 40 && n <= 60, `${n} words: ${text}`);
      assert.ok(text.startsWith(`${names.length} AI tools for ${job}`));
    }
  }
});
test('U16 title year: only while every check is from one year', () => {
  assert.equal(titleYear([entry(), entry({ checkedAt: '2026-11-02' })]), 2026);
  assert.equal(titleYear([entry(), entry({ checkedAt: '2025-12-30' })]), undefined);
});
test('U16 real catalog: every free page answer is 40 to 60 words', () => {
  const label = (s) => s.replace(/\b([A-Z])([a-z]|-(?=[a-z]))/g, (_, a, b) => a.toLowerCase() + b);
  for (const c of taxonomy.capabilities) {
    const r = freeList(real, [c.id], today);
    if (r.status !== 'ok') continue;
    const names = r.entries.map((e) => real.find((t) => t.slug === e.slug).name);
    const n = wordCount(freeAnswer(label(c.label), names, r.entries));
    assert.ok(n >= 40 && n <= 60, `${c.id}: ${n} words`);
  }
});

console.log(`${passed} free-list tests passed${process.exitCode ? ' (with failures)' : ''}`);
