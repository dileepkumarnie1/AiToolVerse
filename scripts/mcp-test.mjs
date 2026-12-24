// Tests for the read-only MCP connector (mcp/server.ts, entry mcp/worker.ts) and the shared agent tools (src/lib/agentTools.ts).
// Offline: fetch is replaced by a small fixture catalog, and every address the Worker reads is recorded.
// With a built site (dist/data/search.json), the tools also run once against the real index. Node 22.18+.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { AGENT_TOOLS, MAX_RESULTS, SLUG } from '../src/lib/agentTools.ts';
import { connector as worker, ICONS, INSTRUCTIONS, MAX_BODY, PROTOCOL_VERSIONS, readCapped, toolList } from '../mcp/server.ts';
import entry from '../mcp/worker.ts';

let passed = 0;
const test = async (name, fn) => {
  try {
    await fn();
    passed++;
  } catch (err) {
    console.error(`FAIL ${name}\n`, err);
    process.exitCode = 1;
  }
};

const ORIGIN = 'https://data.test';
const index = {
  capabilities: [['transcription', ['transcri', 'podcast']], ['image-generation', ['image', 'picture']]],
  tools: [
    ['otter-ai', 'Otter.ai', 'Transcribes meetings.', 'Audio', 'freemium', 1, 90, [0], { access: 'free-plan', checked: new Date().toISOString().slice(0, 10) }],
    ['old-tool', 'Old Tool', 'Transcribes calls.', 'Audio', 'paid', 1, 10, [0], { access: 'paid', checked: '2020-01-01' }],
    ['pictura', 'Pictura', 'Makes images.', 'Image', 'free', 1, 50, [1]],
  ],
  pipelines: [['launch-a-podcast', 'Launch a podcast', 'Record, edit and publish episodes.'], ['start-a-blog', 'Start a blog', 'Write and publish posts.']],
};
const tool = { slug: 'otter-ai', name: 'Otter.ai', url: 'https://otter.ai/' };
const reads = [];
let failReads = false;
globalThis.fetch = async (input) => {
  const url = String(input);
  reads.push(url);
  if (failReads) return new Response('down', { status: 503 });
  if (url === `${ORIGIN}/data/search.json`) return Response.json(index);
  if (url === `${ORIGIN}/data/tool/otter-ai.json`) return Response.json(tool);
  if (url === `${ORIGIN}/data/tool/moved.json`) return new Response(null, { status: 301, headers: { location: 'https://evil.test/x.json' } });
  return new Response('missing', { status: 404 });
};

let limited = false;
const env = { DATA_ORIGIN: ORIGIN, MCP_LIMIT: { limit: async () => ({ success: !limited }) } };
const post = (body, headers = {}) =>
  worker.fetch(
    new Request('https://mcp.test/mcp', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
    env,
  );
const rpc = async (method, params, id = 1) => (await post({ jsonrpc: '2.0', id, method, params })).json();
const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).result;

await test('initialize agrees a protocol version and names the server', async () => {
  const r = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  assert.equal(r.result.protocolVersion, '2025-06-18');
  assert.deepEqual(r.result.capabilities, { tools: { listChanged: false } });
  assert.equal(r.result.serverInfo.name, 'aitoolverse');
  assert.equal(r.result.instructions, INSTRUCTIONS);
  assert.equal(r.result.serverInfo.websiteUrl, 'https://aitoolverse.ai/');
  assert.deepEqual(r.result.serverInfo.icons, ICONS);
  for (const icon of ICONS) assert.ok(existsSync(new URL(`../public/${new URL(icon.src).pathname.slice(1)}`, import.meta.url)), `${icon.src} is in public/`);
  assert.match(INSTRUCTIONS, /how to use it/);
  const unknown = await rpc('initialize', { protocolVersion: '1999-01-01' });
  assert.equal(unknown.result.protocolVersion, PROTOCOL_VERSIONS[0]);
});

await test('a notification gets 202 with no body', async () => {
  const res = await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(res.status, 202);
  assert.equal(await res.text(), '');
});

