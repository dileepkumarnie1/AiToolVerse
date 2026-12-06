import type { APIRoute } from 'astro';
import { capabilities, toolsWithCapability } from '../../../lib/catalog';
import { pngResponse, renderOg } from '../../../lib/og';
import type { Capability } from '../../../lib/types';
import { midSentence } from '../../../lib/labels';

// Same pages as src/pages/best/[capability].astro.
export const getStaticPaths = () =>
  capabilities.filter((c) => toolsWithCapability(c.id).length > 0).map((capability) => ({ params: { capability: capability.id }, props: { capability } }));

export const GET: APIRoute = async ({ props }) => {
  const { capability } = props as { capability: Capability };
  const list = toolsWithCapability(capability.id);
  return pngResponse(
    await renderOg({
      eyebrow: 'Best tools',
      title: `Best AI tools for ${midSentence(capability.label)}`,
      logos: list.slice(0, 3),
      footer: `${list.length} tools compared, with a quick-start guide`,
    }),
  );
};
