import type { APIRoute } from 'astro';
import { comparisons } from '../../../lib/catalog';
import { midSentence, shortName } from '../../../lib/labels';
import { pngResponse, renderOg } from '../../../lib/og';
import type { Comparison } from '../../../lib/types';

export const getStaticPaths = () => comparisons.map((comparison) => ({ params: { slug: comparison.slug }, props: { comparison } }));

export const GET: APIRoute = async ({ props }) => {
  const { a, b, group } = (props as { comparison: Comparison }).comparison;
  return pngResponse(
    await renderOg({
      eyebrow: 'Compare',
      title: `${shortName(a.name)} vs ${shortName(b.name)}`,
      subtitle: `Two ${midSentence(group)} side by side: price, skill level, what each does best.`,
      logos: [a, b],
      footer: 'Which one should you choose?',
    }),
  );
};
