// Tests for D05: the comparison engine (src/lib/compare.ts) and the recommendation order (src/lib/match.ts).
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:compare`.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { compareTools, commonBasis } from '../src/lib/compare.ts';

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
const src = (checkedAt = '2026-12-14') => ({ source: 'https://example.com/pricing', checkedAt });
const plan = (name, amount, extra = {}) => ({ name, amount, currency: 'USD', period: 'month', unit: 'person', ...extra });
const tool = (slug, over = {}) => ({
  slug,
  name: slug,
  tagline: `${slug} tagline`,
  capabilities: ['meeting-notes', 'transcription'],
  category: 'productivity',
  pricing: 'freemium',
  skillLevel: 'beginner',
  popularity: 50,
  addedAt: '2026-01-01',
  url: `https://${slug}.example.com/`,
  pros: [],
  cons: [],
  openSource: false,
  pipelines: 0,
  alternatives: false,
  ...over,
});
const row = (m, key) => m.rows.find((r) => r.key === key);
const codes = (m, slug) => (m.choose[slug] ?? []).map((r) => r.code);

// Meeting tools: all list meeting notes; two of three list sales CRM.
const otter = tool('otter', { offer: { ...src(), access: 'free-plan', billing: 'subscription', plans: [plan('Pro', 1667), plan('Pro yearly', 10000, { period: 'year' })] } });
const fireflies = tool('fireflies', { capabilities: ['meeting-notes', 'transcription', 'sales-crm'], offer: { ...src(), access: 'free-plan', billing: 'subscription', plans: [plan('Pro', 1800)] } });
const fathom = tool('fathom', { capabilities: ['meeting-notes', 'transcription', 'sales-crm'], offer: { ...src(), access: 'free-plan', billing: 'subscription', plans: [plan('Premium', 2000)] } });

test('pair and custom give the same model for the same picks', () => {
  // Both routes call compareTools with the same entries; the model must not depend on anything else.
  const a = compareTools([otter, fireflies], { today: TODAY });
  const b = compareTools([structuredClone(otter), structuredClone(fireflies)], { today: TODAY });
  assert.deepEqual(a, b);
});

test('three meeting tools: a capability two of three share is in the matrix', () => {
  const m = compareTools([otter, fireflies, fathom], { today: TODAY });
  const crm = m.matrix.find((x) => x.capability === 'sales-crm');
  assert.deepEqual(crm.listed, ['fireflies', 'fathom']);
  assert.deepEqual(crm.notListed, ['otter']);
  // Not listed is not "no": two tools share it, so it is no tool's only capability.
  assert.ok(!codes(m, 'fireflies').includes('listed-capability'));
  assert.equal(m.matrix[0].listed.length, 3, 'capabilities shared by all come first');
});

test('lowest cost is marked only on an equal basis, with the evidence', () => {
  const m = compareTools([otter, fireflies, fathom], { today: TODAY });
  const cost = row(m, 'cost');
  assert.equal(cost.unit, 'USD/month per person');
  assert.deepEqual(cost.best, ['otter']);
  const r = m.choose.otter.find((x) => x.code === 'lowest-cost');
  assert.equal(r.params.amount, 1667);
  assert.equal(r.evidence.kind, 'source');
  assert.ok(r.evidence.current);
  assert.ok(m.drawbacks.fathom.some((x) => x.code === 'higher-cost'));
});

test('tied lowest prices mark every tied tool', () => {
  const twin = tool('twin', { offer: { ...otter.offer, plans: [plan('Pro', 1667)] } });
  const m = compareTools([otter, twin, fathom], { today: TODAY });
  assert.deepEqual(row(m, 'cost').best, ['otter', 'twin']);
  assert.equal(m.choose.otter.find((x) => x.code === 'lowest-cost').params.tied, 1);
});

test('all-equal rows are ties, not a best value', () => {
  const twin = tool('twin', { offer: otter.offer });
  const m = compareTools([otter, twin], { today: TODAY });
  assert.equal(row(m, 'cost').status, 'same');
  assert.equal(row(m, 'cost').best, undefined);
  assert.ok(m.ties.includes('cost') && m.ties.includes('access') && m.ties.includes('use-case'));
});

