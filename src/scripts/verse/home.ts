/**
 * The home page (U24): a real search field whose results show in the page, the chain's Swap buttons, and the 3D
 * scene behind them: the globe in the hero, then the chart, the chain and the pair as the page scrolls.
 *
 * Text first. The field, the results and every link work before the scene loads and without it: with no
 * JavaScript the form opens the tool list. The scene starts after the page has loaded, only where WebGL 2 runs on
 * real graphics hardware and the visitor has not asked to save data. If it cannot start, or stops later (a lost
 * graphics context), the page carries on as plain HTML and CSS.
 */
import type { Verse } from './engine';
import type { ToolHit, ToolSearch } from '../palette';
import { VERSE_PLAIN_KEY } from '../../lib/theme.mjs';
import { encodeWorkflow, type Picks } from '../../lib/workflow';

/** `/data/scene.json` (src/lib/scene.ts): a tool's place in `tools` is its tile in the atlas. */
interface SceneIndex {
  atlas: string;
  cell: number;
  cols: number;
  categories: [id: string, label: string][];
  tools: [slug: string, name: string, category: number][];
}

const root = document.documentElement;
// THEME_SCRIPT (src/lib/theme.mjs) marks the page plain before first paint where the scene will not run: the browser
// asks to save data, the device has little memory, or the scene could not run earlier in this tab.
const plainAtPaint = root.classList.contains('verse-off');
const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector);
const form = $<HTMLFormElement>('#verse-search');
const input = $<HTMLInputElement>('#verse-q');
const panel = $('#verse-hits');
const list = $('#verse-hits-list');
const note = $('#verse-hits-note');
const status = $('#verse-status');
const canvas = $<HTMLCanvasElement>('.verse-canvas');
const planet = $('.verse-planet');
const tip = $('#verse-tip');
const pause = $<HTMLButtonElement>('#verse-pause');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const SHOWN = 4;
const LIFTED = 80;
/** How long the scene keeps still for a page that is leaving, before it takes the page to have stayed. */
const REST_MS = 4000;

let verse: Verse | null = null;
const tileOf = new Map<string, number>();

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

// ---------- search: the site's own ranking, listed in the page ----------
let palette: Promise<typeof import('../palette')> | null = null;
const searchTools = (query: string) => (palette ??= import('../palette')).then((module) => module.searchTools(query));

let asked = 0;
let last: { query: string; found: ToolSearch } | null = null;

/** The place a result's logo sits: with the scene on, its 3D tile flies there; without it, the tool's own logo file. */
function seat(hit: ToolHit) {
  const node = el('span', 'verse-seat');
  const tile = verse?.ok ? tileOf.get(hit.slug) : undefined;
  if (tile !== undefined) node.dataset.tile = String(tile);
  else if (hit.hasLogo) {
    const img = el('img');
    img.src = `/logos/${hit.slug}.webp`;
    img.alt = '';
    img.width = img.height = 44;
    img.decoding = 'async';
    node.append(img);
  } else node.append(el('span', 'verse-seat-letter', hit.name.trim().charAt(0).toUpperCase()));
  return node;
}

function show(query: string, found: ToolSearch | null, quiet: boolean) {
  if (!panel || !list || !note || !status) return;
  list.replaceChildren();
  note.replaceChildren();
  const say = (text: string) => {
    if (!quiet) status.textContent = text;
  };
  // While results show, they take the place of the keys and examples under the field.
  panel.closest('.home-hero')?.classList.toggle('is-searching', Boolean(query));
  if (!query) {
    panel.hidden = true;
    say('');
    verse?.setMatches(null);
    verse?.refreshDocks();
    return;
  }
  panel.hidden = false;
  if (!found) {
    note.textContent = 'Search could not load. Press Enter to open the full tool list.';
    say(note.textContent);
    return;
  }
  const { best, tools } = found;
  if (best) {
    const link = el('a', 'verse-hit verse-hit-page');
    link.href = best.href;
    const main = el('span', 'verse-hit-main');
    main.append(el('b', '', best.title), el('span', 'verse-hit-line', best.detail));
    link.append(main);
    const item = el('li');
    item.append(link);
    list.append(item);
  }
  for (const hit of tools.slice(0, best ? SHOWN - 1 : SHOWN)) {
    const link = el('a', 'verse-hit');
    link.href = `/tools/${hit.slug}/`;
    const main = el('span', 'verse-hit-main');
    main.append(el('b', '', hit.name), el('span', 'verse-hit-line', hit.tagline));
    link.append(seat(hit), main);
    if (hit.price) link.append(el('span', 'verse-hit-price', hit.price));
    const item = el('li');
    item.append(link);
    list.append(item);
  }
  if (!best && !tools.length) {
    note.textContent = 'Nothing in the catalog matches that yet. Try a job, such as “podcast” or “logo”.';
    say(note.textContent);
  } else {
    const all = el('a', '', `See all results for “${query}”`);
    all.href = `/tools/?q=${encodeURIComponent(query)}`;
    note.append(all);
    const shown = list.children.length;
    say(`${shown} ${shown === 1 ? 'result' : 'results'} shown for ${query}.`);
  }
  if (verse?.ok) {
    const lifted = new Set<number>();
    for (const hit of tools.slice(0, LIFTED)) {
      const tile = tileOf.get(hit.slug);
      if (tile !== undefined) lifted.add(tile);
    }
    verse.setMatches(lifted);
    verse.refreshDocks();
  }
}

