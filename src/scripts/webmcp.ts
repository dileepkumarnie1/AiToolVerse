// WebMCP: lets AI agents in the browser (Chrome's WebMCP origin trial and agents that support it) call
// the catalog directly instead of clicking through pages. https://developer.chrome.com/docs/ai/webmcp
//
// Every tool here is read-only: it reads the site's own public JSON files (/data/*) and changes nothing,
// so no tool needs the user's confirmation. Inputs are checked before use, and the only URLs built from
// input are same-site /data/tool/<slug>.json paths with a strictly checked slug.
// Without WebMCP in the browser this does nothing.

import { AGENT_TOOLS, type AgentToolEnv, type SearchIndex } from '../lib/agentTools';
import { today } from '../lib/offer';

type Json = Record<string, unknown>;
type AgentTool = {
  name: string;
  description: string;
  inputSchema: Json;
  annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean };
  execute: (input: Json) => Promise<unknown>;
};
type ModelContext = { registerTool: (tool: AgentTool) => unknown };

let index: Promise<SearchIndex> | undefined;
const env: AgentToolEnv = {
  site: location.origin,
  loadIndex: () =>
    (index ??= fetch('/data/search.json').then((r) => {
      if (!r.ok) throw new Error(`search index unavailable (${r.status})`);
      return r.json() as Promise<SearchIndex>;
    })),
  loadTool: async (slug) => {
    const response = await fetch(`/data/tool/${slug}.json`);
    return response.ok ? ((await response.json()) as Json) : undefined;
  },
  get today() {
    return today();
  },
};

// The definitions and their logic are shared with the remote MCP connector (src/lib/agentTools.ts).
const agentTools: AgentTool[] = AGENT_TOOLS.map((tool) => ({
  name: tool.name,
  description: tool.description,
  inputSchema: tool.inputSchema,
  annotations: { readOnlyHint: true, untrustedContentHint: false },
  execute: (input: Json) => tool.run(input ?? {}, env),
}));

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
