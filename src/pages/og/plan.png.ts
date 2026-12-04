import type { APIRoute } from 'astro';
import { pngResponse, renderOg } from '../../lib/og';

// Preview for shared plans (/plan/?…). Static, because the plan itself lives in the link.
export const GET: APIRoute = async () =>
  pngResponse(
    await renderOg({
      eyebrow: 'Shared AI toolkit',
      title: 'My AI toolkit, picked in 60 seconds',
      subtitle: 'The tools and step-by-step pipelines for my tasks, skill level and budget. Make your own for free.',
      footer: 'Five quick questions, no account needed',
    }),
  );
