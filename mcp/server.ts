// The read-only AIToolVerse MCP connector (D17, owner decision H07): its own Worker, `aitoolverse-mcp`, served at
// https://mcp.aitoolverse.ai/mcp (mcp/wrangler.jsonc). The entry file, mcp/worker.ts, only re-exports `connector`:
// the Workers runtime refuses an entry module with any other export. It speaks the Model Context Protocol over Streamable HTTP,
// without sessions or streams: every POST is one JSON-RPC message answered with one JSON reply.
//
// Safe to point any client at:
// - Read-only. The three tools (src/lib/agentTools.ts, shared with WebMCP) only read the site's public
//   /data/search.json and /data/tool/<slug>.json, from DATA_ORIGIN, never an address built from free input.
// - No login, no cookies, no stored queries: nothing is written anywhere, and nothing from a request is logged.
// - Caps: request body, input lengths, results per call and fetched file sizes; a per-visitor rate limit.
// - Errors never carry internals: a failed read becomes a short tool error.
import { AGENT_TOOLS, type AgentToolEnv, type SearchIndex } from '../src/lib/agentTools.ts';
import { rateKey } from '../worker/analyze.ts';

interface Env {
  /** The site the catalog is read from. */
  DATA_ORIGIN?: string;
  /** Workers Rate Limiting binding; optional so the Worker still runs where it is not available. */
  MCP_LIMIT?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
}

type Json = Record<string, unknown>;
type Id = string | number;

export const SERVER_VERSION = '1.0.0';
/** Newest first. A client asking for one of these gets it; any other gets the newest. */
export const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
export const MAX_BODY = 64 * 1024;
const MAX_INDEX = 4 * 1024 * 1024;
const MAX_TOOL = 256 * 1024;
const INDEX_SECONDS = 600;
export const RATE_LIMIT_PERIOD_SECONDS = 60;
const USER_AGENT = 'AIToolVerse-mcp/1.0 (+https://aitoolverse.ai/connector/)';
const DOCS = 'https://aitoolverse.ai/connector/';
const SITE = 'https://aitoolverse.ai/';
/** The logo, for clients that show a server's icon (MCP 2025-11-25 Implementation.icons). */
export const ICONS = [
  { src: 'https://aitoolverse.ai/connector-icon.png', mimeType: 'image/png', sizes: ['128x128'] },
  { src: 'https://aitoolverse.ai/favicon.svg', mimeType: 'image/svg+xml', sizes: ['any'] },
];

export const INSTRUCTIONS =
  'AIToolVerse is a catalog of AI tools and step-by-step pipelines. Use search_ai_tools to find tools for a task, ' +
  'get_ai_tool for one tool (prices and facts carry their official source and check date), and find_ai_pipelines ' +
  'for multi-step workflows. All tools are read-only. A missing fact means not checked, never "no". ' +
  'If the user asks what this connector is or how to use it, answer in two or three short lines: it searches the ' +
  'checked AIToolVerse catalog (aitoolverse.ai) and cannot change anything; they can ask things like "find a free ' +
  'AI tool for podcast editing", "what does ChatGPT cost?" or "give me a pipeline to launch a podcast"; more at ' +
  DOCS +
  '. When you name a tool from these results, link its aitoolverse.ai page or official site from the result.';

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id, last-event-id',
  'access-control-max-age': '86400',
};
const baseHeaders = (type: string, extra: Record<string, string> = {}) => ({
  'content-type': type,
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  ...CORS,
  ...extra,
});
const reply = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: baseHeaders('application/json; charset=utf-8', extra) });
const rpcError = (id: Id | null, code: number, message: string, status = 200, extra: Record<string, string> = {}) =>
  reply({ jsonrpc: '2.0', id, error: { code, message } }, status, extra);
const plain = (text: string, status = 200, extra: Record<string, string> = {}) =>
  new Response(text, { status, headers: baseHeaders('text/plain; charset=utf-8', extra) });

// The catalog index, kept for a few minutes per Worker instance; Cloudflare's cache keeps it too.
let cached: { origin: string; at: number; index: Promise<SearchIndex> } | undefined;

/**
 * Reads a body as text, stopping as soon as it passes `cap` bytes, so a body without a Content-Length
 * (or with a wrong one) is never held in memory whole. Undefined means too large.
 */
export async function readCapped(body: ReadableStream<Uint8Array> | null, cap: number): Promise<string | undefined> {
  if (!body) return '';
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > cap) {
      await reader.cancel().catch(() => {});
      return undefined;
    }
    chunks.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const c of chunks) {
    all.set(c, at);
    at += c.byteLength;
  }
  return new TextDecoder().decode(all);
}

async function readJson(url: string, cap: number): Promise<unknown | undefined> {
  const response = await fetch(url, {
    headers: { 'user-agent': USER_AGENT, accept: 'application/json' },
    // Never follow a redirect: the catalog is read only from DATA_ORIGIN. (The Workers runtime has no 'error' mode.)
    redirect: 'manual',
    cf: { cacheTtl: INDEX_SECONDS, cacheEverything: true },
  } as RequestInit);
  if (response.status === 404) return undefined;
  if (response.status >= 300 && response.status < 400) throw new Error('catalog read redirected');
  if (!response.ok) throw new Error(`catalog read failed (${response.status})`);
  const declared = Number(response.headers.get('content-length') ?? 0);
  if (declared > cap) throw new Error('catalog file too large');
  const body = await readCapped(response.body, cap);
  if (body === undefined) throw new Error('catalog file too large');
  return JSON.parse(body);
}

