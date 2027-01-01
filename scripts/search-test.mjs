// Tests for D03: intent search and shareable search state (src/lib/intent.ts, src/lib/searchState.ts), over the
// real catalog. Needs Node 22.18+ (runs TypeScript directly). `npm run test:search`.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { facetsOf } from '../src/lib/offer.ts';
import { createIndex, rank } from '../src/lib/search.ts';
import {
  checkConstraint,
  combineConstraints,
  createNameIndex,
  extractConstraints,
  FRESH_DAYS,
  parseQuery,
  relevantComparisons,
  relevantPipelines,
  removeConstraint,
  resolveName,
  searchTools,
  similarTools,
} from '../src/lib/intent.ts';
import { DEFAULT_FILTERS, FILTER_PARAMS, hasFilters, parseFilters, parseUnder, serializeFilters } from '../src/lib/searchState.ts';
import { SEARCH_PARAMS, THEME_SCRIPT } from '../src/lib/theme.mjs';
import { activeFilterCount, constraintLabel, filterChips, matchReason, money } from '../src/lib/searchView.ts';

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

// The catalog as the site's index sees it (src/lib/catalog.ts toIndexEntry).
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const taxonomy = read('../src/data/taxonomy.json');
const categoryOfCap = new Map(taxonomy.capabilities.map((c) => [c.id, c.category]));
const dir = new URL('../src/data/tools/', import.meta.url);
const raw = readdirSync(dir)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const TOOLS = raw
  .map((t) => ({
    slug: t.slug,
    name: t.name,
    pricing: t.pricing,
    skillLevel: t.skillLevel,
    capabilities: t.capabilities,
    category: categoryOfCap.get(t.capabilities[0]),
    popularity: t.popularity,
    addedAt: t.addedAt,
    ...(t.openSource ? { openSource: true } : {}),
    ...(facetsOf(t) ? { facets: facetsOf(t) } : {}),
  }))
  .sort((a, b) => b.popularity - a.popularity);
const bySlug = new Map(TOOLS.map((t) => [t.slug, t]));
const capabilities = taxonomy.capabilities.map((c) => ({ id: c.id, keywords: c.keywords }));
const labels = Object.fromEntries(taxonomy.capabilities.map((c) => [c.id, c.label]));
const index = createIndex(raw.map((t) => ({ id: t.slug, name: t.name, text: t.tagline, caps: t.capabilities.map((c) => labels[c] ?? c).join(' ') })));
const candidates = new Map(TOOLS.map((t) => [t.slug, { id: t.slug, name: t.name, capabilities: t.capabilities, weight: 0.5 + t.popularity / 100 }]));
const rankFn = (q) => rank(index, q, candidates, capabilities);

// Curated pages these tests rely on; checked against a build when dist/ exists.
const COMPARISONS = new Set(['chatgpt-vs-claude', 'fireflies-ai-vs-otter-ai', 'claude-vs-gemini']);
const ALTERNATIVES = new Set(['chatgpt', 'otter-ai']);
const ctx = { names: createNameIndex(TOOLS), comparisons: COMPARISONS, alternatives: ALTERNATIVES };
// "Today" for these tests: never before the newest check in the catalog, or new checks
// would count as not yet made (a check dated after "today" is not current).
const TODAY = raw.reduce((max, t) => (t.offer?.checkedAt > max ? t.offer.checkedAt : max), '2026-12-16');
const filters = (fields) => ({ ...DEFAULT_FILTERS, ...fields });
const search = (q, fields = {}, today = TODAY) => searchTools(TOOLS, filters({ q, ...fields }), ctx, rankFn, today);
const intentOf = (q) => parseQuery(q, ctx).intent;

if (existsSync(new URL('../dist/compare/', import.meta.url))) {
  test('the curated pages used here exist in the build', () => {
    for (const slug of COMPARISONS) assert.ok(existsSync(new URL(`../dist/compare/${slug}/index.html`, import.meta.url)), slug);
    for (const slug of ALTERNATIVES) assert.ok(existsSync(new URL(`../dist/alternatives/${slug}/index.html`, import.meta.url)), slug);
  });
}

