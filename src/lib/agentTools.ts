// The three read-only catalog tools for AI agents: search_ai_tools, get_ai_tool and find_ai_pipelines. Pure: the
// caller passes how to read the site's public JSON files, so the same definitions serve WebMCP in the browser
// (src/scripts/webmcp.ts) and the remote MCP connector (mcp/server.ts), and scripts/mcp-test.mjs runs them offline.
//
// Every tool only reads /data/search.json or /data/tool/<slug>.json and changes nothing. Inputs are checked
// before use, and the only address built from input is /data/tool/<slug>.json with a strictly checked slug.
import { isCurrent } from './offer.ts';

export const MAX_RESULTS = 10;
/** Longest text input read from a tool call; anything longer is cut. */
const MAX_INPUT = 200;

type Json = Record<string, unknown>;

// Field order of /data/search.json rows (see src/pages/data/search.json.ts). The ninth tool element, verified
// facets, is present only for tools with checked facts.
export type SearchIndex = {
  capabilities: [string, string[]][];
  tools: [string, string, string, string, string, number, number, number[], { access?: string; checked?: string }?][];
  pipelines: [string, string, string][];
};

export interface AgentToolEnv {
  /** The site's origin, used for the page and Markdown links in results, e.g. https://aitoolverse.ai. */
  site: string;
  loadIndex: () => Promise<SearchIndex>;
  /** One tool's /data/tool/<slug>.json, or undefined when there is no such tool. The slug is already checked. */
  loadTool: (slug: string) => Promise<Json | undefined>;
  /** YYYY-MM-DD, the day verified access is judged on. */
  today: string;
}

export interface AgentToolDef {
  name: 'search_ai_tools' | 'get_ai_tool' | 'find_ai_pipelines';
  title: string;
  description: string;
  inputSchema: Json;
  run: (input: Json, env: AgentToolEnv) => Promise<Json>;
}

const text = (value: unknown, max = MAX_INPUT) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const terms = (query: string) => query.toLowerCase().split(/[^a-z0-9+#.]+/).filter((t) => t.length > 1).slice(0, 12);
const limitOf = (value: unknown) => (Number.isInteger(value) && (value as number) > 0 ? Math.min(value as number, MAX_RESULTS) : MAX_RESULTS);
const PRICING = new Set(['free', 'freemium', 'paid']);
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function searchTools(input: Json, env: AgentToolEnv): Promise<Json> {
  const words = terms(text(input.query));
  if (!words.length) return { error: 'Give a query, for example "transcribe a podcast" or "free image generator".' };
  const pricing = text(input.pricing, 10);
  const { capabilities, tools } = await env.loadIndex();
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
      ...(t[8]?.access && isCurrent(t[8].checked, env.today) ? { access: t[8].access, accessChecked: t[8].checked } : {}),
      page: `${env.site}/tools/${t[0]}/`,
      markdown: `${env.site}/tools/${t[0]}.md`,
    })),
  };
}

async function getTool(input: Json, env: AgentToolEnv): Promise<Json> {
  const slug = text(input.slug, 80).toLowerCase();
  if (!SLUG.test(slug)) return { error: 'Give a tool slug as returned by search_ai_tools, for example "chatgpt".' };
  const tool = await env.loadTool(slug);
  if (!tool) return { error: `No tool with the slug "${slug}". Use search_ai_tools to find it.` };
  return { ...tool, page: `${env.site}/tools/${slug}/`, markdown: `${env.site}/tools/${slug}.md` };
}

async function findPipelines(input: Json, env: AgentToolEnv): Promise<Json> {
  const words = terms(text(input.goal));
  const { pipelines } = await env.loadIndex();
  const scored = pipelines
    .map((p) => ({ p, score: words.reduce((sum, w) => sum + (`${p[1]} ${p[2]}`.toLowerCase().includes(w) ? 1 : 0), 0) }))
    .filter((x) => !words.length || x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limitOf(input.limit));
  return {
    results: scored.map(({ p }) => ({ slug: p[0], title: p[1], outcome: p[2], page: `${env.site}/pipelines/${p[0]}/`, markdown: `${env.site}/pipelines/${p[0]}.md` })),
  };
}

export const AGENT_TOOLS: AgentToolDef[] = [
  {
    name: 'search_ai_tools',
    title: 'Search AI tools',
    description:
      'Search the AIToolVerse catalog of AI tools by task or name. Returns up to 10 tools with tagline, category, pricing, verified access (free, free-plan, trial, credits or paid) with its check date where it was checked in the last 60 days, and links to the page and a Markdown version.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', maxLength: MAX_INPUT, description: 'What the user wants to do or the tool name, e.g. "edit podcast audio".' },
        pricing: { type: 'string', enum: ['free', 'freemium', 'paid'], description: 'Only tools with this pricing: free (fully free), freemium (a free plan or trial) or paid.' },
        limit: { type: 'integer', minimum: 1, maximum: MAX_RESULTS, description: 'How many results, 1 to 10.' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    run: searchTools,
  },
  {
    name: 'get_ai_tool',
    title: 'Get one AI tool',
    description:
      "Get one AI tool's details from AIToolVerse: website, pricing, strengths, cons, open-source status and related pipelines, plus verified plans, prices and product facts with their official source and check date where they have been checked.",
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', maxLength: 80, description: 'The tool slug from search_ai_tools, e.g. "chatgpt".' } },
      required: ['slug'],
      additionalProperties: false,
    },
    run: getTool,
  },
  {
    name: 'find_ai_pipelines',
    title: 'Find AI pipelines',
    description:
      'Find step-by-step AIToolVerse pipelines that chain AI tools toward a goal, such as starting a YouTube channel. Leave goal empty to list them all.',
    inputSchema: {
      type: 'object',
      properties: {
        goal: { type: 'string', maxLength: MAX_INPUT, description: 'The outcome the user wants, e.g. "launch a podcast".' },
        limit: { type: 'integer', minimum: 1, maximum: MAX_RESULTS, description: 'How many results, 1 to 10.' },
      },
      additionalProperties: false,
    },
    run: findPipelines,
  },
];
