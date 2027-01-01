// Tests for D25: the scene data of the 3D home (src/lib/scene.ts), and the built atlas and index when dist/ exists.
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:scene`; run it after a build to check the built files.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import {
  ATLAS_BUDGET,
  INDEX_BUDGET_GZIP,
  LOGO_SIDE,
  logoFace,
  monogramFace,
  monogramLetter,
  oklchToRgb,
  rgbToOklch,
  HUE_STEP,
  hueStep,
  SCENE_CELL,
  SCENE_MAX_SIDE,
  sceneCell,
  sceneIndex,
  sceneLayout,
  tileLook,
} from '../src/lib/scene.ts';
import { summary } from '../src/scripts/verse/speedMath.ts';

let passed = 0;
const pending = [];
const test = (name, fn) => {
  const fail = (err) => {
    console.error(`✗ ${name}\n  ${err.message}`);
    process.exitCode = 1;
  };
  try {
    const result = fn();
    if (result instanceof Promise) pending.push(result.then(() => passed++, fail));
    else passed++;
  } catch (err) {
    fail(err);
  }
};

// ---------- layout ----------

test('every tile has exactly one cell, inside the atlas, for any catalog size', () => {
  for (const count of [1, 2, 3, 10, 33, 1046, 1047, 1089, 1090, 2000, 2601]) {
    const layout = sceneLayout(count);
    assert.ok(layout.cols * layout.rows >= count, `${count}: enough cells`);
    assert.ok(layout.cols * (layout.rows - 1) < count, `${count}: no empty row`);
    assert.equal(layout.width, layout.cols * SCENE_CELL);
    assert.equal(layout.height, layout.rows * SCENE_CELL);
    const seen = new Set();
    for (let i = 0; i < count; i++) {
      const { x, y } = sceneCell(i, layout);
      assert.ok(x >= 0 && y >= 0 && x + SCENE_CELL <= layout.width && y + SCENE_CELL <= layout.height, `${count}: tile ${i} is inside`);
      seen.add(`${x},${y}`);
    }
    assert.equal(seen.size, count, `${count}: no two tiles share a cell`);
  }
});

test('the layout is as square as it can be', () => {
  assert.deepEqual(sceneLayout(1046), { cols: 33, rows: 32, width: 2640, height: 2560 });
  assert.deepEqual(sceneLayout(4), { cols: 2, rows: 2, width: 160, height: 160 });
  assert.deepEqual(sceneLayout(5), { cols: 3, rows: 2, width: 240, height: 160 });
});

test('a catalog too large for one texture is refused, with what to do', () => {
  const most = Math.floor(SCENE_MAX_SIDE / SCENE_CELL) ** 2;
  assert.doesNotThrow(() => sceneLayout(most));
  assert.throws(() => sceneLayout(most + 1), /over the 4096 px limit/);
  for (const bad of [0, -1, 1.5, Number.NaN]) assert.throws(() => sceneLayout(bad), /not a tile count/);
  assert.throws(() => sceneCell(-1, sceneLayout(4)), /no cell/);
  assert.throws(() => sceneCell(4, sceneLayout(4)), /no cell/);
  assert.throws(() => sceneCell(1.5, sceneLayout(4)), /no cell/);
});

// ---------- colour ----------

test('colour conversion goes there and back', () => {
  for (const rgb of [[0, 0, 0], [255, 255, 255], [255, 0, 0], [16, 163, 127], [30, 31, 36], [240, 240, 236], [66, 133, 244]]) {
    const { l, c, h } = rgbToOklch(rgb);
    const back = oklchToRgb(l, c, h);
    for (let k = 0; k < 3; k++) assert.ok(Math.abs(back[k] - rgb[k]) <= 1, `${rgb} came back as ${back}`);
  }
  assert.ok(Math.abs(rgbToOklch([255, 255, 255]).l - 1) < 0.001);
  assert.ok(rgbToOklch([128, 128, 128]).c < 0.001, 'grey has no colour');
});

// ---------- faces ----------

/** A LOGO_SIDE × LOGO_SIDE picture from a function of (x, y) that returns [r, g, b, a]. */
const picture = (at) => {
  const px = new Uint8Array(LOGO_SIDE * LOGO_SIDE * 4);
  for (let y = 0; y < LOGO_SIDE; y++) for (let x = 0; x < LOGO_SIDE; x++) px.set(at(x, y), (y * LOGO_SIDE + x) * 4);
  return px;
};
const inDisc = (x, y, r) => Math.hypot(x - LOGO_SIDE / 2 + 0.5, y - LOGO_SIDE / 2 + 0.5) < r;
const clear = [0, 0, 0, 0];

test('an opaque square logo fills its tile, on its own corner colour', () => {
  const face = logoFace(picture((x, y) => (inDisc(x, y, 30) ? [255, 255, 255, 255] : [16, 163, 127, 255])));
  assert.equal(face.mode, 'full');
  assert.deepEqual(face.face, [16, 163, 127]);
  assert.ok(face.hue > 150 && face.hue < 180, `green-teal hue, got ${face.hue}`);
});

test('a logo with round corners that reaches every side fills its tile, on its edge colour', () => {
  // A rounded square: see-through only in the corners.
  const rounded = (x, y) => {
    const dx = Math.max(0, 14 - x, x - (LOGO_SIDE - 15));
    const dy = Math.max(0, 14 - y, y - (LOGO_SIDE - 15));
    return Math.hypot(dx, dy) <= 14;
  };
  const face = logoFace(picture((x, y) => (rounded(x, y) ? [220, 40, 40, 255] : clear)));
  assert.equal(face.mode, 'edge');
  assert.deepEqual(face.face, [220, 40, 40]);
});

test('a dark mark on a see-through ground gets a light face', () => {
  const face = logoFace(picture((x, y) => (inDisc(x, y, 30) ? [12, 12, 14, 255] : clear)));
  assert.equal(face.mode, 'mark');
  assert.deepEqual(face.face, [240, 240, 236]);
  assert.equal(face.hue, -1, 'black has no hue');
});

test('a coloured mark gets a dark face in its own hue; a pale grey one a plain dark face', () => {
  const blue = logoFace(picture((x, y) => (inDisc(x, y, 30) ? [66, 133, 244, 255] : clear)));
  assert.equal(blue.mode, 'mark');
  assert.ok(blue.hue > 240 && blue.hue < 275, `blue hue, got ${blue.hue}`);
  const ground = rgbToOklch(blue.face);
  assert.ok(ground.l < 0.3, 'a dark face');
  assert.ok(Math.abs(ground.h - blue.hue) < 12, `in the mark's hue: ${ground.h} against ${blue.hue}`);
  const grey = logoFace(picture((x, y) => (inDisc(x, y, 30) ? [200, 200, 200, 255] : clear)));
  assert.deepEqual([grey.mode, grey.face, grey.hue], ['mark', [30, 31, 36], -1]);
});