/** Search for what the field holds. `quiet` keeps it from being announced (the self-playing demo). */
async function run(quiet = false) {
  if (!input) return;
  const query = input.value.trim();
  const turn = ++asked;
  if (!query) {
    last = null;
    show('', null, quiet);
    return;
  }
  let found: ToolSearch | null = null;
  try {
    found = await searchTools(query);
  } catch {
    found = null;
  }
  if (turn !== asked) return;
  last = found ? { query, found } : null;
  show(query, found, quiet);
}

function wireSearch() {
  if (!form || !input) return;
  // Loaded on the first sign of interest, so the first letters already have an index to search.
  input.addEventListener('focus', () => void (palette ??= import('../palette')), { once: true });
  input.addEventListener('input', () => void run());
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && input.value) {
      input.value = '';
      void run();
      event.preventDefault();
    } else if (event.key === 'ArrowDown') {
      const first = list?.querySelector<HTMLAnchorElement>('a');
      if (first) {
        first.focus();
        event.preventDefault();
      }
    }
  });
  // Enter opens the page the query names outright (a comparison, an alternatives page). Anything else goes to
  // the tool list, as the form does by itself.
  form.addEventListener('submit', (event) => {
    const query = input.value.trim();
    if (last && last.query === query && last.found.best) {
      event.preventDefault();
      leaveFor(last.found.best.href);
    }
  });
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-try]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      input.value = link.dataset.try ?? '';
      void run();
      input.focus({ preventScroll: true });
    });
  }
  // A page restored by the browser can still hold what was typed.
  if (input.value.trim()) void run();
}

// ---------- the chain: Swap moves a step to the next of its tools ----------
/** The pipeline link carries the choices made here, in the pipeline page's own link format (src/lib/workflow.ts). */
function carryChoices(panel: HTMLElement) {
  const link = panel.querySelector<HTMLAnchorElement>('a[data-open]');
  if (!link || !panel.dataset.chain) return;
  const picks: Picks = {};
  for (const step of panel.querySelectorAll<HTMLElement>('.verse-step')) {
    const choices = [...step.querySelectorAll<HTMLElement>('.verse-choice')];
    const chosen = choices.find((choice) => !choice.hidden);
    // A step left on its first tool needs no mention: the pipeline page starts there too.
    if (chosen && chosen !== choices[0] && step.dataset.step && chosen.dataset.slug) picks[step.dataset.step] = chosen.dataset.slug;
  }
  const query = encodeWorkflow({ picks, dropped: [] });
  link.href = `/pipelines/${panel.dataset.chain}/${query ? `?${query}` : ''}`;
}

function wireSwaps() {
  for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-swap]')) {
    const step = button.closest<HTMLElement>('.verse-step');
    const panel = button.closest<HTMLElement>('.verse-panel');
    if (!step || !panel) continue;
    const choices = [...step.querySelectorAll<HTMLElement>('.verse-choice')];
    if (choices.length < 2) continue;
    const name = (k: number) => choices[k % choices.length].dataset.name ?? '';
    button.addEventListener('click', () => {
      const next = (choices.findIndex((choice) => !choice.hidden) + 1) % choices.length;
      choices.forEach((choice, k) => (choice.hidden = k !== next));
      button.setAttribute('aria-label', `Swap ${name(next)} for ${name(next + 1)}`);
      carryChoices(panel);
      if (status) status.textContent = `${name(next)} is now the tool for this step.`;
    });
    button.disabled = false;
  }
}

// ---------- the scene ----------
/**
 * Seats and chart cells in the page's HTML name a tool or a kind of work. Their tile numbers come from the scene's
 * own index, read here, so a page never seats a tile by a number from another build.
 */
