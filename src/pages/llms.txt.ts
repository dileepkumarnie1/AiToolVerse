import type { APIRoute } from 'astro';
import { capabilities, categories, pipelines, tools, toolsWithCapability } from '../lib/catalog';
import { API_ERRORS, problemType, type ApiErrorCode } from '../../worker/errors';
import { TOOLBOX_PAGES } from '../lib/toolboxPages';

// A plain-text guide for AI agents and LLM crawlers (https://llmstxt.org/): what the site is, where
// the pages live, and the JSON files that hold the same data without HTML. Built from the catalog,
// so it never goes stale.
const SITE = 'https://aitoolverse.ai';

export const GET: APIRoute = () => {
  const sections = categories.map((category) => {
    const lines = capabilities
      .filter((c) => c.category === category.id && toolsWithCapability(c.id).length > 0)
      .map((c) => `- [${c.label}](${SITE}/best/${c.id}/): ${toolsWithCapability(c.id).length} tools, ranked, with a quick-start guide`);
    return lines.length ? `### ${category.label}\n\n${lines.join('\n')}` : '';
  });

  const text = `# AIToolVerse

> An independent guide to ${tools.length} AI tools and ${pipelines.length} step-by-step pipelines that chain tools toward a goal. Entries are written by hand and checked against each tool's own site wherever it can be read; there are no paid rankings.

Every page is static HTML and readable without JavaScript. The whole catalog is also in one file: [llms-full.txt](${SITE}/llms-full.txt). Tool pages show the date an entry was last checked, when it has been. Pricing is one of: free, freemium (a free plan or a free trial), paid.

## Data (JSON, no HTML)

- [All tools](${SITE}/data/tools.json): slug, name, tagline, capabilities, category, pricing, skill level, popularity, date added
- [One tool](${SITE}/data/tool/chatgpt.json): the above plus the tool's own URL, pros, cons and open-source status; replace \`chatgpt\` with any slug
- [All pipelines](${SITE}/data/pipelines.json): goal, difficulty, time to result, capabilities and the first tool for each step
- [Taxonomy and search index](${SITE}/data/search.json): capability ids with their keywords
- [What changed](${SITE}/data/feed.json): tools added, reviewed price and plan changes, removals and weekly issues, newest first, with stable ids and their source

## Markdown versions

The home page and any missing page answer in Markdown when the request prefers it (\`Accept: text/markdown\`), with \`Vary: Accept\`; browsers still get HTML.

- [Home page as Markdown](${SITE}/index.md): the same content as \`${SITE}/\` with \`Accept: text/markdown\`
- [Tool as Markdown](${SITE}/tools/chatgpt.md): \`/tools/<slug>.md\`, the tool page without HTML
- [Pipeline as Markdown](${SITE}/pipelines/start-a-youtube-channel.md): \`/pipelines/<slug>.md\`, every step with its tools
- [Toolbox page as Markdown](${SITE}/toolbox/merge-pdf.md): \`/toolbox/<slug>.md\`, what a browser utility does and its limits

## Pages

- [Tool page](${SITE}/tools/chatgpt/): \`/tools/<slug>/\`: what the tool does, strengths, what to watch out for, pricing and alternatives
- [All tools](${SITE}/tools/), [categories](${SITE}/categories/), [comparisons](${SITE}/compare/) (\`/compare/<a>-vs-<b>/\`, slugs in alphabetical order), [alternatives](${SITE}/alternatives/chatgpt/) (\`/alternatives/<slug>/\`)
- [Pipelines](${SITE}/pipelines/): step-by-step paths, e.g. [start a YouTube channel](${SITE}/pipelines/start-a-youtube-channel/)
- [AI tools for you](${SITE}/for/): hand-picked lists for students, teachers, marketers and others (\`/for/<audience>/\`), plus [rupee prices in India](${SITE}/india/) and [prompts to copy](${SITE}/prompts/)
- [Trending](${SITE}/trending/): tools ranked by Hacker News activity over the last 30 days
- [This week in AI](${SITE}/weekly/): a weekly round-up, also as [RSS](${SITE}/weekly/rss.xml)
- [What changed](${SITE}/changes/): tools added and removed, checked price changes and weekly round-ups, newest first; also as [RSS](${SITE}/feed.xml)
- [About and methodology](${SITE}/about/): how tools are found, checked and ranked

## Toolbox

Free utilities that run in the visitor's browser: files are never uploaded, and there is no API for them.

${TOOLBOX_PAGES.map((p) => `- [${p.name}](${SITE}/toolbox/${p.slug}/): ${p.intro}`).join('\n')}

Search (\`/tools/?q=\`) and the personal assessment (\`/start/\`) run in the browser; agents should use the JSON files above instead.

## Tools for browser agents (WebMCP)

Pages register three read-only WebMCP tools where the browser supports it: \`search_ai_tools\` (query, optional pricing), \`get_ai_tool\` (slug) and \`find_ai_pipelines\` (goal). They read the JSON files above and change nothing. An API catalog (RFC 9727) is at [/.well-known/api-catalog](${SITE}/.well-known/api-catalog).

The same three tools are available to any MCP client as a read-only remote connector at \`https://mcp.aitoolverse.ai/mcp\` (Streamable HTTP, no sign-in): [connector docs](${SITE}/connector/).

## API

- [OpenAPI description](${SITE}/openapi.json): the agent-ready checker and the JSON files above, OpenAPI 3.1
- \`GET ${SITE}/api/agent-check?url=example.com\`: scores how ready a website is for AI agents (the [Agent check](${SITE}/agent-ready/) page uses it). No key; 5 checks a minute per visitor.

### API errors

Errors are JSON problem documents (RFC 9457, \`application/problem+json\`) with \`type\`, \`title\`, \`status\`, \`detail\`, \`hint\` and a stable \`code\`:

${Object.entries(API_ERRORS)
  .map(([code, e]) => `- \`${code}\` (HTTP ${e.status}, type \`${problemType(code as ApiErrorCode)}\`): ${e.title}. ${e.hint}`)
  .join('\n')}

## Best tools by task

${sections.filter(Boolean).join('\n\n')}
`;
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
