// Tests for the verified-facts contract: offer and facts in toolSchema (scripts/lib/catalog.mjs) and the facets
// derived from them (src/lib/offer.ts). Fixtures only: real facts are added to src/data/tools by hand after
// reading each source. Run with `npm run test:catalog`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FACT_KEYS, FRESH_DAYS as SCRIPT_FRESH_DAYS, audiencesSchema, indiaSchema, promptsSchema, toolSchema } from './lib/catalog.mjs';
import { changeSchema, diffTool, mergeChanges } from './lib/changes.mjs';
import { catalogPages, shadowedPages } from './lib/redirects.mjs';
import { budgetPlans, daysSince, describePlan, facetsOf, formatPrice, FRESH_DAYS, isCurrent } from '../src/lib/offer.ts';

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

// A real entry without its own verified facts, so each test starts from a known state.
const { offer: _offer, facts: _facts, ...base } = JSON.parse(readFileSync(new URL('../src/data/tools/chatgpt.json', import.meta.url), 'utf8'));
const SRC = 'https://example.com/pricing';
const DAY = '2026-12-01';
const tool = (fields) => ({ ...base, ...fields });
const errorsOf = (fields) => {
  const r = toolSchema.safeParse(tool(fields));
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};
const accepts = (name, fields) => test(`accepts ${name}`, () => assert.deepEqual(errorsOf(fields), []));
const rejects = (name, fields, pattern) =>
  test(`rejects ${name}`, () => {
    const errors = errorsOf(fields);
    assert.ok(errors.some((e) => pattern.test(e)), `expected ${pattern}, got ${JSON.stringify(errors)}`);
  });

const plan = (fields) => ({ name: 'Pro', amount: 2000, currency: 'USD', period: 'month', unit: 'person', ...fields });
const offer = (fields) => ({ access: 'free-plan', billing: 'subscription', source: SRC, checkedAt: DAY, ...fields });
const fact = (value, fields) => ({ value, source: SRC, checkedAt: DAY, ...fields });

// Existing entries stay valid: nothing new is required.
accepts('an entry with no offer or facts', {});

// The fixtures the plan lists.
accepts('a free tool', { pricing: 'free', offer: offer({ access: 'free', billing: 'none' }) });
accepts('a trial with card terms', { offer: offer({ access: 'trial', trial: { days: 14, cardRequired: true }, plans: [plan()] }) });
accepts('a free plan with a quota', { offer: offer({ freeLimits: '40 messages every 3 hours', plans: [plan({ name: 'Free', amount: 0 }), plan()] }) });
accepts('priced on request', { pricing: 'paid', offer: offer({ access: 'paid', billing: 'quote' }) });
accepts('an annual-only plan', { pricing: 'paid', offer: offer({ access: 'paid', plans: [plan({ name: 'Business', amount: 30000, period: 'year', annualCommitment: true })] }) });
accepts('unknown access and billing', { offer: offer({ access: 'unknown', billing: 'unknown' }) });
accepts('a usage price with its unit', { pricing: 'paid', offer: offer({ access: 'paid', billing: 'usage', plans: [plan({ name: 'API', amount: 300, period: 'usage', unit: 'usage', usageUnit: '1M input tokens' })] }) });
accepts('a regional price next to the global one', { offer: offer({ plans: [plan(), plan({ amount: 199900, currency: 'INR', region: 'IN' })] }) });
accepts('facts, one limited to a plan', {
  offer: offer({ plans: [plan({ name: 'Free', amount: 0 }), plan()] }),
  facts: { platforms: fact(['web', 'macos', 'ios']), offline: fact('yes'), api: fact('yes'), collaboration: fact('yes', { plans: ['Pro'] }), fileTypes: fact(['pdf', 'docx']), trainsOnUserData: fact('no', { note: 'Can be turned off in settings.' }) },
});