// Names.
test('exact names, aliases and spacing resolve', () => {
  for (const [phrase, slug] of [['ChatGPT', 'chatgpt'], ['chat gpt', 'chatgpt'], ['otter', 'otter-ai'], ['Otter.ai', 'otter-ai'], ['fireflies', 'fireflies-ai'], ['claude', 'claude']])
    assert.deepEqual(resolveName(phrase, ctx.names), { status: 'one', slug }, phrase);
});
test('an exact name wins over a longer one ("claude" is not Claude Code)', () => assert.equal(resolveName('claude code', ctx.names).slug, 'claude-code'));
test('misspellings resolve when only one name is that close', () => {
  assert.deepEqual(resolveName('chatgtp', ctx.names), { status: 'one', slug: 'chatgpt', fuzzy: true });
  assert.deepEqual(resolveName('fireflys', ctx.names), { status: 'one', slug: 'fireflies-ai', fuzzy: true });
  assert.deepEqual(resolveName('claud', ctx.names), { status: 'one', slug: 'claude', fuzzy: true }, 'a name the phrase starts wins a tie');
  assert.equal(intentOf('claud vs gemni').href, '/compare/claude-vs-gemini/');
});
test('ambiguous names are never resolved to one tool', () => {
  assert.equal(resolveName('copilot', ctx.names).status, 'ambiguous');
  assert.deepEqual(resolveName('cal', ctx.names), { status: 'ambiguous', slugs: ['cal-ai', 'cal-com'] });
});
test('unknown names resolve to nothing', () => assert.deepEqual(resolveName('qwzxv', ctx.names), { status: 'none' }));

// Comparisons.
test('"chatgpt vs claude" and the reverse open the curated page', () => {
  for (const q of ['chatgpt vs claude', 'Claude vs ChatGPT', 'ChatGPT vs. Claude!', 'claude versus chatgpt', 'compare chatgpt and claude', 'chatgpt compared to claude'])
    assert.deepEqual([intentOf(q).href, intentOf(q).curated], ['/compare/chatgpt-vs-claude/', 'chatgpt-vs-claude'], q);
});
test('"otter vs fireflies" resolves aliases to the curated page', () => assert.equal(intentOf('otter vs fireflies').href, '/compare/fireflies-ai-vs-otter-ai/'));
test('misspelt comparisons still resolve', () => assert.equal(intentOf('chatgtp vs claude').href, '/compare/chatgpt-vs-claude/'));
test('an uncurated pair gets the custom comparison, in the order asked', () => assert.equal(intentOf('midjourney vs chatgpt').href, '/compare/custom/?tools=midjourney,chatgpt'));
test('three and four picks get the custom comparison', () => {
  assert.equal(intentOf('compare chatgpt, claude and gemini').href, '/compare/custom/?tools=chatgpt,claude,gemini');
  assert.equal(intentOf('chatgpt vs claude vs gemini vs perplexity').href, '/compare/custom/?tools=chatgpt,claude,gemini,perplexity-ai');
});
test('a fifth pick is never dropped: no link, every pick reported', () => {
  const i = intentOf('compare chatgpt, claude, gemini, perplexity and midjourney');
  assert.equal(i.problem, 'too-many');
  assert.equal(i.href, undefined);
  assert.equal(i.picks.length, 5);
});
test('an ambiguous or unknown pick gives no link and says which', () => {
  const i = intentOf('copilot vs claude');
  assert.equal(i.problem, 'unresolved');
  assert.equal(i.href, undefined);
  assert.equal(i.picks[0].status, 'ambiguous');
  assert.equal(intentOf('qwzxv vs claude').picks[0].status, 'none');
});
test('the same tool twice is not a comparison', () => assert.equal(intentOf('claude vs claude').problem, 'too-few'));
test('constraints do not break a comparison', () => assert.equal(intentOf('chatgpt vs claude for beginners').href, '/compare/chatgpt-vs-claude/'));