test('saturated pixels decide the hue, not a white card around them', () => {
  const face = logoFace(picture((x, y) => (inDisc(x, y, 30) ? [230, 30, 30, 255] : [255, 255, 255, 255])));
  assert.equal(face.mode, 'full');
  assert.deepEqual(face.face, [255, 255, 255]);
  assert.ok(face.hue >= 15 && face.hue <= 40, `red, not pink: got ${face.hue}`);
});

test('a small dot of colour on a large plain card is not a clear colour', () => {
  const face = logoFace(picture((x, y) => (inDisc(x, y, 8) ? [230, 30, 30, 255] : [255, 255, 255, 255])));
  assert.deepEqual([face.mode, face.hue], ['full', -1]);
});

test('an empty picture and a wrong size are handled', () => {
  const none = logoFace(picture(() => clear));
  assert.deepEqual([none.mode, none.hue], ['mark', -1]);
  assert.deepEqual(none.face, [30, 31, 36]);
  assert.throws(() => logoFace(new Uint8Array(16)), /must be 96×96 RGBA/);
});

test('the same picture always gives the same face', () => {
  const at = (x, y) => [(x * 7) % 256, (y * 5) % 256, (x + y) % 256, x > 20 ? 255 : 0];
  assert.deepEqual(logoFace(picture(at)), logoFace(picture(at)));
});

