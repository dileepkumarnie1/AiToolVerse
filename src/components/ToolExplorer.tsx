import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createIndex, rank, type CapabilityKeywords } from '../lib/search';
import { createNameIndex, removeConstraint, searchTools, type Filters, type IntentContext, type IntentTool, type NamedPick } from '../lib/intent';
import { DEFAULT_FILTERS, hasFilters, parseFilters, serializeFilters } from '../lib/searchState';
import { activeFilterCount, filterChips, matchReason, PLATFORM_LABEL, PRICING_FILTER_LABEL, SKILL_FILTER_LABEL } from '../lib/searchView';
import ToolAvatar from './ToolAvatar';
import ToolTile from './ToolTile';
import ToolActions from './ToolActions';
import PriceLabel from './PriceLabel';
import type { Category, Platform, ToolIndexEntry } from '../lib/types';
import { matchBrowserTools, type BrowserTool } from '../lib/browserTools';

/**
 * The Tools page (U03 over D03 and D04). Filters live in the address: the page reads it before writing it,
 * typing replaces the entry, a filter change adds one, and Back and Forward restore the filters, the number
 * of results shown and the scroll position. The page ships the first tools as HTML; the rest load after,
 * and the page says which of the two it is searching.
 *
 * A first load moves nothing on the page. The count line has the same words on the server as in the browser,
 * and its place does not depend on their length (.tx-summary). An address that asks for a search cannot be
 * answered by the server's HTML, so its results wait for the full catalog and show once: THEME_SCRIPT marks
 * such an address before first paint (data-filtered) and the styles keep the unfiltered tools out of sight
 * until this component has read it.
 */
interface Props {
  initialTools: ToolIndexEntry[];
  categories: Category[];
  capabilityLabels: Record<string, string>;
  capabilityKeywords: CapabilityKeywords[];
  /** Curated comparison slugs ("a-vs-b") and tools with an alternatives page, for "a vs b" and "alternatives to x". */
  comparisons: string[];
  alternatives: string[];
  initialCategory?: string;
  /** Size of the whole catalog. */
  total: number;
  /** Free browser tools (the toolbox), shown in their own group when a search matches them (U19). */
  browserTools?: BrowserTool[];
}

type Load = 'loading' | 'ready' | 'failed';
type View = 'grid' | 'list';
interface PageState {
  limit?: number;
  scrollY?: number;
}

const PAGE = 48;
/** The longest an address's search waits for the full catalog before it shows matches among the first tools. */
const HOLD_MS = 5000;
const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP'] as const;
const DIGITS: Record<string, number> = { USD: 2, INR: 2, EUR: 2, GBP: 2 };
const today = () => new Date().toISOString().slice(0, 10);

const readView = (): View => (new URLSearchParams(window.location.search).get('view') === 'list' ? 'list' : 'grid');
const urlFor = (f: Filters, view: View, opts: { categories: string[]; defaultCategory?: string }) => {
  const params = new URLSearchParams(serializeFilters(f, opts, window.location.search));
  if (view === 'list') params.set('view', 'list');
  else params.delete('view');
  const text = params.toString();
  return `${window.location.pathname}${text ? `?${text}` : ''}${window.location.hash}`;
};

