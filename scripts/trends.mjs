// Measures how much each catalog tool was discussed on Hacker News in the last 30 days and
// writes the result to src/data/trends.json. The Trending page and home page read that file.
//
//   node scripts/trends.mjs
//   TRENDS_OUT=/tmp/trends.json node scripts/trends.mjs    write somewhere else (used by the weekly draft)
//
// Every story from the window is fetched in bulk (about a hundred requests), then matched to tools here.
// A story counts for a tool when it links to the tool's own website, or, for the well-known
// tools listed in TITLE_NAMES, when its headline names the tool.
//
// The ranking from the file being replaced is kept under `previous`, so the site can show
// which tools moved up or down since the last published refresh.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, readTools, hostOf } from './lib/catalog.mjs';
import { storiesSince } from './lib/hn.mjs';

const PUBLISHED = join(ROOT, 'src/data/trends.json');
const OUT = process.env.TRENDS_OUT ? resolve(process.env.TRENDS_OUT) : PUBLISHED;
const WINDOW_DAYS = 30;
const HEADLINE_MIN_POINTS = 5;
const today = new Date().toISOString().slice(0, 10);
const since = Math.floor(Date.now() / 1000) - WINDOW_DAYS * 86400;

// Headline matching is limited to names that are unlikely to mean anything else.
// Matching is case-sensitive, so "Cursor" counts and "cursor" does not.
const TITLE_NAMES = {
  chatgpt: 'ChatGPT',
  claude: 'Claude',
  gemini: 'Gemini',
  'perplexity-ai': 'Perplexity',
  cursor: 'Cursor',
  'github-copilot': 'GitHub Copilot',
  'microsoft-copilot': 'Microsoft Copilot',
  midjourney: 'Midjourney',
  'dall-e-3': 'DALL-E',
  elevenlabs: 'ElevenLabs',
  heygen: 'HeyGen',
  synthesia: 'Synthesia',
  'suno-ai': 'Suno',
  lovable: 'Lovable',
  'bolt-new': 'Bolt.new',
  'notion-ai': 'Notion AI',
  grammarly: 'Grammarly',
  deepl: 'DeepL',
  quillbot: 'QuillBot',
  ideogram: 'Ideogram',
  'adobe-firefly': 'Adobe Firefly',
  'character-ai': 'Character.AI',
  grok: 'Grok',
  groq: 'Groq',
  'mistral-le-chat': 'Mistral',
  'meta-ai': 'Meta AI',
  openrouter: 'OpenRouter',
  'devin-cognition': 'Devin',
  codeium: 'Codeium',
  windsurf: 'Windsurf',
  tabnine: 'Tabnine',
  raycast: 'Raycast',
  supabase: 'Supabase',
  pinecone: 'Pinecone',
  langgraph: 'LangGraph',
  'llama-index': 'LlamaIndex',
  zapier: 'Zapier',
  n8n: 'n8n',
  descript: 'Descript',
  'notebook-llm': 'NotebookLM',
  'kling-ai': 'Kling',
  'stable-diffusion': 'Stable Diffusion',
  'hugging-face': 'Hugging Face',
  ollama: 'Ollama',
  replit: 'Replit',
  'v0': 'v0',
  'claude-code': 'Claude Code',
  'openai-codex': 'Codex',
  'deepseek-chat': 'DeepSeek',
  kimi: 'Kimi',
  openclaw: 'OpenClaw',
  cline: 'Cline',
  'gemini-cli': 'Gemini CLI',
  'google-antigravity': 'Antigravity',
  kiro: 'Kiro',
  capcut: 'CapCut',
  cerebras: 'Cerebras',
  manus: 'Manus',
  genspark: 'Genspark',
};

// Websites that belong to a company or host many products. A catalog entry that points at the front
// page of one of these, or is identified only by a query string, gets no website matches:
// stories about the whole site are not stories about that tool.
const SHARED_SITES = new Set([
  'github.com', 'huggingface.co', 'marketplace.visualstudio.com', 'anthropic.com', 'openai.com', 'google.com',
  'microsoft.com', 'aws.amazon.com', 'adobe.com', 'ibm.com', 'salesforce.com', 'ai.meta.com',
]);

