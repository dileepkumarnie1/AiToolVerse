import type { APIRoute } from 'astro';
import { compareEntry, tools } from '../../../lib/catalog';
import type { Tool } from '../../../lib/types';

// One small file per tool with what the custom comparison (/compare/custom/) shows beyond the search index.
// The curated pairs build the same object with compareEntry(), so both routes compare the same data.
export function getStaticPaths() {
  return tools.map((tool) => ({ params: { slug: tool.slug }, props: { tool } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(JSON.stringify(compareEntry(props.tool as Tool)), { headers: { 'content-type': 'application/json' } });