test('a tool without a logo gets a steady, quiet face and its first letter', () => {
  assert.deepEqual(monogramFace('adobe-photoshop'), monogramFace('adobe-photoshop'));
  assert.notDeepEqual(monogramFace('adobe-photoshop').face, monogramFace('zapier').face);
  for (const slug of ['a', 'adobe-photoshop', 'zapier', '10web']) {
    const { face, hue, mode } = monogramFace(slug);
    const { l, c } = rgbToOklch(face);
    assert.ok(l > 0.2 && l < 0.34 && c < 0.06, `${slug}: dark and quiet`);
    assert.equal(hue, -1);
    assert.equal(mode, 'mark');
  }
  assert.equal(monogramLetter('adobe Photoshop'), 'A');
  assert.equal(monogramLetter('10Web'), '1');
  assert.equal(monogramLetter('  (beta) élan'), 'B');
  assert.equal(monogramLetter('Éclair'), 'É');
  assert.equal(monogramLetter('***'), '?');
});

// ---------- the index ----------

const CATS = [{ id: 'writing', label: 'Writing & Chat' }, { id: 'image', label: 'Images & Design' }];
const TOOLS = [
  { slug: 'chatgpt', name: 'ChatGPT', category: 'writing' },
  { slug: 'midjourney', name: 'Midjourney', category: 'image' },
  { slug: 'claude', name: 'Claude', category: 'writing' },
];

// U25: a tool's page takes the colour of its logo, and its tile shows the logo as the globe does.
test('a page takes its logo\'s hue in steps, and none when the logo has no clear colour', () => {
  assert.equal(hueStep(-1), -1);
  assert.equal(hueStep(0), 0);
  assert.equal(hueStep(7), 0);
  assert.equal(hueStep(8), 15);
  assert.equal(hueStep(352), 345);
  assert.equal(hueStep(353), 0, 'the last half step wraps to 0, never 360');
  for (let hue = 0; hue < 360; hue++) {
    const step = hueStep(hue);
    assert.ok(step >= 0 && step < 360 && step % HUE_STEP === 0, `hue ${hue} gives step ${step}`);
  }
});

test('a tile in a page: a dark mark on a light face, a light or coloured mark on a dark one, a full logo on neither', () => {
  const W = LOGO_SIDE;
  const picture = (paint) => {
    const rgba = new Uint8Array(W * W * 4);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) rgba.set(paint(x, y), (y * W + x) * 4);
    return rgba;
  };
  const disc = (colour) => picture((x, y) => (Math.hypot(x - W / 2, y - W / 2) < W * 0.3 ? [...colour, 255] : [0, 0, 0, 0]));
  assert.deepEqual(tileLook(logoFace(disc([20, 20, 24]))), { hue: -1, mark: true, ground: 'light' });
  assert.deepEqual(tileLook(logoFace(disc([250, 250, 250]))), { hue: -1, mark: true, ground: 'dark' });
  const blue = tileLook(logoFace(disc([40, 110, 255])));
  assert.equal(blue.mark, true);
  assert.equal(blue.ground, 'dark');
  assert.ok(blue.hue >= 240 && blue.hue <= 285 && blue.hue % HUE_STEP === 0, `a blue mark gives a blue step, got ${blue.hue}`);
  const full = tileLook(logoFace(picture(() => [230, 60, 40, 255])));
  assert.equal(full.mark, false);
  assert.ok(full.hue >= 15 && full.hue <= 45, `a red square gives a red step, got ${full.hue}`);
});