// Sources and dates.
rejects('an http source', { offer: offer({ source: 'http://example.com/pricing' }) }, /offer\.source/);
rejects('a local source', { offer: offer({ source: 'https://localhost/pricing' }) }, /offer\.source/);
rejects('a fact without a source', { facts: { api: { value: 'yes', checkedAt: DAY } } }, /facts\.api\.source/);
rejects('an impossible date', { offer: offer({ checkedAt: '2026-02-30' }) }, /checkedAt: must be a real date/);
rejects('a future check date', { offer: offer({ checkedAt: '2999-01-01' }) }, /checkedAt: must not be in the future/);

// Plans.
rejects('a negative amount', { offer: offer({ plans: [plan({ amount: -1 })] }) }, /plans\.0\.amount/);
rejects('a fractional amount', { offer: offer({ plans: [plan({ amount: 19.99 })] }) }, /plans\.0\.amount/);
rejects('an unknown currency', { offer: offer({ plans: [plan({ currency: 'USX' })] }) }, /currency: must be an ISO 4217/);
rejects('a usage price without its unit', { pricing: 'paid', offer: offer({ access: 'paid', billing: 'usage', plans: [plan({ period: 'usage', unit: 'usage' })] }) }, /usageUnit: a usage price needs its unit/);
rejects('a duplicate plan', { offer: offer({ plans: [plan(), plan({ amount: 2500 })] }) }, /duplicate plan "Pro"/);
rejects('an annual commitment on a one-time price', { offer: offer({ plans: [plan({ period: 'once', annualCommitment: true })] }) }, /no annual commitment/);
rejects('unexpected keys', { offer: offer({ price: 20 }) }, /offer/);
rejects('an unknown fact', { facts: { vibes: fact('yes') } }, /facts/);

// Contradictions.
rejects('access that contradicts the pricing label', { pricing: 'paid', offer: offer({ access: 'free-plan' }) }, /contradicts pricing "paid"/);
rejects('a "freemium" tool marked fully free', { offer: offer({ access: 'free', billing: 'none' }) }, /contradicts pricing "freemium"/);
rejects('a free tool with billing', { pricing: 'free', offer: offer({ access: 'free' }) }, /a free tool has no billing/);
rejects('a paid plan with billing "none"', { offer: offer({ billing: 'none', plans: [plan()] }) }, /contradicts access|contradicts billing "none"/);
rejects('a trial without its terms', { offer: offer({ access: 'trial' }) }, /needs the trial terms/);
rejects('free limits on a paid-only tool', { pricing: 'paid', offer: offer({ access: 'paid', freeLimits: '3 free exports' }) }, /free limits contradict/);
rejects('no API, yet an API platform', { facts: { api: fact('no'), platforms: fact(['web', 'api']) } }, /facts\.api: contradicts platforms/);
rejects('offline use of a web-only tool', { facts: { offline: fact('yes'), platforms: fact(['web']) } }, /offline use contradicts/);
rejects('a fact limited to a plan that is not listed', { offer: offer({ plans: [plan()] }), facts: { api: fact('yes', { plans: ['Enterprise'] }) } }, /"Enterprise" is not one of offer\.plans/);
rejects('a platform listed twice', { facts: { platforms: fact(['web', 'web']) } }, /listed twice: web/);

test('the fact keys are the ones the comparison engine will line up', () =>
  assert.deepEqual(FACT_KEYS, ['platforms', 'offline', 'accountRequired', 'api', 'integrations', 'collaboration', 'fileTypes', 'commercialUse', 'trainsOnUserData']));

// Facets: only what holds for the whole product.
test('no facts, no facets', () => assert.equal(facetsOf({}), undefined));
test('unknown access gives no facet', () => assert.equal(facetsOf({ offer: offer({ access: 'unknown', billing: 'unknown' }) }), undefined));
test('access, trial and lowest monthly-equivalent price', () =>
  assert.deepEqual(
    facetsOf({ offer: offer({ access: 'trial', trial: { days: 7 }, plans: [plan({ amount: 2000 }), plan({ name: 'Annual', amount: 18000, period: 'year' }), plan({ name: 'Free', amount: 0 })] }) }),
    { access: 'trial', trialDays: 7, from: [18000, 'USD', 'year'], prices: [[2000, 'USD', 'month'], [18000, 'USD', 'year']], checked: DAY },
  ));