// Alternatives.
test('"alternatives to x" opens the alternatives page when there is one', () => {
  for (const q of ['alternatives to chatgpt', 'chatgpt alternatives', 'best alternative to ChatGPT', 'apps like chatgpt'])
    assert.deepEqual(intentOf(q).href, '/alternatives/chatgpt/', q);
});
test('without an alternatives page, no link: similar tools come from shared capabilities', () => {
  const i = intentOf('alternatives to fathom');
  assert.equal(i.kind, 'alternatives');
  assert.equal(i.href, undefined);
  const similar = similarTools('fathom', TOOLS).map((t) => t.slug);
  assert.ok(similar.length > 0 && !similar.includes('fathom'));
  assert.ok(similar.every((s) => bySlug.get(s).capabilities.some((c) => bySlug.get('fathom').capabilities.includes(c))));
});
test('a task is not a name', () => assert.equal(intentOf('meeting notes').kind, 'search'));

// Constraints.
const keys = (q) => extractConstraints(q, ctx.names).constraints.map((c) => ('value' in c ? `${c.key}:${c.value}` : c.key));
test('constraint words are recognised and taken out of the text search', () => {
  assert.deepEqual(keys('free meeting notes'), ['access:free']);
  assert.equal(parseQuery('free meeting notes', ctx).rest, 'meeting notes');
  assert.deepEqual(keys('open source image generator'), ['opensource']);
  assert.deepEqual(keys('video editor with a free trial'), ['access:trial']);
  assert.deepEqual(keys('notes app for beginners offline'), ['offline', 'skill:beginner']);
  assert.deepEqual(keys('transcription no signup'), ['noaccount']);
  assert.deepEqual(keys('screen recorder for mac'), ['platform:macos']);
  assert.deepEqual(keys('chrome extension for writing'), ['platform:browser-extension']);
  assert.equal(parseQuery('notes app for beginners offline', ctx).rest, 'notes app');
});
test('"web design" is a task, not the web platform', () => assert.deepEqual(keys('web design'), []));
test('a number without a currency or period is no budget', () => {
  assert.deepEqual(keys('summarise videos under 5 minutes'), []);
  assert.equal(parseQuery('summarise videos under 5 minutes', ctx).rest, 'summarise videos under 5 minutes');
});
test('budgets: currency, amount in minor units, strict "under", inclusive "up to", period', () => {
  const [a] = extractConstraints('meeting notes under ₹500').constraints;
  assert.deepEqual([a.max, a.currency, a.period, a.inclusive], [50000, 'INR', 'month', false]);
  const [b] = extractConstraints('writer up to $20 per year').constraints;
  assert.deepEqual([b.max, b.currency, b.period, b.inclusive], [2000, 'USD', 'year', true]);
  const [c] = extractConstraints('below 1,000 rupees a month').constraints;
  assert.deepEqual([c.max, c.currency], [100000, 'INR']);
});
test('unsupported constraints are reported, not ignored', () => {
  assert.deepEqual(extractConstraints('video editor no watermark').unsupported.map((u) => u.key), ['watermark']);
  assert.deepEqual(extractConstraints('logo maker under 20 a month').unsupported, [{ key: 'price', reason: 'no-currency', phrase: 'under 20 a month' }]);
});
test('a catalog name keeps its words: they are not read as filters', () => {
  const names = createNameIndex([{ slug: 'free-offline-notes', name: 'Free Offline Notes' }]);
  assert.deepEqual(extractConstraints('free offline notes', names).constraints, []);
  assert.deepEqual(extractConstraints('free offline notes', undefined).constraints.map((c) => c.key), ['access', 'offline']);
});
test('input is cut to the search box length', () => assert.equal(parseQuery('a'.repeat(300), ctx).query.length, 100));