function seatTiles(index: SceneIndex) {
  for (const seat of document.querySelectorAll<HTMLElement>('.verse-seat[data-tool]')) {
    const tile = tileOf.get(seat.dataset.tool ?? '');
    if (tile !== undefined) seat.dataset.tile = String(tile);
  }
  const kinds = new Map(index.categories.map(([id], k) => [id, k]));
  for (const cell of document.querySelectorAll<HTMLElement>('[data-kind]')) {
    const kind = kinds.get(cell.dataset.kind ?? '');
    if (kind !== undefined) cell.dataset.cell = String(kind);
  }
}

/**
 * Opens another page. The scene stops drawing first, so its frames never hold that page up on a slow device.
 * It draws again if the reader comes back to this page as it was, or if the page never left.
 */
let restTimer = 0;
function wake() {
  window.clearTimeout(restTimer);
  verse?.rest(false);
}
function leaveFor(href: string) {
  if (verse) {
    verse.rest(true);
    window.clearTimeout(restTimer);
    restTimer = window.setTimeout(wake, REST_MS);
  }
  location.assign(href);
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) wake();
});

function sceneOff() {
  root.classList.remove('verse-on');
  delete root.dataset.verseStage;
  // On a narrow screen the room for the globe was painted with the page: it stays for this page, so nothing jumps.
  if (!plainAtPaint) root.classList.add('verse-room');
  // The chart's room is given back while the chart is still below the screen, where that moves nothing a reader
  // sees. Once the chart has been on screen, its room stays for this page.
  const chart = $('.verse-chart');
  if (!plainAtPaint && chart && chart.getBoundingClientRect().top < window.innerHeight) root.classList.add('verse-chart-room');
  root.classList.add('verse-off');
  if (tip) tip.hidden = true;
  if (pause) pause.hidden = true;
  if (planet) {
    planet.removeAttribute('role');
    planet.removeAttribute('aria-label');
    planet.setAttribute('aria-hidden', 'true');
  }
  // Results that were waiting for a 3D tile get the tool's own logo.
  if (last && input?.value.trim() === last.query) show(last.query, last.found, true);
}

