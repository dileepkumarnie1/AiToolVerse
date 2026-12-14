// Plain Markdown versions of the home, tool and pipeline pages, for AI agents and LLM tools that read text
// better than HTML. Served at /index.md, /tools/<slug>.md and /pipelines/<slug>.md. Tool and pipeline pages
// link theirs from <head>; the Worker serves /index.md at / to agents that ask for text/markdown.
import {
  alternativesFor,
  capabilityById,
  categories,
  categoryById,
  categoryOf,
  comparisons,
  headlineComparisons,
  pipelines,
  pipelinesUsingTool,
  toolBySlug,
  tools,
  toolsInCategory,
} from './catalog';
import { PRICING_LABEL, SKILL_LABEL, shortName } from './labels';
import type { Pipeline, Tool } from './types';

export const SITE = 'https://aitoolverse.ai';

const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

export function toolMarkdown(tool: Tool): string {
  const category = categoryById.get(categoryOf(tool))?.label;
  const jobs = tool.capabilities.map((id) => capabilityById.get(id)?.label ?? id);
  const used = pipelinesUsingTool(tool.slug);
  const parts = [
    `# ${tool.name}`,
    `> ${tool.tagline}`,
    list([
      `Website: ${tool.url}`,
      `Category: ${category ?? 'Other'}`,
      `Good for: ${jobs.join(', ')}`,
      `Pricing: ${PRICING_LABEL[tool.pricing]}`,
      `Skill level: ${SKILL_LABEL[tool.skillLevel]}`,
      `Open source: ${tool.openSource ? 'yes' : 'no'}`,
      ...(tool.reviewedAt ? [`Last checked against its own site: ${tool.reviewedAt}`] : []),
      `Page: ${SITE}/tools/${tool.slug}/`,
      `Data (JSON): ${SITE}/data/tool/${tool.slug}.json`,
    ]),
    ...(tool.about ? ['## About', tool.about] : []),
    '## Strengths',
    list(tool.pros),
    '## Watch out for',
    list(tool.cons),
    '## Alternatives',
    list(alternativesFor(tool).map((t) => `[${t.name}](${SITE}/tools/${t.slug}.md): ${t.tagline}`)),
    ...(used.length ? ['## Used in these pipelines', list(used.map((p) => `[${p.title}](${SITE}/pipelines/${p.slug}.md)`))] : []),
    `Source: AIToolVerse (${SITE}), an independent AI tool directory with no paid rankings.`,
  ];
  return `${parts.join('\n\n')}\n`;
}

export function pipelineMarkdown(pipeline: Pipeline): string {
  const steps = pipeline.steps.map((step, i) => {
    const picks = step.tools
      .map((slug) => toolBySlug.get(slug))
      .filter((t): t is Tool => t !== undefined)
      .map((t) => `[${t.name}](${SITE}/tools/${t.slug}.md) (${PRICING_LABEL[t.pricing]})`);
    return [
      `## Step ${i + 1}: ${step.title}`,
      step.description,
      `Job: ${capabilityById.get(step.capability)?.label ?? step.capability}`,
      `Tools: ${picks.join(', ')}`,
      ...(step.tip ? [`Tip: ${step.tip}`] : []),
    ].join('\n\n');
  });
  const parts = [
    `# ${pipeline.title}`,
    `> ${pipeline.outcome}`,
    pipeline.summary,
    list([`Difficulty: ${SKILL_LABEL[pipeline.difficulty]}`, `Time to result: ${pipeline.timeToResult}`, `Page: ${SITE}/pipelines/${pipeline.slug}/`]),
    ...steps,
    `Source: AIToolVerse (${SITE}), an independent AI tool directory with no paid rankings.`,
  ];
  return `${parts.join('\n\n')}\n`;
}

export const markdownResponse = (text: string) =>
  new Response(text, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });

export function homeMarkdown(): string {
  const popular = [...tools].sort((a, b) => b.popularity - a.popularity).slice(0, 12);
  const parts = [
    '# AIToolVerse: the right AI tool, and the steps to use it',
    `> An independent guide to ${tools.length} AI tools and ${pipelines.length} step-by-step pipelines that chain tools toward a goal. Entries are written by hand and checked against each tool's own site; there are no paid rankings.`,
    `This is the Markdown version of ${SITE}/ for AI agents. Every page below is also plain HTML that reads without JavaScript.`,
    '## Start here',
    list([
      `[All AI tools](${SITE}/tools/): search and filter ${tools.length} tools by task, price and skill level`,
      `[Compare tools](${SITE}/compare/): ${comparisons.length} side-by-side comparisons, or build your own`,
      `[Pipelines](${SITE}/pipelines/): ${pipelines.length} step-by-step paths from goal to result`,
      `[Categories](${SITE}/categories/): ${categories.length} categories`,
      `[Trending](${SITE}/trending/): tools ranked by Hacker News activity over the last 30 days`,
      `[This week in AI](${SITE}/weekly/): a weekly round-up`,
      `[Agent check](${SITE}/agent-ready/): a free check of how ready a website is for AI agents`,
      `[About and methodology](${SITE}/about/): how tools are found, checked and ranked`,
    ]),
    '## Popular tools',
    list(popular.map((t) => `[${t.name}](${SITE}/tools/${t.slug}.md): ${t.tagline} (${PRICING_LABEL[t.pricing]})`)),
    '## Popular comparisons',
    list(headlineComparisons.map((c) => `[${shortName(c.a.name)} vs ${shortName(c.b.name)}](${SITE}/compare/${c.slug}/)`)),
    '## Pipelines',
    list(pipelines.map((p) => `[${p.title}](${SITE}/pipelines/${p.slug}.md): ${p.outcome}`)),
    '## Categories',
    list(categories.map((c) => `[${c.label}](${SITE}/categories/${c.id}/): ${toolsInCategory(c.id).length} tools. ${c.description}`)),
    '## For agents',
    list([
      `[llms.txt](${SITE}/llms.txt): a guide to the site and its data`,
      `[llms-full.txt](${SITE}/llms-full.txt): the whole catalog in one file`,
      `[OpenAPI description](${SITE}/openapi.json) of the API and the JSON data files`,
      `[API catalog](${SITE}/.well-known/api-catalog) (RFC 9727)`,
      `[Sitemap](${SITE}/sitemap-index.xml)`,
      `Every tool and pipeline page has a Markdown version: \`/tools/<slug>.md\`, \`/pipelines/<slug>.md\``,
    ]),
    `Source: AIToolVerse (${SITE}), an independent AI tool directory with no paid rankings.`,
  ];
  return `${parts.join('\n\n')}\n`;
}
