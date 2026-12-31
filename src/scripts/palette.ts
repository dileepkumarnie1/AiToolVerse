// The search box that opens from any page: Ctrl/⌘ K, "/" or any element marked data-search-open.
// Loaded on first use, so pages that never search do not download it.
//
// U03: a query that names a comparison ("chatgpt vs claude") or asks for alternatives ("alternatives to otter")
// puts that page first, so Enter opens it. Then tools, comparisons and pipelines, then "See all".
// With nothing typed: recently viewed tools and (only if turned on) recent searches from this browser
// (D04, src/lib/shortlistStore.ts), suggested tasks and shortcuts. None of it is put in any link.
import { createIndex, rank, type Candidate, type Doc } from '../lib/search';
import { createNameIndex, MAX_QUERY, parseQuery, type IntentContext, type NamedPick } from '../lib/intent';
import { shortlist } from '../lib/shortlistStore';
import { matchBrowserTools, type BrowserTool } from '../lib/browserTools';
import type { ToolFacets } from '../lib/types';

// Row layouts match src/pages/data/search.json.ts.
// capabilities holds indexes into SearchIndex.capabilities.
// A ninth element, the tool's verified facets (ToolFacets), is present only for tools with checked facts.
type ToolRow = [slug: string, name: string, tagline: string, capability: string, pricing: string, logo: 0 | 1, popularity: number, capabilities: number[], facets?: ToolFacets];
type PipelineRow = [slug: string, title: string, outcome: string];
type CompareRow = [slug: string, a: string, b: string];
type BrowserRow = [slug: string, name: string, group: string, intro: string, heading: string];
interface SearchIndex {
  capabilities: [id: string, keywords: string[]][];
  tools: ToolRow[];
  pipelines: PipelineRow[];
  comparisons: CompareRow[];
  alternatives?: string[];
  toolbox?: BrowserRow[];
}

interface Entry {
  href: string;
  title: string;
  detail: string;
  group: string;
  logo?: string;
}

const PRICING: Record<string, string> = { free: 'Free', freemium: 'Free plan', paid: 'Paid' };
const SHORTCUTS: Entry[] = [
  { group: 'Go to', href: '/start/', title: 'Get my personal plan', detail: 'Answer two quick steps' },
  { group: 'Go to', href: '/tools/', title: 'All tools', detail: 'Search and filter' },
  { group: 'Go to', href: '/compare/', title: 'Compare tools', detail: 'Side by side' },
  { group: 'Go to', href: '/pipelines/', title: 'Pipelines', detail: 'Step-by-step paths' },
  { group: 'Go to', href: '/toolbox/', title: 'Free browser tools', detail: 'PDF, images, QR codes' },
];
// Searches people can start from: each shows what the search understands (a task, a requirement, a comparison).
const SUGGESTED: Entry[] = [
  { group: 'Try a search', href: '/tools/?q=meeting+notes', title: 'Meeting notes', detail: 'Tools for a task' },
  { group: 'Try a search', href: '/tools/?q=free+image+generator', title: 'Free image generator', detail: 'With a requirement' },
  { group: 'Try a search', href: '/compare/chatgpt-vs-claude/', title: 'ChatGPT vs Claude', detail: 'A comparison' },
  { group: 'Try a search', href: '/alternatives/chatgpt/', title: 'Alternatives to ChatGPT', detail: 'Similar tools' },
];
// Browser tools (the toolbox) are their own group, never ranked among the AI tools (U19).
const LIMITS: Record<string, number> = { 'Best match': 1, Tools: 7, 'Browser tools': 3, Compare: 3, Pipelines: 3 };
const ORDER = Object.keys(LIMITS);

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

let dialog: HTMLDialogElement | null = null;
let input: HTMLInputElement;
let list: HTMLElement;
let status: HTMLElement;
let tools: HTMLElement;
let entries: Entry[] = [];
let active = 0;
let popular: Entry[] = [];
let toolBySlug = new Map<string, Entry>();
let search: ((query: string) => Entry[]) | null = null;
let loading: Promise<void> | null = null;

/** One ranked tool, for a page that lists results itself (the home page's hero, U24). */
export interface ToolHit {
  slug: string;
  name: string;
  tagline: string;
  /** The catalog's price label, worded as in the search box. */
  price: string;
  hasLogo: boolean;
}
export interface ToolSearch {
  /** The comparison or alternatives page the query names outright, if any. */
  best: { href: string; title: string; detail: string } | null;
  /** Every matching tool, best first. */
  tools: ToolHit[];
}
let toolSearch: ((query: string) => ToolSearch) | null = null;