test('a page\'s tint asks for less colour than a tile\'s face, but not for a dot or a rainbow', () => {
  const W = LOGO_SIDE;
  const picture = (paint) => {
    const rgba = new Uint8Array(W * W * 4);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) rgba.set(paint(x, y), (y * W + x) * 4);
    return rgba;
  };
  const white = [255, 255, 255, 255];
  // A blue word on a white card: about 8% of the logo.
  const word = logoFace(picture((x, y) => (y > 40 && y < 56 && x > 24 && x < 72 ? [30, 90, 240, 255] : white)));
  assert.equal(word.hue, -1, 'too little colour for the tile\'s face');
  assert.ok(word.tint >= 250 && word.tint <= 275, `but the page is blue, got ${word.tint}`);
  // A dot of 2% is not the logo's colour.
  const dot = logoFace(picture((x, y) => (Math.hypot(x - 48, y - 48) < 8 ? [230, 30, 30, 255] : white)));
  assert.equal(dot.tint, -1);
  // Four strong colours in equal parts average to grey.
  const four = [[234, 67, 53], [52, 168, 83], [66, 133, 244], [251, 188, 5]];
  const rainbow = logoFace(picture((x, y) => (y > 36 && y < 60 ? [...four[Math.floor(x / 24)], 255] : white)));
  assert.equal(rainbow.tint, -1);
  // Where the tile has a hue, the page has the same one.
  const disc = logoFace(picture((x, y) => (Math.hypot(x - 48, y - 48) < 30 ? [16, 163, 127, 255] : [0, 0, 0, 0])));
  assert.equal(disc.tint, disc.hue);
  assert.equal(monogramFace('zapier').tint, -1);
});

