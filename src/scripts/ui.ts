// Enhancements shared by every page: the dark/light switch, the header menu, search and row carousels.
// Pages work without this script; it only adds convenience. Nothing is hidden waiting for it.
import { THEME_COLORS, THEME_KEY } from '../lib/theme.mjs';
import { shareLink } from '../lib/share';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Dark / light switch ---------- */
// THEME_SCRIPT picked the look before paint: the visitor's saved choice, otherwise dark. The switch saves the choice.
const applyTheme = (next: 'light' | 'dark') => {
  root.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[next]);
  document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle][aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(next === 'dark')));
};
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((button) => {
  if (button.hasAttribute('aria-pressed')) button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts for this page only.
    }
    applyTheme(next);
  });
});

/* ---------- Header disclosures: keep the active link reachable when the layout changes ---------- */
document.querySelectorAll<HTMLDetailsElement>('[data-site-menu], [data-more-menu]').forEach((siteMenu) => {
  const trigger = siteMenu.querySelector('summary');
  const close = () => {
    if (siteMenu.open) siteMenu.open = false;
  };
  siteMenu.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !siteMenu.contains(event.relatedTarget)) close();
  });
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && (!siteMenu.contains(event.target) || event.target.closest('a'))) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteMenu.open) {
      close();
      trigger?.focus();
    }
  });
  addEventListener('resize', () => {
    if (siteMenu.open && !trigger?.getClientRects().length) close();
  });
  // Back/forward cache restores the page as it was left; start with the menu closed.
  addEventListener('pageshow', close);
});

/* ---------- Search: Ctrl/⌘ K, "/" or any element marked data-search-open ---------- */
let palette: Promise<typeof import('./palette')> | null = null;
const openSearch = () => {
  // A shortcut from a menu must return focus to a control that will still be visible.
  document.querySelector<HTMLElement>('.site-menu[open] > summary')?.focus();
  palette ??= import('./palette');
  palette.then((module) => module.openPalette()).catch(() => location.assign('/tools/'));
};
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
if (isMac) {
  document.querySelectorAll('[data-shortcut]').forEach((el) => (el.textContent = '⌘K'));
  // The hint is hidden from screen readers; the shortcut itself is announced through aria-keyshortcuts.
  document.querySelectorAll('[aria-keyshortcuts="Control+K"]').forEach((el) => el.setAttribute('aria-keyshortcuts', 'Meta+K'));
}

document.addEventListener('click', (event) => {
  const trigger = event.target instanceof Element ? event.target.closest('[data-search-open]') : null;
  // A modified click (new tab, new window) keeps its normal meaning.
  if (!trigger || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  openSearch();
});
document.addEventListener('keydown', (event) => {
  const target = event.target as HTMLElement | null;
  const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
  const shortcut = (event.key === 'k' || event.key === 'K') && (isMac ? event.metaKey : event.ctrlKey) && !event.altKey && !event.shiftKey;
  const slash = event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey;
  if (!shortcut && !slash) return;
  event.preventDefault();
  openSearch();
});

/* ---------- Row carousels: buttons, arrow keys, mouse drag, edge fades and a progress bar ---------- */
// Without this script the row still scrolls by swipe or trackpad and shows a fade on the right edge.
document.querySelectorAll<HTMLElement>('[data-row]').forEach((wrap) => {
  const row = wrap.querySelector<HTMLElement>('.snap-row');
  const prev = wrap.querySelector<HTMLButtonElement>('[data-row-prev]');
  const next = wrap.querySelector<HTMLButtonElement>('[data-row-next]');
  const bar = wrap.querySelector<HTMLElement>('[data-row-bar]');
  if (!row) return;

  const behavior = (): ScrollBehavior => (reduceMotion.matches ? 'auto' : 'smooth');
  const page = (direction: number) => row.scrollBy({ left: direction * Math.max(280, row.clientWidth * 0.8), behavior: behavior() });

  let frame = 0;
  const sync = () => {
    frame = 0;
    const max = row.scrollWidth - row.clientWidth;
    const atStart = row.scrollLeft < 8;
    const atEnd = row.scrollLeft > max - 8;
    if (prev) prev.disabled = atStart;
    if (next) next.disabled = atEnd;
    row.classList.toggle('can-left', !atStart);
    row.classList.toggle('can-right', !atEnd);
    row.classList.add('is-synced');
    // The bar shows how much of the row is in view and where; CSSOM changes are allowed by the CSP.
    if (bar) {
      const shown = max > 0 ? row.clientWidth / row.scrollWidth : 1;
      bar.style.setProperty('--shown', String(shown));
      bar.style.setProperty('--at', String(max > 0 ? row.scrollLeft / max : 0));
    }
  };
  const schedule = () => (frame ||= requestAnimationFrame(sync));

  prev?.addEventListener('click', () => page(-1));
  next?.addEventListener('click', () => page(1));
  row.addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);

  // Arrow keys page the row when it (not a card inside it) has focus; cards are reached with Tab as usual.
  row.addEventListener('keydown', (event) => {
    if (event.target !== row || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      page(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  // Click and drag with a mouse. Touch and pens keep the browser's own swipe.
  let dragFrom = 0;
  let startLeft = 0;
  let dragged = false;
  let dragging = false;
  row.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    dragging = true;
    dragged = false;
    dragFrom = event.clientX;
    startLeft = row.scrollLeft;
  });
  row.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - dragFrom;
    if (!dragged && Math.abs(dx) < 6) return;
    if (!dragged) {
      dragged = true;
      row.classList.add('is-dragging');
      row.setPointerCapture(event.pointerId);
    }
    row.scrollLeft = startLeft - dx;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (!dragged) return;
    // Let the row settle on the nearest card again.
    const left = row.scrollLeft;
    row.classList.remove('is-dragging');
    row.scrollLeft = left;
  };
  row.addEventListener('pointerup', endDrag);
  row.addEventListener('pointercancel', endDrag);
  // A drag must not also count as a click on the card it started on.
  row.addEventListener(
    'click',
    (event) => {
      if (dragged) {
        event.preventDefault();
        event.stopPropagation();
        dragged = false;
      }
    },
    true,
  );
  row.addEventListener('dragstart', (event) => event.preventDefault());

  sync();
});

/* ---------- Share buttons (ShareLink.astro): share sheet on phones, copy the link elsewhere ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-share]').forEach((button) => {
  const label = button.querySelector<HTMLElement>('[data-share-label]');
  const original = label?.textContent ?? 'Share';
  let timer = 0;
  button.disabled = false;
  button.addEventListener('click', async () => {
    const url = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? location.href;
    const result = await shareLink(url, document.title);
    if (!label || (result !== 'copied' && result !== 'failed')) return;
    label.textContent = result === 'copied' ? 'Link copied' : 'Could not copy';
    clearTimeout(timer);
    timer = window.setTimeout(() => (label.textContent = original), 2500);
  });
});