// Matching against verified facts.
test('"free meeting notes": only verified free access; paid, trial-only and unknown are not strict results', () => {
  const r = search('free meeting notes');
  assert.ok(r.tools.length >= 2, 'some verified free meeting tools');
  for (const t of r.tools) assert.ok(['free', 'free-plan'].includes(t.facets?.access), t.slug);
  for (const t of r.related) assert.equal(t.facets?.access, undefined, `${t.slug} is related only when unknown`);
  assert.ok(![...r.tools, ...r.related].some((t) => ['trial', 'paid', 'credits'].includes(t.facets?.access)));
  assert.ok(r.tools.some((t) => t.slug === 'otter-ai'));
});
test('"open source image generator" leaves out closed products entirely', () => {
  const r = search('open source image generator');
  assert.ok(r.tools.length > 0);
  assert.ok(r.tools.every((t) => t.openSource));
  assert.equal(r.related.length, 0);
  assert.ok(!r.tools.some((t) => t.slug === 'midjourney'));
  for (const slug of ['comfyui', 'invokeai']) assert.ok(r.tools.some((t) => t.slug === slug), slug);
});
test('"under ₹500": strict, same currency and period, unknowns and other currencies left out', () => {
  const r = search('chat assistant under ₹500');
  const slugs = r.tools.map((t) => t.slug);
  assert.ok(slugs.includes('chatgpt') && slugs.includes('gemini'), 'ChatGPT Go and Gemini Plus are ₹399');
  assert.ok(!slugs.includes('claude'), 'USD-only prices are never converted');
  for (const t of r.tools) assert.equal(r.evidence.get(t.slug).find((e) => e.key === 'price').price[1], 'INR');
  assert.ok(r.related.every((t) => !t.facets?.prices), 'only tools without prices are related');
});
test('"under" excludes the limit itself; "up to" includes it', () => {
  const tool = { slug: 'x', name: 'X', pricing: 'paid', skillLevel: 'beginner', capabilities: [], facets: { access: 'paid', prices: [[50000, 'INR', 'month']], checked: TODAY } };
  const [under] = extractConstraints('under ₹500').constraints;
  const [upTo] = extractConstraints('up to ₹500').constraints;
  assert.equal(checkConstraint(tool, under, TODAY).verdict, 'no');
  assert.equal(checkConstraint(tool, upTo, TODAY).verdict, 'yes');
  const [yearly] = extractConstraints('under ₹600 a year').constraints;
  assert.equal(checkConstraint(tool, yearly, TODAY).verdict, 'no', 'a monthly price is not a yearly one');
});
test(`H05: facts checked more than ${FRESH_DAYS} days ago are unknown, never current`, () => {
  const [free] = extractConstraints('free').constraints;
  const otter = bySlug.get('otter-ai');
  assert.equal(checkConstraint(otter, free, TODAY).verdict, 'yes');
  const late = checkConstraint(otter, free, '2027-03-01');
  assert.deepEqual([late.verdict, late.stale], ['unknown', true]);
  const r = search('free meeting notes', {}, '2027-03-01');
  assert.ok(!r.tools.some((t) => t.slug === 'otter-ai') && r.related.some((t) => t.slug === 'otter-ai'));
});
test('a query with only constraints lists the catalog in popularity order', () => {
  const r = search('open source');
  assert.equal(r.parsed.rest, '');
  assert.deepEqual(r.tools.map((t) => t.slug), TOOLS.filter((t) => t.openSource).map((t) => t.slug));
});
test('legacy filters behave as on the Tools page', () => {
  const r = search('', { pricing: 'free-start', skill: 'beginner', category: TOOLS[0].category });
  assert.ok(r.tools.length > 0);
  assert.ok(r.tools.every((t) => t.pricing !== 'paid' && t.skillLevel === 'beginner' && t.category === TOOLS[0].category));
  const newest = search('', { sort: 'newest' }).tools;
  assert.ok(newest[0].addedAt >= newest.at(-1).addedAt);
  assert.equal(search('meeting notes', { sort: 'newest' }).tools[0].slug, search('meeting notes').tools[0].slug, 'a query keeps relevance order');
});
test('no matches is an empty result, not an error', () => {
  const r = search('qwzxvplugh');
  assert.deepEqual([r.tools.length, r.related.length], [0, 0]);
});

// Visible filters and the query.
test('visible filters win over the same constraint in the query', () => {
  const { constraints, overridden } = combineConstraints(filters({ skill: 'advanced' }), extractConstraints('notes for beginners').constraints);
  assert.deepEqual(constraints, []);
  assert.deepEqual(overridden.map((c) => c.key), ['skill']);
  const both = combineConstraints(filters({ access: 'trial' }), extractConstraints('free notes').constraints);
  assert.deepEqual(both.constraints.map((c) => c.value), ['trial']);
});
test('removing an inferred filter removes its words and keeps the rest', () => {
  const q = 'free meeting notes for mac';
  const [free, mac] = extractConstraints(q).constraints;
  assert.equal(removeConstraint(q, free), 'meeting notes for mac');
  assert.equal(removeConstraint(q, mac), 'free meeting notes');
});