test('budget prices: lowest per currency and period, regional kept, team and usage prices left out', () =>
  assert.deepEqual(
    facetsOf({
      offer: offer({
        plans: [
          plan({ amount: 2000 }),
          plan({ name: 'Go', amount: 39900, currency: 'INR', region: 'IN' }),
          plan({ name: 'Plus', amount: 199900, currency: 'INR', region: 'IN' }),
          plan({ name: 'Team', amount: 1000, unit: 'team' }),
          plan({ name: 'API', amount: 100, period: 'usage', unit: 'usage', usageUnit: '1M tokens' }),
          plan({ name: 'Pro (annual)', amount: 1500, annualCommitment: true }),
        ],
      }),
    }).prices,
    [[39900, 'INR', 'month'], [2000, 'USD', 'month'], [18000, 'USD', 'year']],
  ));
test('a monthly price with an annual commitment is shown as a yearly price', () =>
  assert.deepEqual(facetsOf({ offer: offer({ plans: [plan({ amount: 1699 }), plan({ name: 'Pro (annual)', amount: 833, annualCommitment: true })] }) }).from, [9996, 'USD', 'year']));
test('mixed currencies give no price, never a converted one', () =>
  assert.equal(facetsOf({ offer: offer({ plans: [plan(), plan({ name: 'EU', currency: 'EUR' })] }) }).from, undefined));
test('regional and usage prices are not the "from" price', () =>
  assert.deepEqual(facetsOf({ offer: offer({ plans: [plan(), plan({ amount: 1000, currency: 'INR', region: 'IN' })] }) }).from, [2000, 'USD', 'month']));
test('plan-limited facts stay out of the facets', () =>
  assert.deepEqual(facetsOf({ facts: { platforms: fact(['web', 'windows']), offline: fact('yes', { plans: ['Pro'] }), accountRequired: fact('no') } }), { platforms: ['web', 'windows'], noAccount: true }));

// Freshness (owner decision H05: 60 days).
test('the site and the scripts use the same freshness period', () => assert.equal(FRESH_DAYS, SCRIPT_FRESH_DAYS));
test('a check is current for 60 days, then not', () => {
  assert.equal(daysSince('2026-12-01', '2027-01-30'), 60);
  assert.equal(isCurrent('2026-12-01', '2027-01-30'), true);
  assert.equal(isCurrent('2026-12-01', '2027-01-31'), false);
  assert.equal(isCurrent(undefined, '2026-12-01'), false);
  assert.equal(isCurrent('not a date', '2026-12-01'), false);
  assert.equal(isCurrent('2026-12-05', '2026-12-01'), false, 'a check date in the future is not trusted');
});
test('budget claims use only current, recurring, per-person prices', () => {
  const o = offer({ plans: [plan(), plan({ name: 'Free', amount: 0 }), plan({ name: 'Team', unit: 'team' }), plan({ name: 'API', period: 'usage', unit: 'usage', usageUnit: 'minute' }), plan({ name: 'Lifetime', period: 'once' })] });
  assert.deepEqual(budgetPlans(o, '2026-12-16').map((p) => p.name), ['Pro']);
  assert.deepEqual(budgetPlans(o, '2027-03-01'), [], 'an expired offer backs no claim');
  assert.deepEqual(budgetPlans(undefined, '2026-12-16'), []);
});

