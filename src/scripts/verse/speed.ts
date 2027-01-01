/**
 * A speed readout for testing the home page on a real phone or laptop (U27): open /?speed and scroll. It shows, for
 * each part of the page, how many frames a second the browser drew, its slowest frames, and how many pixels the scene
 * draws per CSS pixel. It is only on the screen: nothing is stored or sent. Loaded by home.ts for that address alone.
 */
import { summary } from './speedMath';

const NAMES: Record<string, string> = { hero: 'Globe', jobs: 'Kinds', chain: 'Pipeline', compare: 'Compare' };

export function showSpeed(canvas: HTMLCanvasElement | null) {
  const root = document.documentElement;
  const box = document.createElement('div');
  box.className = 'verse-speed';
  box.setAttribute('role', 'region');
  box.setAttribute('aria-label', 'Speed readout');
  const out = document.createElement('pre');
  const again = document.createElement('button');
  again.type = 'button';
  again.className = 'btn-secondary';
  again.textContent = 'Start again';
  box.append(out, again);
  document.body.append(box);

  const parts = new Map<string, number[]>();
  again.addEventListener('click', () => parts.clear());
  let last = 0;
  let skip = 0;
  const on = () => root.classList.contains('verse-on') && !root.classList.contains('verse-off');
  // Below the last part the scene rests, so those frames are counted apart.
  const part = () => {
    if (!on()) return 'Plain page';
    const stage = root.dataset.verseStage ?? 'hero';
    const box = document.querySelector(`[data-stage="${stage}"]`)?.getBoundingClientRect();
    return box && box.bottom > 0 && box.top < innerHeight ? (NAMES[stage] ?? stage) : 'Rest';
  };
  let was = '';
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const took = now - last;
    last = now;
    const name = part();
    // The first frames of a part, and those after the tab was away, say nothing about its speed.
    if (name !== was || document.hidden || took > 1000) {
      was = name;
      skip = 10;
    }
    if (skip-- > 0) return;
    const list = parts.get(name) ?? [];
    list.push(took);
    if (list.length > 1200) list.shift();
    parts.set(name, list);
  };
  requestAnimationFrame(frame);

  setInterval(() => {
    const ratio = canvas && on() ? (canvas.width / Math.max(1, canvas.clientWidth)).toFixed(2) : '0';
    const rows = [...parts].map(([name, times]) => {
      const s = summary(times);
      return `${name.padEnd(11)}${String(s.fps).padStart(4)}${String(s.slow).padStart(7)} ms`;
    });
    out.textContent = [`3D scene: ${on() ? 'on' : 'off'}`, `Screen ${innerWidth}x${innerHeight} at ${devicePixelRatio.toFixed(2)}, scene at ${ratio}`, '', 'Part       fps  slowest', ...rows].join('\n');
  }, 500);
}