// Related comparisons and pipelines.
test('only comparisons between top results are suggested', () => {
  const meeting = search('meeting notes').tools.map((t) => t.slug);
  assert.deepEqual(relevantComparisons(COMPARISONS, meeting), ['fireflies-ai-vs-otter-ai']);
  assert.deepEqual(relevantComparisons(COMPARISONS, search('free meeting notes').tools.map((t) => t.slug)).includes('chatgpt-vs-claude'), false);
});
test('only pipelines for the task are suggested', () => {
  const pipelines = read('../src/data/pipelines.json').map((p) => ({ slug: p.slug, capabilities: p.steps.map((s) => s.capability) }));
  const found = relevantPipelines(pipelines, new Set(['meeting-notes']));
  assert.ok(found.every((p) => p.capabilities.includes('meeting-notes')));
  assert.deepEqual(relevantPipelines(pipelines, new Set()), []);
});

// The address.
const OPTS = { categories: taxonomy.categories.map((c) => c.id) };
const CATEGORY = taxonomy.categories[0].id;
test('legacy links keep working', () => {
  assert.deepEqual(parseFilters('?q=meeting+notes', OPTS), filters({ q: 'meeting notes' }));
  assert.deepEqual(parseFilters('', OPTS), DEFAULT_FILTERS);
  assert.equal(serializeFilters(DEFAULT_FILTERS, OPTS), '');
});
test('round trip for every filter', () => {
  const f = filters({ q: 'meeting notes', category: CATEGORY, pricing: 'free-start', skill: 'beginner', sort: 'newest', access: 'free', platform: 'macos', offline: true, noaccount: true, opensource: true, under: { max: 50000, currency: 'INR', period: 'month' } });
  const text = serializeFilters(f, OPTS);
  assert.equal(text, `?q=meeting+notes&category=${CATEGORY}&pricing=free-start&skill=beginner&access=free&under=500-INR&platform=macos&offline=1&noaccount=1&opensource=1&sort=newest`);
  assert.deepEqual(parseFilters(text, OPTS), f);
});
test('invalid values fall back to defaults', () =>
  assert.deepEqual(parseFilters('?pricing=gratis&skill=god&sort=random&platform=amiga&access=lifetime&under=abc&category=nope&offline=maybe', OPTS), DEFAULT_FILTERS));
test('repeated parameters: the first valid value wins', () => assert.deepEqual(parseFilters('?pricing=nope&pricing=paid&pricing=free', OPTS).pricing, 'paid'));
test('other parameters are kept in place; defaults are left out', () =>
  assert.equal(serializeFilters(filters({ q: 'notes', sort: 'popular' }), OPTS, '?theme=light&q=old&utm_source=x'), '?theme=light&utm_source=x&q=notes'));