await test('tools/list: the three shared tools, all read-only', async () => {
  const r = await rpc('tools/list');
  assert.deepEqual(r.result.tools.map((t) => t.name), ['search_ai_tools', 'get_ai_tool', 'find_ai_pipelines']);
  for (const t of r.result.tools) {
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.annotations.destructiveHint, false);
    assert.equal(t.inputSchema.type, 'object');
    assert.equal(t.inputSchema.additionalProperties, false);
  }
  assert.deepEqual(toolList().map((t) => t.name), AGENT_TOOLS.map((t) => t.name));
});

await test('search_ai_tools ranks by task, filters pricing and shows only current access', async () => {
  const r = await call('search_ai_tools', { query: 'transcribe my podcast' });
  assert.equal(r.isError, false);
  const slugs = r.structuredContent.results.map((x) => x.slug);
  assert.deepEqual(slugs, ['otter-ai', 'old-tool']);
  assert.equal(r.structuredContent.results[0].access, 'free-plan');
  assert.equal(r.structuredContent.results[1].access, undefined, 'a check older than 60 days is not reported');
  assert.equal(r.structuredContent.results[0].page, 'https://aitoolverse.ai/tools/otter-ai/');
  assert.deepEqual(JSON.parse(r.content[0].text), r.structuredContent);
  const paid = await call('search_ai_tools', { query: 'transcribe', pricing: 'paid' });
  assert.deepEqual(paid.structuredContent.results.map((x) => x.slug), ['old-tool']);
  const empty = await call('search_ai_tools', { query: '?' });
  assert.equal(empty.isError, true);
});

await test('limits: at most 10 results, long input is cut', async () => {
  const r = await call('find_ai_pipelines', { limit: 500 });
  assert.ok(r.structuredContent.results.length <= MAX_RESULTS);
  const long = await call('search_ai_tools', { query: `${'x'.repeat(5000)} podcast` });
  assert.deepEqual(long.structuredContent.results, [], 'a query cut to 200 characters loses the trailing word');
});

await test('get_ai_tool reads only /data/tool/<checked slug>.json', async () => {
  reads.length = 0;
  const ok = await call('get_ai_tool', { slug: 'Otter-AI' });
  assert.equal(ok.structuredContent.name, 'Otter.ai');
  assert.equal(ok.structuredContent.markdown, 'https://aitoolverse.ai/tools/otter-ai.md');
  for (const bad of ['../secrets', 'a/b', 'https://evil.test', 'x?y', '', 42, '-a']) {
    const r = await call('get_ai_tool', { slug: bad });
    assert.equal(r.isError, true, String(bad));
  }
  const moved = await call('get_ai_tool', { slug: 'moved' });
  assert.equal(moved.isError, true, 'a redirect is never followed');
  const missing = await call('get_ai_tool', { slug: 'no-such-tool' });
  assert.equal(missing.isError, true);
  assert.ok(reads.every((u) => u === `${ORIGIN}/data/search.json` || /^https:\/\/data\.test\/data\/tool\/[a-z0-9-]+\.json$/.test(u)), reads.join('\n'));
  assert.ok(SLUG.test('otter-ai') && !SLUG.test('../x'));
});

await test('a failed catalog read is a short tool error, then retried', async () => {
  failReads = true;
  const r = await call('get_ai_tool', { slug: 'otter-ai' });
  assert.equal(r.isError, true);
  assert.match(r.structuredContent.error, /could not be read/);
  assert.doesNotMatch(r.content[0].text, /503|data\.test/);
  failReads = false;
  const again = await call('get_ai_tool', { slug: 'otter-ai' });
  assert.equal(again.isError, false);
});

await test('JSON-RPC errors: parse, batch, method, tool, bad id', async () => {
  const parse = await post('{not json');
  assert.equal(parse.status, 400);
  assert.equal((await parse.json()).error.code, -32700);
  const batch = await post([{ jsonrpc: '2.0', id: 1, method: 'ping' }]);
  assert.equal((await batch.json()).error.code, -32600);
  assert.equal((await rpc('resources/list')).error.code, -32601);
  assert.equal((await rpc('tools/call', { name: 'delete_everything' })).error.code, -32602);
  assert.equal((await post({ jsonrpc: '2.0', id: { x: 1 }, method: 'ping' }).then((r) => r.json())).error.code, -32600);
  assert.deepEqual((await rpc('ping')).result, {});
});

