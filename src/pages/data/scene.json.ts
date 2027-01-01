import { gzipSync } from 'node:zlib';
import type { APIRoute } from 'astro';
import { categories, categoryOf, tools } from '../../lib/catalog';
import { INDEX_BUDGET_GZIP, sceneIndex } from '../../lib/scene';
import { sceneAtlas } from '../../lib/sceneAtlas';

// The compact index of the 3D home: each tool's slug, name and kind of work, in the order of its tile in the
// atlas (best known first). Prices and facts are not here: the page reads them from /data/search.json and
// /data/tool/<slug>.json when it needs them. Made for the site's own scene, not for agents.
export const GET: APIRoute = async () => {
  const atlas = await sceneAtlas(tools);
  const index = sceneIndex(
    tools.map((t) => ({ slug: t.slug, name: t.name, category: categoryOf(t) })),
    categories,
    atlas.built,
  );
  const body = JSON.stringify(index);
  const zipped = gzipSync(body).length;
  if (zipped > INDEX_BUDGET_GZIP) throw new Error(`/data/scene.json is ${zipped} bytes gzipped, over the ${INDEX_BUDGET_GZIP} byte budget.`);
  return new Response(body, { headers: { 'content-type': 'application/json' } });
};
