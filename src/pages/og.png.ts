import type { APIRoute } from 'astro';
import { pipelines, tools } from '../lib/catalog';
import { pngResponse, renderOg } from '../lib/og';

// The default preview image, with the real catalog size.
export const GET: APIRoute = async () =>
  pngResponse(
    await renderOg({
      eyebrow: 'AI tools, step by step',
      title: 'The right AI tool, and the steps to use it.',
      footer: `${tools.length} tools, ${pipelines.length} step-by-step pipelines. No paid rankings.`,
    }),
  );
