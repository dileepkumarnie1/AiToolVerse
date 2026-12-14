import type { APIRoute } from 'astro';
import { hasAlternativesPage, pipelinesUsingTool, tools, toIndexEntry, trendOf } from '../../../lib/catalog';
import type { Tool, ToolCompareEntry } from '../../../lib/types';

// One small file per tool with what the custom comparison (/compare/custom/) shows beyond the search index.
export function getStaticPaths() {
  return tools.map((tool) => ({ params: { slug: tool.slug }, props: { tool } }));
}

export const GET: APIRoute = ({ props }) => {
  const tool = props.tool as Tool;
  const entry: ToolCompareEntry = {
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
  };
  return new Response(JSON.stringify(entry), { headers: { 'content-type': 'application/json' } });
};
