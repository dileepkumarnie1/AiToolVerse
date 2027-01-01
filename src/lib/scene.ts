/**
 * Scene data for the 3D home (D25): where each tool's tile sits in the logo atlas, how a tile's face is chosen from
 * its logo, and the compact index the scene loads. Pure: no files, no network, no dates. The atlas image itself is
 * drawn at build time by `sceneAtlas.ts`; `/data/scene.json` and `/data/scene-atlas.webp` serve the two files.
 * `npm run test:scene`.
 */

/** One tile in the atlas, in pixels. Logos are stored at 96 px, so 80 px keeps them sharp without upscaling. */
export const SCENE_CELL = 80;
/** The largest atlas side the scene accepts. Every WebGL 2 device the site supports takes a 4096 px texture. */
export const SCENE_MAX_SIDE = 4096;
/** Logos are analysed at the size they are stored in. */
export const LOGO_SIDE = 96;
/** A logo with see-through corners is drawn this large, centred on a plain face. */
export const MARK_SIDE = 56;
/** Budgets the build enforces (bytes). */
export const ATLAS_BUDGET = 900_000;
export const INDEX_BUDGET_GZIP = 60_000;
export const SCENE_VERSION = 1;

export interface SceneLayout {
  cols: number;
  rows: number;
  /** Atlas size in pixels. */
  width: number;
  height: number;
}

/** A near-square grid with one cell for each of `count` tiles. Throws when it would not fit one texture. */
export function sceneLayout(count: number): SceneLayout {
  if (!Number.isInteger(count) || count < 1) throw new Error(`scene: ${count} is not a tile count`);
  const cols = Math.ceil(Math.sqrt(count));
  const rows = Math.ceil(count / cols);
  const width = cols * SCENE_CELL;
  const height = rows * SCENE_CELL;
  if (width > SCENE_MAX_SIDE || height > SCENE_MAX_SIDE) {
    throw new Error(`scene: ${count} tiles need a ${width}×${height} atlas, over the ${SCENE_MAX_SIDE} px limit. Use a smaller cell or a second atlas.`);
  }
  return { cols, rows, width, height };
}

/** The top-left corner of tile `index` in the atlas, in pixels. */
export function sceneCell(index: number, layout: SceneLayout): { x: number; y: number } {
  if (!Number.isInteger(index) || index < 0 || index >= layout.cols * layout.rows) throw new Error(`scene: no cell for tile ${index}`);
  return { x: (index % layout.cols) * SCENE_CELL, y: Math.floor(index / layout.cols) * SCENE_CELL };
}

// ---------- colour ----------

export type Rgb = [number, number, number];

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (c: number) => {
  const v = Math.min(1, Math.max(0, c));
  return Math.round((v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055) * 255);
};

export function rgbToOklch([r8, g8, b8]: Rgb): { l: number; c: number; h: number } {
  const r = toLinear(r8);
  const g = toLinear(g8);
  const b = toLinear(b8);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 };
}

export function oklchToRgb(l: number, c: number, h: number): Rgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [toSrgb(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S), toSrgb(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S), toSrgb(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S)];
}

// ---------- a tile's face ----------

/**
 * How a logo sits on its tile:
 * - `full`: the logo is an opaque square, so it fills the tile.
 * - `edge`: it covers most of the square and reaches every side, so it fills the tile on its own edge colour.
 * - `mark`: it is a shape on a see-through ground, so it is drawn smaller on a plain face.
 */
export type TileMode = 'full' | 'edge' | 'mark';

export interface TileFace {
  mode: TileMode;
  /** The tile's ground colour, under and around the logo. */
  face: Rgb;
  /** The logo's own hue in degrees (0 to 359), or -1 when it has no clear colour (black, white or grey marks). */
  hue: number;
}

/** A dark mark needs a light face to stay readable; everything else sits on a dark one. */
const LIGHT_FACE: Rgb = [240, 240, 236];
const DARK_FACE: Rgb = [30, 31, 36];

/**
 * Chooses a tile's face from a logo's pixels. `rgba` holds LOGO_SIDE × LOGO_SIDE pixels, four bytes each, not
 * premultiplied. The same picture always gives the same face.
 */
