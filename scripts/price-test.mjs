// Tests for U05: one price wording on every surface (src/lib/priceView.ts). `npm run test:price`.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { CATALOG_LABEL, lowerStart, permanentlyFree, priceText, priceView, structuredOffer } from '../src/lib/priceView.ts';
import { facetsOf } from '../src/lib/offer.ts';
import { privacyRows } from '../src/lib/privacyView.ts';
import { rupeePlans } from '../src/lib/audiences.ts';
import { PRICE_REASONS, REASON_SHORT, isPriceReason, notCheckedText } from '../src/lib/priceReason.ts';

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

const TODAY = '2026-12-17';
const offer = (o) => ({ billing: 'subscription', source: 'https://example.com/pricing', checkedAt: '2026-12-10', ...o });
const plan = (name, amount, period = 'month', currency = 'USD', extra = {}) => ({ name, amount, currency, period, unit: 'person', ...extra });
const long = (iso) => `[${iso}]`;

test('a current free plan is verified, with its lowest price', () => {
  const v = priceView({ pricing: 'freemium', offer: offer({ access: 'free-plan', plans: [plan('Free', 0), plan('Pro', 2000)] }) }, TODAY);
  assert.deepEqual([v.kind, v.label, v.verified, v.stale, v.from], ['free-plan', 'Free plan', true, false, 'from $20/month']);
  assert.ok(permanentlyFree(v));
});

test('a trial names its length and is never permanently free', () => {
  const v = priceView({ pricing: 'freemium', offer: offer({ access: 'trial', trial: { days: 14 }, plans: [plan('Pro', 1500)] }) }, TODAY);
  assert.equal(v.label, '14-day free trial');
  assert.equal(permanentlyFree(v), false);
});

test('free credits and paid only keep their own words', () => {
  assert.equal(priceView({ pricing: 'freemium', offer: offer({ access: 'credits' }) }, TODAY).label, 'Free credits');
  assert.equal(priceView({ pricing: 'paid', offer: offer({ access: 'paid' }) }, TODAY).label, 'Paid only');
  assert.equal(priceView({ pricing: 'free', offer: offer({ access: 'unknown' }) }, TODAY).label, 'Price not confirmed');
});

test('a check older than 60 days falls back to the catalog label and says so', () => {
  const v = priceView({ pricing: 'freemium', offer: offer({ access: 'free-plan', checkedAt: '2026-09-01' }) }, TODAY);
  assert.deepEqual([v.kind, v.label, v.verified, v.stale, v.checked], ['catalog', 'Free plan', false, true, '2026-09-01']);
  assert.equal(v.from, undefined);
  assert.equal(priceText(v, long), 'Free plan (last checked [2026-09-01], may be out of date)');
});

test('no check at all is "not checked", never a claim', () => {
  const v = priceView({ pricing: 'paid' }, TODAY);
  assert.deepEqual([v.kind, v.label, v.verified, v.stale], ['catalog', 'Paid', false, false]);
  assert.equal(priceText(v, long), 'Paid (not checked)');
});

test('compact facets give the same answer as the full offer', () => {
  const o = offer({ access: 'trial', trial: { days: 7 }, plans: [plan('Pro', 9900, 'year')] });
  const full = priceView({ pricing: 'freemium', offer: o }, TODAY);
  const compact = priceView({ pricing: 'freemium', facets: facetsOf({ offer: o }) }, TODAY);
  assert.deepEqual(compact, full);
  assert.equal(full.from, 'from $99/year');
});

test('a yearly commitment shows as a yearly price', () => {
  const v = priceView({ pricing: 'paid', offer: offer({ access: 'paid', plans: [plan('Team', 1000, 'month', 'USD', { annualCommitment: true })] }) }, TODAY);
  assert.equal(v.from, 'from $120/year');
});

test('text form carries the check date', () => {
  const v = priceView({ pricing: 'freemium', offer: offer({ access: 'free-plan', plans: [plan('Pro', 2000)] }) }, TODAY);
  assert.equal(priceText(v, long), 'Free plan, from $20/month (checked [2026-12-10])');
});

test('structured data: zero price only for verified permanent free access', () => {
  const free = offer({ access: 'free-plan', plans: [plan('Pro', 2000, 'month', 'EUR')] });
  assert.deepEqual(structuredOffer(priceView({ pricing: 'freemium', offer: free }, TODAY), free), {
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  });
  const trial = offer({ access: 'trial', trial: { days: 14 } });
  assert.deepEqual(structuredOffer(priceView({ pricing: 'freemium', offer: trial }, TODAY), trial), { isAccessibleForFree: false });
  const credits = offer({ access: 'credits' });
  assert.deepEqual(structuredOffer(priceView({ pricing: 'freemium', offer: credits }, TODAY), credits), { isAccessibleForFree: false });
  assert.deepEqual(structuredOffer(priceView({ pricing: 'free' }, TODAY), undefined), {}, 'unverified declares nothing');
});

test('every catalog tool gets a label, and verified labels never contradict the catalog', () => {
  const dir = 'src/data/tools';
  let verified = 0;
  for (const f of readdirSync(dir)) {
    const t = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
    const v = priceView(t, (t.offer?.checkedAt ?? TODAY));
    assert.ok(v.label, f);
    if (!v.verified) continue;
    verified++;
    if (t.pricing === 'paid') assert.ok(['paid', 'trial', 'unknown'].includes(v.kind), `${f}: paid in the catalog but ${v.kind}`);
    if (t.pricing === 'free') assert.ok(['free', 'free-plan', 'unknown'].includes(v.kind), `${f}: free in the catalog but ${v.kind}`);
  }
  assert.ok(verified > 100, `only ${verified} verified`);
  assert.deepEqual(Object.keys(CATALOG_LABEL).sort(), ['free', 'freemium', 'paid']);
});

