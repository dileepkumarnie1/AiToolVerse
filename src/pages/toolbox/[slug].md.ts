import type { APIRoute } from 'astro';
import { markdownResponse, toolboxMarkdown } from '../../lib/markdown';
import { TOOLBOX_PAGES, type ToolboxPage } from '../../lib/toolboxPages';

// /toolbox/<slug>.md: the toolbox page as plain Markdown, for AI agents.
export function getStaticPaths() {
  return TOOLBOX_PAGES.map((page) => ({ params: { slug: page.slug }, props: { page } }));
}

export const GET: APIRoute = ({ props }) => markdownResponse(toolboxMarkdown(props.page as ToolboxPage));