test('all identical rows give no-differences and no invented reasons', () => {
  const a = tool('a', { offer: otter.offer });
  const b = tool('b', { offer: otter.offer });
  const m = compareTools([a, b], { today: TODAY });
  assert.equal(m.verdict, 'no-differences');
  assert.deepEqual(m.choose, { a: [], b: [] });
});

test('missing data stays unknown and blocks claims', () => {
  const bare = tool('bare');
  const m = compareTools([otter, bare], { today: TODAY });
  assert.equal(row(m, 'access').status, 'partial');
  assert.equal(row(m, 'access').best, undefined, 'no best value without complete evidence');
  assert.equal(row(m, 'cost').best, undefined);
  assert.equal(row(m, 'cost').cells[1].state, 'unknown');
  assert.ok(!codes(m, 'otter').includes('lowest-cost'));
  assert.ok(!codes(m, 'otter').includes('free-start'));
  assert.equal(m.verdict, 'insufficient-evidence');
});

test('stale offers are shown as stale and never compared', () => {
  const old = tool('old', { offer: { ...otter.offer, checkedAt: '2026-09-01' } });
  const m = compareTools([old, fireflies], { today: TODAY });
  assert.equal(row(m, 'access').cells[0].state, 'stale');
  assert.equal(row(m, 'cost').cells[0].state, 'stale');
  assert.equal(row(m, 'cost').best, undefined);
});

test('prices in different currencies are never compared', () => {
  const inr = tool('inr', { offer: { ...src(), access: 'paid', billing: 'subscription', plans: [plan('Plus', 39900, { currency: 'INR' })] } });
  const m = compareTools([otter, inr], { today: TODAY });
  assert.equal(commonBasis([otter, inr], TODAY), undefined);
  assert.equal(row(m, 'cost').status, 'unknown');
  assert.equal(row(m, 'cost').cells[1].state, 'incomparable');
  assert.ok(!codes(m, 'otter').includes('lowest-cost'));
});

test('a monthly price with a yearly commitment is compared as a yearly total', () => {
  const annual = tool('annual', { offer: { ...src(), access: 'paid', billing: 'subscription', plans: [plan('Team', 1000, { annualCommitment: true })] } });
  const basis = commonBasis([otter, annual], TODAY);
  assert.deepEqual(basis, { currency: 'USD', period: 'year' });
  const m = compareTools([otter, annual], { today: TODAY });
  // Otter: the cheapest yearly total is the $100 yearly plan; Annual: 12 × $10 = $120.
  assert.deepEqual(row(m, 'cost').cells.map((c) => c.value), [10000, 12000]);
  assert.deepEqual(row(m, 'cost').best, ['otter']);
});

test('a free tool is cheapest without blocking the price basis', () => {
  const freeTool = tool('freebie', { pricing: 'free', offer: { ...src(), access: 'free', billing: 'none' } });
  const m = compareTools([freeTool, fathom], { today: TODAY });
  assert.deepEqual(row(m, 'cost').best, ['freebie']);
  assert.ok(codes(m, 'freebie').includes('only-free-access'));
  assert.equal(m.drawbacks.fathom.some((x) => x.code === 'paid-only'), false, 'a free plan is not paid-only');
});

test('paid-only is a drawback only against complete free evidence', () => {
  const paid = tool('paid', { pricing: 'paid', offer: { ...src(), access: 'paid', billing: 'subscription', plans: [plan('Pro', 1500)] } });
  const m = compareTools([otter, paid], { today: TODAY });
  assert.ok(codes(m, 'otter').includes('only-free-access'));
  assert.ok(m.drawbacks.paid.some((x) => x.code === 'paid-only'));
});

test('unrelated tools: cross-category uses general rows and the use case', () => {
  const coder = tool('coder', { category: 'coding', capabilities: ['code-assistant'], skillLevel: 'intermediate', facts: { api: { ...src(), value: 'yes' } } });
  const m = compareTools([otter, coder], { today: TODAY });
  assert.equal(m.category, null);
  assert.ok(m.rows.every((r) => r.group === 'general'));
  assert.ok(codes(m, 'otter').includes('use-case'));
  assert.ok(codes(m, 'coder').includes('use-case'));
  assert.ok(codes(m, 'otter').includes('easiest'));
  assert.ok(m.drawbacks.coder.some((x) => x.code === 'harder'));
});

