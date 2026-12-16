// WebMCP: lets AI agents in the browser (Chrome's WebMCP origin trial and agents that support it) call
// the catalog directly instead of clicking through pages. https://developer.chrome.com/docs/ai/webmcp
//
// Every tool here is read-only: it reads the site's own public JSON files (/data/*) and changes nothing,
// so no tool needs the user's confirmation. Inputs are checked before use, and the only URLs built from
// input are same-site /data/tool/<slug>.json paths with a strictly checked slug.
// Without WebMCP in the browser this does nothing.

import { isCurrent, today } from '../lib/offer';

const SITE = location.origin;
const MAX_RESULTS = 10;

type Json = Record<string, unknown>;
type AgentTool = {
  name: string;
  description: string;
  inputSchema: Json;
  annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean };
  execute: (input: Json) => Promise<unknown>;
};
type ModelContext = { registerTool: (tool: AgentTool) => unknown };

// Field order of /data/search.json rows (see src/pages/data/search.json.ts). The ninth tool element, verified
// facets, is present only for tools with checked facts.
type SearchIndex = {
  capabilities: [string, string[]][];
  tools: [string, string, string, string, string, number, number, number[], { access?: string; checked?: string }?][];
  pipelines: [string, string, string][];
};

let index: Promise<SearchIndex> | undefined;
const loadIndex = () =>
  (index ??= fetch('/data/search.json').then((r) => {
    if (!r.ok) throw new Error(`search index unavailable (${r.status})`);
    return r.json() as Promise<SearchIndex>;
  }));

const text = (value: unknown, max = 200) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const terms = (query: string) => query.toLowerCase().split(/[^a-z0-9+#.]+/).filter((t) => t.length > 1).slice(0, 12);
const limitOf = (value: unknown) => (Number.isInteger(value) && (value as number) > 0 ? Math.min(value as number, MAX_RESULTS) : MAX_RESULTS);
const PRICING = new Set(['free', 'freemium', 'paid']);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function searchTools(input: Json) {
  const words = terms(text(input.query));
  if (!words.length) return { error: 'Give a query, for example "transcribe a podcast" or "free image generator".' };
  const pricing = text(input.pricing, 10);
  const { capabilities, tools } = await loadIndex();
  // A capability matches when one of its keywords (often a stem, like "transcri") appears in the query.
  const phrase = ` ${words.join(' ')} `;
  const matched = new Set(capabilities.flatMap(([id, keywords], i) => (keywords.some((k) => phrase.includes(k.toLowerCase())) || words.includes(id) ? [i] : [])));
  const scored = tools
    .filter((t) => !PRICING.has(pricing) || t[4] === pricing)
    .map((t) => {
      const name = t[1].toLowerCase();
      const about = `${t[2]} ${t[3]}`.toLowerCase();
      const wordScore = words.reduce((sum, w) => sum + (name.includes(w) ? 5 : 0) + (about.includes(w) ? 2 : 0), 0);
      // The first capability is the tool's main job, so it counts most.
      const capScore = t[7].reduce((sum, c, i) => sum + (matched.has(c) ? (i === 0 ? 6 : 3) : 0), 0);
      return { t, score: wordScore + capScore };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.t[6] - a.t[6])
    .slice(0, limitOf(input.limit));
  return {
    results: scored.map(({ t }) => ({
      slug: t[0],
      name: t[1],
      tagline: t[2],
      category: t[3],
      pricing: t[4],
      // Verified access is reported only while its check is current (60 days, owner decision H05).
      ...(t[8]?.access && isCurrent(t[8].checked, today()) ? { access: t[8].access, accessChecked: t[8].checked } : {}),
      page: `${SITE}/tools/${t[0]}/`,
      markdown: `${SITE}/tools/${t[0]}.md`,
    })),
  };
}

async function getTool(input: Json) {
  const slug = text(input.slug, 80).toLowerCase();
  if (!SLUG.test(slug)) return { error: 'Give a tool slug as returned by search_ai_tools, for example "chatgpt".' };
  const response = await fetch(`/data/tool/${slug}.json`);
  if (!response.ok) return { error: `No tool with the slug "${slug}". Use search_ai_tools to find it.` };
  return { ...(await response.json()), page: `${SITE}/tools/${slug}/`, markdown: `${SITE}/tools/${slug}.md` };
}

async function findPipelines(input: Json) {
  const words = terms(text(input.goal));
  const { pipelines } = await loadIndex();
  const scored = pipelines
    .map((p) => ({ p, score: words.reduce((sum, w) => sum + (`${p[1]} ${p[2]}`.toLowerCase().includes(w) ? 1 : 0), 0) }))
    .filter((x) => !words.length || x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limitOf(input.limit));
  return {
    results: scored.map(({ p }) => ({ slug: p[0], title: p[1], outcome: p[2], page: `${SITE}/pipelines/${p[0]}/`, markdown: `${SITE}/pipelines/${p[0]}.md` })),
  };
}

const readOnly = { readOnlyHint: true, untrustedContentHint: false };

const agentTools: AgentTool[] = [
  {
    name: 'search_ai_tools',
    description:
      'Search the AIToolVerse catalog of AI tools by task or name. Returns up to 10 tools with tagline, category, pricing, verified access (free, free-plan, trial, credits or paid) with its check date where it was checked in the last 60 days, and links to the page and a Markdown version.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'What the user wants to do or the tool name, e.g. "edit podcast audio".' },
        pricing: { type: 'string', enum: ['free', 'freemium', 'paid'], description: 'Only tools with this pricing: free (fully free), freemium (a free plan or trial) or paid.' },
        limit: { type: 'integer', minimum: 1, maximum: MAX_RESULTS, description: 'How many results, 1 to 10.' },
      },
      required: ['query'],
    },
    annotations: readOnly,
    execute: searchTools,
  },
  {
    name: 'get_ai_tool',
    description: "Get one AI tool's details from AIToolVerse: website, pricing, strengths, cons, open-source status and related pipelines, plus verified plans, prices and product facts with their official source and check date where they have been checked.",
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', description: 'The tool slug from search_ai_tools, e.g. "chatgpt".' } },
      required: ['slug'],
    },
    annotations: readOnly,
    execute: getTool,
  },
  {
    name: 'find_ai_pipelines',
    description: 'Find step-by-step AIToolVerse pipelines that chain AI tools toward a goal, such as starting a YouTube channel. Leave goal empty to list them all.',
    inputSchema: {
      type: 'object',
      properties: {
        goal: { type: 'string', description: 'The outcome the user wants, e.g. "launch a podcast".' },
        limit: { type: 'integer', minimum: 1, maximum: MAX_RESULTS, description: 'How many results, 1 to 10.' },
      },
    },
    annotations: readOnly,
    execute: findPipelines,
  },
];

export function registerAgentTools() {
  const context = (document as Document & { modelContext?: ModelContext }).modelContext;
  if (typeof context?.registerTool !== 'function') return;
  for (const tool of agentTools) {
    try {
      Promise.resolve(context.registerTool(tool)).catch(() => {});
    } catch {
      // A browser with a different version of the API: leave the page working as normal.
    }
  }
}
