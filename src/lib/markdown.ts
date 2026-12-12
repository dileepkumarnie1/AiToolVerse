// Plain Markdown versions of tool and pipeline pages, for AI agents and LLM tools that read text better
// than HTML. Served at /tools/<slug>.md and /pipelines/<slug>.md and linked from each page's <head>.
import { alternativesFor, capabilityById, categoryById, categoryOf, pipelinesUsingTool, toolBySlug } from './catalog';
import { PRICING_LABEL, SKILL_LABEL } from './labels';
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
