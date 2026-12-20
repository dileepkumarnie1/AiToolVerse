// Plain Markdown versions of the home, tool, pipeline and toolbox pages, for AI agents and LLM tools that read text
// better than HTML. Served at /index.md, /tools/<slug>.md and /pipelines/<slug>.md. Tool and pipeline pages
// link theirs from <head>; the Worker serves /index.md at / to agents that ask for text/markdown.
import {
  priceCheckFor,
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
import { ACCESS_LABEL, SKILL_LABEL, longDate, shortName } from './labels';
import { priceText, priceView } from './priceView';
import { describePlan, FRESH_DAYS, isCurrent, today } from './offer';
import { GROUP_LABEL, PRIVACY_LINE, relatedTools, TOOLBOX_PAGES, type ToolboxPage } from './toolboxPages';
import type { Pipeline, Tool } from './types';

export const SITE = 'https://aitoolverse.ai';

const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');

const FACT_LABEL: Record<keyof NonNullable<Tool['facts']>, string> = {
  platforms: 'Platforms',
  offline: 'Works offline',
  accountRequired: 'Account required',
  api: 'API',
  integrations: 'Integrations',
  collaboration: 'Team collaboration',
  fileTypes: 'File types',
  commercialUse: 'Commercial use allowed',
  trainsOnUserData: 'Trains on user data by default',
};

/** One price wording with its check status (U05), judged on the build date. */
const price = (t: Tool) => priceText(priceView(t, today()), longDate, priceCheckFor(t.slug));

// Verified plans and facts, each with its source and check date. Nothing when none have been checked.
function offerSection(tool: Tool): string[] {
  const { offer, facts } = tool;
  if (!offer && !facts) return [];
  const lines: string[] = [];
  if (offer) {
    lines.push(`Access: ${ACCESS_LABEL[offer.access]}`);
    if (offer.trial) lines.push(`Trial: ${offer.trial.days} days${offer.trial.cardRequired === undefined ? '' : offer.trial.cardRequired ? ', card required' : ', no card required'}`);
    if (offer.freeLimits) lines.push(`Free limits: ${offer.freeLimits}`);
    for (const plan of offer.plans ?? []) lines.push(`${describePlan(plan)}${plan.source ? ` (source: ${plan.source})` : ''}`);
    if (offer.billing === 'quote') lines.push('Some plans are priced on request');
    if (offer.renewal) lines.push(`Renewal: ${offer.renewal}`);
    // Pages are built ahead of time: staleness is judged on the build date.
    const age = isCurrent(offer.checkedAt, today()) ? '' : `; more than ${FRESH_DAYS} days ago, so these prices may be out of date`;
    lines.push(`Source: ${offer.source} (checked ${offer.checkedAt}${age})`);
  }
  for (const [key, f] of Object.entries(facts ?? {}) as [keyof typeof FACT_LABEL, NonNullable<Tool['facts']>[keyof typeof FACT_LABEL]][]) {
    if (!f) continue;
    const value = Array.isArray(f.value) ? f.value.join(', ') : f.value;
    const scope = f.plans ? ` (on ${f.plans.join(', ')})` : '';
    lines.push(`${FACT_LABEL[key]}: ${value}${scope}${f.note ? `. ${f.note}` : ''} (source: ${f.source}, checked ${f.checkedAt})`);
  }
  return ['## Pricing and facts (checked)', list(lines)];
}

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
      `Pricing: ${price(tool)}`,
      `Skill level: ${SKILL_LABEL[tool.skillLevel]}`,
      `Open source: ${tool.openSource ? 'yes' : 'no'}`,
      ...(tool.reviewedAt ? [`Last checked against its own site: ${tool.reviewedAt}`] : []),
      `Page: ${SITE}/tools/${tool.slug}/`,
      `Data (JSON): ${SITE}/data/tool/${tool.slug}.json`,
    ]),
    ...(tool.about ? ['## About', tool.about] : []),
    ...offerSection(tool),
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
      .map((t) => `[${t.name}](${SITE}/tools/${t.slug}.md) (${price(t)})`);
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
      `[Toolbox](${SITE}/toolbox/): free PDF, image, QR, word-count and JSON tools that run in the browser`,
      `[About and methodology](${SITE}/about/): how tools are found, checked and ranked`,
    ]),
    '## Popular tools',
    list(popular.map((t) => `[${t.name}](${SITE}/tools/${t.slug}.md): ${t.tagline} (${price(t)})`)),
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
      `Every tool, pipeline and toolbox page has a Markdown version: \`/tools/<slug>.md\`, \`/pipelines/<slug>.md\`, \`/toolbox/<slug>.md\``,
    ]),
    `Source: AIToolVerse (${SITE}), an independent AI tool directory with no paid rankings.`,
  ];
  return `${parts.join('\n\n')}\n`;
}

const SOURCE_LINE = `Source: AIToolVerse (${SITE}), an independent AI tool directory with no paid rankings.`;

/** /toolbox/<slug>.md: what the browser utility does, its limits and the AI tools that go further. */
export function toolboxMarkdown(page: ToolboxPage): string {
  const ai = relatedTools(page, 4).map((t) => `[${t.name}](${SITE}/tools/${t.slug}.md): ${t.tagline} (${price(t)})`);
  const parts = [
    `# ${page.heading}`,
    `> ${page.intro}`,
    `${PRIVACY_LINE} The utility runs in the visitor's browser at ${SITE}/toolbox/${page.slug}/ and needs JavaScript; it has no API. Free, no sign-in, no watermark.`,
    '## How it works',
    page.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'),
    '## Limits',
    list([...page.limits, 'Works offline once the page has loaded.']),
    ...(ai.length ? ['## AI tools that do more', page.relatedLine, list(ai)] : []),
    SOURCE_LINE,
  ];
  return `${parts.join('\n\n')}\n`;
}

/** /toolbox/index.md: every browser utility, by group. */
export function toolboxIndexMarkdown(): string {
  const groups = (Object.keys(GROUP_LABEL) as (keyof typeof GROUP_LABEL)[]).map((g) =>
    [`## ${GROUP_LABEL[g]}`, list(TOOLBOX_PAGES.filter((p) => p.group === g).map((p) => `[${p.name}](${SITE}/toolbox/${p.slug}/): ${p.intro} Markdown: ${SITE}/toolbox/${p.slug}.md`))].join('\n\n'),
  );
  const parts = ['# Free browser tools', `> PDF, image, QR code, word-count and JSON utilities. ${PRIVACY_LINE} Free, no sign-in, no watermark.`, ...groups, SOURCE_LINE];
  return `${parts.join('\n\n')}\n`;
}
