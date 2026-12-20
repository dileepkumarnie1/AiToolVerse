import type { APIRoute } from 'astro';
import { categories, categoryOf, pipelines, priceCheckFor, tools } from '../lib/catalog';
import { longDate } from '../lib/labels';
import { today } from '../lib/offer';
import { priceText, priceView } from '../lib/priceView';
import { SITE } from '../lib/markdown';

// The whole catalog as one plain-text file for AI agents (https://llmstxt.org/): every tool with its
// tagline and pricing, grouped by category, and every pipeline. /llms.txt is the short guide.
export const GET: APIRoute = () => {
  const byCategory = categories
    .map((category) => {
      const rows = tools
        .filter((t) => categoryOf(t) === category.id)
        .map((t) => `- [${t.name}](${SITE}/tools/${t.slug}.md): ${t.tagline} (${priceText(priceView(t, today()), longDate, priceCheckFor(t.slug))})`);
      return rows.length ? `## ${category.label}\n\n${category.description}\n\n${rows.join('\n')}` : '';
    })
    .filter(Boolean);
  const text = `# AIToolVerse: full catalog

> ${tools.length} AI tools and ${pipelines.length} step-by-step pipelines, written by hand, with no paid rankings. Tools are listed by category, most popular first. Each link is a Markdown version of the tool's page; the HTML page is the same address without ".md" and with a trailing slash. The short guide is ${SITE}/llms.txt.

${byCategory.join('\n\n')}

## Pipelines

${pipelines.map((p) => `- [${p.title}](${SITE}/pipelines/${p.slug}.md): ${p.outcome}`).join('\n')}
`;
  return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