const pathOf = (url) => new URL(url).pathname.replace(/\/+$/, '').toLowerCase();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const tools = readTools().map((t) => ({ ...t.data, host: hostOf(t.data.url), path: pathOf(t.data.url) }));
const hosts = new Set(tools.map((t) => t.host));

console.log(`Fetching Hacker News stories from the last ${WINDOW_DAYS} days`);
const { stories, failed, total } = await storiesSince(since, {
  onProgress: (done, all) => {
    if (done % 25 === 0) console.log(`${done} of ${all} time slices`);
  },
});
// A run that missed much of the window must not replace good data with a thin file.
if (failed > total * 0.1) {
  console.error(`${failed} of ${total} time slices failed; keeping the existing trends file.`);
  process.exit(1);
}
console.log(`${stories.length} stories fetched (${failed} of ${total} time slices failed)`);

// Tools matched by website, grouped by host so each story is checked only against tools on its site.
const byHost = new Map();
for (const tool of tools) {
  if (SHARED_SITES.has(tool.host) && (tool.path === '' || new URL(tool.url).search)) continue;
  if (!byHost.has(tool.host)) byHost.set(tool.host, []);
  byHost.get(tool.host).push(tool);
}
// On a host shared by several catalog tools, a story belongs to the tool with the longest matching path.
for (const list of byHost.values()) list.sort((a, b) => b.path.length - a.path.length);

const headlines = tools
  .filter((t) => TITLE_NAMES[t.slug])
  .map((t) => ({ slug: t.slug, pattern: new RegExp(`(^|[^A-Za-z0-9])${escapeRegex(TITLE_NAMES[t.slug])}([^A-Za-z0-9]|$)`) }));

const matched = new Map(tools.map((t) => [t.slug, new Map()]));
const add = (slug, story) => matched.get(slug).set(story.id, { id: story.id, title: story.title, points: story.points });

/** The tools whose website a story links to: its own host, or a subdomain not listed as a tool of its own. */
const siteTools = (url) => {
  let host;
  try {
    host = hostOf(url);
  } catch {
    return [];
  }
  const candidates = [...(byHost.get(host) ?? [])];
  if (!hosts.has(host)) {
    for (let i = host.indexOf('.'); i !== -1; i = host.indexOf('.', i + 1)) candidates.push(...(byHost.get(host.slice(i + 1)) ?? []));
  }
  return candidates;
};

for (const story of stories) {
  if (!story.points) continue;
  if (story.url) {
    const path = pathOf(story.url);
    const owners = siteTools(story.url).filter((t) => path.startsWith(t.path));
    // Entries listed twice under the same address all get the story; the site merges them when ranking.
    for (const t of owners) if (t.host === owners[0].host && t.path === owners[0].path) add(t.slug, story);
  }
  if (story.points > HEADLINE_MIN_POINTS) for (const h of headlines) if (h.pattern.test(story.title)) add(h.slug, story);
}

const result = {};
for (const tool of tools) {
  const list = [...matched.get(tool.slug).values()].sort((a, b) => b.points - a.points);
  if (list.length === 0) continue;
  result[tool.slug] = {
    points: list.reduce((sum, s) => sum + s.points, 0),
    stories: list.length,
    top: list[0],
  };
}
const ranked = Object.fromEntries(Object.entries(result).sort((a, b) => b[1].points - a[1].points));

// Ranks from the published file. Re-running on the same day keeps the comparison it already had.
const published = existsSync(PUBLISHED) ? JSON.parse(readFileSync(PUBLISHED, 'utf8')) : null;
let previous;
if (published?.updatedAt === today && published.previous) previous = published.previous;
else if (published?.tools) {
  // Points and top story are enough to rank the old list with the same duplicate merging as the new one.
  const tools = Object.entries(published.tools).map(([slug, t]) => [slug, { points: t.points, top: { id: t.top.id } }]);
  previous = { updatedAt: published.updatedAt, tools: Object.fromEntries(tools) };
}

writeFileSync(
  OUT,
  `${JSON.stringify({ source: 'Hacker News', windowDays: WINDOW_DAYS, updatedAt: today, tools: ranked, ...(previous ? { previous } : {}) }, null, 2)}\n`,
);
console.log(`${Object.keys(ranked).length} of ${tools.length} tools were discussed in the last ${WINDOW_DAYS} days: ${OUT}`);