test('lower starting price: only same currency, current checks and full coverage', () => {
  const a = offer({ access: 'free-plan', plans: [plan('Pro', 2000), plan('Team', 3000)] });
  const b = offer({ access: 'free-plan', plans: [plan('Plus', 1000)] });
  const r = lowerStart(a, b, ['writing'], ['writing'], TODAY);
  assert.equal(r.currency, 'USD');
  assert.equal(r.yearly, 12000);
  assert.equal(r.to.name, 'Plus');
  assert.equal(lowerStart(b, a, ['writing'], ['writing'], TODAY), undefined, 'more expensive is not cheaper');
  assert.equal(lowerStart(a, b, ['writing'], ['chat'], TODAY), undefined, 'missing capability');
  const inr = offer({ access: 'paid', plans: [plan('Pro', 50000, 'month', 'INR')] });
  assert.equal(lowerStart(a, inr, ['writing'], ['writing'], TODAY), undefined, 'currencies are never compared');
  const old = offer({ access: 'paid', checkedAt: '2026-01-01', plans: [plan('Plus', 500)] });
  assert.equal(lowerStart(a, old, ['writing'], ['writing'], TODAY), undefined, 'stale check proves nothing');
  const yearly = offer({ access: 'paid', plans: [plan('Plus', 30000, 'year')] });
  assert.equal(lowerStart(a, yearly, ['writing'], ['writing'], TODAY), undefined, '$300/year is more than $20/month');
  const mixed = offer({ access: 'paid', plans: [plan('Pro', 1000), plan('Pro', 90000, 'month', 'INR')] });
  const aMixed = offer({ access: 'paid', plans: [plan('Pro', 2000), plan('Pro', 50000, 'month', 'INR')] });
  assert.equal(lowerStart(aMixed, mixed, ['writing'], ['writing'], TODAY), undefined, 'a contradicting currency blocks the claim');
});


// U21: why a price is not checked yet.
test('a recorded attempt words "not checked" with its reason, never as a price', () => {
  const v = priceView({ pricing: 'freemium' }, TODAY);
  const check = { reason: 'no-public-price', tried: '2026-12-20', note: 'The page shows no price.' };
  assert.equal(priceText(v, long, check), 'Free plan (not checked: no public price)');
  assert.equal(priceText(v, long), 'Free plan (not checked)');
  assert.equal(notCheckedText(check), 'Not checked: no public price');
  assert.equal(notCheckedText(), 'Not checked');
});

test('a checked or stale offer ignores a recorded attempt', () => {
  const check = { reason: 'needs-browser', tried: '2026-12-20', note: 'Blocked.' };
  const current = priceView({ pricing: 'paid', offer: offer({ access: 'paid', plans: [plan('Pro', 2000)] }) }, TODAY);
  assert.ok(!priceText(current, long, check).includes('blocks'));
  const stale = priceView({ pricing: 'paid', offer: offer({ access: 'paid', checkedAt: '2026-09-01' }) }, TODAY);
  assert.ok(priceText(stale, long, check).includes('may be out of date') && !priceText(stale, long, check).includes('blocks'));
});

test('every reason has words, and src/data/price-checks.json uses only known reasons', () => {
  for (const r of PRICE_REASONS) assert.ok(REASON_SHORT[r]?.length > 3, r);
  const data = JSON.parse(readFileSync(new URL('../src/data/price-checks.json', import.meta.url), 'utf8'));
  assert.ok(Object.keys(data).length > 0);
  for (const [slug, c] of Object.entries(data)) assert.ok(isPriceReason(c.reason), `${slug}: ${c.reason}`);
  assert.equal(isPriceReason('no'), false);
});

test('D19: privacy rows show only checked facts, in plain words', () => {
  assert.deepEqual(privacyRows({}), []);
  const src = 'https://example.com/terms';
  const rows = privacyRows({ facts: {
    commercialUse: { value: 'yes', plans: ['Pro', 'Pro (annual)', 'Max (3 seats)'], source: src, checkedAt: '2026-12-21' },
    trainsOnUserData: { value: 'no', source: src, checkedAt: '2026-12-21' },
    api: { value: 'yes', source: src, checkedAt: '2026-12-21' },
  } });
  assert.deepEqual(rows.map((r) => r.key), ['trainsOnUserData', 'commercialUse']);
  assert.equal(rows[0].value, 'No, by default');
  assert.equal(rows[1].value, 'Allowed on Pro, Max');
});

test('D20: rupee prices come only from current INR plans, cheapest first', () => {
  const plan = (name, amount, currency) => ({ name, amount, currency, period: 'month', unit: 'person' });
  const tool = (checkedAt) => ({ offer: { access: 'free-plan', billing: 'subscription', source: 'https://example.com/p', checkedAt, plans: [plan('Plus', 2000, 'USD'), plan('Pro', 199900, 'INR'), plan('Go', 39900, 'INR')] } });
  assert.deepEqual(rupeePlans(tool('2026-12-20'), '2026-12-21').map((p) => p.name), ['Go', 'Pro']);
  assert.deepEqual(rupeePlans(tool('2026-01-01'), '2026-12-21'), [], 'a stale offer shows no rupee price');
  assert.deepEqual(rupeePlans({}, '2026-12-21'), []);
});

console.log(`${passed} price tests passed`);
