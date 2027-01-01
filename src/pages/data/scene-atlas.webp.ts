import type { APIRoute } from 'astro';
import { tools } from '../../lib/catalog';
import { sceneAtlas } from '../../lib/sceneAtlas';

// The logo atlas of the 3D home: one tile per tool, in the order of /data/scene.json, which names this file
// with the picture's hash. Made for the site's own scene, not for agents (noindex in public/_headers).
export const GET: APIRoute = async () => {
  const { webp } = await sceneAtlas(tools);
  return new Response(new Uint8Array(webp), { headers: { 'content-type': 'image/webp' } });
};
