// Home page hero: moves through a few example pipelines.
// - Without JavaScript the first example shows on its own; the rest stay hidden and inert.
// - A new example every 8 seconds, so there is time to read the steps.
// - Pauses while the pointer is over it or keyboard focus is inside it, and while the tab is hidden.
// - Stops for good once someone picks an example or presses pause; play resumes.
// - With reduced motion turned on, nothing moves by itself; the dots still work.
const INTERVAL_MS = 8000;

const root = document.querySelector<HTMLElement>('[data-hero-rotator]');
const slides = root ? [...root.querySelectorAll<HTMLElement>('.hero-slide')] : [];
const controls = root?.querySelector<HTMLElement>('[data-hero-controls]');

if (root && controls && slides.length > 1) {
  const dots = [...controls.querySelectorAll<HTMLButtonElement>('[data-hero-dot]')];
  const pauseButton = controls.querySelector<HTMLButtonElement>('[data-hero-pause]')!;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer: number | undefined;
  let stopped = reduceMotion.matches; // pause button or a picked example
  let hovering = false;
  let focused = false;

  const show = (index: number) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === current;
      slide.toggleAttribute('data-active', active);
      slide.inert = !active;
    });
    dots.forEach((dot, i) => (i === current ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
  };

  const running = () => !stopped && !hovering && !focused && document.visibilityState === 'visible';
  const schedule = () => {
    window.clearTimeout(timer);
    if (running()) timer = window.setTimeout(() => (show(current + 1), schedule()), INTERVAL_MS);
  };

  const syncPauseButton = () => {
    pauseButton.setAttribute('aria-label', stopped ? 'Play the examples' : 'Pause the examples');
    pauseButton.querySelector('[data-icon="pause"]')?.classList.toggle('hidden', stopped);
    pauseButton.querySelector('[data-icon="play"]')?.classList.toggle('hidden', !stopped);
  };

  dots.forEach((dot, i) =>
    dot.addEventListener('click', () => {
      stopped = true;
      syncPauseButton();
      show(i);
      schedule();
    }),
  );
  pauseButton.addEventListener('click', () => {
    stopped = !stopped;
    syncPauseButton();
    if (!stopped) show(current + 1);
    schedule();
  });

  root.addEventListener('pointerenter', () => ((hovering = true), schedule()));
  root.addEventListener('pointerleave', () => ((hovering = false), schedule()));
  root.addEventListener('focusin', () => ((focused = true), schedule()));
  root.addEventListener('focusout', (event) => {
    if (!root.contains(event.relatedTarget as Node | null)) (focused = false), schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  reduceMotion.addEventListener('change', () => ((stopped = reduceMotion.matches || stopped), syncPauseButton(), schedule()));

  controls.hidden = false;
  syncPauseButton();
  schedule();
}
