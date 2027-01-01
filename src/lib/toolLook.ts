/**
 * How each tool's logo sits on a tile in a page, and the hue its own page takes (U25). It is read from the
 * logo's pixels once per build, with the atlas of the 3D home (D25), so a page and the globe show a logo the
 * same way. Build time only: nothing here reaches the browser.
 */
import { tools } from './catalog';
import { tileLook, type TileLook } from './scene';
import { sceneAtlas } from './sceneAtlas';

let cached: Promise<Map<string, TileLook>> | undefined;

/** Every tool's look, by slug. The atlas is drawn once per build; this waits for it. */
export function toolLooks(): Promise<Map<string, TileLook>> {
  // The same list, in the same order, as the endpoints under src/pages/data/ pass: the atlas is cached by its first caller.
  cached ??= sceneAtlas(tools).then((atlas) => new Map([...atlas.faces].map(([slug, face]) => [slug, tileLook(face)])));
  return cached;
}
