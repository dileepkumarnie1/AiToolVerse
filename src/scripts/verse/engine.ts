/**
 * The Verse: every tool in the catalog is one lit tile in one WebGL scene (U24).
 *
 * The page decides the layout. A tile sits on the planet, in the chart, or in a "dock" (any element with
 * `data-tile="<index>"`), and flies between them when the active section (`[data-stage]`) changes. The chart is the
 * page's too: each `data-cell="<kind of work>"` inside `[data-verse="chart"]` holds that kind's tiles. Elements with
 * `data-glass` are drawn as glass that bends the scene behind them.
 *
 * This module is loaded only by the home page, after first paint, and only when WebGL 2 is there. It reads nothing
 * but the scene index and the logo atlas (D25). Every size and position comes from the page's own elements, and
 * every colour from its tokens, so the scene and the CSS never drift apart.
 */
import {
  Color,
  DynamicDrawUsage,
  ExtrudeGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';

export interface VerseData {
  /** One entry per tile, in atlas order: `c` is the index of its kind of work. */
  tools: { c: number }[];
  /** One entry per kind of work: `n` is how many tools it has. */
  cats: { n: number }[];
  /** Atlas columns, and the size of one tile in the atlas in pixels. */
  cols: number;
  cell: number;
}

export interface Verse {
  /** False once the scene has stopped (a lost graphics context): the page then carries on without it. */
  ok: boolean;
  onHover?: (index: number) => void;
  onHoverMove?: (index: number) => void;
  onPick?: (index: number) => void;
  /** The section the scene now shows: the name in its `data-stage`. Called once at the start and on every change. */
  onStage?: (name: string) => void;
  /** The scene has stopped for good: the graphics context was lost, or the device drew it too slowly. */
  onFail?: (why: 'lost' | 'slow') => void;
  /** Call after adding or removing `data-tile` elements. */
  refreshDocks(): void;
  /** Tiles to lift while the rest dim, or null for none. */
  setMatches(set: Set<number> | null): void;
  select(index: number | null): void;
  setPaused(paused: boolean): void;
  /** Stop drawing and keep the last frame, while the page leaves for another: drawing must not slow that page's arrival. `false` draws again. */
  rest(on: boolean): void;
  isRunning(): boolean;
  /** Where tile `index` is on screen, in CSS pixels, or null when it is behind the camera. */
  screenOf(index: number): { x: number; y: number; size: number } | null;
  /** Read the page's colours again (after the look changes). */
  retint(): void;
}

const FOV = 38;
const HALF = Math.tan((FOV * Math.PI) / 360);
const DOCK_Z = 20;
const CHART_Z = 30;
const TILE = 0.86;
const FLIGHT = 1.05;
const OVER_MAX = 24;

const tileVert = `
  attribute vec2 aCell; attribute vec2 aFx;
  uniform vec4 uGrid;
  varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec2 vCell; varying vec2 vFx; varying float vFront;
  void main() {
    vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelViewMatrix) * mat3(instanceMatrix) * normal);
    vP = mv.xyz; vUv = position.xy / (2.0 * uGrid.z) + 0.5; vCell = aCell; vFx = aFx; vFront = step(0.9, abs(normal.z));
    if (normal.z < -0.9) vUv.x = 1.0 - vUv.x; // the back carries the logo too, so a tumbling tile never goes blank
    gl_Position = projectionMatrix * mv;
  }`;
const tileFrag = `
  uniform sampler2D uAtlas; uniform vec4 uGrid; uniform vec3 uLight; uniform vec3 uBg; uniform float uGrey;
  varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec2 vCell; varying vec2 vFx; varying float vFront;
  void main() {
    vec3 n = normalize(vN); vec3 v = normalize(-vP);
    float lit = 0.30 + 0.74 * smoothstep(-0.45, 0.8, dot(n, uLight));
    vec2 c = clamp(vUv, 0.014, 0.986);
    vec3 face = texture2D(uAtlas, (vCell + vec2(c.x, 1.0 - c.y)) * uGrid.xy).rgb;
    vec3 edge = texture2D(uAtlas, (vCell + vec2(0.07, 0.07)) * uGrid.xy).rgb;
    float spec = pow(max(dot(n, normalize(uLight + v)), 0.0), 48.0);
    vec3 side = edge * 0.58 * lit + 0.09 * pow(1.0 - abs(n.z), 2.0);
    vec3 col = mix(side, face * lit * 0.96, vFront) + spec * mix(0.12, 0.2, vFront);
    col += vFx.y * 0.09;
    float g = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(mix(uBg, vec3(g), uGrey), col, vFx.x);
    gl_FragColor = vec4(col, 1.0);
  }`;

const glassVert = `void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const glassFrag = `
  uniform sampler2D uTex; uniform vec2 uRes; uniform float uDpr; uniform vec3 uTint; uniform float uShade;
  uniform vec4 uRect[4]; uniform vec4 uOpt[4]; uniform int uCount;
  float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main() {
    vec2 fc = gl_FragCoord.xy;
    float d = 1e6; vec4 R = vec4(0.0); vec4 O = vec4(0.0);
    for (int i = 0; i < 4; i++) {
      if (i >= uCount) break;
      float di = box(fc - uRect[i].xy, uRect[i].zw, uOpt[i].x);
      if (di < d) { d = di; R = uRect[i]; O = uOpt[i]; }
    }
    if (d > 26.0 * uDpr) discard;
    // a soft shadow where the glass rests on the scene: it falls below the sheet more than beside it
    float sd = box(fc - R.xy + vec2(0.0, 8.0 * uDpr), R.zw, O.x);
    float shade = uShade * (1.0 - smoothstep(-8.0 * uDpr, 17.0 * uDpr, sd));
    vec2 p = fc - R.xy;
    vec2 g = vec2(box(p + vec2(1.0, 0.0), R.zw, O.x) - box(p - vec2(1.0, 0.0), R.zw, O.x),
                  box(p + vec2(0.0, 1.0), R.zw, O.x) - box(p - vec2(0.0, 1.0), R.zw, O.x));
    g = length(g) > 0.0001 ? normalize(g) : vec2(0.0);
    float t = clamp(-d / O.y, 0.0, 1.0);          // 0 at the rim, 1 on the flat
    float hgt = sqrt(1.0 - (1.0 - t) * (1.0 - t)); // a quarter-round bevel
    float bend = 1.0 - hgt;
    vec2 off = -g * bend * O.y * 1.5;              // the rim pulls the picture inward
    vec2 uv = (fc + off) / uRes;
    vec2 dv = (-g * bend * O.y * 0.2) / uRes;       // red and blue part ways at the rim
    float lod = O.z * 3.4;
    vec3 c = vec3(texture2D(uTex, uv - dv, lod).r, texture2D(uTex, uv, lod).g, texture2D(uTex, uv + dv, lod).b);
    c = mix(c, uTint, O.w);
    vec2 L = normalize(vec2(-0.55, 0.83));
    float rim = bend * bend;
    c += rim * (pow(max(dot(g, L), 0.0), 1.5) * 0.9 + pow(max(dot(g, -L), 0.0), 3.0) * 0.28);
    c += smoothstep(-1.7 * uDpr, -0.2 * uDpr, d) * (0.1 + 0.16 * max(dot(g, L), 0.0));
    float inside = 1.0 - smoothstep(-0.75, 0.75, d);
    gl_FragColor = mix(vec4(0.0, 0.0, 0.0, shade), vec4(c, 1.0), inside);
  }`;

const coreVert = `varying vec3 vN; varying vec3 vP; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vP = mv.xyz; gl_Position = projectionMatrix * mv; }`;
const coreFrag = `uniform vec3 uA; uniform vec3 uB; uniform vec3 uLight; varying vec3 vN; varying vec3 vP;
  void main() { vec3 n = normalize(vN); float l = smoothstep(-0.3, 0.9, dot(n, uLight)); float rim = pow(1.0 - max(dot(n, normalize(-vP)), 0.0), 3.0);
    gl_FragColor = vec4(mix(uA, uB, l * 0.75 + rim * 0.3), 1.0); }`;

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const hash = (i: number) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

function tileGeometry() {
  const h = 0.465;
  const r = 0.2;
  const s = new Shape();
  s.moveTo(-h + r, -h);
  s.lineTo(h - r, -h);
  s.quadraticCurveTo(h, -h, h, -h + r);
  s.lineTo(h, h - r);
  s.quadraticCurveTo(h, h, h - r, h);
  s.lineTo(-h + r, h);
  s.quadraticCurveTo(-h, h, -h, h - r);
  s.lineTo(-h, -h + r);
  s.quadraticCurveTo(-h, -h, -h + r, -h);
  const g = new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.035, bevelSegments: 2, curveSegments: 5, steps: 1 });
  g.translate(0, 0, 0.03);
  return g;
}

interface Ring {
  phi: number;
  m: number;
  w: number;
  qx: Quaternion;
}
interface Stage {
  el: HTMLElement;
  name: string;
  planet: HTMLElement | null;
  chart: HTMLElement | null;
  dim: number;
  seen: boolean;
}
interface Slot {
  cx: number;
  cy: number;
  r: number;
  show: number;
  dim: number;
}

/**
 * Starts the scene on `canvas`, with the WebGL 2 context the caller already got from it (so a browser without one
 * never downloads this module). Returns null when the scene cannot start: the caller keeps the plain page.
 * `atlas` is the decoded logo atlas of `data`.
 */
export function createVerse(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, data: VerseData, atlas: TexImageSource & { width: number; height: number }): Verse | null {
  const root = document.documentElement;
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  // The shaders work in display colours from end to end, so nothing is converted on the way out.
  renderer.outputColorSpace = LinearSRGBColorSpace;

  const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrowMq = window.matchMedia('(max-width: 40rem)');
  let W = 1;
  let H = 1;
  let dpr = 1;
  let focal = 1;

  // Colours come from the page's tokens.
  const probe = document.createElement('canvas');
  probe.width = probe.height = 1;
  const pctx = probe.getContext('2d', { willReadFrequently: true });
  const token = (name: string, into: Color) => {
    if (!pctx) return into;
    pctx.clearRect(0, 0, 1, 1);
    pctx.fillStyle = getComputedStyle(root).getPropertyValue(name).trim() || '#000';
    pctx.fillRect(0, 0, 1, 1);
    const d = pctx.getImageData(0, 0, 1, 1).data;
    return into.setRGB(d[0] / 255, d[1] / 255, d[2] / 255, LinearSRGBColorSpace);
  };
  const number = (name: string, fallback: number) => {
    const v = parseFloat(getComputedStyle(root).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };
  const bg = token('--paper', new Color());
  const coreA = token('--verse-core', new Color());
  const coreB = token('--verse-core-lit', new Color());
  renderer.setClearColor(bg, 1);

  const camera = new PerspectiveCamera(FOV, 1, 0.5, 900);
  const scene = new Scene();
  const overScene = new Scene();
  const glassScene = new Scene();
  const light = new Vector3(-0.52, 0.66, 0.54).normalize();

  const tools = data.tools;
  const cats = data.cats;
  const N = tools.length;

  const tex = new Texture(atlas as unknown as HTMLImageElement);
  tex.flipY = false;
  tex.generateMipmaps = true;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.magFilter = LinearFilter;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;

  const tileUniforms = {
    uAtlas: { value: tex },
    uGrid: { value: new Vector4(data.cell / atlas.width, data.cell / atlas.height, 0.465, 0) },
    uLight: { value: light },
    uBg: { value: bg },
    uGrey: { value: number('--verse-grey', 0.22) },
  };
  const mat = new ShaderMaterial({ uniforms: tileUniforms, vertexShader: tileVert, fragmentShader: tileFrag });

  const geo = tileGeometry();
  const cellOf = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    cellOf[i * 2] = i % data.cols;
    cellOf[i * 2 + 1] = Math.floor(i / data.cols);
  }
  const fx = new InstancedBufferAttribute(new Float32Array(N * 2).fill(1), 2).setUsage(DynamicDrawUsage);
  geo.setAttribute('aCell', new InstancedBufferAttribute(cellOf, 2));
  geo.setAttribute('aFx', fx);
  const mesh = new InstancedMesh(geo, mat, N);
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  scene.add(mesh);

  // Tiles in a dock are drawn again on top of the glass, so a result's logo is never frosted.
  const geo2 = tileGeometry();
  const overCell = new InstancedBufferAttribute(new Float32Array(OVER_MAX * 2), 2).setUsage(DynamicDrawUsage);
  const overFx = new InstancedBufferAttribute(new Float32Array(OVER_MAX * 2).fill(1), 2).setUsage(DynamicDrawUsage);
  geo2.setAttribute('aCell', overCell);
  geo2.setAttribute('aFx', overFx);
  const over = new InstancedMesh(geo2, mat, OVER_MAX);
  over.frustumCulled = false;
  over.count = 0;
  over.instanceMatrix.setUsage(DynamicDrawUsage);
  overScene.add(over);

  // ---------- the planet's rings ----------
  const X = new Vector3(1, 0, 0);
  const Y = new Vector3(0, 1, 0);
  const buildRings = (count: number) => {
    let R = Math.sqrt(count / (4 * Math.PI)) * 0.98;
    for (;;) {
      const out: { ring: number; a: number }[] = [];
      const rs: Ring[] = [];
      const n = Math.max(3, Math.round(Math.PI * R));
      for (let k = 0; k < n; k++) {
        const phi = -Math.PI / 2 + ((k + 0.5) * Math.PI) / n;
        const m = Math.max(1, Math.floor(2 * Math.PI * R * Math.cos(phi)));
        rs.push({ phi, m, w: (k % 2 ? -1 : 1) * (0.014 + 0.018 * hash(k + 3)), qx: new Quaternion().setFromAxisAngle(X, -phi) });
        for (let j = 0; j < m; j++) out.push({ ring: k, a: (j / m) * Math.PI * 2 + hash(k) * 6.283 });
      }
      if (out.length >= count) return { R, rs, out };
      R += 0.02;
    }
  };
  const qa = new Quaternion();
  const qb = new Quaternion();
  const va = new Vector3();
  const qDrag = new Quaternion();
  const q0 = new Quaternion();
  const qP = new Quaternion();
  const built = buildRings(N);
  const Rw = built.R;
  const rings = built.rs;
  q0.setFromAxisAngle(new Vector3(0, 0, 1), -0.3).multiply(qa.setFromAxisAngle(X, 0.42));
  // The best-known tools start on the part of the planet that faces the reader.
  const want = new Vector3(-0.3, 0.45, 0.84).normalize().applyQuaternion(q0.clone().invert());
  const order = built.out
    .map((s, k) => {
      const r = rings[s.ring];
      return { k, d: Math.cos(r.phi) * Math.sin(s.a) * want.x + Math.sin(r.phi) * want.y + Math.cos(r.phi) * Math.cos(s.a) * want.z };
    })
    .sort((a, b) => b.d - a.d);
  const slotRing = new Uint16Array(N);
  const slotAng = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const s = built.out[order[i].k];
    slotRing[i] = s.ring;
    slotAng[i] = s.a;
  }

  const core = new Mesh(new SphereGeometry(1, 64, 40), new ShaderMaterial({ uniforms: { uA: { value: coreA }, uB: { value: coreB }, uLight: { value: light } }, vertexShader: coreVert, fragmentShader: coreFrag }));
  core.frustumCulled = false;
  scene.add(core);

  const rt = new WebGLRenderTarget(4, 4, { minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, generateMipmaps: true, depthBuffer: true });
  const glassUniforms = {
    uTex: { value: rt.texture },
    uRes: { value: new Vector2(1, 1) },
    uDpr: { value: 1 },
    uTint: { value: bg },
    uShade: { value: number('--verse-glass-shade', 0.34) },
    uRect: { value: [0, 1, 2, 3].map(() => new Vector4()) },
    uOpt: { value: [0, 1, 2, 3].map(() => new Vector4()) },
    uCount: { value: 0 },
  };
  const glass = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: glassUniforms, vertexShader: glassVert, fragmentShader: glassFrag, transparent: true, depthTest: false, depthWrite: false }));
  glass.frustumCulled = false;
  glassScene.add(glass);

  // ---------- state ----------
  // Per tile, eight numbers: position (3), rotation (4), size (1).
  const cur = new Float32Array(N * 8);
  const from = new Float32Array(N * 8);
  const prog = new Float32Array(N);
  const delay = new Float32Array(N);
  // -1 not placed yet, 0 on the planet, 1 in the chart, 2 in a dock
  const mode = new Int8Array(N).fill(-1);
  const lift = new Float32Array(N);
  const dimv = new Float32Array(N).fill(1);
  const glowv = new Float32Array(N);
  // In the chart: a tile's place inside its cell, from the cell's bottom left, and whether it is shown there.
  const chartXY = new Float32Array(N * 2);
  const chartOn = new Uint8Array(N);
  const dockEl: (HTMLElement | null)[] = new Array(N).fill(null);
  const wasDock = new Uint8Array(N);
  const catOrder: number[][] = cats.map(() => []);
  for (let i = 0; i < N; i++) catOrder[tools[i].c]?.push(i);

  let active = 0;
  let prevStage = 0;
  let blend = 1;
  let firstFrame = true;
  let docks: { el: HTMLElement; i: number; stage: Element | null }[] = [];
  let matches: Set<number> | null = null;
  let selected = -1;
  let hovered = -1;
  let running = true;
  let resting = false;
  let tAnim = 0;
  let visible = true;
  let dragV = [0, 0];
  let dragging = false;
  let chartPitch = 0;
  let last = 0;
  let dead = false;
  // Speed guard (see watch()): at most two device pixels per CSS pixel, fewer when most frames run long, and the
  // page without the scene when even the fewest are too many.
  const STEPS = [1.5, 1, 0.75];
  let pixelCap = 2;
  let settle = 400; // milliseconds of frames left out after a start, a resize or a return to view
  let spanMs = 0;
  let spanFrames = 0;
  let spanSlow = 0;

  const tmpM = new Matrix4();
  const tmpP = new Vector3();
  const tmpQ = new Quaternion();
  const tmpS = new Vector3();
  const ZERO = new Matrix4().makeScale(0, 0, 0);

  const planet = { cx: 0, cy: 0, r: 100, c: new Vector3(), rad: 10, show: 1, dim: 1 };

  const verse: Verse = {
    ok: true,
    refreshDocks() {
      docks = [...document.querySelectorAll<HTMLElement>('[data-tile]')].map((el) => ({ el, i: Number(el.dataset.tile), stage: el.closest('[data-stage]') })).filter((d) => d.i >= 0 && d.i < N);
    },
    setMatches(set) {
      matches = set && set.size ? set : null;
    },
    select(i) {
      selected = i == null ? -1 : i;
    },
    setPaused(paused) {
      running = !paused;
    },
    rest(on) {
      resting = on;
    },
    isRunning: () => running && !reduceMq.matches,
    screenOf(i) {
      const z = -cur[i * 8 + 2];
      if (z <= 0) return null;
      return { x: W / 2 + (focal * cur[i * 8]) / z, y: H / 2 - (focal * cur[i * 8 + 1]) / z, size: (focal * cur[i * 8 + 7]) / z };
    },
    retint() {
      token('--paper', bg);
      token('--verse-core', coreA);
      token('--verse-core-lit', coreB);
      tileUniforms.uGrey.value = number('--verse-grey', 0.22);
      glassUniforms.uShade.value = number('--verse-glass-shade', 0.34);
      renderer.setClearColor(bg, 1);
    },
  };

  // ---------- the chart: the page lays out one cell for each kind of work, and that kind's tiles fill it ----------
  // A cell is an element with data-cell="<index of the kind of work>" inside the chart. Its tiles stack from its
  // bottom left, best known first, all at one size: the largest that lets every kind fit its own cell. On a narrow
  // screen a cell is a strip one tile high, and shows as many of its best-known tools as fit in that one row. The
  // cells' places are read every frame, so the chart follows the page when it scrolls or reflows.
  let cells: { el: HTMLElement; k: number }[] = [];
  const cellAt = new Float32Array(cats.length * 2);
  const cellSize = new Float32Array(cats.length * 2);
  const cellFor = new Int16Array(cats.length).fill(-1);
  function layoutChart() {
    chartPitch = 0;
    chartOn.fill(0);
    if (!cells.length) return;
    const boxes = cells.map((c) => c.el.getBoundingClientRect());
    cells.forEach((c, j) => {
      cellSize[c.k * 2] = boxes[j].width;
      cellSize[c.k * 2 + 1] = boxes[j].height;
    });
    if (boxes[0].width < 8 || boxes[0].height < 8) return;
    const strip = narrowMq.matches;
    let pitch = 0;
    let across = 1;
    if (strip) {
      across = Math.max(1, Math.round(boxes[0].width / boxes[0].height));
      pitch = boxes[0].width / across;
    } else {
      for (let n = 2; n <= 48; n++) {
        let fits = Infinity;
        cells.forEach((c, j) => {
          const rows = Math.ceil(catOrder[c.k].length / n);
          fits = Math.min(fits, boxes[j].width / n, rows ? boxes[j].height / rows : Infinity);
        });
        if (fits > pitch) {
          pitch = fits;
          across = n;
        }
      }
    }
    if (pitch < 2 || !Number.isFinite(pitch)) return;
    for (const c of cells) {
      catOrder[c.k].forEach((i, j) => {
        const shown = !strip || j < across;
        chartOn[i] = shown ? 1 : 0;
        // A tile that is not shown waits, at no size, under the last one that is.
        chartXY[i * 2] = ((shown ? j % across : across - 1) + 0.5) * pitch;
        chartXY[i * 2 + 1] = ((shown ? Math.floor(j / across) : 0) + 0.5) * pitch;
      });
    }
    chartPitch = pitch;
  }
  /** Where each cell is this frame. The chart is laid out again when a cell has changed its size. */
  function readCells() {
    let resized = false;
    for (const c of cells) {
      const b = c.el.getBoundingClientRect();
      cellAt[c.k * 2] = b.left;
      cellAt[c.k * 2 + 1] = b.bottom;
      if (Math.abs(b.width - cellSize[c.k * 2]) > 0.5 || Math.abs(b.height - cellSize[c.k * 2 + 1]) > 0.5) resized = true;
    }
    if (resized) layoutChart();
  }

  // ---------- pointer: hover, pick, drag ----------
  function pickAt(px: number, py: number) {
    const dx = (px - W / 2) / focal;
    const dy = -(py - H / 2) / focal;
    const inv = 1 / Math.hypot(dx, dy, 1);
    const rx = dx * inv;
    const ry = dy * inv;
    const rz = -inv;
    let bestT = 1e9;
    let hit = -1;
    for (let i = 0; i < N; i++) {
      if (mode[i] === 2 || prog[i] < 1 || (mode[i] === 1 && !chartOn[i])) continue;
      const o = i * 8;
      const cx = cur[o];
      const cy = cur[o + 1];
      const cz = cur[o + 2];
      const t = cx * rx + cy * ry + cz * rz;
      if (t <= 0 || t >= bestT) continue;
      const rad = cur[o + 7] * 0.56;
      const d2 = cx * cx + cy * cy + cz * cz - t * t;
      if (d2 > rad * rad) continue;
      if (mode[i] === 0) {
        // only the half of the planet that faces the reader
        const nx = cx - planet.c.x;
        const ny = cy - planet.c.y;
        const nz = cz - planet.c.z;
        if (nx * rx + ny * ry + nz * rz > -0.05 * planet.rad) continue;
      }
      bestT = t;
      hit = i;
    }
    return hit;
  }
  const setHover = (i: number) => {
    if (i === hovered) return;
    hovered = i;
    verse.onHover?.(i);
  };
  function spin(ax: number, ay: number) {
    qa.setFromAxisAngle(Y, ax);
    qb.setFromAxisAngle(X, ay);
    qDrag.premultiply(qa).premultiply(qb).normalize();
  }
  function bindChart(el: HTMLElement) {
    el.addEventListener('pointermove', (e) => setHover(pickAt(e.clientX, e.clientY)));
    el.addEventListener('pointerleave', () => setHover(-1));
    el.addEventListener('click', (e) => {
      const i = pickAt(e.clientX, e.clientY);
      if (i >= 0) verse.onPick?.(i);
    });
  }
  function bindPlanet(el: HTMLElement) {
    let lx = 0;
    let ly = 0;
    let moved = 0;
    let id = -1;
    el.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      moved = 0;
      dragging = true;
      dragV = [0, 0];
      try {
        el.setPointerCapture(id);
      } catch {
        // a pointer that is already gone cannot be captured: the drag still works while it is over the planet
      }
    });
    el.addEventListener('pointermove', (e) => {
      if (dragging && e.pointerId === id) {
        const dx = e.clientX - lx;
        const dy = e.clientY - ly;
        lx = e.clientX;
        ly = e.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved > 6) {
          const k = 1 / Math.max(80, planet.r);
          spin(dx * k, dy * k);
          dragV = [dx * k, dy * k];
          setHover(-1);
          el.classList.add('is-dragging');
          return;
        }
      }
      if (!dragging) setHover(pickAt(e.clientX, e.clientY));
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      dragging = false;
      el.classList.remove('is-dragging');
      if (e.type === 'pointerup' && moved <= 6) {
        const i = pickAt(e.clientX, e.clientY);
        if (i >= 0) verse.onPick?.(i);
      }
      id = -1;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('pointerleave', () => {
      if (!dragging) setHover(-1);
    });
  }

  const stages: Stage[] = [...document.querySelectorAll<HTMLElement>('[data-stage]')].map((el) => ({
    el,
    name: el.dataset.stage ?? '',
    planet: el.querySelector<HTMLElement>('[data-verse="planet"]'),
    chart: el.querySelector<HTMLElement>('[data-verse="chart"]'),
    dim: parseFloat(el.dataset.dim || '1'),
    seen: true,
  }));
  if (!stages.length) return null;
  for (const s of stages) {
    if (s.planet) bindPlanet(s.planet);
    if (s.chart) bindChart(s.chart);
  }
  const chartEl = stages.find((s) => s.chart)?.chart;
  if (chartEl) {
    cells = [...chartEl.querySelectorAll<HTMLElement>('[data-cell]')].map((el) => ({ el, k: Number(el.dataset.cell) })).filter((c) => Number.isInteger(c.k) && c.k >= 0 && c.k < cats.length);
    cells.forEach((c, j) => (cellFor[c.k] = j));
  }
  const glassEls = [...document.querySelectorAll<HTMLElement>('[data-glass]')];
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const stage = stages.find((s) => s.el === e.target);
        if (stage) stage.seen = e.isIntersecting;
      }
      visible = stages.some((s) => s.seen);
    },
    { rootMargin: '200px 0px' },
  );
  for (const s of stages) io.observe(s.el);

  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, pixelCap);
    if (W * H * dpr * dpr > 5.2e6) dpr = Math.max(Math.min(1, dpr), Math.sqrt(5.2e6 / (W * H)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    focal = H / 2 / HALF;
    const half = dpr >= 1.75 ? 0.5 : 1; // the glass reads the scene at about one sample per CSS pixel
    rt.setSize(Math.max(2, Math.round(W * dpr * half)), Math.max(2, Math.round(H * dpr * half)));
    glassUniforms.uRes.value.set(W * dpr, H * dpr);
    glassUniforms.uDpr.value = dpr;
    layoutChart();
  }

  // ---------- the planet: where it is this frame ----------
  function slotOf(s: Stage): Slot {
    // A planet the page has hidden (on a phone, in the smaller sections) parks off the edge at no size.
    if (s.planet && s.planet.offsetParent === null) return { cx: W + 90, cy: H * 0.4, r: 60, show: 0, dim: s.dim };
    const b = (s.planet || s.chart || s.el).getBoundingClientRect();
    return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, r: s.planet ? b.width / 2 : 24, show: s.planet ? 1 : 0, dim: s.dim };
  }
  function updatePlanet(dt: number) {
    let k = 0;
    for (let i = 0; i < stages.length; i++) if (stages[i].el.getBoundingClientRect().top < H * 0.45) k = i;
    if (k !== active) {
      prevStage = active;
      active = k;
      blend = reduceMq.matches || firstFrame ? 1 : 0;
      verse.onStage?.(stages[k].name);
    } else if (firstFrame) verse.onStage?.(stages[k].name);
    if (blend < 1) blend = Math.min(1, blend + dt / 1.15);
    const b = slotOf(stages[active]);
    if (blend < 1) {
      const a = slotOf(stages[prevStage]);
      const e = ease(blend);
      planet.cx = a.cx + (b.cx - a.cx) * e;
      planet.cy = a.cy + (b.cy - a.cy) * e;
      planet.r = a.r + (b.r - a.r) * e;
      planet.show = a.show + (b.show - a.show) * e;
      planet.dim = a.dim + (b.dim - a.dim) * e;
    } else {
      planet.cx = b.cx;
      planet.cy = b.cy;
      planet.r = b.r;
      planet.show = b.show;
      planet.dim = b.dim;
    }
    const ax = (planet.cx - W / 2) / focal;
    const ay = -(planet.cy - H / 2) / focal;
    const len = Math.hypot(ax, ay, 1);
    const alpha = Math.atan(Math.max(4, planet.r) / (focal * len));
    const dist = (Rw + 0.2) / Math.sin(alpha);
    planet.c.set((ax / len) * dist, (ay / len) * dist, -dist / len);
    planet.rad = Rw;
    if (!dragging && Math.abs(dragV[0]) + Math.abs(dragV[1]) > 0.0002) {
      spin(dragV[0], dragV[1]);
      dragV[0] *= 0.94;
      dragV[1] *= 0.94;
    }
    qP.copy(qDrag).multiply(q0);
    core.position.copy(planet.c);
    core.scale.setScalar(Math.max(0.001, (Rw - 0.16) * planet.show));
    core.visible = planet.show > 0.02;
  }

  // ---------- every tile, every frame ----------
  const tg = { p: new Vector3(), q: new Quaternion(), s: 1 };
  function target(i: number) {
    const el = dockEl[i];
    if (el) {
      const b = el.getBoundingClientRect();
      const w = DOCK_Z / focal;
      tg.p.set((b.left + b.width / 2 - W / 2) * w, -(b.top + b.height / 2 - H / 2) * w, -DOCK_Z);
      tg.q.set(0, 0, 0, 1);
      tg.s = b.width * w;
      return 2;
    }
    const st = stages[active];
    if (st.chart && chartPitch) {
      // A kind of work the page gives no cell waits, at no size, in the first cell.
      const own = tools[i].c;
      const k = cellFor[own] >= 0 ? own : cells[0].k;
      const w = CHART_Z / focal;
      tg.p.set((cellAt[k * 2] + chartXY[i * 2] - W / 2) * w, -(cellAt[k * 2 + 1] - chartXY[i * 2 + 1] - H / 2) * w, -CHART_Z);
      // A lifted tile comes straight towards the reader, so it stays under the pointer that lifted it.
      if (lift[i] > 0.001) tg.p.multiplyScalar(1 - (lift[i] * 2.2) / CHART_Z);
      tg.q.set(0, 0, 0, 1);
      tg.s = chartOn[i] ? chartPitch * 0.84 * w * (1 + lift[i] * 2.4) : 0.0001;
      return 1;
    }
    const r = rings[slotRing[i]];
    const th = slotAng[i] + r.w * tAnim;
    qa.setFromAxisAngle(Y, th).multiply(r.qx);
    tg.q.copy(qP).multiply(qa);
    va.set(0, 0, 1).applyQuaternion(tg.q);
    tg.p.copy(planet.c).addScaledVector(va, Rw + lift[i] * 0.9);
    tg.s = TILE * (1 + lift[i] * 0.22) * Math.max(0.0001, planet.show);
    return 0;
  }
  function updateTiles(dt: number) {
    const st = stages[active];
    if (st.chart) readCells();
    // which dock, if any, wants each tile this frame
    const next = new Map<number, HTMLElement>();
    for (const d of docks) if (d.stage === st.el && d.el.isConnected && d.el.offsetParent !== null && !next.has(d.i)) next.set(d.i, d.el);
    const moving: number[] = [];
    for (let i = 0; i < N; i++) {
      const el = next.get(i) ?? null;
      const m = el ? 2 : st.chart && chartPitch ? 1 : 0;
      if (m !== mode[i] || el !== dockEl[i]) {
        const sameDockMove = m === 2 && mode[i] === 2;
        wasDock[i] = mode[i] === 2 ? 1 : 0;
        dockEl[i] = el;
        const first = mode[i] === -1;
        mode[i] = m;
        const o = i * 8;
        if (first) {
          // the opening settle: the planet gathers itself once
          target(i);
          from[o] = planet.c.x + (tg.p.x - planet.c.x) * 1.35;
          from[o + 1] = planet.c.y + (tg.p.y - planet.c.y) * 1.35;
          from[o + 2] = planet.c.z + (tg.p.z - planet.c.z) * 1.35;
          from[o + 3] = tg.q.x;
          from[o + 4] = tg.q.y;
          from[o + 5] = tg.q.z;
          from[o + 6] = tg.q.w;
          from[o + 7] = 0.001;
          prog[i] = reduceMq.matches ? 1 : 0;
          delay[i] = (i / N) * 0.55;
        } else {
          for (let k = 0; k < 8; k++) from[o + k] = cur[o + k];
          prog[i] = reduceMq.matches ? 1 : 0;
          moving.push(i);
          if (sameDockMove) delay[i] = 0;
        }
      }
    }
    if (moving.length) {
      const many = moving.length > 40;
      moving.forEach((i, k) => {
        delay[i] = many ? (k / moving.length) * 0.5 + hash(i) * 0.12 : k * 0.07;
      });
    }
    let oc = 0;
    const rate = Math.min(1, dt * 9);
    const inHero = st.name === 'hero';
    for (let i = 0; i < N; i++) {
      const o = i * 8;
      const m = target(i);
      // small springs: hover lift, search dimming, selection glow
      const wantLift = (i === hovered || i === selected ? 1 : 0) + (matches && inHero && m === 0 && matches.has(i) ? 0.45 : 0);
      lift[i] += (Math.min(1.2, wantLift) - lift[i]) * rate;
      const wantDim = m === 0 ? (matches && inHero ? (matches.has(i) ? 1 : 0.3) : planet.dim) : 1;
      dimv[i] += (wantDim - dimv[i]) * rate;
      glowv[i] += ((i === hovered ? 1 : 0) - glowv[i]) * rate;
      if (prog[i] < 1) {
        if (delay[i] > 0) delay[i] -= dt;
        else prog[i] = Math.min(1, prog[i] + dt / FLIGHT);
        const e = ease(prog[i]);
        const arc = Math.sin(Math.PI * e);
        cur[o] = from[o] + (tg.p.x - from[o]) * e;
        cur[o + 1] = from[o + 1] + (tg.p.y - from[o + 1]) * e;
        cur[o + 2] = from[o + 2] + (tg.p.z - from[o + 2]) * e + arc * (1.5 + 3.5 * hash(i + 7));
        qa.set(from[o + 3], from[o + 4], from[o + 5], from[o + 6]).slerp(tg.q, e);
        if (arc > 0.001) qa.multiply(qb.setFromAxisAngle(Y, (1 - e) * Math.PI * (hash(i + 11) > 0.5 ? 1 : -1) * Math.min(1, arc * 1.4) * 0.6));
        cur[o + 3] = qa.x;
        cur[o + 4] = qa.y;
        cur[o + 5] = qa.z;
        cur[o + 6] = qa.w;
        cur[o + 7] = from[o + 7] + (tg.s - from[o + 7]) * e;
      } else {
        cur[o] = tg.p.x;
        cur[o + 1] = tg.p.y;
        cur[o + 2] = tg.p.z;
        cur[o + 3] = tg.q.x;
        cur[o + 4] = tg.q.y;
        cur[o + 5] = tg.q.z;
        cur[o + 6] = tg.q.w;
        cur[o + 7] = tg.s;
        wasDock[i] = 0;
      }
      tmpP.set(cur[o], cur[o + 1], cur[o + 2]);
      tmpQ.set(cur[o + 3], cur[o + 4], cur[o + 5], cur[o + 6]);
      tmpS.setScalar(cur[o + 7]);
      tmpM.compose(tmpP, tmpQ, tmpS);
      const onTop = (m === 2 || wasDock[i]) && oc < OVER_MAX;
      if (onTop) {
        over.setMatrixAt(oc, tmpM);
        overCell.array[oc * 2] = cellOf[i * 2];
        overCell.array[oc * 2 + 1] = cellOf[i * 2 + 1];
        overFx.array[oc * 2] = 1;
        overFx.array[oc * 2 + 1] = 0;
        oc++;
        mesh.setMatrixAt(i, ZERO);
      } else mesh.setMatrixAt(i, tmpM);
      fx.array[i * 2] = dimv[i];
      fx.array[i * 2 + 1] = glowv[i];
    }
    over.count = oc;
    mesh.instanceMatrix.needsUpdate = true;
    fx.needsUpdate = true;
    if (oc) {
      over.instanceMatrix.needsUpdate = true;
      overCell.needsUpdate = true;
      overFx.needsUpdate = true;
    }
  }

  function updateGlass() {
    let c = 0;
    for (const el of glassEls) {
      if (c >= 4 || el.offsetParent === null) continue;
      const b = el.getBoundingClientRect();
      if (b.bottom < -40 || b.top > H + 40 || b.width < 4) continue;
      const rad = Math.min(parseFloat(el.dataset.glassR || '999'), b.height / 2, b.width / 2);
      glassUniforms.uRect.value[c].set((b.left + b.width / 2) * dpr, (H - (b.top + b.height / 2)) * dpr, (b.width / 2) * dpr, (b.height / 2) * dpr);
      glassUniforms.uOpt.value[c].set(rad * dpr, Math.min(rad, parseFloat(el.dataset.glassBevel || '18')) * dpr, parseFloat(el.dataset.glassFrost || '0.3'), parseFloat(el.dataset.glassTint || '0.3'));
      c++;
    }
    glassUniforms.uCount.value = c;
    return c;
  }

  function fail(why: 'lost' | 'slow' = 'lost') {
    if (dead) return;
    dead = true;
    verse.ok = false;
    io.disconnect();
    window.removeEventListener('resize', resize);
    verse.onFail?.(why);
  }
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    fail();
  });
  /** The device cannot draw the scene fast enough: stop for good and give its graphics memory back. */
  function tooSlow() {
    fail('slow');
    try {
      renderer.dispose();
      renderer.forceContextLoss();
    } catch {
      // The context may already be gone.
    }
  }

  /**
   * The scene must never make the page slow. Frames are judged in spans of sixty frames or two seconds, whichever
   * ends first. When more than half the frames of a span take over 40 ms (under 25 a second), the scene draws
   * fewer pixels: a step from STEPS, chosen by how slow the span was. It only ever steps down, and one long frame
   * (a scroll, a tab coming back) changes nothing. When a span at the lowest step is slow too, the scene stops
   * and the page shows without it: a weak graphics chip costs a visitor a few seconds, never the visit.
   */
  function watch(took: number) {
    if (took <= 0) return;
    if (settle > 0) {
      settle -= Math.min(took, 200);
      return;
    }
    spanMs += Math.min(took, 1000);
    spanFrames++;
    if (took > 40) spanSlow++;
    if (spanFrames < 60 && (spanMs < 2000 || spanFrames < 4)) return;
    const slow = spanSlow > spanFrames / 2;
    const each = spanMs / spanFrames;
    spanMs = spanFrames = spanSlow = 0;
    if (!slow) return;
    // If pixels are the cost, this many per CSS pixel would give about thirty frames a second.
    const want = Math.max(STEPS[STEPS.length - 1], dpr / Math.sqrt(each / 33));
    const next = STEPS.find((step) => step < dpr - 0.01 && step <= want + 0.01);
    if (next === undefined) return tooSlow();
    pixelCap = next;
    settle = 400;
    resize();
  }

  function draw(now: number) {
    const took = now - last;
    const dt = Math.min(0.05, Math.max(0.001, took / 1000));
    last = now;
    if (resting || !visible || document.hidden) {
      // Frames skipped while out of sight, or while the page leaves, say nothing about speed.
      settle = Math.max(settle, 200);
      spanMs = spanFrames = spanSlow = 0;
      return;
    }
    watch(took);
    if (canvas.clientWidth !== W || canvas.clientHeight !== H) resize();
    // Only a globe at full strength turns. A dimmed one is a backdrop behind words, far from the Pause button: it keeps still.
    if (running && !reduceMq.matches && stages[active].dim >= 1) tAnim += dt;
    updatePlanet(dt);
    updateTiles(dt);
    const g = updateGlass();
    if (g) {
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    }
    renderer.render(scene, camera);
    renderer.autoClear = false;
    if (g) renderer.render(glassScene, camera);
    if (over.count) {
      renderer.clearDepth();
      renderer.render(overScene, camera);
    }
    renderer.autoClear = true;
    if (hovered >= 0) verse.onHoverMove?.(hovered);
    firstFrame = false;
  }
  function frame(now: number) {
    if (dead) return;
    requestAnimationFrame(frame);
    try {
      draw(now);
    } catch {
      fail();
    }
  }

  resize();
  verse.refreshDocks();
  window.addEventListener('resize', resize, { passive: true });
  last = performance.now();
  requestAnimationFrame(frame);
  return verse;
}