test('the styles hold one rule for each hue step in both looks, as the generator writes them', async () => {
  const { toolHuesCss, TOOL_HUES_FILE } = await import('./tool-hues.mjs');
  const css = readFileSync(TOOL_HUES_FILE, 'utf8');
  assert.equal(css, toolHuesCss(), 'src/styles/tool-hues.css is out of date: run node scripts/tool-hues.mjs');
  for (let hue = 0; hue < 360; hue += HUE_STEP) {
    assert.ok(css.includes(`html[data-hue='${hue}'] { --tool-h: ${hue}; --water-shade: rgb(`), `day rule for hue ${hue}`);
    assert.ok(css.includes(`html[data-theme='dark'][data-hue='${hue}'] { --water-shade: rgb(`), `night rule for hue ${hue}`);
  }
  // The water light reads plain rgb values only.
  assert.ok(!/oklch|var\(/.test(css.replace(/\/\*[^]*?\*\//g, '')), 'only plain rgb values');
});

test('the index keeps the given order, which is also the tile order', () => {
  const index = sceneIndex(TOOLS, CATS, 'abc123');
  assert.deepEqual(index, {
    v: 1,
    built: 'abc123',
    atlas: '/data/scene-atlas.webp?v=abc123',
    cell: 80,
    cols: 2,
    rows: 2,
    categories: [['writing', 'Writing & Chat'], ['image', 'Images & Design']],
    tools: [['chatgpt', 'ChatGPT', 0], ['midjourney', 'Midjourney', 1], ['claude', 'Claude', 0]],
  });
});

test('the index carries no price, fact or address of a tool', () => {
  const index = sceneIndex([{ ...TOOLS[0], pricing: 'paid', url: 'https://example.com', offer: { plans: [] } }], CATS, 'x');
  assert.deepEqual(index.tools, [['chatgpt', 'ChatGPT', 0]]);
});

test('a tool listed twice or in an unknown category stops the build', () => {
  assert.throws(() => sceneIndex([TOOLS[0], TOOLS[0]], CATS, 'x'), /chatgpt is listed twice/);
  assert.throws(() => sceneIndex([{ slug: 'x', name: 'X', category: 'nope' }], CATS, 'x'), /unknown category "nope"/);
  assert.throws(() => sceneIndex([], CATS, 'x'), /not a tile count/);
});

// ---------- the built files, when dist/ exists (after npm run build) ----------

const dist = new URL('../dist/', import.meta.url);
if (existsSync(new URL('data/scene.json', dist))) {
  const body = readFileSync(new URL('data/scene.json', dist));
  const index = JSON.parse(body);
  const catalog = readdirSync(new URL('../src/data/tools/', import.meta.url))
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(new URL(`../src/data/tools/${f}`, import.meta.url), 'utf8')));
  const taxonomy = JSON.parse(readFileSync(new URL('../src/data/taxonomy.json', import.meta.url), 'utf8'));

  test('built index: every catalog tool has exactly one tile, in order of how well known it is', () => {
    const slugs = index.tools.map((t) => t[0]);
    assert.equal(new Set(slugs).size, slugs.length, 'no slug twice');
    assert.deepEqual([...slugs].sort(), catalog.map((t) => t.slug).sort());
    const popularity = new Map(catalog.map((t) => [t.slug, t.popularity]));
    for (let i = 1; i < slugs.length; i++) assert.ok(popularity.get(slugs[i - 1]) >= popularity.get(slugs[i]), `${slugs[i - 1]} before ${slugs[i]}`);
  });

  test('built index: no removed tool has a tile', () => {
    const removed = Object.keys(JSON.parse(readFileSync(new URL('../src/data/removed-tools.json', import.meta.url), 'utf8')));
    const slugs = new Set(index.tools.map((t) => t[0]));
    const listedAgain = new Set(catalog.map((t) => t.slug));
    for (const slug of removed) if (!listedAgain.has(slug)) assert.ok(!slugs.has(slug), `${slug} was removed from the catalog`);
  });

  test('built index: names and kinds of work match the catalog', () => {
    assert.deepEqual(index.categories, taxonomy.categories.map((c) => [c.id, c.label]));
    const firstJob = new Map(taxonomy.capabilities.map((c) => [c.id, c.category]));
    const bySlug = new Map(catalog.map((t) => [t.slug, t]));
    for (const [slug, name, category] of index.tools) {
      const tool = bySlug.get(slug);
      assert.equal(name, tool.name, slug);
      assert.equal(index.categories[category][0], firstJob.get(tool.capabilities[0]), `${slug}: its first capability sets its kind of work`);
    }
    assert.ok(index.tools.every((row) => row.length === 3), 'three fields a tool, nothing else');
  });

  test('built index: under budget, and it names its atlas by the picture\'s hash', () => {
    assert.ok(gzipSync(body).length <= INDEX_BUDGET_GZIP, `${gzipSync(body).length} bytes gzipped`);
    assert.equal(index.v, 1);
    assert.match(index.built, /^[0-9a-f]{10}$/);
    assert.equal(index.atlas, `/data/scene-atlas.webp?v=${index.built}`);
  });

  test('built atlas: under budget, the size the index says, and no tile left blank', async () => {
    const { createHash } = await import('node:crypto');
    const { default: sharp } = await import('sharp');
    const file = readFileSync(new URL('data/scene-atlas.webp', dist));
    assert.ok(file.length <= ATLAS_BUDGET, `${file.length} bytes`);
    assert.equal(createHash('sha256').update(file).digest('hex').slice(0, 10), index.built, 'the index was built with this picture');
    const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
    const layout = sceneLayout(index.tools.length);
    assert.deepEqual([info.width, info.height, index.cols, index.rows, index.cell], [layout.width, layout.height, layout.cols, layout.rows, SCENE_CELL]);
    // The picture starts as one flat dark grey. A drawn tile never is: a logo or a letter always differs from its face.
    const blank = [];
    index.tools.forEach(([slug], i) => {
      const { x, y } = sceneCell(i, layout);
      let low = 255;
      let high = 0;
      for (let cy = 4; cy < SCENE_CELL - 4; cy += 2) {
        for (let cx = 4; cx < SCENE_CELL - 4; cx += 2) {
          const o = ((y + cy) * info.width + x + cx) * info.channels;
          const v = (data[o] + data[o + 1] + data[o + 2]) / 3;
          if (v < low) low = v;
          if (v > high) high = v;
        }
      }
      if (high - low < 12) blank.push(slug);
    });
    assert.deepEqual(blank, [], 'tiles with nothing drawn on them');
  });

  // U24: the scene's code. One chunk holds the 3D library, only the home page's script asks for it, and it is
  // asked for late (a dynamic import), never named in a page's own HTML.
  test('built scene code: under budget, and loaded only by the home page', () => {
    const SCENE_CODE_BUDGET_GZIP = 190_000;
    const assets = new URL('_astro/', dist);
    const scripts = readdirSync(assets).filter((name) => name.endsWith('.js'));
    const engine = scripts.filter((name) => readFileSync(new URL(name, assets), 'utf8').includes('WebGLRenderer'));
    assert.equal(engine.length, 1, `one chunk holds the 3D library, found ${engine.join(', ') || 'none'}`);
    const size = gzipSync(readFileSync(new URL(engine[0], assets)), { level: 9 }).length;
    assert.ok(size <= SCENE_CODE_BUDGET_GZIP, `the 3D chunk is ${size} bytes gzipped, over the ${SCENE_CODE_BUDGET_GZIP} budget`);
    const importers = scripts.filter((name) => name !== engine[0] && readFileSync(new URL(name, assets), 'utf8').includes(engine[0]));
    assert.equal(importers.length, 1, `one script loads the 3D chunk, found ${importers.join(', ')}`);
    const home = readFileSync(new URL('index.html', dist), 'utf8');
    assert.ok(home.includes(importers[0]), 'the home page loads the script that starts the scene');
    assert.ok(!home.includes(engine[0]), 'the home page does not name the 3D chunk: it is fetched only when the scene starts');
    for (const page of ['tools/index.html', 'tools/chatgpt/index.html', 'compare/index.html', 'toolbox/index.html']) {
      const html = readFileSync(new URL(page, dist), 'utf8');
      assert.ok(!html.includes(importers[0]) && !html.includes(engine[0]), `${page} loads no scene code`);
    }
  });

  // U25: a tool's page carries its logo's hue step from the build, and a tool without a logo carries none.
  test('built tool pages: a hue step only where the logo has one colour, and the tile on every page', () => {
    const logos = new Set(JSON.parse(readFileSync(new URL('../src/data/logos.json', import.meta.url), 'utf8')));
    let tinted = 0;
    for (const tool of catalog) {
      const html = readFileSync(new URL(`tools/${tool.slug}/index.html`, dist), 'utf8');
      const hue = html.slice(0, 400).match(/<html[^>]* data-hue="(\d+)"/)?.[1];
      if (hue !== undefined) {
        tinted++;
        assert.ok(Number(hue) % HUE_STEP === 0 && Number(hue) < 360, `${tool.slug}: hue ${hue} is not a step`);
        assert.ok(logos.has(tool.slug), `${tool.slug} has a hue but no logo`);
      }
      assert.ok(html.includes('logo-tile logo-tile-hero'), `${tool.slug}: the page shows its tile`);
      assert.ok(logos.has(tool.slug) ? html.includes(`src="/logos/${tool.slug}.webp"`) : html.includes('logo-tile-letter'), `${tool.slug}: the tile shows the logo, or a letter without one`);
    }
    assert.ok(tinted > catalog.length / 3, `only ${tinted} of ${catalog.length} tool pages have a hue`);
    const styles = readdirSync(new URL('_astro/', dist)).filter((name) => name.endsWith('.css'));
    const home = readFileSync(new URL('index.html', dist), 'utf8');
    const toolCss = styles.filter((name) => readFileSync(new URL(`_astro/${name}`, dist), 'utf8').includes('[data-hue'));
    assert.ok(toolCss.length >= 1, 'a built stylesheet holds the hue rules');
    for (const name of toolCss) assert.ok(!home.includes(name), `the home page does not load ${name}`);
  });

  test('built files are marked as the site\'s own, not an API', () => {
    const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');
    for (const path of ['/data/scene.json', '/data/scene-atlas.webp']) assert.match(headers, new RegExp(`\\n${path.replaceAll('.', '\\.')}\\n  X-Robots-Tag: noindex\\n`), path);
    const openapi = readFileSync(new URL('../worker/openapi.ts', import.meta.url), 'utf8');
    const apiCatalog = readFileSync(new URL('../public/.well-known/api-catalog', import.meta.url), 'utf8');
    assert.ok(!openapi.includes('/data/scene') && !apiCatalog.includes('/data/scene'), 'not listed for agents');
  });
} else {
  console.log('dist/data/scene.json not found: built-file checks skipped (run after npm run build).');
}

test('speed readout: frames a second and the slow tail', () => {
  assert.deepEqual(summary([]), { fps: 0, slow: 0 });
  assert.deepEqual(summary(Array(60).fill(1000 / 60)), { fps: 60, slow: 17 });
  const mixed = [...Array(90).fill(16), ...Array(10).fill(100)];
  assert.equal(summary(mixed).slow, 100);
  assert.equal(summary(mixed).fps, 41);
});

await Promise.all(pending);
console.log(`${passed} scene tests passed.`);