// Prices as text.
test('prices in minor units', () => {
  assert.equal(formatPrice(2000, 'USD'), '$20');
  assert.equal(formatPrice(1999, 'USD'), '$19.99');
  assert.equal(formatPrice(500, 'JPY'), '¥500');
  assert.equal(formatPrice(49900, 'INR'), '₹499');
});
test('plans as text', () => {
  assert.equal(describePlan(plan()), 'Pro: $20/month per person');
  assert.equal(describePlan(plan({ name: 'Business', amount: 30000, period: 'year', annualCommitment: true })), 'Business: $300/year per person (annual commitment)');
  assert.equal(describePlan(plan({ name: 'API', amount: 300, period: 'usage', unit: 'usage', usageUnit: '1M input tokens' })), 'API: $3 per 1M input tokens');
  assert.equal(describePlan(plan({ name: 'Free', amount: 0 })), 'Free: free');
});

// Change records (scripts/lib/changes.mjs).
const withOffer = (o) => tool({ offer: offer(o) });
const v1 = withOffer({ plans: [plan({ name: 'Free', amount: 0 }), plan()], freeLimits: '10 a day' });
test('a first import is not a change', () => assert.deepEqual(diffTool(tool({}), v1), []));
test('a recheck that only moves the date or source is not a change', () =>
  assert.deepEqual(diffTool(v1, withOffer({ plans: v1.offer.plans, freeLimits: '10 a day', checkedAt: '2026-12-10', source: 'https://example.com/plans' })), []));
const v2 = withOffer({ plans: [plan({ name: 'Free', amount: 0 }), plan({ amount: 2500 }), plan({ name: 'Team', amount: 3000 })], freeLimits: '5 a day', checkedAt: '2026-12-10' });
const changes = diffTool(v1, v2);
test('a price rise, a new plan and a smaller quota are recorded', () => {
  assert.deepEqual(
    changes.map((c) => [c.type, c.field, c.from, c.to]),
    [
      ['quota', 'offer.freeLimits', '10 a day', '5 a day'],
      ['price', 'offer.plans[Pro|month|USD].amount', 2000, 2500],
      ['plan', 'offer.plans[Team|month|USD]', null, 3000],
    ],
  );
  for (const c of changes) assert.ok(changeSchema.safeParse({ ...c, reviewed: true }).success, c.id);
});
test('records start unreviewed and dated by the new check', () => assert.ok(changes.every((c) => !c.reviewed && c.notify && c.date === '2026-12-10')));
test('running the comparison twice adds nothing the second time', () => {
  const first = mergeChanges([], changes);
  const second = mergeChanges(first.all, diffTool(v1, v2));
  assert.equal(first.added.length, 3);
  assert.equal(second.added.length, 0);
});
test('a pricing label change on a tool with a checked offer is recorded', () =>
  assert.deepEqual(diffTool({ ...v1, pricing: 'freemium' }, { ...v2, pricing: 'paid', offer: { ...v2.offer, access: 'paid', freeLimits: undefined } }).filter((c) => c.type === 'access').map((c) => c.field), ['pricing', 'offer.access']));
test('a removal is a status change with its replacement', () => {
  const [c] = diffTool(v1, undefined, { removed: { removedAt: '2026-12-07', replacement: 'claude' } });
  assert.deepEqual([c.type, c.from, c.to, c.replacement, c.date], ['status', 'listed', 'removed', 'claude', '2026-12-07']);
  assert.ok(changeSchema.safeParse({ ...c, reviewed: true }).success);
});
test('a fact that changes value is recorded; a new fact is not', () => {
  const a = tool({ facts: { api: fact('no') } });
  assert.deepEqual(diffTool(a, tool({ facts: { api: fact('yes'), offline: fact('yes') } })).map((c) => [c.field, c.from, c.to]), [['facts.api', 'no', 'yes']]);
});
test('the record schema refuses a no-change record and an undated one', () => {
  const [c] = changes;
  assert.equal(changeSchema.safeParse({ ...c, to: c.from }).success, false);
  assert.equal(changeSchema.safeParse({ ...c, date: '2026-13-01' }).success, false);
});
accepts('a plan priced on its own page', { offer: offer({ plans: [plan({ source: 'https://help.example.com/plus' })] }) });
rejects('a plan source that is not https', { offer: offer({ plans: [plan({ source: 'http://help.example.com/plus' })] }) }, /plans\.0\.source/);