test('category rows appear only with a checked value; the rest are listed as unchecked', () => {
  const withInt = tool('withint', { facts: { integrations: { ...src(), value: ['Zoom', 'Slack'] } } });
  const m = compareTools([otter, withInt], { today: TODAY });
  assert.equal(m.category, 'productivity');
  assert.equal(row(m, 'integrations').group, 'category');
  assert.equal(row(m, 'integrations').status, 'partial');
  assert.ok(m.unchecked.includes('collaboration'));
  assert.equal(row(m, 'collaboration'), undefined);
});

test('plan-dependent facts stay plan-dependent and back no claim', () => {
  const a = tool('a', { facts: { accountRequired: { ...src(), value: 'no', plans: ['Free'] } } });
  const b = tool('b', { facts: { accountRequired: { ...src(), value: 'yes' } } });
  const m = compareTools([a, b], { today: TODAY });
  assert.equal(row(m, 'account').cells[0].state, 'plan-dependent');
  assert.deepEqual(row(m, 'account').cells[0].detail.plans, ['Free']);
  assert.ok(!codes(m, 'a').includes('no-account'));
});

test('a known "no account" against known "yes" is a reason', () => {
  const a = tool('a', { facts: { accountRequired: { ...src(), value: 'no' } } });
  const b = tool('b', { facts: { accountRequired: { ...src(), value: 'yes' } } });
  assert.ok(codes(compareTools([a, b], { today: TODAY }), 'a').includes('no-account'));
});

test('platforms: a reason only when every list is known', () => {
  const web = tool('web', { facts: { platforms: { ...src(), value: ['web', 'ios'] } } });
  const desk = tool('desk', { facts: { platforms: { ...src(), value: ['web', 'windows'] } } });
  const m = compareTools([web, desk], { today: TODAY });
  assert.deepEqual(m.choose.web.filter((r) => r.code === 'platform').map((r) => r.params.platform), ['ios']);
  const m2 = compareTools([web, tool('none')], { today: TODAY });
  assert.ok(!codes(m2, 'web').includes('platform'));
});

test('reordered columns keep each tool\'s reasons and follow the given order', () => {
  const a = compareTools([otter, fireflies, fathom], { today: TODAY });
  const b = compareTools([fathom, otter, fireflies], { today: TODAY });
  assert.deepEqual(b.slugs, ['fathom', 'otter', 'fireflies']);
  assert.deepEqual(row(b, 'cost').cells.map((c) => c.slug), ['fathom', 'otter', 'fireflies']);
  for (const s of a.slugs) {
    assert.deepEqual(a.choose[s], b.choose[s]);
    assert.deepEqual(a.drawbacks[s], b.drawbacks[s]);
  }
});

test('one failed detail load: rows for the rest, no verdict or reasons', () => {
  const m = compareTools([otter, { slug: 'broken', failed: true }, fathom], { today: TODAY });
  assert.equal(m.verdict, 'incomplete');
  assert.deepEqual(m.failed, ['broken']);
  assert.deepEqual(m.slugs, ['otter', 'broken', 'fathom']);
  assert.deepEqual(m.choose, {});
  assert.ok(m.rows.length > 0);
  const m2 = compareTools([otter, { slug: 'broken', failed: true }], { today: TODAY });
  assert.equal(m2.verdict, 'too-few');
});

test('too few, too many and duplicate picks', () => {
  assert.equal(compareTools([otter], { today: TODAY }).verdict, 'too-few');
  const five = ['a', 'b', 'c', 'd', 'e'].map((s) => tool(s));
  assert.equal(compareTools(five, { today: TODAY }).verdict, 'too-many');
  assert.throws(() => compareTools([otter, otter], { today: TODAY }));
});

test('pipelines and Hacker News attention never become reasons', () => {
  const famous = tool('famous', { pipelines: 9, trendPoints: 5000 });
  const m = compareTools([famous, tool('quiet')], { today: TODAY });
  assert.deepEqual(m.context.find((c) => c.slug === 'famous'), { slug: 'famous', pipelines: 9, trendPoints: 5000, alternatives: false });
  assert.deepEqual(m.choose.famous, []);
  assert.equal(m.verdict, 'no-differences');
});