function wireScene(started: Verse, index: SceneIndex) {
  verse = started;
  // The section the scene shows. The styles use it: the chart's section is solid ground until the chart is up.
  started.onStage = (name) => {
    root.dataset.verseStage = name;
  };
  started.onFail = (why) => {
    if (why === 'slow') rememberPlain();
    sceneOff();
  };
  if (planet) {
    planet.removeAttribute('aria-hidden');
    planet.setAttribute('role', 'img');
    planet.setAttribute('aria-label', 'A globe of tiles, one for each tool in the catalog. Drag to turn it, or pick a tile to open that tool.');
  }
  // The name of the tile under the pointer.
  const place = (i: number) => {
    const at = started.screenOf(i);
    if (!tip || !at) return;
    tip.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y - at.size * 0.62)}px) translate(-50%, -100%)`;
  };
  started.onHover = (i) => {
    if (!tip) return;
    const tool = i >= 0 ? index.tools[i] : undefined;
    if (!tool) {
      tip.hidden = true;
      return;
    }
    tip.replaceChildren(el('b', '', tool[1]), el('span', '', index.categories[tool[2]]?.[1] ?? ''));
    tip.hidden = false;
    place(i);
  };
  started.onHoverMove = place;
  started.onPick = (i) => {
    const tool = index.tools[i];
    if (tool) leaveFor(`/tools/${tool[0]}/`);
  };
  if (pause && !reduced.matches) {
    pause.hidden = false;
    pause.addEventListener('click', () => {
      const paused = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(paused));
      pause.querySelector('[data-pause-label]')!.textContent = paused ? 'Play the globe' : 'Pause the globe';
      started.setPaused(paused);
    });
  }
  // The look can change while the page is open.
  new MutationObserver(() => started.retint()).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  // What was typed before the scene arrived now gets its tiles.
  if (last && input?.value.trim() === last.query) show(last.query, last.found, true);
  playDemo();
}

/** Once, a few seconds in: the field types a job by itself. It stops the moment the visitor does anything. */
function playDemo() {
  if (!input || reduced.matches) return;
  const text = 'meeting notes';
  const timers: number[] = [];
  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  let playing = false;
  let done = false;
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  const stop = (clear: boolean) => {
    if (done) return;
    done = true;
    timers.forEach((id) => window.clearTimeout(id));
    const hero = input.closest('.home-hero');
    if (playing && clear) {
      input.value = '';
      // The results close first, then the demo's own layout goes: in that order nothing on the page moves.
      void run(true).then(() => hero?.classList.remove('is-demo'));
    } else {
      hero?.classList.remove('is-demo');
    }
    playing = false;
    for (const name of events) window.removeEventListener(name, yieldNow, true);
    input.removeEventListener('focus', yieldNow);
  };
  // A click on a result keeps the results; anything else hands the field back empty.
  const yieldNow = (event: Event) => stop(!(event.target instanceof Element && event.target.closest('#verse-hits')));
  for (const name of events) window.addEventListener(name, yieldNow, { capture: true, passive: true });
  input.addEventListener('focus', yieldNow);
  later(() => {
    if (done || input.value || window.scrollY > 40 || document.hidden || !verse?.ok) return stop(false);
    playing = true;
    // Nobody asked for this search, so it may not push the page: its results lie over the hero on every screen.
    input.closest('.home-hero')?.classList.add('is-demo');
    for (let k = 1; k <= text.length; k++) {
      later(() => {
        input.value = text.slice(0, k);
        void run(true);
      }, k * 85);
    }
    later(() => stop(true), text.length * 85 + 5200);
  }, 3200);
}

/**
 * The graphics context, asked for as soon as this script runs: a context on real graphics hardware only (software
 * rendering would stutter, and the plain page is better), and none for a visitor who asked to save data or whose
 * device has very little memory. Knowing this early lets the page give back the room it keeps for the globe on
 * small screens before most visitors see it.
 */
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;
// A device that cannot draw the scene, or drew it too slowly, is not asked again in this tab: the next home page
// starts plain before it paints (THEME_SCRIPT reads this mark). The mark is one fixed word, kept only until the tab
// closes, and is never sent anywhere.
function rememberPlain() {
  try {
    sessionStorage.setItem(VERSE_PLAIN_KEY, '1');
  } catch {
    // Storage is blocked: the scene is tried again on the next visit, and stands down again.
  }
}
function graphics(): WebGL2RenderingContext | null {
  // Save-Data, little memory and this tab's own mark were read before first paint (plainAtPaint).
  if (plainAtPaint || !canvas || !('WebGL2RenderingContext' in window)) return null;
  try {
    const context = canvas.getContext('webgl2', { alpha: false, antialias: true, depth: true, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!context) return null;
    // Some browsers (headless ones, and machines whose graphics driver is blocked) hand out a software renderer
    // without calling it a caveat. Its name is read here and nowhere else, and is never sent anywhere.
    const info = context.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
    if (SOFTWARE.test(renderer)) {
      context.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    return context;
  } catch {
    return null;
  }
}

async function startScene(context: WebGL2RenderingContext) {
  if (!canvas) return;
  try {
    const [index, engine] = await Promise.all([
      // The index names its atlas by the picture's hash, so an old index must never meet a new picture.
      fetch('/data/scene.json', { cache: 'no-cache' }).then((res) => (res.ok ? (res.json() as Promise<SceneIndex>) : Promise.reject(new Error(String(res.status))))),
      import('./engine'),
    ]);
    const atlas = new Image();
    atlas.decoding = 'async';
    atlas.src = index.atlas;
    await atlas.decode();
    const counts = index.categories.map(() => 0);
    for (const tool of index.tools) counts[tool[2]] += 1;
    index.tools.forEach(([slug], i) => tileOf.set(slug, i));
    seatTiles(index);
    // The canvas needs its size before the scene reads it.
    root.classList.add('verse-on');
    const started = engine.createVerse(canvas, context, { tools: index.tools.map((tool) => ({ c: tool[2] })), cats: counts.map((n) => ({ n })), cols: index.cols, cell: index.cell }, atlas);
    if (!started) return sceneOff();
    wireScene(started, index);
  } catch {
    sceneOff();
  }
}

wireSearch();
wireSwaps();
// /?speed: frame rates on the screen, for testing on a real device (speed.ts). Nothing is stored or sent.
if (new URLSearchParams(location.search).has('speed')) void import('./speed').then(({ showSpeed }) => showSpeed(canvas));
const context = graphics();
if (!context) {
  sceneOff();
  rememberPlain();
} else {
  // The scene itself waits until the page has loaded and the browser is idle, so it never competes with the first paint.
  const whenIdle = () => ('requestIdleCallback' in window ? requestIdleCallback(() => void startScene(context), { timeout: 1200 }) : setTimeout(() => void startScene(context), 150));
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}
