// Tests for D06: costs and stacks (src/lib/costs.ts) and workflows (src/lib/workflow.ts).
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:costs`.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { addMonths, chargeFor, chargeOf, itemCharge, monthlyEquivalent, nextRenewal, overlaps, roundForDisplay, saving, stackAlternatives, stackTotals, totals, uniqueStack } from '../src/lib/costs.ts';
import { readFreeOnly, startCost, workflowCost, writeWorkflowAddress } from '../src/lib/workflowView.ts';
import { decodeWorkflow, encodeWorkflow, progressKey, resolveWorkflow, SHARE_VERSION, stepIds, validatePicks } from '../src/lib/workflow.ts';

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
const plan = (name, amount, extra = {}) => ({ name, amount, currency: 'USD', period: 'month', unit: 'person', ...extra });
const offer = (plans, extra = {}) => ({ source: 'https://example.com/pricing', checkedAt: '2026-12-14', access: 'free-plan', billing: 'subscription', plans, ...extra });

// ---------- charges ----------

test('annual vs monthly: committed monthly price is billed upfront for the year', () => {
  const m = chargeOf(plan('Pro', 2000));
  const a = chargeOf(plan('Pro yearly', 1600, { annualCommitment: true }));
  const y = chargeOf(plan('Pro year', 19200, { period: 'year' }));
  assert.deepEqual([m.period, m.perCycle, m.yearly, m.upfrontYearly], ['month', 2000, 24000, false]);
  assert.deepEqual([a.period, a.perCycle, a.yearly, a.upfrontYearly], ['year', 19200, 19200, true]);
  assert.deepEqual([y.period, y.perCycle, y.yearly], ['year', 19200, 19200]);
  assert.equal(monthlyEquivalent(y), 1600);
});

test('quantities multiply seats, not team plans; bad quantities are unknown', () => {
  assert.equal(chargeOf(plan('Seat', 1000), 3).perCycle, 3000);
  assert.equal(chargeOf(plan('Team', 5000, { unit: 'team' }), 3).perCycle, 5000);
  assert.equal(chargeOf(plan('Seat', 1000), 0).kind, 'unknown');
  assert.equal(chargeOf(plan('Seat', 1000), 1.5).kind, 'unknown');
});

test('usage-only and one-time charges never become subscriptions', () => {
  const u = chargeOf(plan('API', 2, { period: 'usage', unit: 'usage', usageUnit: '1K tokens' }));
  const o = chargeOf(plan('Lifetime', 9900, { period: 'once' }));
  assert.equal(u.kind, 'usage');
  assert.equal(o.kind, 'once');
  const t = totals([u, o]);
  assert.deepEqual(t.byCurrency[0], { currency: 'USD', monthly: 0, yearly: 0, dueAtStart: 9900, once: 9900, usageItems: 1 });
});

test('mixed currencies are grouped, never combined', () => {
  const t = totals([chargeOf(plan('A', 2000)), chargeOf(plan('B', 39900, { currency: 'INR' })), chargeOf(plan('C', 1000))]);
  assert.deepEqual(t.byCurrency.map((c) => [c.currency, c.monthly]), [['INR', 39900], ['USD', 3000]]);
});

test('missing plans and stale offers are counted as missing, never free', () => {
  const o = offer([plan('Pro', 2000)]);
  const c = [
    chargeFor(undefined, 'Pro', 1, TODAY),
    chargeFor(o, undefined, 1, TODAY),
    chargeFor(o, 'Gone', 1, TODAY),
    chargeFor({ ...o, checkedAt: '2026-09-01' }, 'Pro', 1, TODAY),
    chargeFor(o, 'Pro', 1, TODAY),
  ];
  assert.deepEqual(c.slice(0, 4).map((x) => x.why), ['no-offer', 'no-plan', 'plan-not-found', 'stale']);
  const t = totals(c);
  assert.equal(t.missing, 4);
  assert.equal(t.free, 0);
  assert.equal(t.byCurrency[0].monthly, 2000);
  assert.equal(chargeFor(offer([], { access: 'free' }), undefined, 1, TODAY).kind, 'free');
});

test('exact minor units; rounding only for display', () => {
  const c = chargeOf(plan('Odd', 1000, { period: 'year' }));
  assert.equal(monthlyEquivalent(c), 1000 / 12);
  assert.equal(roundForDisplay(monthlyEquivalent(c)), 83);
  assert.equal(roundForDisplay(-2.5), -3);
  assert.equal(totals([c, c, c]).byCurrency[0].yearly, 3000);
});

// ---------- renewals ----------

test('month-end renewals clamp and keep the start day', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonths('2028-01-31', 1), '2028-02-29');
  assert.equal(addMonths('2026-01-31', 2), '2026-03-31');
  assert.equal(addMonths('2026-12-15', 1), '2027-01-15');
  assert.equal(nextRenewal('2026-01-31', 'month', '2026-02-27'), '2026-02-28');
  assert.equal(nextRenewal('2026-01-31', 'month', '2026-03-01'), '2026-03-31');
  assert.equal(nextRenewal('2024-02-29', 'year', '2026-12-16'), '2027-02-28');
  assert.equal(nextRenewal('2026-12-16', 'month', '2026-12-16'), '2027-01-16');
});

// ---------- savings ----------

test('savings need the same currency, region, unit, usage unit and coverage', () => {
  const a = plan('A', 2000);
  const ok = saving(a, plan('B', 1500), ['meeting-notes'], ['meeting-notes', 'transcription']);
  assert.deepEqual(ok, { status: 'saving', currency: 'USD', yearly: 6000 });
  assert.equal(saving(a, plan('B', 1500, { currency: 'EUR' }), [], []).why, 'currency');
  assert.equal(saving(a, plan('B', 1500, { region: 'IN' }), [], []).why, 'region');
  assert.equal(saving(a, plan('B', 1500, { unit: 'team' }), [], []).why, 'unit');
  assert.equal(saving(a, plan('B', 1500), ['sales-crm'], ['meeting-notes']).why, 'coverage');
  assert.equal(saving(a, plan('B', 9900, { period: 'once' }), [], []).why, 'not-recurring');
  assert.equal(saving(a, plan('B', 2400, { annualCommitment: true }), [], []).yearly, 24000 - 28800, 'a higher cost is a negative saving');
});

// ---------- stacks ----------

const tools = new Map([
  ['otter', { slug: 'otter', capabilities: ['meeting-notes', 'transcription'], pricing: 'freemium', offer: offer([plan('Pro', 1667)]) }],
  ['fireflies', { slug: 'fireflies', capabilities: ['meeting-notes', 'transcription', 'sales-crm'], pricing: 'freemium', offer: offer([plan('Pro', 1800)]), openSource: false }],
  ['whisper', { slug: 'whisper', capabilities: ['transcription'], pricing: 'free', openSource: true, platforms: ['macos', 'windows'] }],
  ['paidnotes', { slug: 'paidnotes', capabilities: ['meeting-notes', 'transcription'], pricing: 'paid' }],
]);

test('repeated tools in a stack count once and are reported', () => {
  const items = [{ slug: 'otter', plan: 'Pro' }, { slug: 'fireflies', plan: 'Pro' }, { slug: 'otter', plan: 'Pro' }];
  assert.deepEqual(uniqueStack(items).repeated, ['otter']);
  const t = stackTotals(items, tools, TODAY);
  assert.equal(t.byCurrency[0].monthly, 1667 + 1800);
  assert.deepEqual(t.repeated, ['otter']);
});

test('a private actual cost overrides the listed plan in the owner\'s totals', () => {
  const t = stackTotals([{ slug: 'otter', plan: 'Pro', actual: { amount: 900, currency: 'EUR', period: 'month' } }], tools, TODAY);
  assert.deepEqual(t.byCurrency.map((c) => [c.currency, c.monthly]), [['EUR', 900]]);
  assert.equal(itemCharge({ slug: 'nope' }, undefined, TODAY).kind, 'unknown');
});

test('overlaps are capabilities shared by two or more tools', () => {
  const o = overlaps([{ slug: 'otter' }, { slug: 'fireflies' }, { slug: 'whisper' }], tools);
  assert.deepEqual(o, [
    { capability: 'meeting-notes', slugs: ['otter', 'fireflies'] },
    { capability: 'transcription', slugs: ['otter', 'fireflies', 'whisper'] },
  ]);
});

test('alternatives must cover required capabilities and meet known constraints', () => {
  const cur = tools.get('fireflies');
  const all = [...tools.values()];
  const alts = stackAlternatives(cur, ['meeting-notes'], { freeToStart: true }, all);
  assert.deepEqual(alts.map((a) => a.slug), ['otter']);
  assert.deepEqual(alts[0].losses, ['sales-crm']);
  const os = stackAlternatives(tools.get('otter'), ['transcription'], { openSource: true, platforms: ['macos'] }, all);
  assert.deepEqual(os.map((a) => [a.slug, a.unknowns]), [['whisper', []], ['paidnotes', ['open-source', 'platforms']]]);
  assert.deepEqual(stackAlternatives(tools.get('otter'), ['transcription'], { platforms: ['linux'] }, [tools.get('whisper')]), []);
});

// ---------- workflows ----------

const pipeline = {
  slug: 'demo',
  steps: [
    { title: 'Script', description: '', capability: 'chat-assistant', tools: ['chatgpt', 'claude'] },
    { title: 'Voice', description: '', capability: 'voice-tts', tools: ['elevenlabs', 'murf'] },
    { title: 'Polish', description: '', capability: 'chat-assistant', tools: ['chatgpt'] },
  ],
};
const wtools = new Map(
  [
    ['chatgpt', ['chat-assistant'], 'freemium'],
    ['claude', ['chat-assistant'], 'freemium'],
    ['gemini', ['chat-assistant'], 'freemium'],
    ['elevenlabs', ['voice-tts'], 'freemium'],
    ['murf', ['voice-tts'], 'paid'],
    ['paidvoice', ['voice-tts'], 'paid'],
    ['writer', ['writing'], 'free'],
  ].map(([slug, capabilities, pricing]) => [slug, { slug, capabilities, pricing }]),
);
const alts = [['gemini', 'writer'], ['paidvoice'], ['claude']];

test('step ids are stable and repeats are numbered; progress keys stay index-based', () => {
  assert.deepEqual(stepIds(pipeline), ['chat-assistant', 'voice-tts', 'chat-assistant-2']);
  assert.equal(progressKey('demo', 2), 'demo:2');
});

test('picks are validated against the step\'s tools, alternatives and capability', () => {
  const v = validatePicks(pipeline, { 'chat-assistant': 'gemini', 'voice-tts': 'chatgpt', 'chat-assistant-2': 'writer', old: 'claude', 'voice-tts-9': 'murf' }, wtools, alts);
  assert.deepEqual(v.picks, { 'chat-assistant': 'gemini' });
  const why = Object.fromEntries(v.dropped.map((d) => [d.stepId, d.why]));
  assert.deepEqual(why, { 'voice-tts': 'not-offered', 'chat-assistant-2': 'not-offered', old: 'removed-step', 'voice-tts-9': 'removed-step' });
  // Listed as an alternative but not tagged with the step's capability.
  assert.equal(validatePicks(pipeline, { 'chat-assistant': 'writer' }, wtools, alts).dropped[0].why, 'missing-capability');
  assert.equal(validatePicks(pipeline, { 'chat-assistant': 'ghost' }, wtools, alts).dropped[0].why, 'unknown-tool');
  assert.equal(validatePicks(pipeline, { 'chat-assistant': 'chatgpt' }, wtools, alts).dropped[0].why, 'default');
});

test('removed picks and changed steps: a pick never moves to another step', () => {
  const changed = { ...pipeline, steps: [pipeline.steps[1], pipeline.steps[0]] };
  const v = validatePicks(changed, { 'chat-assistant': 'claude', 'voice-tts': 'murf' }, wtools, [alts[1], alts[0]]);
  assert.deepEqual(v.picks, { 'chat-assistant': 'claude', 'voice-tts': 'murf' });
  const r = resolveWorkflow(changed, v.picks, wtools, [alts[1], alts[0]]);
  assert.deepEqual(r.steps.map((s) => s.slug), ['murf', 'claude']);
  const gone = { ...pipeline, steps: [pipeline.steps[0]] };
  assert.equal(validatePicks(gone, { 'voice-tts': 'murf' }, wtools, [alts[0]]).dropped[0].why, 'removed-step');
});

test('repeated subscriptions across steps are listed once', () => {
  const r = resolveWorkflow(pipeline, {}, wtools, alts);
  assert.deepEqual(r.tools, [
    { slug: 'chatgpt', steps: ['chat-assistant', 'chat-assistant-2'] },
    { slug: 'elevenlabs', steps: ['voice-tts'] },
  ]);
  assert.equal(r.complete, true);
});

test('free-only: a paid default swaps to a free tool; a paid pick fails visibly', () => {
  const p = { ...pipeline, steps: [pipeline.steps[0], { ...pipeline.steps[1], tools: ['murf', 'elevenlabs'] }] };
  const r = resolveWorkflow(p, {}, wtools, [alts[0], alts[1]], { freeOnly: true });
  assert.deepEqual(r.steps[1], { stepId: 'voice-tts', index: 1, status: 'free-swap', slug: 'elevenlabs', instead: 'murf' });
  assert.equal(r.complete, true);
  const picked = resolveWorkflow(p, { 'voice-tts': 'paidvoice' }, wtools, [alts[0], alts[1]], { freeOnly: true });
  assert.deepEqual(picked.steps[1], { stepId: 'voice-tts', index: 1, status: 'pick-not-free', slug: 'paidvoice' });
  assert.equal(picked.complete, false);
  assert.ok(!picked.tools.some((t) => t.slug === 'paidvoice'), 'a paid pick is not counted in a free workflow');
});

test('an impossible free workflow fails at the unsupported step, with no paid substitute', () => {
  const p = { ...pipeline, steps: [pipeline.steps[0], { ...pipeline.steps[1], tools: ['murf'] }] };
  const r = resolveWorkflow(p, {}, wtools, [alts[0], ['paidvoice']], { freeOnly: true });
  assert.deepEqual(r.steps[1], { stepId: 'voice-tts', index: 1, status: 'no-free-option' });
  assert.equal(r.complete, false);
  assert.deepEqual(r.tools.map((t) => t.slug), ['chatgpt']);
});

test('share links round-trip validated public picks only', () => {
  const v = validatePicks(pipeline, { 'voice-tts': 'murf', 'chat-assistant': 'gemini', bogus: 'x' }, wtools, alts);
  const q = encodeWorkflow(v);
  assert.equal(q, `v=${SHARE_VERSION}&picks=chat-assistant:gemini,voice-tts:murf`);
  assert.deepEqual(decodeWorkflow(q), v.picks);
  assert.deepEqual(decodeWorkflow(`?${q}`), v.picks);
  assert.deepEqual(decodeWorkflow(new URLSearchParams(q)), v.picks);
  assert.equal(encodeWorkflow({ picks: {}, dropped: [] }), '');
});

test('share links refuse other versions, junk and repeats', () => {
  assert.deepEqual(decodeWorkflow('v=2&picks=voice-tts:murf'), {});
  assert.deepEqual(decodeWorkflow('picks=voice-tts:murf'), {});
  assert.deepEqual(decodeWorkflow('v=1&picks=Voice:murf,a:b:c,:x,y:,voice-tts:murf,voice-tts:other,constructor:x'), { 'voice-tts': 'murf', constructor: 'x' });
  assert.deepEqual(validatePicks(pipeline, decodeWorkflow('v=1&picks=constructor:x'), wtools, alts).picks, {});
});

test('no private cost can reach a public link', () => {
  // A stack item with private figures, passed through the share encoder by mistake, leaks nothing.
  const leaked = encodeWorkflow({ picks: { 'voice-tts': 'murf' }, dropped: [], actual: { amount: 900 }, startedOn: '2026-01-01' });
  assert.ok(!/900|2026|actual|EUR|USD/.test(leaked));
});

test('real pipelines: step ids are unique and every step\'s tools validate', () => {
  const pipelines = JSON.parse(readFileSync(new URL('../src/data/pipelines.json', import.meta.url), 'utf8'));
  const dir = new URL('../src/data/tools/', import.meta.url);
  const real = new Map(
    readdirSync(dir).map((f) => {
      const t = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
      return [t.slug, { slug: t.slug, capabilities: t.capabilities, pricing: t.pricing }];
    }),
  );
  for (const p of pipelines) {
    const ids = stepIds(p);
    assert.equal(new Set(ids).size, ids.length, p.slug);
    const picks = Object.fromEntries(p.steps.map((s, i) => [ids[i], s.tools.at(-1)]).filter(([, s], i) => s !== p.steps[i].tools[0]));
    const v = validatePicks(p, picks, real, p.steps.map(() => []));
    assert.deepEqual(v.dropped, [], `${p.slug}: a step's own tools are always valid picks`);
    resolveWorkflow(p, {}, real, p.steps.map(() => []), { freeOnly: true });
  }
});

