import type { APIRoute } from 'astro';
import { capabilities, capabilityById, comparisons, pipelines, tools, toolsWithAlternatives } from '../../lib/catalog';
import { facetsOf } from '../../lib/offer';
import { BROWSER_TOOLS } from '../../lib/toolboxPages';

const shortName = (name: string) => name.replace(/\s*\(.*?\)/g, '').trim();

// Compact index for the search box that opens from any page (src/scripts/palette.ts).
// Rows are arrays to keep the file small: the field order is documented in palette.ts. A tool row gets a ninth
// element, its verified facets, only when it has any; readers must accept rows of 8 or 9.
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      capabilities: capabilities.map((c) => [c.id, c.keywords]),
      tools: tools.map((t) => [
        t.slug,
        t.name,
        t.tagline,
        capabilityById.get(t.capabilities[0])?.label ?? '',
        t.pricing,
        t.logo ? 1 : 0,
        t.popularity,
        t.capabilities.map((id) => capabilities.findIndex((c) => c.id === id)),
        ...(facetsOf(t) ? [facetsOf(t)] : []),
      ]),
      pipelines: pipelines.map((p) => [p.slug, p.title, p.outcome]),
      comparisons: comparisons.map((c) => [c.slug, shortName(c.a.name), shortName(c.b.name)]),
      // Slugs of tools with an /alternatives/<slug>/ page, so "alternatives to x" can open it directly.
      alternatives: toolsWithAlternatives.map((t) => t.slug),
      // U19: free browser tools (/toolbox/<slug>/), searched in their own group: [slug, name, group, intro, heading].
      toolbox: BROWSER_TOOLS.map((t) => [t.slug, t.name, t.group, t.intro, t.words]),
    }),
    { headers: { 'content-type': 'application/json' } },
  );