// D20: hand-edited lists never carry a price, and only name real capabilities.
const audience = (o = {}) => ({ id: 'teachers', label: 'Teachers', intro: 'Save time on planning while you stay in charge of what students see in class.', capabilities: ['education-tutor'], tools: ['a', 'b', 'c', 'd', 'e'], pipelines: [], prompts: [], ...o });
test('D20: a plain audience list passes', () => assert.ok(audiencesSchema.safeParse([audience()]).success));
test('D20: an audience intro with a price fails', () => assert.equal(audiencesSchema.safeParse([audience({ intro: 'Save time on planning for under ₹500 a month while you stay in charge of the class.' })]).success, false));
test('D20: an unknown capability fails', () => assert.equal(audiencesSchema.safeParse([audience({ capabilities: ['mind-reading'] })]).success, false));
test('D20: an India note with a rupee price fails', () => {
  const india = (note) => indiaSchema.safeParse({ intro: 'AI tools whose makers list prices in rupees for India, read on their own pricing pages.', tools: [{ slug: 'chatgpt', note }] }).success;
  assert.ok(india('Sold in rupees in India, with a lower-priced Go plan.'));
  assert.equal(india('Go costs Rs 399 a month in India, billed monthly.'), false);
  assert.equal(india('Go costs INR 399 a month in India, billed monthly.'), false);
});
test('D20: a prompt needs a real capability and a slug id', () => {
  const prompt = (o = {}) => promptsSchema.safeParse([{ id: 'make-a-quiz', title: 'Make a quiz', capability: 'study-tools', prompt: 'Write 10 questions on [topic] that test understanding, with answers at the end.', tools: ['knowt'], ...o }]).success;
  assert.ok(prompt());
  assert.equal(prompt({ id: 'Make A Quiz' }), false);
  assert.equal(prompt({ capability: 'nope' }), false);
});

// _redirects runs before static files: a rule on a page the build creates hides it (sider, 30 Dec 2026).
{
  const tools = [
    { slug: 'sider', url: 'https://sider.ai/' },
    { slug: 'alpha', url: 'https://alpha.example.com/' },
    { slug: 'alpha-pro', url: 'https://www.alpha.example.com' },
    { slug: 'beta', url: 'https://beta.example.com/' },
    { slug: 'gamma', url: 'https://gamma.example.com/' },
  ];
  const rivals = { comparedPerGroup: 2, groups: [{ label: 'G', tools: ['alpha', 'alpha-pro', 'beta', 'gamma'] }] };
  const shadowed = (rules) => shadowedPages(rules, catalogPages(tools, rivals));
  test('redirects: a rule on a tool page fails, with or without the slash, naming its line', () => {
    const errors = shadowed('# old site\n/tools/sider /best/browser/ 301\n/tools/sider/ /best/browser/ 301\n');
    assert.equal(errors.length, 2);
    assert.match(errors[0], /^_redirects line 2: .*sider.*Remove this rule now that the page exists/);
    assert.match(errors[1], /^_redirects line 3: /);
  });
  test('redirects: alternatives, Markdown and current comparison pages count', () => {
    assert.equal(shadowed('/alternatives/beta /x/ 301').length, 1);
    assert.equal(shadowed('/tools/beta.md /x/ 301').length, 1);
    // alpha-pro shares alpha's website, so the pair built is alpha and beta.
    assert.equal(shadowed('/compare/alpha-vs-beta/ /x/ 301').length, 1);
    assert.deepEqual(shadowed('/compare/alpha-vs-alpha-pro/ /x/ 301\n/compare/beta-vs-gamma/ /x/ 301'), []);
  });
  test('redirects: rules for pages that are gone pass', () => {
    assert.deepEqual(shadowed('/tools/old-tool/ /best/chat/ 301\n/tools/sider-old/ /tools/sider/ 301\n/tools /tools/ 301'), []);
  });
}

console.log(`${passed} tests passed${process.exitCode ? ', some failed' : ''}.`);
