import type { APIRoute } from 'astro';
import { homeMarkdown, markdownResponse } from '../lib/markdown';

// /index.md: the home page as plain Markdown. The Worker serves it at / when an agent asks for text/markdown.
export const GET: APIRoute = () => markdownResponse(homeMarkdown());
