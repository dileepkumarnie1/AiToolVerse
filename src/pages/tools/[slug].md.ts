import type { APIRoute } from 'astro';
import { tools } from '../../lib/catalog';
import { markdownResponse, toolMarkdown } from '../../lib/markdown';
import type { Tool } from '../../lib/types';

// /tools/<slug>.md: the tool page as plain Markdown, for AI agents.
export function getStaticPaths() {
  return tools.map((tool) => ({ params: { slug: tool.slug }, props: { tool } }));
}

export const GET: APIRoute = ({ props }) => markdownResponse(toolMarkdown(props.tool as Tool));