const toolEntry = (row: ToolRow): Entry => ({
  group: 'Tools',
  href: `/tools/${row[0]}/`,
  title: row[1],
  detail: [row[3], PRICING[row[4]]].filter(Boolean).join(' · '),
  logo: row[5] ? `/logos/${row[0]}.webp` : '',
});

/** The page a query asks for outright: a comparison or an alternatives page. */
const direct = (query: string, ctx: IntentContext): Entry | null => {
  const { intent } = parseQuery(query, ctx);
  const nameOf = (p: NamedPick) => (p.status === 'one' ? (toolBySlug.get(p.slug)?.title ?? p.phrase) : p.phrase);
  if (intent.kind === 'compare' && intent.href) {
    const title = intent.picks.map(nameOf).join(' vs ');
    return { group: 'Best match', href: intent.href, title, detail: intent.curated ? 'Side-by-side comparison' : 'Build this comparison' };
  }
  if (intent.kind === 'alternatives' && intent.href) {
    return { group: 'Best match', href: intent.href, title: `Alternatives to ${nameOf(intent.pick)}`, detail: 'Similar tools, compared' };
  }
  return null;
};

const fetchIndex = () =>
  fetch('/data/search.json').then((res) => (res.ok ? (res.json() as Promise<SearchIndex>) : Promise.reject(new Error(String(res.status)))));

const load = () =>
  (loading ??= fetchIndex()
    .then((index) => {
      const byId = new Map<string, Entry>();
      const candidates = new Map<string, Candidate>();
      const docs: Doc[] = [];
      const capabilities = index.capabilities.map(([id, keywords]) => ({ id, keywords }));
      const add = (id: string, entry: Entry, doc: Omit<Doc, 'id'>, candidate: Omit<Candidate, 'id'>) => {
        byId.set(id, entry);
        docs.push({ id, ...doc });
        candidates.set(id, { id, ...candidate });
      };
      toolBySlug = new Map();
      for (const row of index.tools) {
        const entry = toolEntry(row);
        toolBySlug.set(row[0], entry);
        add(`t:${row[0]}`, entry, { name: row[1], text: row[2], caps: row[3] }, {
          name: row[1],
          capabilities: row[7].map((i) => capabilities[i]?.id ?? ''),
          weight: 0.5 + row[6] / 100,
        });
      }
      for (const row of index.pipelines) {
        const entry = { group: 'Pipelines', href: `/pipelines/${row[0]}/`, title: row[1], detail: row[2] };
        add(`p:${row[0]}`, entry, { name: row[1], text: row[2], caps: '' }, { name: row[1], capabilities: [], weight: 1 });
      }
      for (const row of index.comparisons) {
        const title = `${row[1]} vs ${row[2]}`;
        const entry = { group: 'Compare', href: `/compare/${row[0]}/`, title, detail: 'Side-by-side comparison' };
        add(`c:${row[0]}`, entry, { name: title, text: '', caps: '' }, { name: title, capabilities: [], weight: 1 });
      }
      const ctx: IntentContext = {
        names: createNameIndex(index.tools.map((row) => ({ slug: row[0], name: row[1] }))),
        comparisons: new Set(index.comparisons.map((row) => row[0])),
        alternatives: new Set(index.alternatives ?? []),
      };
      const browserTools: BrowserTool[] = (index.toolbox ?? []).map(([slug, name, group, intro, words]) => ({ slug, name, group, intro, words }));
      const mini = createIndex(docs);
      popular = [...index.tools].sort((a, b) => b[6] - a[6]).slice(0, 4).map((row) => ({ ...toolEntry(row), group: 'Popular tools' }));
      search = (query) => {
        const best = direct(query, ctx);
        const taken: Record<string, number> = best ? { 'Best match': 1 } : {};
        const found = rank(mini, query, candidates, capabilities)
          .map((id) => byId.get(id)!)
          .filter((entry) => entry.href !== best?.href)
          .filter((entry) => (taken[entry.group] = (taken[entry.group] ?? 0) + 1) <= LIMITS[entry.group]);
        const browser = matchBrowserTools(query, browserTools, LIMITS['Browser tools']).map(
          (t): Entry => ({ group: 'Browser tools', href: `/toolbox/${t.slug}/`, title: t.name, detail: `Browser tool · ${t.group}` }),
        );
        return [...(best ? [best] : []), ...found, ...browser].sort((a, b) => ORDER.indexOf(a.group) - ORDER.indexOf(b.group));
      };
      const hits = new Map(index.tools.map((row): [string, ToolHit] => [`t:${row[0]}`, { slug: row[0], name: row[1], tagline: row[2], price: PRICING[row[4]] ?? '', hasLogo: row[5] === 1 }]));
      toolSearch = (query) => ({
        best: direct(query, ctx),
        tools: rank(mini, query, candidates, capabilities).flatMap((id) => hits.get(id) ?? []),
      });
    })
    .catch((err) => {
      // Let a later open try again.
      loading = null;
      throw err;
    }));

