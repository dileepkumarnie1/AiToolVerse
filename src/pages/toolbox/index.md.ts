import type { APIRoute } from 'astro';
import { markdownResponse, toolboxIndexMarkdown } from '../../lib/markdown';

// /toolbox/index.md: the toolbox index as plain Markdown, for AI agents.
export const GET: APIRoute = () => markdownResponse(toolboxIndexMarkdown());