test('every reason and drawback traces to a row or listing with evidence', () => {
  const cons = tool('cons', { cons: ['Slow export.'], openSource: true });
  const m = compareTools([otter, fireflies, fathom, cons], { today: TODAY });
  const valid = new Set([...m.rows.map((r) => r.key), 'capabilities', 'cons']);
  for (const list of [...Object.values(m.choose), ...Object.values(m.drawbacks)])
    for (const r of list) {
      assert.ok(valid.has(r.row), `${r.code} rests on ${r.row}`);
      assert.ok(r.evidence, `${r.code} has evidence`);
    }
  assert.ok(m.drawbacks.cons.some((r) => r.code === 'listed-con' && r.params.text === 'Slow export.'));
  assert.ok(codes(m, 'cons').includes('open-source'));
});

test('a capability only one tool lists is marked as a listing, not proof', () => {
  const m = compareTools([otter, fireflies], { today: TODAY });
  const r = m.choose.fireflies.find((x) => x.code === 'listed-capability');
  assert.equal(r.params.capability, 'sales-crm');
  assert.equal(r.listingOnly, true);
});

test('priorities mark rows and come first among reasons', () => {
  const paid = tool('paid', { pricing: 'paid', skillLevel: 'advanced', offer: { ...src(), access: 'paid', billing: 'subscription', plans: [plan('Pro', 5000)] } });
  const m = compareTools([otter, paid], { today: TODAY, priorities: ['cost'] });
  assert.equal(row(m, 'cost').priority, true);
  assert.equal(row(m, 'access').priority, false);
  assert.equal(m.choose.otter[0].code, 'lowest-cost');
});

test('real catalog: every curated pair compares without throwing', () => {
  const dir = new URL('../src/data/tools/', import.meta.url);
  const all = new Map(readdirSync(dir).map((f) => [f.slice(0, -5), JSON.parse(readFileSync(new URL(f, dir), 'utf8'))]));
  const rivals = JSON.parse(readFileSync(new URL('../src/data/rivals.json', import.meta.url), 'utf8'));
  let n = 0;
  for (const g of rivals.groups) {
    const picks = g.tools.slice(0, rivals.comparedPerGroup).filter((s) => all.has(s));
    for (let i = 0; i < picks.length; i++)
      for (let j = i + 1; j < picks.length; j++) {
        const entry = (s) => {
          const t = all.get(s);
          return tool(s, { name: t.name, capabilities: t.capabilities, category: 'x', pricing: t.pricing, skillLevel: t.skillLevel, openSource: t.openSource, pros: t.pros, cons: t.cons, offer: t.offer, facts: t.facts });
        };
        const m = compareTools([entry(picks[i]), entry(picks[j])], { today: TODAY });
        assert.ok(['differences', 'no-differences', 'insufficient-evidence'].includes(m.verdict));
        n++;
      }
  }
  assert.ok(n > 10, `compared ${n} pairs`);
});

// ---------- match.ts: popularity is a tie-breaker only ----------
const { scoreTool } = await import('../src/lib/match.ts');
const profile = { goals: [], tasks: [], interests: [], skill: 'beginner', budget: 'free' };
const weights = new Map([['meeting-notes', 2]]);

test('popularity does not change a score', () => {
  const quiet = tool('quiet', { popularity: 1 });
  const loud = tool('loud', { popularity: 99 });
  assert.equal(scoreTool(quiet, weights, profile), scoreTool(loud, weights, profile));
});

test('a paid tool on a free budget scores 0 however popular', () => {
  assert.equal(scoreTool(tool('paid', { pricing: 'paid', popularity: 100 }), weights, profile), 0);
});

test('a better fit beats a more popular tool; popularity breaks ties', () => {
  const p = { goals: [], tasks: [], interests: [], skill: 'beginner', budget: 'freemium' };
  const fit = tool('fit', { popularity: 10 });
  const hard = tool('hard', { popularity: 100, skillLevel: 'advanced' });
  const twin = tool('twin', { popularity: 60 });
  const scored = [fit, hard, twin].map((t) => ({ t, s: scoreTool(t, weights, p) }));
  assert.ok(scored[0].s > scored[1].s, 'skill fit outranks popularity');
  assert.equal(scored[0].s, scored[2].s);
});

// ---------- compareView.ts: one wording for both compare routes (U06) ----------
const { compareView, reasonText } = await import('../src/lib/compareView.ts');
const words = { capability: (id) => `cap:${id}`, date: (d) => `on ${d}`, name: (s) => s.toUpperCase() };
const offer = (extra = {}) => ({ access: 'free-plan', plans: [plan('Pro', 1000)], ...src(), ...extra });
const viewOf = (picks) => compareView(compareTools(picks, { today: TODAY }), words);
const rowOf = (v, key) => v.rows.find((r) => r.key === key);

