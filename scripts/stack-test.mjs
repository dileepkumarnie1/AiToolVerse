// Tests for U08b: the stack view (src/lib/stackView.ts) on top of costs.ts.
import assert from 'node:assert/strict';
import { cheaperCandidates, cheaperOption, listNames, planKey, readPrivate, renewalsSoon, stackLine, summarize } from '../src/lib/stackView.ts';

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

const TODAY = '2026-12-23';
const offer = (plans, access = 'free-plan', checkedAt = '2026-12-01') => ({ access, billing: 'subscription', plans, source: 'https://example.com', checkedAt });
const plan = (name, amount, extra = {}) => ({ name, amount, currency: 'USD', period: 'month', unit: 'person', ...extra });
const chat = { slug: 'chat', capabilities: ['chat-assistant', 'writing'], pricing: 'freemium', offer: offer([plan('Free', 0), plan('Plus', 2000), plan('Plus', 199900, { currency: 'INR', region: 'IN' })]) };
const cheap = { slug: 'cheap', capabilities: ['chat-assistant'], pricing: 'freemium', offer: offer([plan('Free', 0), plan('Pro', 800)]) };
const other = { slug: 'other', capabilities: ['image-generation'], pricing: 'paid', offer: offer([plan('Basic', 500)], 'paid') };
const free = { slug: 'free', capabilities: ['notes-knowledge'], pricing: 'free', offer: offer([], 'free') };
const stale = { slug: 'stale', capabilities: ['writing'], pricing: 'paid', offer: offer([plan('Pro', 1000)], 'paid', '2026-01-01') };
const tools = new Map([chat, cheap, other, free, stale].map((t) => [t.slug, t]));
const plus = planKey(chat.offer.plans[1]);

test('no plan chosen is never free; a free-only tool needs no plan; a stale offer has no price', () => {
  assert.equal(stackLine('chat', chat, undefined, TODAY).missing, 'choose-plan');
  assert.equal(stackLine('free', free, undefined, TODAY).charge.kind, 'free');
  assert.equal(stackLine('stale', stale, undefined, TODAY).missing, 'no-price');
  assert.equal(stackLine('gone', undefined, undefined, TODAY).missing, 'no-price');
});

test('the chosen plan, by currency and region, times seats', () => {
  const l = stackLine('chat', chat, { plan: plus, seats: 3 }, TODAY);
  assert.equal(l.charge.kind, 'recurring');
  assert.equal(l.charge.perCycle, 6000);
  assert.equal(l.charge.currency, 'USD');
  const india = stackLine('chat', chat, { plan: planKey(chat.offer.plans[2]) }, TODAY);
  assert.equal(india.charge.currency, 'INR', 'the two "Plus" plans are told apart');
});

test('the visitor’s own figure replaces the listed price', () => {
  const l = stackLine('chat', chat, { plan: plus, actual: { amount: 15000, currency: 'EUR', period: 'year' } }, TODAY);
  assert.equal(l.own, true);
  assert.deepEqual([l.charge.currency, l.charge.yearly], ['EUR', 15000]);
});

test('totals stay per currency and say what is missing', () => {
  const s = summarize(['chat', 'other', 'free', 'stale'], tools, { chat: { plan: plus }, other: { plan: planKey(other.offer.plans[0]) } }, TODAY);
  assert.deepEqual(s.totals.byCurrency.map((t) => [t.currency, t.monthly, t.yearly]), [['USD', 2500, 30000]]);
  assert.equal(s.totals.free, 1);
  assert.deepEqual(s.missing['no-price'], ['stale']);
  const s2 = summarize(['chat', 'cheap'], tools, { chat: { plan: planKey(chat.offer.plans[2]) }, cheap: { plan: planKey(cheap.offer.plans[1]) } }, TODAY);
  assert.deepEqual(s2.totals.byCurrency.map((t) => t.currency), ['INR', 'USD'], 'never added together');
  assert.deepEqual(s2.overlaps, [{ capability: 'chat-assistant', slugs: ['chat', 'cheap'] }]);
});