const setActive = (index: number) => {
  const options = list.querySelectorAll<HTMLElement>('[role="option"]');
  if (options.length === 0) return input.removeAttribute('aria-activedescendant');
  active = (index + options.length) % options.length;
  options.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
  input.setAttribute('aria-activedescendant', options[active].id);
  options[active].scrollIntoView({ block: 'nearest' });
};

/** Recently viewed tools and, when turned on, recent searches: read from this browser only. */
const personal = (): Entry[] => {
  const snap = shortlist().getSnapshot();
  const seen = snap.recent
    .map((slug) => toolBySlug.get(slug))
    .filter((e): e is Entry => e !== undefined)
    .slice(0, 4)
    .map((e) => ({ ...e, group: 'Recently viewed' }));
  const searches = snap.searchHistory
    ? snap.searches.slice(0, 4).map((q) => ({ group: 'Recent searches', href: `/tools/?q=${encodeURIComponent(q)}`, title: q, detail: '' }))
    : [];
  return [...seen, ...searches];
};

/** The controls for this browser's history, shown only with an empty query. */
const renderTools = (query: string) => {
  tools.replaceChildren();
  if (query) return;
  const snap = shortlist().getSnapshot();
  const button = (label: string, onClick: () => void, pressed?: boolean) => {
    const b = el('button', 'palette-tool', label);
    b.type = 'button';
    if (pressed !== undefined) b.setAttribute('aria-pressed', String(pressed));
    b.addEventListener('click', () => {
      onClick();
      render();
      input.focus();
    });
    tools.append(b);
  };
  if (snap.recent.length) button('Clear recently viewed', () => shortlist().recent.clear());
  button(snap.searchHistory ? 'Remember my searches: on' : 'Remember my searches: off', () => shortlist().searches.setEnabled(!snap.searchHistory), snap.searchHistory);
  if (snap.searchHistory && snap.searches.length) button('Clear searches', () => shortlist().searches.clear());
  const note = el('span', 'palette-tool-note', snap.persistent ? 'Kept in this browser only.' : 'Kept until you close this page.');
  tools.append(note);
};

const render = () => {
  const query = input.value.trim();
  if (!query) entries = [...personal(), ...SUGGESTED, ...SHORTCUTS, ...(search ? popular : [])];
  else if (search) entries = [...search(query), { group: 'More', href: `/tools/?q=${encodeURIComponent(query)}`, title: `See all tools for “${query}”`, detail: '' }];
  else entries = [];
  renderTools(query);

  list.replaceChildren();
  let group = '';
  entries.forEach((entry, i) => {
    if (entry.group !== group) {
      group = entry.group;
      const heading = el('li', 'palette-group', group);
      heading.setAttribute('role', 'presentation');
      list.append(heading);
    }
    const item = el('li');
    item.setAttribute('role', 'presentation');
    const link = el('a', 'palette-item');
    link.href = entry.href;
    link.id = `palette-option-${i}`;
    link.setAttribute('role', 'option');
    link.tabIndex = -1;
    if (entry.logo) {
      const img = el('img', 'palette-logo');
      img.src = entry.logo;
      img.alt = '';
      img.width = 28;
      img.height = 28;
      link.append(img);
    } else {
      const mark = el('span', 'palette-logo palette-mark', entry.title.match(/[A-Za-z0-9]/)?.[0]?.toUpperCase() ?? '?');
      mark.setAttribute('aria-hidden', 'true');
      link.append(mark);
    }
    const text = el('span', 'palette-text');
    text.append(el('span', 'palette-title', entry.title));
    if (entry.detail) text.append(el('span', 'palette-detail', entry.detail));
    link.append(text);
    link.addEventListener('pointermove', () => i !== active && setActive(i));
    link.addEventListener('click', () => remember(query));
    item.append(link);
    list.append(item);
  });
  const count = query && search ? entries.length - 1 : entries.length;
  // The catalog failed to load: keep saying so (with Try again) while the visitor types, instead of an empty list.
  if (!search && failed) showFailure();
  else if (!search && loading) status.textContent = query ? 'Loading the catalog…' : '';
  else status.textContent = query && search && count === 0 ? `No tools, comparisons or pipelines match “${query}”. Try fewer words, or see all tools.` : '';
  setActive(0);
};

