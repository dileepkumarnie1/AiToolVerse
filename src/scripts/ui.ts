// Enhancements shared by every page: the dark/light switch, the header menu, search and row carousels.
// Pages work without this script; it only adds convenience. Nothing is hidden waiting for it.
import { THEME_COLORS, THEME_KEY } from '../lib/theme.mjs';

const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Dark / light switch ---------- */
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((button) => {
  const sync = () => button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  sync();
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts for this page only.
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[next]);
    sync();
  });
});

/* ---------- Header menu (narrower screens): close on Esc, a click elsewhere, or opening search ---------- */
const siteMenu = document.querySelector<HTMLDetailsElement>('[data-site-menu]');
if (siteMenu) {
  const close = () => {
    if (siteMenu.open) siteMenu.open = false;
  };
  document.addEventListener('click', (event) => {
    if (!siteMenu.contains(event.target as Node) || (event.target as Element).closest('a')) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteMenu.open) {
      close();
      siteMenu.querySelector('summary')?.focus();
    }
  });
  // Back/forward cache restores the page as it was left; start with the menu closed.
  addEventListener('pageshow', close);
}

/* ---------- Search: Ctrl/⌘ K, "/" or any element marked data-search-open ---------- */
let palette: Promise<typeof import('./palette')> | null = null;
const openSearch = () => {
  palette ??= import('./palette');
  palette.then((module) => module.openPalette()).catch(() => location.assign('/tools/'));
};
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
if (isMac) document.querySelectorAll('[data-shortcut]').forEach((el) => (el.textContent = '⌘K'));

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

/* ---------- Row carousels: previous / next buttons ---------- */
document.querySelectorAll<HTMLElement>('[data-row]').forEach((wrap) => {
  const row = wrap.querySelector<HTMLElement>('.snap-row');
  const prev = wrap.querySelector<HTMLButtonElement>('[data-row-prev]');
  const next = wrap.querySelector<HTMLButtonElement>('[data-row-next]');
  if (!row || !prev || !next) return;

  const page = (direction: number) =>
    row.scrollBy({ left: direction * Math.max(280, row.clientWidth * 0.8), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  const sync = () => {
    prev.disabled = row.scrollLeft < 8;
    next.disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8;
  };
  prev.addEventListener('click', () => page(-1));
  next.addEventListener('click', () => page(1));
  row.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
});
