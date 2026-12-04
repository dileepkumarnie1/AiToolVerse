import type { APIRoute } from 'astro';
import { categoryById, categoryOf, tools } from '../../../lib/catalog';
import { pngResponse, renderOg } from '../../../lib/og';
import type { Tool } from '../../../lib/types';

export const getStaticPaths = () => tools.map((tool) => ({ params: { slug: tool.slug }, props: { tool } }));

export const GET: APIRoute = async ({ props }) => {
  const { tool } = props as { tool: Tool };
  return pngResponse(
    await renderOg({
      eyebrow: categoryById.get(categoryOf(tool))?.label ?? 'AI tool',
      title: tool.name,
      subtitle: tool.tagline,
      logos: [tool],
      footer: 'Strengths, catches, pricing and alternatives',
    }),
  );
};