// ---------- U07: start cost and address ----------

const D = '2026-12-10';
const on = '2026-12-18';
const offerOf = (access, plans = []) => ({ access, billing: 'subscription', plans, source: 'https://example.com/pricing', checkedAt: D });
const uplan = (name, amount, period = 'month', extra = {}) => ({ name, amount, currency: 'USD', period, unit: 'person', ...extra });

test('start cost: a free plan is free; else the cheapest per-person plan; else not checked', () => {
  assert.deepEqual(startCost({ pricing: 'freemium', offer: offerOf('free-plan', [uplan('Pro', 2000)]) }, on), { kind: 'free' });
  const paid = startCost({ pricing: 'paid', offer: offerOf('paid', [uplan('Pro', 3000), uplan('Yearly', 24000, 'year'), uplan('Team', 1000, 'month', { unit: 'team' })]) }, on);
  assert.equal(paid.kind, 'paid');
  assert.equal(paid.plan.name, 'Yearly', 'yearly $240 is $20 a month, cheaper than $30; a team price is not per person');
  // A trial is not free: the plan after it counts.
  assert.equal(startCost({ pricing: 'paid', offer: offerOf('trial', [uplan('Pro', 1500)]) }, on).kind, 'paid');
  // No offer, a stale offer, only usage or regional prices: not checked, never free.
  assert.equal(startCost({ pricing: 'free' }, on).kind, 'unchecked');
  assert.equal(startCost({ pricing: 'free', offer: { ...offerOf('free'), checkedAt: '2026-01-01' } }, on).kind, 'unchecked');
  assert.equal(startCost({ pricing: 'paid', offer: offerOf('paid', [uplan('API', 5, 'usage', { unit: 'usage' })]) }, on).kind, 'unchecked');
  assert.equal(startCost({ pricing: 'paid', offer: offerOf('paid', [uplan('IN', 49900, 'month', { region: 'IN', currency: 'INR' })]) }, on).kind, 'unchecked');
});

