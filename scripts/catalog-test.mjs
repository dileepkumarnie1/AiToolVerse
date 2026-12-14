// Tests for the verified-facts contract: offer and facts in toolSchema (scripts/lib/catalog.mjs) and the facets
// derived from them (src/lib/offer.ts). Fixtures only: real facts are added to src/data/tools by hand after
// reading each source. Run with `npm run test:catalog`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FACT_KEYS, toolSchema } from './lib/catalog.mjs';
import { describePlan, facetsOf, formatPrice } from '../src/lib/offer.ts';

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

const base = JSON.parse(readFileSync(new URL('../src/data/tools/chatgpt.json', import.meta.url), 'utf8'));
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
    { access: 'trial', trialDays: 7, from: [18000, 'USD', 'year'] },
  ));
test('mixed currencies give no price, never a converted one', () =>
  assert.equal(facetsOf({ offer: offer({ plans: [plan(), plan({ name: 'EU', currency: 'EUR' })] }) }).from, undefined));
test('regional and usage prices are not the "from" price', () =>
  assert.deepEqual(facetsOf({ offer: offer({ plans: [plan(), plan({ amount: 1000, currency: 'INR', region: 'IN' })] }) }).from, [2000, 'USD', 'month']));
test('plan-limited facts stay out of the facets', () =>
  assert.deepEqual(facetsOf({ facts: { platforms: fact(['web', 'windows']), offline: fact('yes', { plans: ['Pro'] }), accountRequired: fact('no') } }), { platforms: ['web', 'windows'], noAccount: true }));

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

console.log(`${passed} tests passed${process.exitCode ? ', some failed' : ''}.`);