test('view: a missing value reads "Not checked", never "No"', () => {
  const v = viewOf([tool('a'), tool('b')]);
  for (const c of rowOf(v, 'platforms').cells) assert.equal(c.text, 'Not checked');
  assert.equal(rowOf(v, 'platforms').statusLabel, 'Not checked');
  assert.ok(!v.rows.flatMap((r) => r.cells).some((c) => c.unknown && c.text === 'No'));
});

test('view: price and limits come first, with the cheaper tool marked and sourced', () => {
  const v = viewOf([tool('a', { offer: offer() }), tool('b', { offer: offer({ plans: [plan('Team', 1500)] }) })]);
  assert.deepEqual(v.rows.slice(0, 2).map((r) => r.key), ['cost', 'access']);
  const cost = rowOf(v, 'cost');
  assert.equal(cost.cells[0].text, '$10/month');
  assert.equal(cost.cells[0].note, 'Pro');
  assert.ok(cost.cells[0].best && !cost.cells[1].best);
  assert.deepEqual(cost.cells[0].source, { href: 'https://example.com/pricing', checked: '2026-12-14', current: true });
  assert.match(v.tradeoff, /^Biggest difference: lowest regular price\. A: \$10\/month; B: \$15\/month\.$/);
  assert.equal(v.tools[0].choose[0].text, 'You want the lowest price: $10/month.');
  assert.equal(v.tools[1].drawbacks[0].text, 'Costs more: from $15/month.');
});

test('view: a stale check says so and is never shown as current', () => {
  const v = viewOf([tool('a', { offer: offer({ checkedAt: '2026-01-01' }) }), tool('b', { offer: offer() })]);
  const c = rowOf(v, 'access').cells[0];
  assert.equal(c.text, 'Check out of date');
  assert.equal(c.note, 'Last checked on 2026-01-01');
  assert.equal(c.source.current, false);
  assert.ok(c.unknown);
});

test('view: a price with no shared basis is shown but not compared', () => {
  const v = viewOf([tool('a', { offer: offer() }), tool('b', { offer: offer({ plans: [plan('Pro', 900, { currency: 'EUR' })] }) })]);
  const cost = rowOf(v, 'cost');
  assert.ok(cost.cells.every((c) => c.note?.startsWith('Not compared')));
  assert.ok(cost.cells.every((c) => !c.best));
});

test('view: a fact on some plans names them', () => {
  const coding = (slug, api) => tool(slug, { capabilities: ['code-assistant'], category: 'coding', facts: { api } });
  const v = viewOf([coding('c', { value: 'yes', plans: ['Pro'], ...src() }), coding('d', { value: 'no', ...src() })]);
  assert.equal(rowOf(v, 'api').cells[0].text, 'Yes');
  assert.equal(rowOf(v, 'api').cells[0].note, 'On Pro only');
});