test('workflow cost counts each tool once and keeps currencies apart', () => {
  const tools = new Map([
    ['a', { pricing: 'paid', offer: offerOf('paid', [uplan('Pro', 2000)]) }],
    ['b', { pricing: 'freemium', offer: offerOf('free-plan') }],
    ['c', { pricing: 'paid', offer: offerOf('paid', [{ ...uplan('Pro', 1000), currency: 'EUR' }]) }],
    ['d', { pricing: 'paid' }],
  ]);
  const resolved = { steps: [], complete: true, tools: [{ slug: 'a', steps: ['x', 'y'] }, { slug: 'b', steps: ['z'] }, { slug: 'c', steps: ['w'] }, { slug: 'd', steps: ['v'] }] };
  const c = workflowCost(resolved, tools, on);
  assert.deepEqual(c.free, ['b']);
  assert.deepEqual(c.unchecked, ['d']);
  assert.deepEqual(c.byCurrency.map((t) => [t.currency, t.monthly]), [['EUR', 1000], ['USD', 2000]]);
});

test('workflow address: picks and free-only, other parameters kept, no progress', () => {
  const v = validatePicks(pipeline, { 'chat-assistant': 'claude', 'voice-tts': 'murf' }, wtools, alts);
  assert.equal(writeWorkflowAddress('?theme=light&picks=old&free=1', v, false), '?v=1&picks=chat-assistant%3Aclaude%2Cvoice-tts%3Amurf&theme=light');
  assert.equal(writeWorkflowAddress('', { picks: {}, dropped: [] }, true), '?free=1');
  assert.equal(writeWorkflowAddress('?free=1', { picks: {}, dropped: [] }, false), '');
  assert.deepEqual(decodeWorkflow(writeWorkflowAddress('', v, true)), v.picks);
  assert.equal(readFreeOnly('?v=1&free=1'), true);
  assert.equal(readFreeOnly('?free=yes'), false);
});

console.log(`${passed} cost and workflow tests passed${process.exitCode ? ' (with failures)' : ''}`);
