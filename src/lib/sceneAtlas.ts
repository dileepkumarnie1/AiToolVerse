/**
 * Draws the logo atlas for the 3D home (D25) at build time: one picture with a tile for every tool in the catalog,
 * in the order of `/data/scene.json`. A tool without a logo gets a tile with its first letter. Only the endpoints
 * under src/pages/data/ use this, so nothing here reaches the browser. The rules for a tile's face are pure and
 * live in `scene.ts`.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { ATLAS_BUDGET, LOGO_SIDE, logoFace, MARK_SIDE, monogramFace, monogramLetter, SCENE_CELL, sceneCell, sceneLayout, type SceneLayout, type TileFace } from './scene';

const require = createRequire(import.meta.url);
const font = (pkg: string) => readFileSync(require.resolve(pkg));
// The display face, as on the share images (satori needs .woff, not .woff2).
const FONTS = [
  { name: 'Display', data: font('@fontsource/zalando-sans-semiexpanded/files/zalando-sans-semiexpanded-latin-500-normal.woff'), weight: 500 as const },
  { name: 'Display', data: font('@fontsource/zalando-sans-semiexpanded/files/zalando-sans-semiexpanded-latin-ext-500-normal.woff'), weight: 500 as const },
];
const LETTER = '#e1e2e6';

export interface AtlasTool {
  slug: string;
  name: string;
  /** Whether public/logos/<slug>.webp is the tool's own logo (logos.json). */
  logo?: boolean;
}

export interface SceneAtlas {
  webp: Buffer;
  /** Short hash of the picture: the `built` of /data/scene.json. */
  built: string;
  layout: SceneLayout;
  /** Each tool's face, by slug: its ground colour and its logo's hue. */
  faces: Map<string, TileFace>;
}

interface Tile {
  face: TileFace;
  /** Pixels to lay over the face, RGBA, `side` × `side`, centred in the cell. */
  rgba: Uint8Array;
  side: number;
}

const raw = (side: number) => ({ raw: { width: side, height: side, channels: 4 as const } });

async function logoTile(file: string): Promise<Tile> {
  const analysed = new Uint8Array(await sharp(file).resize(LOGO_SIDE, LOGO_SIDE, { fit: 'fill' }).ensureAlpha().raw().toBuffer());
  const face = logoFace(analysed);
  const side = face.mode === 'mark' ? MARK_SIDE : SCENE_CELL;
  const rgba = new Uint8Array(await sharp(analysed, raw(LOGO_SIDE)).resize(side, side, { kernel: 'lanczos3' }).raw().toBuffer());
  return { face, rgba, side };
}

async function monogramTile(tool: AtlasTool): Promise<Tile> {
  const face = monogramFace(tool.slug);
  const letter = {
    type: 'div',
    props: {
      style: { width: SCENE_CELL, height: SCENE_CELL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Display', fontWeight: 500, fontSize: 40, color: LETTER },
      children: monogramLetter(tool.name),
    },
  };
  const svg = await satori(letter as Parameters<typeof satori>[0], { width: SCENE_CELL, height: SCENE_CELL, fonts: FONTS });
  const rgba = new Uint8Array(await sharp(Buffer.from(svg)).resize(SCENE_CELL, SCENE_CELL).ensureAlpha().raw().toBuffer());
  return { face, rgba, side: SCENE_CELL };
}

/** Lays one tile into the atlas: its face colour, then its picture blended over it. */
function draw(atlas: Uint8Array, layout: SceneLayout, index: number, tile: Tile) {
  const { x, y } = sceneCell(index, layout);
  const [fr, fg, fb] = tile.face.face;
  const inset = (SCENE_CELL - tile.side) / 2;
  for (let cy = 0; cy < SCENE_CELL; cy++) {
    for (let cx = 0; cx < SCENE_CELL; cx++) {
      const o = ((y + cy) * layout.width + x + cx) * 3;
      const px = cx - inset;
      const py = cy - inset;
      let r = fr;
      let g = fg;
      let b = fb;
      if (px >= 0 && py >= 0 && px < tile.side && py < tile.side) {
        const s = (py * tile.side + px) * 4;
        const a = tile.rgba[s + 3] / 255;
        r = tile.rgba[s] * a + fr * (1 - a);
        g = tile.rgba[s + 1] * a + fg * (1 - a);
        b = tile.rgba[s + 2] * a + fb * (1 - a);
      }
      atlas[o] = Math.round(r);
      atlas[o + 1] = Math.round(g);
      atlas[o + 2] = Math.round(b);
    }
  }
}

async function build(tools: AtlasTool[]): Promise<SceneAtlas> {
  const layout = sceneLayout(tools.length);
  const atlas = new Uint8Array(layout.width * layout.height * 3).fill(16);
  const faces = new Map<string, TileFace>();
  // A few at a time: fast, without a thousand pictures open at once.
  for (let start = 0; start < tools.length; start += 32) {
    const batch = tools.slice(start, start + 32);
    const tiles = await Promise.all(
      batch.map((tool) => {
        const file = `public/logos/${tool.slug}.webp`;
        return tool.logo && existsSync(file) ? logoTile(file) : monogramTile(tool);
      }),
    );
    tiles.forEach((tile, i) => {
      draw(atlas, layout, start + i, tile);
      faces.set(batch[i].slug, tile.face);
    });
  }
  if (faces.size !== tools.length) throw new Error(`scene atlas: ${tools.length} tools but ${faces.size} tiles; a slug is listed twice`);
  // Quality 76 leaves room to grow: about 680 bytes a tile, so the budget holds to roughly 1,300 tools.
  const webp = await sharp(atlas, { raw: { width: layout.width, height: layout.height, channels: 3 } }).webp({ quality: 76, effort: 6 }).toBuffer();
  if (webp.length > ATLAS_BUDGET) {
    throw new Error(`scene atlas: ${webp.length} bytes, over the ${ATLAS_BUDGET} byte budget. Lower the quality or the cell size in scene.ts.`);
  }
  return { webp, built: createHash('sha256').update(webp).digest('hex').slice(0, 10), layout, faces };
}

let cached: Promise<SceneAtlas> | undefined;
/** The atlas for the whole catalog, drawn once per build. Pass the tools in the order of /data/scene.json. */
export function sceneAtlas(tools: AtlasTool[]): Promise<SceneAtlas> {
  cached ??= build(tools);
  return cached;
}