export function logoFace(rgba: Uint8Array | Uint8ClampedArray): TileFace {
  const W = LOGO_SIDE;
  if (rgba.length !== W * W * 4) throw new Error(`scene: a logo must be ${W}×${W} RGBA, got ${rgba.length} bytes`);
  // The mean of the 3×3 block around a point, so one stray pixel never decides the face.
  const block = (cx: number, cy: number) => {
    const acc = [0, 0, 0, 0];
    let n = 0;
    for (let y = Math.max(0, cy - 1); y < Math.min(W, cy + 2); y++) {
      for (let x = Math.max(0, cx - 1); x < Math.min(W, cx + 2); x++) {
        const o = (y * W + x) * 4;
        for (let k = 0; k < 4; k++) acc[k] += rgba[o + k];
        n++;
      }
    }
    return acc.map((v) => v / n);
  };
  const corners = [block(1, 1), block(W - 2, 1), block(1, W - 2), block(W - 2, W - 2)];
  const mids = [block(W / 2, 1), block(W / 2, W - 2), block(1, W / 2), block(W - 2, W / 2)];
  const meanRgb = (points: number[][]): Rgb => [0, 1, 2].map((k) => Math.trunc(points.reduce((sum, p) => sum + p[k], 0) / points.length)) as Rgb;

  let solid = 0; // pixels that are fully there
  let seen = 0; // pixels that show at all
  let weight = 0;
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let lum = 0;
  let satSum = 0;
  for (let o = 0; o < rgba.length; o += 4) {
    const a = rgba[o + 3];
    if (a > 200) solid++;
    if (a <= 100) continue;
    seen++;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const sat = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    // Saturated pixels decide the hue: a red mark on a white card is red, not pink.
    const w = sat * sat + 0.0005;
    weight += w;
    sr += r * w;
    sg += g * w;
    sb += b * w;
    satSum += sat;
    lum += (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  }
  let hue = -1;
  if (seen) {
    const dominant = rgbToOklch([sr / weight, sg / weight, sb / weight]);
    // A clear colour needs enough of it: a small dot of colour on a large plain card does not count.
    if (dominant.c > 0.045 && satSum / seen > 0.1) hue = Math.round(dominant.h) % 360;
  }
  if (corners.every((c) => c[3] >= 250)) return { mode: 'full', face: meanRgb(corners), hue };
  if (solid / (W * W) > 0.8 && mids.every((m) => m[3] > 200)) return { mode: 'edge', face: meanRgb(mids), hue };
  const meanLum = seen ? lum / seen : 1;
  return { mode: 'mark', face: meanLum < 0.33 ? LIGHT_FACE : hue >= 0 ? oklchToRgb(0.25, 0.04, hue) : DARK_FACE, hue };
}

/** The face of a tool without a logo: a quiet colour that is always the same for the same slug. Its tile shows the name's first letter. */
export function monogramFace(slug: string): TileFace {
  let sum = 0;
  for (const ch of slug) sum += ch.codePointAt(0) ?? 0;
  const hue = (sum * 37) % 360;
  return { mode: 'mark', face: oklchToRgb(0.27, 0.03, hue), hue: -1 };
}

/** The letter on a monogram tile. */
export const monogramLetter = (name: string) => (name.match(/[\p{L}\p{N}]/u)?.[0] ?? '?').toUpperCase();

// ---------- the index ----------

/** What the scene needs to know about a tool. Prices and facts stay in /data/search.json and /data/tool/<slug>.json. */
export interface SceneTool {
  slug: string;
  name: string;
  /** A category id from taxonomy.json. */
  category: string;
}

/**
 * `/data/scene.json`. A tool's place in `tools` is both its rank (best known first) and its tile in the atlas:
 * tile i is at column `i % cols`, row `floor(i / cols)`, each `cell` pixels wide.
 */
export interface SceneIndex {
  v: number;
  /** Changes whenever the atlas picture changes. It is part of `atlas`, so an old index never meets a new picture from the cache. */
  built: string;
  /** The atlas address. Fetch this index with `cache: 'no-cache'`, then this address as it stands. */
  atlas: string;
  cell: number;
  cols: number;
  rows: number;
  /** [id, label], in the order `tools` refers to. */
  categories: [string, string][];
  /** [slug, name, index into `categories`], best known first. */
  tools: [string, string, number][];
}

export function sceneIndex(tools: SceneTool[], categories: { id: string; label: string }[], built: string): SceneIndex {
  const layout = sceneLayout(tools.length);
  const place = new Map(categories.map((c, i) => [c.id, i]));
  const seen = new Set<string>();
  const rows = tools.map((t): [string, string, number] => {
    if (seen.has(t.slug)) throw new Error(`scene: ${t.slug} is listed twice`);
    seen.add(t.slug);
    const category = place.get(t.category);
    if (category === undefined) throw new Error(`scene: ${t.slug} has an unknown category "${t.category}"`);
    return [t.slug, t.name, category];
  });
  return {
    v: SCENE_VERSION,
    built,
    atlas: `/data/scene-atlas.webp?v=${built}`,
    cell: SCENE_CELL,
    cols: layout.cols,
    rows: layout.rows,
    categories: categories.map((c) => [c.id, c.label]),
    tools: rows,
  };
}
