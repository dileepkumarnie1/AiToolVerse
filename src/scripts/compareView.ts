// U06: small page scripts for the compare routes. Everything works without them: every row shows and
// every comparison is listed; these only add "Differences only" and the hub's search.

/** "Differences only" on build-time comparisons (the builder controls its own in React). */
export function initCompareToggles() {
  for (const box of document.querySelectorAll<HTMLInputElement>('input[data-cmp-diff]')) {
    const root = box.closest<HTMLElement>('[data-cmp]');
    if (!root) continue;
    const apply = () => root.toggleAttribute('data-diff-only', box.checked);
    box.addEventListener('change', apply);
    // A restored page (Back) can keep the box ticked.
    apply();
  }
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** The hub's search: filters the comparison lists by tool or group name, and says when nothing matches. */
export function initCompareHub() {
  const input = document.querySelector<HTMLInputElement>('[data-cmp-search]');
  const status = document.querySelector<HTMLElement>('[data-cmp-search-status]');
  const none = document.querySelector<HTMLElement>('[data-cmp-none]');
  const groups = [...document.querySelectorAll<HTMLElement>('[data-cmp-group]')];
  if (!input || !status || !none) return;
  const items = [...document.querySelectorAll<HTMLElement>('[data-cmp-item]')].map((el) => ({
    el,
    text: norm(`${el.dataset.cmpItem ?? ''} ${el.closest<HTMLElement>('[data-cmp-group]')?.dataset.cmpGroup ?? ''}`),
  }));
  let timer = 0;
  const run = () => {
    const words = norm(input.value).split(' ').filter(Boolean);
    let shown = 0;
    for (const { el, text } of items) {
      const hit = words.every((w) => text.includes(w));
      el.hidden = !hit;
      if (hit) shown++;
    }
    for (const g of groups) g.hidden = !g.querySelector('[data-cmp-item]:not([hidden])');
    none.hidden = !(words.length && shown === 0);
    const link = none.querySelector<HTMLAnchorElement>('a');
    if (link) link.href = '/compare/custom/';
    // Announce the count once typing pauses, not on every key.
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      status.textContent = words.length ? `${shown} ${shown === 1 ? 'comparison' : 'comparisons'} found` : '';
    }, 400);
  };
  input.addEventListener('input', run);
  if (input.value) run();
}
