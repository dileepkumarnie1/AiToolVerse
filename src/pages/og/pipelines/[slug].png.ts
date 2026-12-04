import type { APIRoute } from 'astro';
import { pipelines } from '../../../lib/catalog';
import { pngResponse, renderOg } from '../../../lib/og';
import type { Pipeline } from '../../../lib/types';

export const getStaticPaths = () => pipelines.map((pipeline) => ({ params: { slug: pipeline.slug }, props: { pipeline } }));

export const GET: APIRoute = async ({ props }) => {
  const { pipeline } = props as { pipeline: Pipeline };
  return pngResponse(
    await renderOg({
      eyebrow: `Pipeline · ${pipeline.steps.length} steps`,
      title: pipeline.title,
      subtitle: pipeline.outcome,
      footer: 'Step by step, with the right AI tool for each step',
    }),
  );
};