export default function ToolExplorer({ initialTools, categories, capabilityLabels, capabilityKeywords, comparisons, alternatives, initialCategory = '', total, browserTools = [] }: Props) {
  const base = useMemo<Filters>(() => ({ ...DEFAULT_FILTERS, category: initialCategory }), [initialCategory]);
  const stateOpts = useMemo(() => ({ categories: categories.map((c) => c.id), defaultCategory: initialCategory || undefined }), [categories, initialCategory]);
  const [all, setAll] = useState<ToolIndexEntry[]>(initialTools);
  const [load, setLoad] = useState<Load>('loading');
  const [filters, setFilters] = useState<Filters>(base);
  const [typed, setTyped] = useState('');
  const [view, setView] = useState<View>('grid');
  const [limit, setLimit] = useState(PAGE);
  const [hydrated, setHydrated] = useState(false);
  // The address asked for a search, and its results are not ready to show yet.
  const [held, setHeld] = useState(false);
  const [draft, setDraft] = useState<Filters | null>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const pendingScroll = useRef<number | null>(null);
  const typing = useRef(false);

  const fetchAll = useCallback(() => {
    setLoad('loading');
    fetch('/data/tools.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: ToolIndexEntry[]) => {
        setAll(data);
        setLoad('ready');
        setHeld(false);
      })
      .catch(() => {
        setLoad('failed');
        setHeld(false);
      });
  }, []);

  // Read the address first; only then may the page write it.
  useEffect(() => {
    const f = parseFilters(window.location.search, stateOpts);
    const state = (history.state ?? {}) as PageState;
    setFilters(f);
    setTyped(f.q);
    setView(readView());
    if (state.limit && state.limit > PAGE) setLimit(state.limit);
    if (typeof state.scrollY === 'number' && state.scrollY > 0) pendingScroll.current = state.scrollY;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    setHydrated(true);
    // A search from the address shows once, over the full catalog: the first tools alone would show other matches
    // first, and the page would change under the reader. A slow catalog is not waited for without end.
    const hold = hasFilters(f, { defaultCategory: initialCategory });
    setHeld(hold);
    const release = hold ? window.setTimeout(() => setHeld(false), HOLD_MS) : 0;
    fetchAll();

    const onPop = (e: PopStateEvent) => {
      const g = parseFilters(window.location.search, stateOpts);
      const s = (e.state ?? {}) as PageState;
      setFilters(g);
      setTyped(g.q);
      setView(readView());
      setLimit(s.limit ?? PAGE);
      pendingScroll.current = s.scrollY ?? 0;
    };
    window.addEventListener('popstate', onPop);
    return () => {
      window.clearTimeout(release);
      window.removeEventListener('popstate', onPop);
    };
  }, [stateOpts, fetchAll, initialCategory]);

  // Keep the scroll position and the number shown in this history entry, so Back returns to the same place.
  useEffect(() => {
    if (!hydrated) return;
    let timer = 0;
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => history.replaceState({ ...(history.state ?? {}), scrollY: Math.round(window.scrollY) }, ''), 150);
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', save);
    };
  }, [hydrated]);
  useEffect(() => {
    if (hydrated) history.replaceState({ ...(history.state ?? {}), limit }, '');
  }, [limit, hydrated]);

  /** Applies new filters. Typing replaces the history entry; any other change adds one. */
  const apply = (next: Filters, mode: 'push' | 'replace' = 'push', nextView = view) => {
    setFilters(next);
    setTyped(next.q);
    setLimit(PAGE);
    // The visitor changed the search: show what there is now, as when they type while the catalog loads.
    setHeld(false);
    if (!hydrated) return;
    const url = urlFor(next, nextView, stateOpts);
    const state: PageState = { limit: PAGE, scrollY: mode === 'push' ? 0 : window.scrollY };
    if (mode === 'push') history.pushState(state, '', url);
    else history.replaceState(state, '', url);
  };

  // Typing: the address follows as you type (replace), and a pause ends the typing run.
  useEffect(() => {
    if (!hydrated || typed === filters.q) return;
    const timer = window.setTimeout(() => {
      // The first change of a typing run adds a history entry, so Back returns to the search before it.
      apply({ ...filters, q: typed }, typing.current ? 'replace' : 'push');
      typing.current = true;
    }, 200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typed]);

  const ctx = useMemo<IntentContext>(
    () => ({ names: createNameIndex(all), comparisons: new Set(comparisons), alternatives: new Set(alternatives) }),
    [all, comparisons, alternatives],
  );
  const rankFn = useMemo(() => {
    const index = createIndex(all.map((t) => ({ id: t.slug, name: t.name, text: t.tagline, caps: t.capabilities.map((c) => capabilityLabels[c] ?? c).join(' ') })));
    const candidates = new Map(all.map((t) => [t.slug, { id: t.slug, name: t.name, capabilities: t.capabilities, weight: 0.5 + t.popularity / 100 }]));
    return (q: string) => rank(index, q, candidates, capabilityKeywords);
  }, [all, capabilityLabels, capabilityKeywords]);
  const bySlug = useMemo(() => new Map(all.map((t) => [t.slug, t])), [all]);
  const date = useMemo(today, []);

  const run = useCallback((f: Filters) => searchTools(all as IntentTool[], f, ctx, rankFn, date), [all, ctx, rankFn, date]);
  const outcome = useMemo(() => run(filters), [run, filters]);
  const draftCount = useMemo(() => (draft ? run(draft).tools.length : 0), [run, draft]);

  const strict = outcome.tools.map((t) => bySlug.get(t.slug)!).filter(Boolean);
  const related = outcome.related.map((t) => bySlug.get(t.slug)!).filter(Boolean);
  const combined = [...strict, ...related];
  const shown = combined.slice(0, limit);
  const inferred = outcome.constraints.filter((c) => c.phrase);
  const chips = filterChips(filters, inferred, {
    categoryLabel: (id) => categories.find((c) => c.id === id)?.label,
    defaultCategory: initialCategory,
    removeFromQuery: removeConstraint,
  });
  const filtered = hasFilters(filters, { defaultCategory: initialCategory });
  const searching = outcome.parsed.rest !== '';
  // Cheap (a few dozen pages), so worked out on each render rather than memoised.
  const browserMatches = matchBrowserTools(filters.q, browserTools);
  const nFilters = activeFilterCount(filters, initialCategory);
  const intent = outcome.parsed.intent;

  // Back or a reload: once the results that were shown are back, return to the same scroll position.
  useLayoutEffect(() => {
    if (pendingScroll.current === null) return;
    if (held || (load === 'loading' && limit > all.length)) return;
    window.scrollTo(0, pendingScroll.current);
    pendingScroll.current = null;
  }, [load, limit, all.length, filters, held]);

  const nameOf = (p: NamedPick) => (p.status === 'one' ? (bySlug.get(p.slug)?.name ?? p.phrase) : p.phrase);
  const direct =
    intent.kind === 'compare' && intent.href
      ? { href: intent.href, label: `Compare ${intent.picks.map(nameOf).join(' and ')}`, detail: intent.curated ? 'Our side-by-side comparison' : 'Build this comparison' }
      : intent.kind === 'alternatives' && intent.href
        ? { href: intent.href, label: `Alternatives to ${nameOf(intent.pick)}`, detail: 'Similar tools, compared' }
        : null;

  const reasonFor = (t: ToolIndexEntry) =>
    matchReason(t, outcome.parsed, outcome.evidence.get(t.slug), { capabilityLabels, capabilityKeywords, constraints: outcome.constraints });

  const openSheet = () => {
    setDraft(filters);
    sheet.current?.showModal();
  };
  const closeSheet = () => {
    sheet.current?.close();
    setDraft(null);
  };
  const showResults = () => {
    if (draft) apply(draft);
    closeSheet();
  };

  // What is being searched, in words: never the full count when only the first tools are here.
  const partial = load !== 'ready';
  let summary: string;
  if (!partial) {
    summary = `${strict.length} ${strict.length === 1 ? 'tool' : 'tools'}${outcome.parsed.query ? ` for “${outcome.parsed.query}”` : ''}`;
  } else if (!filtered && !outcome.parsed.query) {
    summary = `Showing the first ${all.length} of ${total} tools`;
  } else {
    summary = `${strict.length} ${strict.length === 1 ? 'match' : 'matches'} among the first ${all.length} tools`;
  }

  const select = 'input tx-select';
  const field = (f: Filters, set: (f: Filters) => void, compact = false) => (
    <>
      <label className={compact ? 'tx-inline' : 'tx-field'}>
        <span className={compact ? 'sr-only' : 'text-sm'}>Category</span>
        <select className={select} value={f.category} onChange={(e) => set({ ...f, category: e.target.value })}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
      </label>
      <label className={compact ? 'tx-inline' : 'tx-field'}>
        <span className={compact ? 'sr-only' : 'text-sm'}>Price</span>
        <select className={select} value={f.pricing} onChange={(e) => set({ ...f, pricing: e.target.value as Filters['pricing'] })}>
          <option value="">Any price</option>
          {(Object.keys(PRICING_FILTER_LABEL) as (keyof typeof PRICING_FILTER_LABEL)[]).map((k) => (
            <option key={k} value={k}>
              {PRICING_FILTER_LABEL[k]}
            </option>
          ))}
        </select>
      </label>
      <label className={compact ? 'tx-inline' : 'tx-field'}>
        <span className={compact ? 'sr-only' : 'text-sm'}>Skill level</span>
        <select className={select} value={f.skill} onChange={(e) => set({ ...f, skill: e.target.value as Filters['skill'] })}>
          <option value="">Any level</option>
          {(Object.keys(SKILL_FILTER_LABEL) as (keyof typeof SKILL_FILTER_LABEL)[]).map((k) => (
            <option key={k} value={k}>
              {SKILL_FILTER_LABEL[k]}
            </option>
          ))}
        </select>
      </label>
    </>
  );

  const d = draft ?? filters;
  const setD = (f: Filters) => setDraft(f);
  const budgetValue = d.under ? String(d.under.max / 10 ** (DIGITS[d.under.currency] ?? 2)) : '';

  return (
    <div className="tx-root">
      <div className="tx-bar">
        <form
          className="tx-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            // Enter on "a vs b" or "alternatives to x" opens that page.
            if (direct) window.location.assign(direct.href);
            else {
              typing.current = false;
              if (typed !== filters.q) apply({ ...filters, q: typed });
            }
          }}
        >
          <label className="sr-only" htmlFor="tool-search">
            Search tools
          </label>
          <input
            id="tool-search"
            type="search"
            value={typed}
            maxLength={100}
            enterKeyHint="search"
            onChange={(e) => setTyped(e.target.value)}
            onBlur={() => (typing.current = false)}
            placeholder="Search tools or tasks"
            className="input tx-input"
          />
          <svg viewBox="0 0 24 24" aria-hidden="true" className="tx-icon">
            <path d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20" />
          </svg>
        </form>
        <div className="tx-desktop-filters">{field(filters, (f) => apply(f), true)}</div>
        <button type="button" className="btn-secondary tx-filters-btn" onClick={openSheet} aria-haspopup="dialog">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="tx-icon">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          Filters{nFilters ? ` (${nFilters})` : ''}
        </button>
      </div>

      {/* Shown instead of the results while an address's search waits; before this component runs, the styles show it
          only for such an address. */}
      {(held || !hydrated) && (
        <p className={held ? 'tx-wait tx-wait-on' : 'tx-wait'} role={held ? 'status' : undefined}>
          Searching the full catalog…
        </p>
      )}

      {!held && (
        <div className={hydrated ? undefined : 'tx-boot'}>
          {direct && (
            <a href={direct.href} className="card card-hover tx-direct">
              <span className="font-semibold text-(--text-strong)">{direct.label}</span>
              <span className="text-sm muted">{direct.detail} →</span>
            </a>
          )}

          {(chips.length > 0 || outcome.overridden.length > 0 || outcome.parsed.unsupported.length > 0) && (
            <div className="tx-chips" aria-label="Filters that are on">
              {chips.map((c) => (
                <button key={c.id} type="button" className="tx-chip" onClick={() => apply(c.without)} aria-label={`Remove ${c.label}${c.fromQuery ? ' (from your search)' : ''}`}>
                  {c.label}
                  {c.fromQuery && <span className="sr-only"> from your search</span>}
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="tx-chip-x">
                    <path d="M7 7l10 10M17 7 7 17" />
                  </svg>
                </button>
              ))}
              {(filtered || outcome.parsed.query) && (
                <button
                  type="button"
                  className="tx-clear"
                  onClick={() => {
                    setTyped('');
                    apply({ ...base, sort: filters.sort });
                  }}
                >
                  Clear all
                </button>
              )}
              {outcome.overridden.map((c) => (
                <p key={`o:${c.key}`} className="tx-note">
                  Your filter replaces “{c.phrase}” from the search.
                </p>
              ))}
              {outcome.parsed.unsupported.map((u) => (
                <p key={`u:${u.phrase}`} className="tx-note">
                  {u.reason === 'no-currency' ? `“${u.phrase}” needs a currency to check, for example under ₹500 or under $20.` : `We cannot check “${u.phrase}” yet, so it is not used as a filter.`}
                </p>
              ))}
            </div>
          )}

          {/* U13: the tiles are h3s, so the results get an h2 (no skipped level after the page h1). */}
          <h2 className="sr-only">Results</h2>
          <div className="tx-results-bar">
            <p className="text-sm muted tx-summary" aria-live="polite">
              {summary}
              {/* In the server's HTML too, so the line has its final length from the first paint; hidden without JavaScript,
                  where nothing more loads. Phones show only the "…", so the line stays one line long. */}
              {load === 'loading' && (
                <span className="js-only">
                  <span className="tx-loading-long">. Loading the full catalog…</span>
                  <span className="tx-loading-short" aria-hidden="true">
                    …
                  </span>
                </span>
              )}
            </p>
            <div className="tx-results-controls">
              <label className="tx-inline">
                <span className="sr-only">Sort</span>
                {searching ? (
                  <select className={select} disabled value="match" aria-describedby="sort-note">
                    <option value="match">Best match</option>
                  </select>
                ) : (
                  <select className={select} value={filters.sort} onChange={(e) => apply({ ...filters, sort: e.target.value as Filters['sort'] })}>
                    <option value="popular">Well known first</option>
                    <option value="newest">Newest first</option>
                  </select>
                )}
              </label>
              <div className="tx-view" role="group" aria-label="Layout">
                {(['grid', 'list'] as View[]).map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="icon-btn tx-view-btn"
                    aria-pressed={view === v}
                    aria-label={v === 'grid' ? 'Cards' : 'Compact list'}
                    title={v === 'grid' ? 'Cards' : 'Compact list'}
                    onClick={() => {
                      setView(v);
                      if (hydrated) history.replaceState(history.state, '', urlFor(filters, v, stateOpts));
                    }}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="tx-icon">
                      <path d={v === 'grid' ? 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' : 'M4 6h16M4 12h16M4 18h16'} />
                    </svg>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p id="sort-note" className="tx-note">
            {searching
              ? 'Ordered by how well each tool matches your search.'
              : filters.sort === 'popular'
                ? 'Well known first uses the catalog’s own popularity score, not live usage numbers.'
                : 'Newest additions to the catalog first.'}
          </p>

          {browserMatches.length > 0 && (
            <section className="tx-browser" aria-labelledby="tx-browser-title">
              <h3 id="tx-browser-title" className="text-sm font-semibold text-(--text-strong)">
                Free browser tools
              </h3>
              <p className="text-xs muted">Not AI tools: they run in your browser and your files never leave your device.</p>
              <ul className="tx-browser-list">
                {browserMatches.map((t) => (
                  <li key={t.slug}>
                    <a href={`/toolbox/${t.slug}/`} className="tx-browser-link">
                      <span className="font-semibold text-(--text-strong)">{t.name}</span>
                      <span className="text-xs muted">Browser tool · {t.group}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {load === 'failed' && (
            <div className="tx-alert" role="alert">
              <p>The full catalog could not load, so these results come from the first {all.length} tools only.</p>
              <button type="button" className="btn-secondary" onClick={fetchAll}>
                Retry
              </button>
            </div>
          )}

          {shown.length > 0 && (
            <div className={view === 'grid' ? 'tx-grid' : 'tx-list'}>
              {shown.map((t, i) => (
                <div key={t.slug} className="tx-item">
                  {i === strict.length && (
                    <div className="tx-related-head">
                      <h2 className="font-semibold text-(--text-strong)">May also fit</h2>
                      <p className="text-sm muted">These match your search, but we have not checked every requirement.</p>
                    </div>
                  )}
                  {view === 'grid' ? (
                    <ToolTile tool={t} capabilityLabel={capabilityLabels[t.capabilities[0]]} reason={reasonFor(t) || undefined} />
                  ) : (
                    <div className="tx-row group">
                      <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} />
                      <span className="tx-row-main">
                        <a href={`/tools/${t.slug}/`} className="tile-link tx-row-name group-hover:underline">
                          {t.name}
                        </a>
                        <span className="tx-row-tag">{t.tagline}</span>
                        {reasonFor(t) && <span className="tx-row-reason">{reasonFor(t)}</span>}
                      </span>
                      <span className="tx-row-meta">
                        <PriceLabel tool={t} />
                      </span>
                      <ToolActions slug={t.slug} name={t.name} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {combined.length === 0 &&
            (partial ? (
              <div className="card tx-empty">
                <p className="font-semibold">No match among the first {all.length} tools.</p>
                <p className="mt-1 text-sm muted">{load === 'failed' ? 'Retry to search the full catalog.' : 'Still loading the rest of the catalog…'}</p>
              </div>
            ) : (
              <div className="card tx-empty">
                <p className="font-semibold">No tools match {outcome.parsed.query ? `“${outcome.parsed.query}”` : 'these filters'}.</p>
                <p className="mt-1 text-sm muted">
                  {chips.length ? 'Remove a filter above, or try fewer words.' : 'Try fewer or different words, for example the task: “transcribe interviews”.'}
                </p>
                <div className="tx-empty-actions">
                  {(filtered || outcome.parsed.query) && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => {
                        setTyped('');
                        apply({ ...base, sort: filters.sort });
                      }}
                    >
                      Clear all
                    </button>
                  )}
                  <a href="/start/" className="btn-primary">
                    Get recommendations
                  </a>
                </div>
              </div>
            ))}

          {combined.length > limit && (
            <div className="mt-10 text-center">
              <button type="button" className="btn-secondary" onClick={() => setLimit((l) => l + PAGE)}>
                Show {Math.min(PAGE, combined.length - limit)} more ({combined.length - limit} left)
              </button>
            </div>
          )}
        </div>
      )}

      <dialog
        ref={sheet}
        className="tx-sheet"
        aria-labelledby="filters-title"
        onCancel={() => setDraft(null)}
        onClick={(e) => e.target === sheet.current && closeSheet()}
      >
        <div className="tx-sheet-box">
          <div className="tx-sheet-head">
            <h2 id="filters-title" className="tb-h2">
              Filters{draft && activeFilterCount(draft, initialCategory) ? ` (${activeFilterCount(draft, initialCategory)})` : ''}
            </h2>
            <button type="button" className="icon-btn tx-sheet-close" onClick={closeSheet} aria-label="Close filters without applying">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="tx-icon">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="tx-sheet-body">
            {field(d, setD)}
            <fieldset className="tx-group">
              <legend className="text-sm font-semibold text-(--text-strong)">Checked facts</legend>
              <p className="text-xs muted">Only tools whose official pages we have read count as a match; the rest show under “May also fit”.</p>
              <label className="tx-field">
                <span className="text-sm">Access</span>
                <select className={select} value={d.access} onChange={(e) => setD({ ...d, access: e.target.value as Filters['access'] })}>
                  <option value="">Any</option>
                  <option value="free">Free to use</option>
                  <option value="trial">Has a free trial</option>
                </select>
              </label>
              <label className="tx-field">
                <span className="text-sm">Works on</span>
                <select className={select} value={d.platform} onChange={(e) => setD({ ...d, platform: e.target.value as Filters['platform'] })}>
                  <option value="">Any platform</option>
                  {(Object.keys(PLATFORM_LABEL) as Platform[]).map((p) => (
                    <option key={p} value={p}>
                      {PLATFORM_LABEL[p]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="tx-field">
                <span className="text-sm" id="budget-label">
                  Budget: lowest plan under
                </span>
                <div className="tx-budget" role="group" aria-labelledby="budget-label">
                  <input
                    className="input"
                    type="number"
                    min={1}
                    inputMode="decimal"
                    aria-label="Amount"
                    value={budgetValue}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      const currency = d.under?.currency ?? 'USD';
                      setD({ ...d, under: n > 0 ? { max: Math.round(n * 10 ** (DIGITS[currency] ?? 2)), currency, period: d.under?.period ?? 'month' } : undefined });
                    }}
                  />
                  <select
                    className={select}
                    aria-label="Currency"
                    value={d.under?.currency ?? 'USD'}
                    onChange={(e) => d.under && setD({ ...d, under: { ...d.under, max: Math.round((d.under.max / 10 ** (DIGITS[d.under.currency] ?? 2)) * 10 ** (DIGITS[e.target.value] ?? 2)), currency: e.target.value } })}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select className={select} aria-label="Per" value={d.under?.period ?? 'month'} onChange={(e) => d.under && setD({ ...d, under: { ...d.under, period: e.target.value as 'month' | 'year' } })}>
                    <option value="month">a month</option>
                    <option value="year">a year</option>
                  </select>
                </div>
                <span className="text-xs muted">Prices are never converted between currencies.</span>
              </div>
              {(
                [
                  ['offline', 'Works offline'],
                  ['noaccount', 'No account needed'],
                  ['opensource', 'Open source'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="tb-choice">
                  <input type="checkbox" checked={d[key]} onChange={(e) => setD({ ...d, [key]: e.target.checked })} />
                  {label}
                </label>
              ))}
            </fieldset>
          </div>
          <div className="tx-sheet-foot">
            <button type="button" className="btn-secondary" onClick={() => setD({ ...base, q: d.q, sort: d.sort })}>
              Reset
            </button>
            <button type="button" className="btn-primary" onClick={showResults}>
              Show {draftCount} {draftCount === 1 ? 'result' : 'results'}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