test('a category page: its category is the default; ?category=all shows everything', () => {
  const opts = { ...OPTS, defaultCategory: CATEGORY };
  assert.equal(parseFilters('', opts).category, CATEGORY);
  assert.equal(parseFilters('?category=all', opts).category, '');
  assert.equal(serializeFilters(filters({ category: CATEGORY }), opts), '');
  assert.equal(serializeFilters(filters({ category: '' }), opts), '?category=all');
  assert.equal(hasFilters(filters({ category: CATEGORY }), opts), false);
});
test('budgets in the address', () => {
  assert.deepEqual(parseUnder('20-usd-year'), { max: 2000, currency: 'USD', period: 'year' });
  assert.deepEqual(parseUnder('500-JPY'), { max: 500, currency: 'JPY', period: 'month' });
  for (const bad of ['0-USD', '-5-USD', '5-XX', '5-QQQ', '1e9-USD', '5']) assert.equal(parseUnder(bad), undefined, bad);
});
test('long queries are cut in the address too', () => assert.equal(parseFilters(`?q=${'a'.repeat(300)}`, OPTS).q.length, 100));
test('the script in <head> knows every search parameter, so a shared search never shows the unfiltered tools first', () => {
  assert.deepEqual(SEARCH_PARAMS, [...FILTER_PARAMS, 'view']);
  // The test the script runs on the address, taken from its own text.
  const source = THEME_SCRIPT.match(/if\((\/.+?\/)\.test\(location\.search\)\)document\.documentElement\.dataset\.filtered=''/)?.[1];
  assert.ok(source, 'THEME_SCRIPT sets data-filtered from the address');
  const marks = new RegExp(source.slice(1, -1));
  const all = { q: 'notes', category: 'all', pricing: 'paid', skill: 'beginner', sort: 'newest', access: 'free', platform: 'macos', offline: true, noaccount: true, opensource: true, under: parseUnder('500-INR') };
  for (const [key, value] of Object.entries(all)) {
    const address = serializeFilters({ ...DEFAULT_FILTERS, [key]: value }, OPTS, 'utm_source=x');
    assert.ok(marks.test(address), `${key}: ${address}`);
  }
  assert.ok(marks.test('?view=list'));
  for (const address of ['', '?theme=light', '?utm_source=x&tools=a,b', '?preview=1', '?quality=1']) assert.ok(!marks.test(address), address);
});

// U03: how the page words a search (src/lib/searchView.ts).
test('constraint labels are plain words; budgets keep their currency', () => {
  assert.equal(constraintLabel({ key: 'access', value: 'free', phrase: 'free' }), 'Free to use');
  assert.equal(constraintLabel({ key: 'platform', value: 'macos', phrase: 'mac' }), 'macOS');
  assert.equal(constraintLabel({ key: 'price', max: 50000, currency: 'INR', period: 'month', inclusive: false, phrase: '' }), 'Under ₹500 a month');
  assert.equal(money(999, 'USD'), '$9.99');
  assert.equal(money(500, 'JPY'), '¥500');
});
test('chips: visible filters and query words, each removable on its own', () => {
  const f = filters({ q: 'free meeting notes', skill: 'beginner', offline: true });
  const parsed = parseQuery(f.q, ctx);
  const chips = filterChips(f, parsed.constraints, { categoryLabel: () => undefined, removeFromQuery: removeConstraint });
  assert.deepEqual(chips.map((c) => c.label), ['Beginner', 'Works offline', 'Free to use']);
  assert.equal(chips[0].without.skill, '');
  assert.equal(chips[0].without.offline, true, 'removing one chip keeps the others');
  assert.equal(chips[2].fromQuery, true);
  assert.equal(chips[2].without.q, 'meeting notes', 'removing a query chip removes its words');
});
test('a category page does not offer its own category as a chip, nor count it', () => {
  const f = filters({ category: CATEGORY });
  assert.deepEqual(filterChips(f, [], { categoryLabel: () => 'X', defaultCategory: CATEGORY, removeFromQuery: removeConstraint }), []);
  assert.equal(activeFilterCount(f, CATEGORY), 0);
  assert.equal(activeFilterCount(filters({ category: CATEGORY, pricing: 'paid', opensource: true })), 2 + 1);
});
test('match reasons say what matched and which checked facts back it', () => {
  const opts = { capabilityLabels: labels, capabilityKeywords: capabilities, constraints: [] };
  const otter = bySlug.get('otter-ai');
  assert.match(matchReason(otter, { rest: 'meeting notes' }, undefined, opts), /^For meeting notes$/);
  assert.equal(matchReason(otter, { rest: 'otter' }, undefined, opts), 'Name matches');
  assert.equal(matchReason(otter, { rest: '' }, undefined, opts), '', 'nothing to explain without a search');
  const free = { key: 'access', value: 'free', phrase: 'free' };
  const offline = { key: 'offline', phrase: 'offline' };
  const reason = matchReason(otter, { rest: '' }, [{ key: 'access', verdict: 'yes', checked: '2026-12-14' }, { key: 'offline', verdict: 'unknown' }], { ...opts, constraints: [free, offline] });
  assert.equal(reason, 'Free to use · checked 2026-12-14 · Not checked: works offline');
});

console.log(`${passed} tests passed.`);
