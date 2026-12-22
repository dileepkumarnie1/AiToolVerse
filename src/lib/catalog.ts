import taxonomy from '../data/taxonomy.json';
import pipelinesData from '../data/pipelines.json';
import logoSlugs from '../data/logos.json';
import trendsData from '../data/trends.json';
import rivals from '../data/rivals.json';
import audienceData from '../data/audiences.json';
import indiaData from '../data/india.json';
import promptData from '../data/prompts.json';
import type { Audience, IndiaData, PromptEntry } from './audiences';
import changesData from '../data/changes.json';
import removedData from '../data/removed-tools.json';
import priceChecksData from '../data/price-checks.json';
import { importDate, type FeedInput } from './feed';
import { facetsOf, today } from './offer';
import { freeList, type FreeList } from './freeList';
import { isPriceReason, type PriceCheck } from './priceReason';
import type { Capability, Category, Choice, Comparison, Pipeline, PipelineIndexEntry, Tool, ToolCompareEntry, ToolIndexEntry, TrendData, WeeklyIssue } from './types';

const toolModules = import.meta.glob<Tool>('../data/tools/*.json', { eager: true, import: 'default' });

const withLogo = new Set(logoSlugs as string[]);

export const tools: Tool[] = Object.values(toolModules)
  .map((t) => ({ ...t, logo: withLogo.has(t.slug) }))
  .sort((a, b) => b.popularity - a.popularity || a.name.localeCompare(b.name));
export const toolBySlug = new Map(tools.map((t) => [t.slug, t]));

export const trends = trendsData as TrendData;
export const trendOf = (tool: Pick<Tool, 'slug'>) => trends.tools[tool.slug];

/** The catalog sometimes lists one product twice; this identifies the product by its website address. */
const siteKey = (tool: Pick<Tool, 'url'>) => {
  const u = new URL(tool.url);
  return `${u.hostname.replace(/^www\./, '')}${u.pathname.replace(/\/+$/, '')}`.toLowerCase();
};
const onePerSite = (list: Tool[]) => {
  const seen = new Set<string>();
  return list.filter((t) => !seen.has(siteKey(t)) && seen.add(siteKey(t)));
};