test('view: a failed pick gives no verdict and no "Choose X if"', () => {
  const v = compareView(compareTools([tool('a', { offer: offer() }), tool('b', { offer: offer() }), { slug: 'c', failed: true }], { today: TODAY }), words);
  assert.equal(v.hasVerdict, false);
  assert.match(v.headline, /^C didn't load/);
  assert.ok(v.tools.every((t) => t.choose.length === 0 && t.drawbacks.length === 0));
  assert.ok(!v.tools.some((t) => t.slug === 'c'));
});

test('view: two picks with one failed name the failed one, not "pick more"', () => {
  const v = compareView(compareTools([tool('a'), { slug: 'b', failed: true }], { today: TODAY }), words);
  assert.match(v.headline, /^B didn't load/);
  assert.equal(v.hasVerdict, false);
});

test('view: "Differences only" with nothing to show tells same from not checked', () => {
  const v = viewOf([tool('a'), tool('b')]);
  assert.equal(v.hasVerdict, false);
  assert.match(v.noDifferences, /rows are the same and \d+ (is|are) not checked yet\. Not checked is not the same as equal\.$/);
  assert.equal(v.sameCount + v.uncheckedCount, v.rows.length);
});

test('view: every reason code has a sentence', () => {
  const codes = ['use-case', 'free-start', 'only-free-access', 'lowest-cost', 'longest-trial', 'open-source', 'easiest', 'no-account', 'offline', 'api', 'platform', 'listed-capability', 'paid-only', 'higher-cost', 'harder', 'listed-con'];
  const params = { capability: 'x', access: 'free-plan', amount: 1200, unit: 'GBP/year per person', tied: 0, days: 7, platform: 'ios', text: 'Slow exports.' };
  for (const code of codes) {
    const t = reasonText({ code, row: 'cost', params }, words);
    assert.ok(t && !/undefined|NaN|\[object/.test(t), `${code}: ${t}`);
  }
  assert.equal(reasonText({ code: 'lowest-cost', row: 'cost', params }, words), 'You want the lowest price: £12/year.');
  assert.equal(reasonText({ code: 'platform', row: 'platforms', params }, words), 'You need it on iPhone and iPad.');
});

// ---------- compareUrl.ts: the custom comparison's address (U06b) ----------
const { readCompareAddress, writeCompareAddress, move } = await import('../src/lib/compareUrl.ts');

test('address: keeps the exact order, drops bad and repeated slugs, says what went past four', () => {
  const a = readCompareAddress('?tools=zed,cursor,Cursor,bad slug,../x,windsurf,github-copilot,replit&care=cost,nope,platforms');
  assert.deepEqual(a.slugs, ['zed', 'cursor', 'windsurf', 'github-copilot']);
  assert.deepEqual(a.overflow, ['replit']);
  assert.deepEqual(a.priorities, ['cost', 'platforms']);
  assert.deepEqual(readCompareAddress('').slugs, []);
  assert.equal(readCompareAddress('?care=cost,access,trial,skill').priorities.length, 3);
});

test('address: writing keeps other parameters such as the theme', () => {
  assert.equal(writeCompareAddress('?theme=light&tools=a,b', ['b', 'a', 'c'], ['cost']), '?tools=b,a,c&care=cost&theme=light');
  assert.equal(writeCompareAddress('?theme=light', [], []), '?theme=light');
  assert.equal(writeCompareAddress('', [], []), '');
  // Round trip.
  const back = readCompareAddress(writeCompareAddress('?utm_source=x', ['otter-ai', 'fathom'], ['access', 'cost']));
  assert.deepEqual([back.slugs, back.priorities], [['otter-ai', 'fathom'], ['access', 'cost']]);
});

test('address: moving a pick swaps it with its neighbour and never falls off the end', () => {
  assert.deepEqual(move(['a', 'b', 'c'], 1, -1), ['b', 'a', 'c']);
  assert.deepEqual(move(['a', 'b', 'c'], 1, 1), ['a', 'c', 'b']);
  assert.deepEqual(move(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c']);
  assert.deepEqual(move(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c']);
});

test('view: priorities put their rows first', () => {
  const m = compareTools([tool('a'), tool('b', { skillLevel: 'advanced' })], { today: TODAY, priorities: ['skill'] });
  assert.equal(compareView(m, words).rows[0].key, 'skill');
});

test('view: a partly checked row is never counted as a difference', () => {
  const v = viewOf([otter, tool('bare')]);
  const partial = v.rows.filter((r) => r.status === 'partial').length;
  const different = v.rows.filter((r) => r.status === 'different').length;
  assert.ok(partial > 0);
  const text = [v.headline, v.tradeoff, v.more].filter(Boolean).join(' ');
  assert.ok(text.includes('facts in the table'), text);
  assert.ok(text.includes(`${different} ${different === 1 ? 'differs' : 'differ'},`), text);
  assert.ok(text.includes('checked for only some tools'), text);
});

test('address: keeps up to four spare tools to fill a gone pick, and names ignored sort choices', () => {
  const a = readCompareAddress('?tools=a,b,c,d,e,f,g,h,i,j&care=cost,colour,nope,platforms');
  assert.deepEqual(a.slugs, ['a', 'b', 'c', 'd']);
  assert.deepEqual(a.overflow, ['e', 'f', 'g', 'h']);
  assert.deepEqual(a.unknownCare, ['colour', 'nope']);
  assert.deepEqual(readCompareAddress('?tools=a,b').unknownCare, []);
  // Junk is not echoed back to the visitor.
  assert.deepEqual(readCompareAddress('?care=<script>').unknownCare, []);
});

console.log(`${passed} compare tests passed${process.exitCode ? ' (with failures)' : ''}`);
