// Tests for the agent-ready checker (worker/analyze.ts, worker/scan.ts), the Worker's API answers (worker/index.ts) and
// the OpenAPI description (worker/openapi.ts). Needs Node 22.18+ (runs
// TypeScript directly). `npm run test:agent-check` runs the offline tests; add `-- --live <site> ...` to also
// scan real sites with the honest user agent and print a summary.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { htmlFacts, isAllowed, normalizeTarget, parseRobots } from '../worker/analyze.ts';
import { API_ERRORS, problemType } from '../worker/errors.ts';
import worker from '../worker/index.ts';
import { openApiDocument } from '../worker/openapi.ts';
import { safeFetch, scanSite, UnreachableError } from '../worker/scan.ts';

let passed = 0;
const test = async (name, fn) => {
  try {
    await fn();
    passed++;
  } catch (err) {
    console.error(`✗ ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
};

// Addresses: only public websites.
await test('accepts plain domains and adds https', () => assert.equal(normalizeTarget('example.com/pricing').href, 'https://example.com/pricing'));
await test('keeps http when given', () => assert.equal(normalizeTarget('http://example.com').protocol, 'http:'));
for (const bad of [
  'http://127.0.0.1/', 'http://10.0.0.5', '169.254.169.254', 'http://[::1]/', 'http://0x7f000001/', 'http://2130706433/',
  'localhost', 'http://localhost:8080', 'printer.local', 'db.internal', 'ftp://example.com', 'file:///etc/passwd',
  'https://user:pass@example.com', 'https://example.com:8443/', 'javascript:alert(1)', 'intranet', '', 'a'.repeat(600),
]) {
  await test(`refuses ${bad.slice(0, 40) || '(empty)'}`, () => assert.ok('error' in normalizeTarget(bad)));
}

// robots.txt rules.
const robots = parseRobots(`# test
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
User-agent: PerplexityBot
Disallow: /private/
Allow: /private/ok$

User-agent: *
Disallow: /admin
Content-Signal: search=yes, ai-train=no
Sitemap: https://example.com/sitemap.xml`);
await test('blocks a named agent', () => assert.equal(isAllowed(robots, 'GPTBot', '/'), false));
await test('groups share rules', () => assert.equal(isAllowed(robots, 'PerplexityBot', '/private/x'), false));
await test('longest rule wins; $ anchors', () => {
  assert.equal(isAllowed(robots, 'ClaudeBot', '/private/ok'), true);
  assert.equal(isAllowed(robots, 'ClaudeBot', '/private/okay'), false);
});
await test('others fall back to *', () => {
  assert.equal(isAllowed(robots, 'Claude-User', '/'), true);
  assert.equal(isAllowed(robots, 'Claude-User', '/admin/x'), false);
});
await test('reads sitemaps and content signals', () => {
  assert.deepEqual(robots.sitemaps, ['https://example.com/sitemap.xml']);
  assert.equal(robots.contentSignal, 'search=yes, ai-train=no');
});

// HTML facts.
const html = `<!doctype html><html lang="en"><head><title>Acme Bakery | Fresh bread</title>
<meta name="description" content="Bread &amp; cakes in Leeds."><meta property="og:site_name" content="Acme Bakery">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Bakery"},{"@type":"WebSite"}]}</script>
<script src="https://www.google.com/recaptcha/api.js"></script></head>
<body><header><nav><a href="/menu/">Menu</a><a href="/about/">About us</a><a href="https://other.com/">Partner</a><a href="/menu/#top">Menu again</a></nav></header>
<h1>Fresh bread</h1><img src="a.jpg" alt="Loaf"><img src="b.jpg"><button></button><a href="/x"><svg></svg></a>
<form toolname="order"><input id="q" type="text"><label for="q">Item</label><input type="email"><input type="password"><input type="hidden" name="t"></form>
<p>${'Lovely bread. '.repeat(50)}</p></body></html>`;
const facts = htmlFacts(html, new URL('https://acme-bakery.com/'));
await test('title, description, name, lang', () => {
  assert.equal(facts.title, 'Acme Bakery | Fresh bread');
  assert.equal(facts.description, 'Bread & cakes in Leeds.');
  assert.equal(facts.siteName, 'Acme Bakery');
  assert.equal(facts.lang, 'en');
});
await test('structured data types', () => assert.deepEqual(facts.jsonLdTypes, ['Bakery', 'WebSite']));
await test('nav links: same site, no duplicates', () => assert.deepEqual(facts.navLinks.map((l) => l.text), ['Menu', 'About us']));
await test('images, controls, fields', () => {
  assert.equal(facts.images, 2);
  assert.equal(facts.imagesWithoutAlt, 1);
  assert.equal(facts.unnamedControls, 2);
  assert.equal(facts.fields, 3);
  assert.equal(facts.unlabelledFields, 2);
  assert.equal(facts.passwordField, true);
});
await test('captcha and WebMCP markers', () => {
  assert.deepEqual(facts.captcha, ['reCAPTCHA']);
  assert.equal(facts.webmcp, true);
});
await test('an empty app shell needs JavaScript', () => {
  const shell = htmlFacts('<html><body><div id="root"></div><script src="/app.js"></script></body></html>', new URL('https://shell-app.com/'));
  assert.equal(shell.appShell, true);
});

// The whole report from canned responses, through scanSite with a fake fetcher.
const pages = {
  'https://acme-bakery.com/robots.txt': [200, 'text/plain', 'User-agent: ChatGPT-User\nDisallow: /\nUser-agent: *\nAllow: /'],
  'https://acme-bakery.com/': [200, 'text/html', html, { 'strict-transport-security': 'max-age=31536000', 'x-content-type-options': 'nosniff', server: 'nginx/1.25.3' }],
  'https://acme-bakery.com/llms.txt': [200, 'text/html', '<!doctype html><html></html>'],
  'https://acme-bakery.com/sitemap.xml': [200, 'application/xml', '<urlset><url><loc>https://acme-bakery.com/menu/</loc></url><url><loc>https://evil.example/</loc></url></urlset>'],
  'http://acme-bakery.com/': [301, 'text/html', '', { location: 'https://acme-bakery.com/' }],
};
const fakeFetch = async (url) => {
  const hit = pages[url];
  if (!hit) return new Response('not found', { status: 404, headers: { 'content-type': 'text/plain' } });
  const [status, type, body, extra = {}] = hit;
  return new Response(status === 301 ? null : body, { status, headers: { 'content-type': type, ...extra } });
};
const report = await scanSite(fakeFetch, new URL('https://acme-bakery.com/'), new Date('2026-12-12T00:00:00Z'));
const byId = Object.fromEntries(report.checks.map((c) => [c.id, c]));
await test('flags assistants blocked for users', () => assert.equal(byId['ai-agents'].status, 'fail'));
await test('llms.txt that is a web page fails', () => assert.equal(byId['llms-txt'].status, 'fail'));
await test('sitemap urls stay on the site', () => assert.deepEqual(report.site.sitemapUrls, ['https://acme-bakery.com/menu/']));
await test('security headers counted', () => {
  assert.equal(byId.hsts.status, 'pass');
  assert.equal(byId.csp.status, 'fail');
  assert.equal(byId['version-leak'].status, 'warn');
  assert.equal(byId.https.status, 'pass');
  assert.ok(report.security.total >= 10);
});
await test('score is 0 to 100', () => assert.ok(report.score > 0 && report.score < 100));
await test('robots forbidding us skips the page', async () => {
  const shy = async (url) => (url.endsWith('/robots.txt') ? new Response('User-agent: AIToolVerse-catalog-check\nDisallow: /', { headers: { 'content-type': 'text/plain' } }) : fakeFetch(url));
  const r = await scanSite(shy, new URL('https://acme-bakery.com/'));
  assert.equal(r.checks.find((c) => c.id === 'reachable').status, 'warn');
});
await test('an unreachable page gives a clear error, not a score', async () => {
  const down = async (url) => (url.endsWith('/robots.txt') ? new Response('', { status: 404 }) : new Response('bad gateway', { status: 522 }));
  await assert.rejects(scanSite(down, new URL('https://acme-bakery.com/')), (err) => err instanceof UnreachableError && /server error \(HTTP 522\)/.test(err.message));
  const noHost = async () => new Response('', { status: 530 });
  await assert.rejects(scanSite(noHost, new URL('https://acme-bakery.com/')), /could not be found or reached/);
  const missing = async () => new Response('nope', { status: 404 });
  await assert.rejects(scanSite(missing, new URL('https://acme-bakery.com/nope')), /was not found/);
});
await test('a bot wall is scored, not treated as unreachable', async () => {
  const wall = async (url) => (url.endsWith('/robots.txt') ? new Response('', { status: 404 }) : new Response('<html><title>Just a moment...</title></html>', { status: 403, headers: { 'content-type': 'text/html' } }));
  const r = await scanSite(wall, new URL('https://acme-bakery.com/'));
  assert.equal(r.checks.find((c) => c.id === 'reachable').status, 'fail');
});
await test('redirects to private addresses are refused', async () => {
  const sneaky = async () => new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/latest/meta-data/' } });
  const f = await safeFetch(sneaky, 'https://acme-bakery.com/', { maxBytes: 1000 });
  assert.equal(f.status, 0);
  assert.match(f.error, /do not visit/);
});
await test('WebMCP tools in the page\'s own script are found', async () => {
  const withScript = async (url) => {
    if (url === 'https://acme-bakery.com/') return new Response('<html><head><title>A</title><script type="module" src="/_astro/app.js"></script><script src="https://cdn.other.com/x.js"></script></head><body>Hi</body></html>', { headers: { 'content-type': 'text/html' } });
    if (url === 'https://acme-bakery.com/_astro/app.js') return new Response('var d=document;d.modelContext&&d.modelContext.registerTool({name:"s"})', { headers: { 'content-type': 'text/javascript' } });
    if (url.startsWith('https://cdn.other.com/')) throw new Error('fetched another site');
    return fakeFetch(url);
  };
  const r = await scanSite(withScript, new URL('https://acme-bakery.com/'));
  assert.equal(r.checks.find((c) => c.id === 'webmcp').status, 'pass');
  assert.equal(report.checks.find((c) => c.id === 'webmcp').status, 'pass'); // the canned page has a toolname form
});
await test('a blocked page gives a partial result with the reason, and no host guess', async () => {
  const limited = async (url) => (url === 'https://acme-bakery.com/' ? new Response('slow down', { status: 429, headers: { 'content-type': 'text/html', 'cf-ray': 'x' } }) : fakeFetch(url));
  const r = await scanSite(limited, new URL('https://acme-bakery.com/'));
  assert.match(r.partial, /HTTP 429 \(too many requests\)/);
  assert.equal(r.site.hosting, undefined);
  assert.equal(r.security.total, 0);
  assert.equal(report.partial, undefined);
});
await test('a page cut at the size cap does not report a missing heading', async () => {
  const huge = async (url) =>
    url === 'https://acme-bakery.com/' ? new Response('<html><head><title>Big</title></head><body>' + 'x'.repeat(300_000) + '<h1>Late</h1></body></html>', { headers: { 'content-type': 'text/html' } }) : fakeFetch(url);
  const r = await scanSite(huge, new URL('https://acme-bakery.com/'));
  const h = r.checks.find((c) => c.id === 'heading');
  assert.equal(h.status, 'info');
  assert.equal(r.checks.find((c) => c.id === 'structured-data').status, 'info');
});
await test('bodies are capped', async () => {
  const big = async () => new Response('x'.repeat(50_000), { headers: { 'content-type': 'text/plain' } });
  assert.equal((await safeFetch(big, 'https://acme-bakery.com/', { maxBytes: 1000 })).body.length, 1000);
});

// The OpenAPI description (/openapi.json) and the API catalog that links it.
const schemas = openApiDocument.components.schemas;
const resolve = (s) => (s.$ref ? schemas[s.$ref.replace('#/components/schemas/', '')] : s);
// A small JSON Schema check for the keywords openapi.ts uses. Strict: a key the schema does not describe fails too,
// so the description cannot fall behind the real output.
const conforms = (value, schema, where = '$') => {
  const s = resolve(schema);
  assert.ok(s, `${where}: unknown $ref ${schema.$ref}`);
  if (s.allOf) {
    const merged = { type: 'object', required: [], properties: {} };
    for (const part of s.allOf.map(resolve)) merged.required.push(...(part.required ?? [])), Object.assign(merged.properties, part.properties);
    return conforms(value, merged, where);
  }
  const kind = Array.isArray(value) ? 'array' : Number.isInteger(value) ? 'integer' : typeof value;
  if (s.type) assert.ok(s.type === kind || (s.type === 'number' && kind === 'integer'), `${where}: expected ${s.type}, got ${kind}`);
  if (s.enum) assert.ok(s.enum.includes(value), `${where}: ${JSON.stringify(value)} not in enum`);
  if ('const' in s) assert.equal(value, s.const, `${where}: expected const`);
  if (s.minimum !== undefined) assert.ok(value >= s.minimum, `${where}: below minimum`);
  if (s.maximum !== undefined) assert.ok(value <= s.maximum, `${where}: above maximum`);
  if (s.pattern) assert.match(value, new RegExp(s.pattern), `${where}: pattern`);
  if (s.format === 'date') assert.match(value, /^\d{4}-\d{2}-\d{2}$/, `${where}: date`);
  if (s.format === 'uri') assert.doesNotThrow(() => new URL(value), `${where}: uri`);
  if (kind === 'object') {
    for (const key of s.required ?? []) assert.ok(key in value, `${where}.${key}: required`);
    for (const [key, v] of Object.entries(value)) {
      assert.ok(s.properties?.[key], `${where}.${key}: not in the schema`);
      conforms(v, s.properties[key], `${where}.${key}`);
    }
  }
  if (kind === 'array') {
    if (s.minItems !== undefined) assert.ok(value.length >= s.minItems, `${where}: too few items`);
    if (s.maxItems !== undefined) assert.ok(value.length <= s.maxItems, `${where}: too many items`);
    value.forEach((v, i) => {
      const item = s.prefixItems?.[i] ?? s.items;
      if (item) conforms(v, item, `${where}[${i}]`);
    });
  }
};

await test('OpenAPI is 3.1 with a server and every $ref resolves', () => {
  assert.match(openApiDocument.openapi, /^3\.1\.\d+$/);
  assert.equal(openApiDocument.servers[0].url, 'https://aitoolverse.ai');
  const refs = JSON.stringify(openApiDocument).match(/"\$ref":"[^"]+"/g) ?? [];
  assert.ok(refs.length > 5);
  for (const r of refs) assert.ok(schemas[r.slice(8, -1).replace('#/components/schemas/', '')], `${r} does not resolve`);
});
await test('OpenAPI documents every error code and status the checker returns', () => {
  assert.deepEqual(schemas.Problem.properties.code.enum, Object.keys(API_ERRORS));
  const responses = openApiDocument.paths['/api/agent-check'].get.responses;
  for (const [code, { status }] of Object.entries(API_ERRORS)) {
    if (code === 'not-found') continue; // other /api/ paths, not this operation
    assert.ok(responses[status]?.content?.['application/problem+json'], `no ${status} problem response for ${code}`);
  }
  assert.ok(responses[429].headers['Retry-After'] && responses[405].headers.Allow);
});
await test('the scan report matches its published schema', () => conforms(JSON.parse(JSON.stringify(report)), schemas.ScanReport));
await test('the API catalog links the OpenAPI description', () => {
  const catalog = JSON.parse(readFileSync(new URL('../public/.well-known/api-catalog', import.meta.url), 'utf8'));
  const api = catalog.linkset.find((l) => l.anchor === 'https://aitoolverse.ai/api/agent-check');
  assert.equal(api['service-desc'][0].href, 'https://aitoolverse.ai/openapi.json');
  for (const l of catalog.linkset) for (const rel of ['item', 'service-desc', 'service-doc']) for (const link of l[rel] ?? []) assert.match(link.href, /^https:\/\/aitoolverse\.ai\//);
});
// The built JSON files, when dist/ exists (after npm run build).
const dist = new URL('../dist/', import.meta.url);
if (existsSync(new URL('data/tools.json', dist))) {
  const read = (path) => JSON.parse(readFileSync(new URL(path, dist), 'utf8'));
  await test('built data files match the published schemas', () => {
    for (const t of read('data/tools.json')) conforms(t, schemas.ToolIndexEntry, `tools.json/${t.slug}`);
    for (const p of read('data/pipelines.json')) conforms(p, schemas.PipelineIndexEntry, `pipelines.json/${p.slug}`);
    conforms(read('data/search.json'), schemas.SearchIndex, 'search.json');
    for (const slug of ['chatgpt', 'claude', 'cursor']) conforms(read(`data/tool/${slug}.json`), schemas.ToolCompareEntry, `tool/${slug}.json`);
    assert.deepEqual(read('openapi.json'), JSON.parse(JSON.stringify(openApiDocument)));
  });
}

// The Worker's answers under /api/: always JSON, errors as RFC 9457 problem documents.
const realFetch = globalThis.fetch;
globalThis.fetch = async () => {
  throw new Error('the Worker tests must not reach the network');
};
const assets = { fetch: async (url) => fakeFetch(String(url).replace('https://aitoolverse.ai/', 'https://acme-bakery.com/')) };
const call = (path, init, env = { ASSETS: assets }) => worker.fetch(new Request(`https://aitoolverse.ai${path}`, init), env, { waitUntil() {} });
const isProblem = async (res, status, code) => {
  assert.equal(res.status, status);
  assert.equal(res.headers.get('content-type'), 'application/problem+json');
  assert.match(res.headers.get('link'), /<\/openapi\.json>; rel="service-desc"/);
  const body = await res.json();
  conforms(body, schemas.Problem);
  assert.equal(body.status, status);
  assert.equal(body.code, code);
  assert.equal(body.detail, body.error);
  assert.equal(body.type, problemType(code));
  return body;
};
await test('an unknown API path is a 404 problem that does not echo the path', async () => {
  const body = await isProblem(await call('/api/zz-echo-marker'), 404, 'not-found');
  assert.ok(!JSON.stringify(body).includes('zz-echo-marker'));
});
await test('other methods get 405 with Allow', async () => {
  for (const method of ['POST', 'HEAD', 'DELETE']) {
    const res = await call('/api/agent-check?url=example.com', { method });
    assert.equal(res.headers.get('allow'), 'GET');
    if (method !== 'HEAD') await isProblem(res, 405, 'method-not-allowed');
    else assert.equal(res.status, 405);
  }
});
await test('a missing or private address is a 400 problem', async () => {
  await isProblem(await call('/api/agent-check'), 400, 'invalid-url');
  const body = await isProblem(await call('/api/agent-check?url=localhost'), 400, 'invalid-url');
  assert.match(body.error, /public websites/);
});
await test('rate limiting is a 429 problem with Retry-After', async () => {
  const res = await call('/api/agent-check?url=example.com', undefined, { ASSETS: assets, SCAN_LIMIT: { limit: async () => ({ success: false }) } });
  await isProblem(res, 429, 'rate-limited');
  assert.equal(res.headers.get('retry-after'), '60');
});
await test('an unexpected failure is a 500 problem, not an HTML page', async () => {
  const broken = { ASSETS: assets, get SCAN_LIMIT() { throw new Error('boom'); } };
  await isProblem(await call('/api/agent-check?url=example.com', undefined, broken), 500, 'internal');
});
await test('an unreachable site is a 502 problem', async () => {
  const down = { fetch: async () => new Response('bad gateway', { status: 522 }) };
  await isProblem(await call('/api/agent-check?url=aitoolverse.ai', undefined, { ASSETS: down }), 502, 'unreachable');
});
await test('a successful check is plain JSON that matches the schema', async () => {
  const res = await call('/api/agent-check?url=aitoolverse.ai');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'application/json; charset=utf-8');
  assert.match(res.headers.get('link'), /service-desc/);
  conforms(await res.json(), schemas.ScanReport);
});
await test('pages outside /api/ go straight to the static files', async () => {
  const res = await call('/tools/', undefined, { ASSETS: { fetch: async () => new Response('<html>', { headers: { 'content-type': 'text/html' } }) } });
  assert.equal(res.headers.get('content-type'), 'text/html');
});
globalThis.fetch = realFetch;

console.log(`${passed} tests passed${process.exitCode ? ', some failed' : ''}.`);

// Live scans: npm run test:agent-check -- --live aitoolverse.ai example.com
const live = process.argv.indexOf('--live');
if (live !== -1) {
  for (const site of process.argv.slice(live + 1)) {
    const target = normalizeTarget(site);
    if ('error' in target) {
      console.log(`${site}: ${target.error}`);
      continue;
    }
    const started = Date.now();
    const r = await scanSite(fetch, target);
    console.log(`\n${r.host}: score ${r.score} (access ${r.sections.access}, readable ${r.sections.readable}, usable ${r.sections.usable}); security ${r.security.passed}/${r.security.total}; ${Date.now() - started} ms; platform ${r.site.platform ?? '?'} on ${r.site.hosting ?? '?'}; ${r.site.navLinks.length} nav links, ${r.site.sitemapUrls.length} sitemap pages`);
    for (const c of r.checks) if (c.status !== 'pass') console.log(`  ${c.status.padEnd(4)} ${c.id}: ${c.detail}`);
  }
}
