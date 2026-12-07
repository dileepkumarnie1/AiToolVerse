// Background preview (comparison branch): runs the canvas effect chosen with ?bg=, if any. Each effect is its own
// small chunk, loaded only when chosen. The runner keeps the cost down:
// - draws at most 30 frames a second, and only while the canvas is on screen and the tab is visible;
// - draws one still frame for visitors who ask for less motion or for less data (Save-Data);
// - stops moving (keeps a still frame) on a device too slow to keep up during the first two seconds;
// - re-reads its colours when the light/dark look changes; does nothing if the browser can't draw it.
type Effect = {
  scale: number;
  fps?: number; // frame cap, default 30
  still?: boolean; // the effect asks for a still frame (e.g. no graphics chip)
  resize(width: number, height: number, scale: number): void;
  colors(read: (name: string) => string): void;
  frame(time: number): void;
};
export type CreateEffect = (canvas: HTMLCanvasElement) => Effect | null;

const root = document.documentElement;
const canvas = document.querySelector<HTMLCanvasElement>('.bg-canvas');
const loaders: Record<string, () => Promise<{ create: CreateEffect }>> = {
  caustics: () => import('./bg/caustics'),
  network: () => import('./bg/network'),
  contours: () => import('./bg/contours'),
};
const load = loaders[root.dataset.bg ?? ''];

if (canvas && load) {
  load().then(({ create }) => {
    const effect = create(canvas);
    if (effect) run(canvas, effect);
  });
}

function run(canvas: HTMLCanvasElement, effect: Effect) {
  // Why the background is still, if it is (shown in the preview panel so a reviewer can tell).
  const reason = effect.still
    ? 'Still picture: this browser has no graphics acceleration (check the browser settings).'
    : matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'Still picture: this device asks for reduced motion.'
      : (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
        ? 'Still picture: Data Saver is on.'
        : '';
  let still = reason !== '';
  const note = document.querySelector('.bg-picker-note');
  const setState = (text: string) => {
    root.dataset.bgRunning = still ? 'still' : 'moving';
    if (note) note.textContent = text;
  };
  const css = getComputedStyle(root);
  const readColors = () => effect.colors((name) => css.getPropertyValue(name).trim());
  let onScreen = true;
  let raf = 0;
  let last = 0;
  const start = performance.now();

  const draw = (now: number) => effect.frame((now - start) / 1000);
  // Trial: over the first two seconds of motion, a browser that can't refresh the page 20 times a second, or an
  // effect that takes more than 8ms a frame, gets the still frame instead.
  let trialStart = 0;
  let ticks = 0;
  let drawn = 0;
  let cost = 0;
  // A few ms of slack so a 60 Hz screen (frames 16.7ms apart) draws every 2nd frame for 30fps, not every 3rd.
  const gap = 1000 / (effect.fps ?? 30) - 4;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (trialStart >= 0) ticks++;
    if (now - last < gap) return;
    last = now;
    const t0 = performance.now();
    draw(now);
    if (trialStart >= 0) {
      if (!trialStart) trialStart = now;
      drawn++;
      cost += performance.now() - t0;
      if (now - trialStart > 2000) {
        const tooSlow = ticks < 40 || cost / drawn > 8;
        trialStart = -1;
        if (tooSlow) {
          still = true;
          setState('Still picture: this device was too slow to animate it smoothly.');
          update();
        }
      }
    }
  };
  const update = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (trialStart > 0) trialStart = ticks = drawn = cost = 0; // a pause (off screen, hidden tab) restarts the trial
    if (still) draw(start + 12000);
    else if (onScreen && document.visibilityState === 'visible') raf = requestAnimationFrame(tick);
  };

  new ResizeObserver(() => {
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = Math.round(width * effect.scale);
    canvas.height = Math.round(height * effect.scale);
    effect.resize(width, height, effect.scale);
    if (still) draw(start + 12000);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  }).observe(canvas);
  new MutationObserver(() => {
    readColors();
    if (still) draw(start + 12000);
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', update);
  readColors();
  update();
  setState(reason || 'Moving.');
}
