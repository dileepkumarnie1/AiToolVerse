import type { APIRoute } from 'astro';
import { pipelines } from '../../lib/catalog';
import { markdownResponse, pipelineMarkdown } from '../../lib/markdown';
import type { Pipeline } from '../../lib/types';

// /pipelines/<slug>.md: the pipeline page as plain Markdown, for AI agents.
export function getStaticPaths() {
  return pipelines.map((pipeline) => ({ params: { slug: pipeline.slug }, props: { pipeline } }));
}

export const GET: APIRoute = ({ props }) => markdownResponse(pipelineMarkdown(props.pipeline as Pipeline));