test('private details: bad parts dropped one by one; tools no longer in the stack dropped', () => {
  const d = readPrivate(
    {
      chat: { plan: plus, seats: 2, startedOn: '2026-02-30x', actual: { amount: 1.5, currency: 'USD', period: 'month' } },
      cheap: { seats: 0 },
      gone: { seats: 2 },
    },
    ['chat', 'cheap'],
  );
  assert.deepEqual(d, { chat: { plan: plus, seats: 2 } });
  assert.deepEqual(readPrivate('junk', ['chat']), {});
});

test('renewals: from the start date, month-end safe, only in the next 30 days', () => {
  const s = summarize(['chat', 'other'], tools, { chat: { plan: plus, startedOn: '2026-01-31' }, other: { plan: planKey(other.offer.plans[0]), startedOn: '2026-12-01' } }, TODAY);
  const r = renewalsSoon(s.lines, { chat: { startedOn: '2026-01-31' }, other: { startedOn: '2026-12-01' } }, TODAY);
  assert.deepEqual(r.map((x) => [x.slug, x.on]), [['chat', '2026-12-31'], ['other', '2027-01-01']]);
  assert.deepEqual(renewalsSoon(s.lines, { chat: { startedOn: '2027-03-01' } }, TODAY), [], 'a future start has no renewal yet');
});

test('a cheaper option: same currency, covers the main job, never against a regional plan or the visitor’s own figure', () => {
  const l = stackLine('chat', chat, { plan: plus }, TODAY);
  const c = cheaperOption(l, chat, [cheap, other, chat], TODAY);
  assert.deepEqual(c && [c.slug, c.yearly, c.currency], ['cheap', 14400, 'USD']);
  assert.equal(cheaperOption(stackLine('chat', chat, { plan: plus, seats: 2 }, TODAY), chat, [cheap], TODAY, 2).yearly, 28800);
  assert.equal(cheaperOption(stackLine('chat', chat, { plan: planKey(chat.offer.plans[2]) }, TODAY), chat, [cheap], TODAY), null);
  assert.equal(cheaperOption(stackLine('chat', chat, { plan: plus, actual: { amount: 100, currency: 'USD', period: 'month' } }, TODAY), chat, [cheap], TODAY), null);
  assert.equal(cheaperOption(l, chat, [other], TODAY), null, 'not listed for the main job');
});

test('candidates to load: main job, same currency, lower checked price, most popular first', () => {
  const l = stackLine('chat', chat, { plan: plus }, TODAY);
  const index = [
    { slug: 'cheap', capabilities: ['chat-assistant'], popularity: 50, facets: { prices: [[800, 'USD', 'month']], checked: '2026-12-01' } },
    { slug: 'pricier', capabilities: ['chat-assistant'], popularity: 90, facets: { prices: [[3000, 'USD', 'month']], checked: '2026-12-01' } },
    { slug: 'yearly', capabilities: ['chat-assistant'], popularity: 70, facets: { prices: [[12000, 'USD', 'year']], checked: '2026-12-01' } },
    { slug: 'euro', capabilities: ['chat-assistant'], popularity: 99, facets: { prices: [[500, 'EUR', 'month']], checked: '2026-12-01' } },
    { slug: 'old', capabilities: ['chat-assistant'], popularity: 99, facets: { prices: [[500, 'USD', 'month']], checked: '2026-01-01' } },
    { slug: 'images', capabilities: ['image-generation'], popularity: 99, facets: { prices: [[500, 'USD', 'month']], checked: '2026-12-01' } },
  ];
  assert.deepEqual(cheaperCandidates(l, chat, index, TODAY), ['yearly', 'cheap']);
  assert.deepEqual(cheaperCandidates(stackLine('chat', chat, undefined, TODAY), chat, index, TODAY), [], 'no plan chosen, nothing to compare');
});

test('overlaps count main jobs only; names read as a list', () => {
  const writer = { slug: 'writer', capabilities: ['writing'], pricing: 'free', offer: offer([], 'free') };
  const map = new Map([chat, cheap, writer].map((t) => [t.slug, t]));
  assert.deepEqual(summarize(['chat', 'cheap', 'writer'], map, {}, TODAY).overlaps, [{ capability: 'chat-assistant', slugs: ['chat', 'cheap'] }], 'chat also lists writing, a side job');
  assert.equal(listNames(['A', 'B']), 'A and B');
  assert.equal(listNames(['A', 'B', 'C']), 'A, B and C');
});

console.log(`${passed} stack tests passed${process.exitCode ? ' (with failures)' : ''}`);