/** A submitted search is kept only when search history is turned on (the store checks). Typing is never kept. */
const remember = (query: string) => {
  if (query) shortlist().searches.add(query);
};

let failed = false;
const showFailure = () => {
  failed = true;
  status.replaceChildren();
  status.append(el('span', '', 'Search could not load. '));
  const retry = el('button', 'palette-retry', 'Try again');
  retry.type = 'button';
  retry.addEventListener('click', () => {
    failed = false;
    status.textContent = 'Loading the catalog…';
    load().then(render, showFailure);
    input.focus();
  });
  status.append(retry, el('span', '', ' or '));
  const all = el('a', 'palette-retry', 'open the tools page');
  all.href = '/tools/';
  status.append(all);
};

const build = () => {
  dialog = el('dialog', 'palette');
  dialog.setAttribute('aria-label', 'Search AIToolVerse');
  const box = el('div', 'palette-box');
  const row = el('div', 'palette-input-row');
  input = el('input', 'palette-input');
  input.type = 'search';
  input.placeholder = 'Search tools, tasks, “a vs b”…';
  input.maxLength = MAX_QUERY;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-controls', 'palette-list');
  input.setAttribute('aria-label', 'Search');
  const close = el('button', 'palette-close', 'Esc');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close search');
  close.addEventListener('click', () => dialog?.close());
  row.append(input, close);
  list = el('ul', 'palette-list');
  list.id = 'palette-list';
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', 'Results');
  status = el('p', 'palette-status');
  status.setAttribute('role', 'status');
  tools = el('div', 'palette-tools');
  const foot = el('p', 'palette-foot', '↑ ↓ to move · Enter to open · Esc to close');
  foot.setAttribute('aria-hidden', 'true');
  box.append(row, status, list, tools, foot);
  dialog.append(box);

  input.addEventListener('input', render);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(active + (event.key === 'ArrowDown' ? 1 : -1));
    } else if (event.key === 'Escape') {
      // Without this, the first Esc only clears a search field and a second one is needed to close.
      event.preventDefault();
      dialog?.close();
    } else if (event.key === 'Enter') {
      const query = input.value.trim();
      const target = entries[active];
      event.preventDefault();
      // Before the index loads, Enter still searches: the tools page reads the same query.
      const href = target?.href ?? (query ? `/tools/?q=${encodeURIComponent(query)}` : '');
      if (!href) return;
      remember(query);
      location.assign(href);
    }
  });
  // A page change from the open search box skips the cross-fade: the box sits in the top layer, and the
  // browser otherwise aborts the transition with an error mid-navigation.
  window.addEventListener('pageswap', (event) => {
    const transition = (event as Event & { viewTransition?: { skipTransition(): void } | null }).viewTransition;
    if (dialog?.open && transition) transition.skipTransition();
  });
  // A click on the dimmed area around the box closes the search.
  dialog.addEventListener('click', (event) => event.target === dialog && dialog?.close());
  dialog.addEventListener('close', () => {
    if (opener?.isConnected) opener.focus();
    opener = null;
  });
  document.body.append(dialog);
};

/**
 * The search box's own ranking without its window: the same index, the same order. The home page's hero lists
 * these in the page (U24). Rejects when the index cannot be loaded.
 */
export const searchTools = (query: string): Promise<ToolSearch> => load().then(() => toolSearch!(query.slice(0, MAX_QUERY)));

let opener: HTMLElement | null = null;
export const openPalette = (query = '') => {
  if (!dialog) build();
  if (!dialog || dialog.open) return;
  // Opened with Ctrl/⌘K, the browser would send focus to the page itself on close: return it where it was.
  opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
  input.value = query;
  dialog.showModal();
  render();
  input.focus();
  load().then(render, showFailure);
};