const plainName = (tool: Pick<Tool, 'name'>) => tool.name.replace(/\s*\(.*?\)/g, '').trim().toLowerCase();
const namedWithin = (short: string, long: string) => short.length >= 4 && new RegExp(`(^|[^a-z0-9])${short.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(long);

/**
 * Tools ranked by how much they were discussed on Hacker News in the measured window.
 * The catalog lists some products more than once ("Claude" and "Anthropic Claude"), so an entry is
 * skipped when a higher-ranked one has the same website, the same top story, or its name inside this one's.
 */
const rankDistinct = (data: Record<string, { points: number; top: { id: string } }>, limit: number) => {
  const kept: Tool[] = [];
  const ranked = tools.filter((t) => data[t.slug]).sort((a, b) => data[b.slug].points - data[a.slug].points);
  for (const tool of ranked) {
    if (kept.length >= limit) break;
    const repeat = kept.some(
      (k) =>
        siteKey(k) === siteKey(tool) ||
        data[k.slug].top.id === data[tool.slug].top.id ||
        namedWithin(plainName(k), plainName(tool)) ||
        namedWithin(plainName(tool), plainName(k)),
    );
    if (!repeat) kept.push(tool);
  }
  return kept;
};

export const trendingTools = (limit = 20) => rankDistinct(trends.tools, limit);

const previousRanks = new Map(rankDistinct(trends.previous?.tools ?? {}, Infinity).map((t, i) => [t.slug, i + 1]));

/**
 * How a tool's place in the Trending list changed since the ranking this refresh replaced:
 * places gained (negative when it fell), 'new' when it was not on the list, undefined when there is no earlier ranking.
 */
export const trendMovement = (tool: Pick<Tool, 'slug'>, rank: number): number | 'new' | undefined => {
  if (!trends.previous) return undefined;
  const before = previousRanks.get(tool.slug);
  return before === undefined ? 'new' : before - rank;
};

/** Tools added in the last `days` days. Empty until tools are added after the first catalog import. */
export const recentlyAdded = (days = 30, limit = 12) => {
  const cutoff = new Date(Date.now() - days * 86400_000).toISOString().slice(0, 10);
  return [...tools].filter((t) => t.addedAt >= cutoff).sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit);
};

export const categories = taxonomy.categories as Category[];
export const capabilities = taxonomy.capabilities as Capability[];
export const goals = taxonomy.goals as Choice[];
export const tasks = taxonomy.tasks as Choice[];
export const interests = taxonomy.interests as Choice[];
export const capabilityById = new Map(capabilities.map((c) => [c.id, c]));
export const categoryById = new Map(categories.map((c) => [c.id, c]));

export const pipelines = pipelinesData as Pipeline[];
export const pipelineBySlug = new Map(pipelines.map((p) => [p.slug, p]));

export const categoryOf = (tool: Pick<Tool, 'capabilities'>) => capabilityById.get(tool.capabilities[0])?.category ?? 'writing';

export const toolsWithCapability = (capabilityId: string) => tools.filter((t) => t.capabilities.includes(capabilityId));

export const toolsInCategory = (categoryId: string) => tools.filter((t) => categoryOf(t) === categoryId);

export const alternativesFor = (tool: Tool, limit = 6) => {
  const caps = new Set(tool.capabilities);
  return tools
    .filter((t) => t.slug !== tool.slug)
    .map((t) => ({ t, overlap: t.capabilities.filter((c) => caps.has(c)).length + (t.capabilities[0] === tool.capabilities[0] ? 1 : 0) }))
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.t.popularity - a.t.popularity)
    .slice(0, limit)
    .map((x) => x.t);
};

export const pipelinesUsingTool = (slug: string) => pipelines.filter((p) => p.steps.some((s) => s.tools.includes(slug)));

export const pipelinesForCapability = (capabilityId: string) =>
  pipelines.filter((p) => p.steps.some((s) => s.capability === capabilityId));

/**
 * Step alternatives: other popular tools with the step's capability, excluding the step's picks.
 * Tools whose main job (first capability) is the step's capability, or the same main job as one of
 * the picks, come first: a presentation tool that also does forms shouldn't outrank form builders,
 * and a paper-search step shouldn't suggest lab software just because both count as science.
 * Tools that only have the capability as a side job fill any remaining slots.
 */
export const stepAlternatives = (capabilityId: string, picks: string[], limit = 4) => {
  const mainJobs = new Set([capabilityId, ...picks.map((s) => toolBySlug.get(s)?.capabilities[0]).filter((c) => c !== undefined)]);
  const candidates = toolsWithCapability(capabilityId).filter((t) => !picks.includes(t.slug));
  const sameJob = candidates.filter((t) => mainJobs.has(t.capabilities[0]));
  const sideJob = candidates.filter((t) => !mainJobs.has(t.capabilities[0]));
  return [...sameJob, ...sideJob].slice(0, limit);
};

export const newestTools = (limit = 12) =>
  [...tools].sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.popularity - a.popularity).slice(0, limit);

export const toIndexEntry = (t: Tool): ToolIndexEntry => ({
  slug: t.slug,
  name: t.name,
  tagline: t.tagline,
  capabilities: t.capabilities,
  category: categoryOf(t),
  pricing: t.pricing,
  skillLevel: t.skillLevel,
  popularity: t.popularity,
  addedAt: t.addedAt,
  ...(t.logo ? { logo: true } : {}),
  ...(trends.tools[t.slug] ? { trend: trends.tools[t.slug].points } : {}),
  ...withFacets(t),
  ...(t.openSource ? { openSource: true as const } : {}),
});

const withFacets = (t: Tool) => {
  const facets = facetsOf(t);
  return facets ? { facets } : {};
};

export const toPipelineIndexEntry = (p: Pipeline): PipelineIndexEntry => ({
  slug: p.slug,
  title: p.title,
  outcome: p.outcome,
  goals: p.goals,
  interests: p.interests,
  difficulty: p.difficulty,
  timeToResult: p.timeToResult,
  capabilities: [...new Set(p.steps.map((s) => s.capability))],
  stepCount: p.steps.length,
  flow: p.steps
    .map((s) => toolBySlug.get(s.tools[0]))
    .filter((t): t is Tool => t !== undefined)
    .map((t) => ({ slug: t.slug, name: t.name, ...(t.logo ? { logo: true } : {}) })),
});

/* ---------- Comparisons and alternatives ---------- */

// Groups of well-known tools that are real alternatives to each other, best-known first, and the
// matchups shown first on the Compare page and the home page. Both live in src/data/rivals.json and are
// chosen by hand: the catalog's task tags are too coarse to pick fair matchups automatically.
// validate-catalog.mjs rejects slugs that are not in the catalog.
const RIVAL_GROUPS: { label: string; tools: string[] }[] = rivals.groups;
const COMPARED_PER_GROUP = rivals.comparedPerGroup;
const HEADLINE_MATCHUPS = rivals.headline as [string, string][];

export const compareSlug = (a: Pick<Tool, 'slug'>, b: Pick<Tool, 'slug'>) => [a.slug, b.slug].sort().join('-vs-');

export const rivalGroups = RIVAL_GROUPS.map((group) => ({ label: group.label, tools: onePerSite(group.tools.map((slug) => toolBySlug.get(slug)).filter((t) => t !== undefined)) }));
const comparisonBySlug = new Map<string, Comparison>();
for (const group of rivalGroups) {
  const compared = group.tools.slice(0, COMPARED_PER_GROUP);
  compared.forEach((a, i) =>
    compared.slice(i + 1).forEach((b) => {
      const slug = compareSlug(a, b);
      if (!comparisonBySlug.has(slug)) comparisonBySlug.set(slug, { slug, a, b, group: group.label });
    }),
  );
}

/** Well-known tools from the groups above, taking each group's best-known tool first so the list is varied. */
export const knownTools = [
  ...new Set(
    Array.from({ length: Math.max(...rivalGroups.map((g) => g.tools.length)) }, (_, i) => rivalGroups.map((g) => g.tools[i]))
      .flat()
      .filter((t) => t !== undefined),
  ),
];

export const comparisons = [...comparisonBySlug.values()];
export const headlineComparisons = HEADLINE_MATCHUPS.map(([a, b]) => comparisonBySlug.get([a, b].sort().join('-vs-'))).filter((c) => c !== undefined);
export const comparisonFor = (a: Tool, b: Tool) => comparisonBySlug.get(compareSlug(a, b));
export const comparisonsWith = (tool: Tool) => comparisons.filter((c) => c.a === tool || c.b === tool);

/** The other tools in this tool's group or groups, best-known first. Empty for tools outside the curated groups. */
export const rivalsFor = (tool: Tool) => [...new Set(rivalGroups.filter((g) => g.tools.includes(tool)).flatMap((g) => g.tools))].filter((t) => t !== tool);
export const rivalGroupOf = (tool: Tool) => rivalGroups.find((g) => g.tools.includes(tool))?.label;
export const hasAlternativesPage = (tool: Tool) => rivalsFor(tool).length >= 3;

/** What the comparison engine needs for one tool. The curated pairs build it here; the custom builder loads the same object from /data/tool/<slug>.json. */
export const compareEntry = (tool: Tool): ToolCompareEntry => ({
  ...toIndexEntry(tool),
  url: tool.url,
  pros: tool.pros,
  cons: tool.cons,
  openSource: tool.openSource,
  pipelines: pipelinesUsingTool(tool.slug).length,
  trendPoints: trendOf(tool)?.points,
  alternatives: hasAlternativesPage(tool),
  ...(tool.offer ? { offer: tool.offer } : {}),
  ...(tool.facts ? { facts: tool.facts } : {}),
});
export const toolsWithAlternatives = tools.filter(hasAlternativesPage);

/* ---------- This week in AI ---------- */

const weeklyModules = import.meta.glob<WeeklyIssue>('../data/weekly/*.json', { eager: true, import: 'default' });
export const weeklyIssues = Object.values(weeklyModules).sort((a, b) => b.date.localeCompare(a.date));

/* ---------- What changed (D08) ---------- */

/** Everything the catalog feed is built from (src/lib/feed.ts): /data/feed.json and /feed.xml. */
export const feedInput = (): FeedInput => ({
  tools: tools.map((t) => ({ slug: t.slug, name: t.name, addedAt: t.addedAt })),
  changes: changesData as FeedInput['changes'],
  removed: removedData as FeedInput['removed'],
  weekly: weeklyIssues.map((w) => ({ slug: w.slug, date: w.date, title: w.title })),
  importedOn: importDate(tools),
});

/** U16: the verified free-plan list for one capability (D16), checked against today's build date. */
export const freeListFor = (capabilityId: string): FreeList => freeList(tools, [capabilityId], today());

/**
 * U21: why a tool's price is not checked yet (src/data/price-checks.json), or undefined. Validation removes an
 * entry once the tool has a current checked offer, so a recorded price always wins.
 */
const priceChecks = priceChecksData as Record<string, { reason: string; tried: string; note: string }>;
export function priceCheckFor(slug: string): PriceCheck | undefined {
  const c = priceChecks[slug];
  return c && isPriceReason(c.reason) ? { reason: c.reason, tried: c.tried, note: c.note } : undefined;
}


// D20: hand-edited audience lists, India notes and prompts; `npm run validate` checks every link they hold.
export const audiences = audienceData as Audience[];
export const india = indiaData as IndiaData;
export const prompts = promptData as PromptEntry[];
export const promptById = new Map(prompts.map((p) => [p.id, p]));
/** U09b: the hand-edited audience lists that name a tool, and those that cover a capability. */
export const audiencesForTool = (slug: string) => audiences.filter((a) => a.tools.includes(slug));
export const audiencesForCapability = (capabilityId: string) => audiences.filter((a) => a.capabilities.includes(capabilityId));
/** U09b: curated comparison pages between tools of one list, in list order, at most `limit`. */
export const comparisonsAmong = (list: Tool[], limit = 6) =>
  list.flatMap((a, i) => list.slice(i + 1).map((b) => comparisonFor(a, b))).filter((c) => c !== undefined).slice(0, limit);