await test('readCapped keeps small bodies and refuses big ones', async () => {
  const s = (text) => new Response(text).body;
  assert.equal(await readCapped(s('héllo'), 64), 'héllo');
  assert.equal(await readCapped(s('x'.repeat(65)), 64), undefined);
  assert.equal(await readCapped(null, 64), '');
});

await test('HTTP rules: POST only, body cap, origin check, CORS, rate limit', async () => {
  const get = await worker.fetch(new Request('https://mcp.test/mcp'), env);
  assert.equal(get.status, 405);
  assert.match(get.headers.get('allow'), /POST/);
  const big = await post({ jsonrpc: '2.0', id: 1, method: 'ping', params: { pad: 'x'.repeat(MAX_BODY) } });
  assert.equal(big.status, 413);
  // A body with no Content-Length (streamed) is still stopped at the cap, without being read whole.
  let pulled = 0;
  const endless = new ReadableStream({ pull(c) { pulled += 1; c.enqueue(new Uint8Array(16 * 1024)); } });
  const streamed = await worker.fetch(new Request('https://mcp.test/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: endless, duplex: 'half' }), env);
  assert.equal(streamed.status, 413);
  assert.ok(pulled <= MAX_BODY / (16 * 1024) + 2, `read ${pulled} chunks`);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'http://192.168.0.1' })).status, 403);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'null' })).status, 403);
  assert.equal((await post({ jsonrpc: '2.0', id: 1, method: 'ping' }, { origin: 'https://claude.ai' })).status, 200);
  const pre = await worker.fetch(new Request('https://mcp.test/mcp', { method: 'OPTIONS' }), env);
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get('access-control-allow-origin'), '*');
  limited = true;
  const slow = await post({ jsonrpc: '2.0', id: 1, method: 'ping' });
  assert.equal(slow.status, 429);
  assert.equal(slow.headers.get('retry-after'), '60');
  limited = false;
  const ok = await post({ jsonrpc: '2.0', id: 1, method: 'ping' });
  assert.equal(ok.headers.get('cache-control'), 'no-store');
  assert.equal(ok.headers.get('set-cookie'), null);
  assert.equal((await worker.fetch(new Request('https://mcp.test/other'), env)).status, 404);
  assert.match(await (await worker.fetch(new Request('https://mcp.test/'), env)).text(), /read-only/);
});

await test('the Worker entry exports only its handler', async () => {
  const mod = await import('../mcp/worker.ts');
  assert.deepEqual(Object.keys(mod), ['default'], 'the Workers runtime refuses other exports from the entry module');
  assert.equal(entry, worker);
});

await test('no write tools, no network APIs beyond fetch in the connector', () => {
  const src = readFileSync(new URL('../mcp/server.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\b(put|delete|KV|D1|R2|Durable|console\.log|WebSocket)\b/);
  assert.ok(AGENT_TOOLS.every((t) => /^(search|get|find)_/.test(t.name)));
});

const built = new URL('../dist/data/search.json', import.meta.url);
if (existsSync(built)) {
  await test('tools run against the built catalog index', async () => {
    const real = JSON.parse(readFileSync(built, 'utf8'));
    const local = {
      site: 'https://aitoolverse.ai',
      today: new Date().toISOString().slice(0, 10),
      loadIndex: async () => real,
      loadTool: async (slug) => {
        const f = new URL(`../dist/data/tool/${slug}.json`, import.meta.url);
        return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : undefined;
      },
    };
    const search = await AGENT_TOOLS[0].run({ query: 'transcribe a podcast' }, local);
    assert.ok(search.results.length > 0);
    const one = await AGENT_TOOLS[1].run({ slug: search.results[0].slug }, local);
    assert.equal(one.error, undefined);
    const pipes = await AGENT_TOOLS[2].run({}, local);
    assert.ok(pipes.results.length > 0);
  });
}

console.log(`${passed} MCP connector tests passed${process.exitCode ? ' (with failures)' : ''}`);