export function toolEnv(env: Env, now = Date.now()): AgentToolEnv {
  const origin = (env.DATA_ORIGIN ?? 'https://aitoolverse.ai').replace(/\/+$/, '');
  return {
    site: 'https://aitoolverse.ai',
    loadIndex: () => {
      if (!cached || cached.origin !== origin || now - cached.at > INDEX_SECONDS * 1000) {
        const index = readJson(`${origin}/data/search.json`, MAX_INDEX).then((data) => {
          if (!data || typeof data !== 'object') throw new Error('catalog index unavailable');
          return data as SearchIndex;
        });
        cached = { origin, at: now, index };
        // A failed read is not kept: the next call tries again.
        index.catch(() => {
          if (cached?.index === index) cached = undefined;
        });
      }
      return cached.index;
    },
    // The slug was checked against SLUG before this is called.
    loadTool: async (slug) => (await readJson(`${origin}/data/tool/${slug}.json`, MAX_TOOL)) as Json | undefined,
    today: new Date(now).toISOString().slice(0, 10),
  };
}

export const toolList = () =>
  AGENT_TOOLS.map((tool) => ({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: tool.inputSchema,
    annotations: { title: tool.title, readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }));

async function handle(message: Json, env: Env): Promise<Response> {
  const id = message.id as Id | undefined;
  const method = message.method;
  if (message.jsonrpc !== '2.0' || typeof method !== 'string') return rpcError(typeof id === 'string' || typeof id === 'number' ? id : null, -32600, 'Invalid request.');
  // A notification (no id) needs no answer.
  if (id === undefined) return new Response(null, { status: 202, headers: CORS });
  if (typeof id !== 'string' && typeof id !== 'number') return rpcError(null, -32600, 'Invalid request id.');
  const params = (message.params && typeof message.params === 'object' ? message.params : {}) as Json;

  switch (method) {
    case 'initialize': {
      const asked = typeof params.protocolVersion === 'string' ? params.protocolVersion : '';
      return reply({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'aitoolverse', title: 'AIToolVerse', version: SERVER_VERSION, websiteUrl: SITE, icons: ICONS },
          instructions: INSTRUCTIONS,
        },
      });
    }
    case 'ping':
      return reply({ jsonrpc: '2.0', id, result: {} });
    case 'tools/list':
      return reply({ jsonrpc: '2.0', id, result: { tools: toolList() } });
    case 'tools/call': {
      const tool = AGENT_TOOLS.find((t) => t.name === params.name);
      if (!tool) return rpcError(id, -32602, 'Unknown tool. Use tools/list to see the three tools.');
      const args = params.arguments && typeof params.arguments === 'object' && !Array.isArray(params.arguments) ? (params.arguments as Json) : {};
      let out: Json;
      try {
        out = await tool.run(args, toolEnv(env));
      } catch {
        out = { error: 'The catalog could not be read just now. Please try again in a minute.' };
      }
      const isError = typeof out.error === 'string';
      return reply({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(out) }], structuredContent: out, isError } });
    }
    default:
      return rpcError(id, -32601, 'Method not found.');
  }
}

async function readBody(request: Request): Promise<string | undefined> {
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY) return undefined;
  return readCapped(request.body, MAX_BODY);
}

export const connector = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/' && (request.method === 'GET' || request.method === 'HEAD')) {
      return plain(`AIToolVerse MCP connector (read-only). Add ${url.origin}/mcp to your AI assistant. Docs: ${DOCS}\n`);
    }
    if (url.pathname !== '/mcp') return plain('Not found. The MCP endpoint is /mcp.\n', 404);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    // No server-sent event stream and no sessions: only POST is answered (Streamable HTTP allows 405 here).
    if (request.method !== 'POST') return plain('This MCP endpoint only answers POST requests.\n', 405, { allow: 'POST, OPTIONS' });

    // Browsers send Origin. A page may call this public, read-only endpoint from https, never from http or an
    // opaque origin (DNS rebinding protection asked for by the MCP transport rules).
    const origin = request.headers.get('origin');
    if (origin !== null && !/^https:\/\/[^/]+$/i.test(origin)) return rpcError(null, -32600, 'Origin not allowed.', 403);

    if (env.MCP_LIMIT) {
      const visitor = rateKey(request.headers.get('cf-connecting-ip') ?? 'unknown');
      const { success } = await env.MCP_LIMIT.limit({ key: visitor }).catch(() => ({ success: true }));
      if (!success) return rpcError(null, -32000, 'Too many requests in a minute. Please wait a moment.', 429, { 'retry-after': String(RATE_LIMIT_PERIOD_SECONDS) });
    }

    const body = await readBody(request);
    if (body === undefined) return rpcError(null, -32600, `Request too large (limit ${MAX_BODY / 1024} KB).`, 413);
    let message: unknown;
    try {
      message = JSON.parse(body);
    } catch {
      return rpcError(null, -32700, 'Parse error: the body is not JSON.', 400);
    }
    if (Array.isArray(message)) return rpcError(null, -32600, 'Batches are not supported. Send one message per request.', 400);
    if (!message || typeof message !== 'object') return rpcError(null, -32600, 'Invalid request.', 400);
    try {
      return await handle(message as Json, env);
    } catch {
      return rpcError(null, -32603, 'Internal error.', 500);
    }
  },
};
