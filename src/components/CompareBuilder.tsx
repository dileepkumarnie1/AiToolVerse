// U06b: the custom comparison (/compare/custom/?tools=a,b,c&care=cost). The same engine (src/lib/compare.ts),
// wording (src/lib/compareView.ts) and layout (compare/CompareView.tsx) as the curated pairs.
// - The address is read before it is written, keeps the exact order and any other parameter (?theme=…).
// - Each tool loads on its own; one that fails shows Retry, and no verdict is built until every pick is in.
// - A tool that is no longer in the catalog is named and left out, never dropped silently.
// - Once two or more are picked the picker folds to the picks and an Edit button, so the answer is in view.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createIndex, rank, type CapabilityKeywords } from '../lib/search';
import { compareTools, MAX_TOOLS, type Pick, type RowKey } from '../lib/compare';
import { compareView, ROW_LABEL } from '../lib/compareView';
import { MAX_PRIORITIES, move, PRIORITY_KEYS, readCompareAddress, writeCompareAddress } from '../lib/compareUrl';
import { longDate, shortName } from '../lib/labels';
import { pageDate } from '../lib/offer';
import type { ToolCompareEntry, ToolIndexEntry } from '../lib/types';
import CompareView from './compare/CompareView';
import ShareButton from './ShareButton';
import CollectionSaveButton from './CollectionSaveButton';
import { removeComparison, saveComparison, useCollections } from '../lib/userData';
import ToolAvatar from './ToolAvatar';

interface Props {
  capabilityLabels: Record<string, string>;
  capabilityKeywords: CapabilityKeywords[];
  /** Slugs of the hand-written comparison pages ("a-vs-b"), to link to them when a pair is picked. */
  curated: string[];
  /** Label for the context line, e.g. "Hacker News, last 30 days". */
  trendLabel: string;
  /** Ready-made starting points shown before anything is picked. */
  examples: { label: string; slugs: string[] }[];
}

type Detail = ToolCompareEntry | 'failed';
type Catalog = 'loading' | 'ready' | 'failed';

const pairSlug = (a: string, b: string) => [a, b].sort().join('-vs-');
const listNames = (names: string[]) => (names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

export default function CompareBuilder({ capabilityLabels, capabilityKeywords, curated, trendLabel, examples }: Props) {
  const [all, setAll] = useState<ToolIndexEntry[] | null>(null);
  const [catalog, setCatalog] = useState<Catalog>('loading');
  const [picked, setPicked] = useState<string[]>([]);
  const [priorities, setPriorities] = useState<RowKey[]>([]);
  const [details, setDetails] = useState<Record<string, Detail>>({});
  const [notices, setNotices] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(true);
  const [diffOnly, setDiffOnly] = useState(false);
  const [ready, setReady] = useState(false);
  const saved = useCollections();
  const inputRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);

  // Read the address first, then the catalog.
  const loadCatalog = useCallback(() => {
    setCatalog('loading');
    fetch('/data/tools.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: ToolIndexEntry[]) => {
        setAll(data);
        setCatalog('ready');
      })
      .catch(() => setCatalog('failed'));
  }, []);
  // Tools past the fourth in a link: they fill the place of a pick the catalog no longer lists, then the rest are named.
  const spare = useRef<string[] | null>(null);
  useEffect(() => {
    const address = readCompareAddress(window.location.search);
    setPicked(address.slugs);
    setPriorities(address.priorities);
    setEditing(address.slugs.length < 2);
    spare.current = address.overflow;
    if (address.unknownCare.length) setNotices([`${address.unknownCare.join(', ')} ${address.unknownCare.length === 1 ? 'is' : 'are'} not something we can put first, so ${address.unknownCare.length === 1 ? 'it was' : 'they were'} ignored.`]);
    setReady(true);
    loadCatalog();
  }, [loadCatalog]);

  const leftOut = (names: string[]) => `We compare up to ${MAX_TOOLS} tools, so ${listNames(names)} ${names.length === 1 ? 'was' : 'were'} left out.`;
  // Without the catalog we cannot tell which spare tools exist, so the ones past four are just named.
  useEffect(() => {
    if (catalog !== 'failed' || !spare.current?.length) return;
    const names = spare.current;
    spare.current = [];
    setNotices((n) => [...n, leftOut(names)]);
  }, [catalog]);

  const bySlug = useMemo(() => new Map((all ?? []).map((t) => [t.slug, t])), [all]);

  // Once the catalog is in, name any picked tool it no longer lists, then leave it out.
  useEffect(() => {
    if (!all) return;
    const gone = picked.filter((s) => !bySlug.has(s));
    const extra = spare.current ?? [];
    if (!gone.length && !extra.length) return;
    spare.current = [];
    const kept = picked.filter((s) => bySlug.has(s));
    const fill = extra.filter((s) => bySlug.has(s) && !kept.includes(s)).slice(0, MAX_TOOLS - kept.length);
    const rest = extra.filter((s) => !fill.includes(s));
    const next: string[] = [];
    if (gone.length) next.push(`${listNames(gone)} ${gone.length === 1 ? 'is' : 'are'} not in our catalog now, so ${gone.length === 1 ? 'it was' : 'they were'} left out of this comparison.`);
    if (rest.length) next.push(leftOut(rest));
    if (next.length) setNotices((n) => [...n, ...next]);
    if (gone.length || fill.length) setPicked([...kept, ...fill]);
  }, [all, bySlug, picked]);

  // Keep the address shareable, keeping any other parameter such as ?theme=.
  useEffect(() => {
    if (!ready) return;
    const next = `${window.location.pathname}${writeCompareAddress(window.location.search, picked, priorities)}${window.location.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(window.history.state, '', next);
  }, [picked, priorities, ready]);

  // Load each pick's details once. A pick the catalog does not list is not fetched.
  const requested = useRef(new Set<string>());
  const fetchDetail = useCallback((slug: string) => {
    requested.current.add(slug);
    fetch(`/data/tool/${slug}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((entry: ToolCompareEntry) => setDetails((d) => ({ ...d, [slug]: entry })))
      .catch(() => setDetails((d) => ({ ...d, [slug]: 'failed' })));
  }, []);
  useEffect(() => {
    // Without the catalog we cannot tell a typo from a tool, so only fetch once it is in (or has failed).
    if (catalog === 'loading') return;
    for (const slug of picked) if (!requested.current.has(slug) && (catalog === 'failed' || bySlug.has(slug))) fetchDetail(slug);
  }, [picked, catalog, bySlug, fetchDetail]);
  const retry = (slug: string) => {
    setDetails((d) => {
      const { [slug]: _, ...rest } = d;
      return rest;
    });
    fetchDetail(slug);
  };

  const search = useMemo(() => {
    if (!all) return () => [] as string[];
    const index = createIndex(all.map((t) => ({ id: t.slug, name: t.name, text: t.tagline, caps: t.capabilities.map((c) => capabilityLabels[c] ?? c).join(' ') })));
    const candidates = new Map(all.map((t) => [t.slug, { id: t.slug, name: t.name, capabilities: t.capabilities, weight: 0.5 + t.popularity / 100 }]));
    return (q: string) => rank(index, q, candidates, capabilityKeywords);
  }, [all, capabilityLabels, capabilityKeywords]);

  const matches = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    return search(q)
      .filter((slug) => !picked.includes(slug))
      .slice(0, 6)
      .map((slug) => bySlug.get(slug))
      .filter((t) => t !== undefined);
  }, [search, query, picked, bySlug]);

  // Before anything is typed, suggest the best-known rivals of the first pick: same main task.
  const suggestions = useMemo(() => {
    if (!all || picked.length === 0 || picked.length >= MAX_TOOLS) return [];
    const first = bySlug.get(picked[0]);
    if (!first) return [];
    return all.filter((t) => t.category === first.category && !picked.includes(t.slug) && t.capabilities[0] === first.capabilities[0]).slice(0, 5);
  }, [all, picked, bySlug]);

  const add = (slug: string) => {
    setPicked((p) => (p.includes(slug) || p.length >= MAX_TOOLS ? p : [...p, slug]));
    setQuery('');
    inputRef.current?.focus();
  };
  const remove = (slug: string) => {
    setPicked((p) => {
      const next = p.filter((s) => s !== slug);
      if (next.length < 2) setEditing(true);
      return next;
    });
  };
  const togglePriority = (key: RowKey) =>
    setPriorities((p) => (p.includes(key) ? p.filter((k) => k !== key) : p.length >= MAX_PRIORITIES ? p : [...p, key]));

  const nameOf = (slug: string) => {
    const d = details[slug];
    return shortName((d && d !== 'failed' ? d.name : bySlug.get(slug)?.name) ?? slug);
  };
  const loading = picked.filter((s) => details[s] === undefined);
  const failed = picked.filter((s) => details[s] === 'failed');
  const loaded = picked.map((s) => details[s]).filter((d): d is ToolCompareEntry => !!d && d !== 'failed');
  const full = picked.length >= MAX_TOOLS;

  // No verdict while any pick is still loading; a failed pick is passed on, so the engine refuses one.
  const view = useMemo(() => {
    if (picked.length < 2 || loading.length) return null;
    const picks: Pick[] = picked.map((s) => (details[s] === 'failed' ? { slug: s, failed: true } : (details[s] as ToolCompareEntry)));
    const model = compareTools(picks, { today: pageDate(), priorities });
    return compareView(model, { capability: (id) => capabilityLabels[id] ?? id, date: longDate, name: nameOf });
    // nameOf only reads details and bySlug, both listed.
  }, [picked, details, priorities, loading.length, capabilityLabels, bySlug]);

  const curatedPair = picked.length === 2 && curated.includes(pairSlug(picked[0], picked[1])) ? pairSlug(picked[0], picked[1]) : null;
  const title = picked.map(nameOf).join(' vs ');
  const shareUrl = typeof window === 'undefined' ? '' : `${window.location.origin}${window.location.pathname}${writeCompareAddress('', picked, priorities)}`;
  const context = loaded.map((t) => (t.trendPoints ? `${shortName(t.name)} ${t.trendPoints.toLocaleString('en')} points` : `${shortName(t.name)} not discussed`)).join(', ');

  return (
    <div>
      <div className="card cmp-noprint p-4 sm:p-5">
        <p id="compare-picked-label" className={editing ? 'text-sm font-semibold text-(--text-strong)' : 'sr-only'}>
          {picked.length === 0 ? 'Pick the tools to compare' : full ? `${MAX_TOOLS} tools picked, the most we compare at once` : picked.length === 1 ? 'Add at least one more tool' : `Comparing ${picked.length} tools (up to ${MAX_TOOLS})`}
        </p>

        {picked.length > 0 && (
          <ol className={`cmp-picks${editing ? ' mt-3' : ' is-compact'}`} aria-label="Picked tools">
            {picked.map((slug, i) => {
              const name = nameOf(slug);
              const d = details[slug];
              return (
                <li key={slug} className="cmp-chip">
                  <ToolAvatar slug={slug} name={name} logo={bySlug.get(slug)?.logo ?? (d && d !== 'failed' ? d.logo : false)} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-(--text-strong)">{name}</span>
                    {d === undefined && <span className="block text-xs muted">Loading…</span>}
                    {d === 'failed' && <span className="block text-xs text-(--status-fail)">Couldn’t load</span>}
                  </span>
                  {d === 'failed' && (
                    <button type="button" className="try-link text-xs" onClick={() => retry(slug)}>
                      Retry<span className="sr-only"> {name}</span>
                    </button>
                  )}
                  {editing && picked.length > 1 && (
                    <>
                      <button type="button" className="icon-btn cmp-chip-btn" aria-label={`Move ${name} left`} disabled={i === 0} onClick={() => setPicked((p) => move(p, i, -1))}>
                        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
                      </button>
                      <button type="button" className="icon-btn cmp-chip-btn" aria-label={`Move ${name} right`} disabled={i === picked.length - 1} onClick={() => setPicked((p) => move(p, i, 1))}>
                        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
                      </button>
                    </>
                  )}
                  {(editing || d === 'failed') && <button type="button" className="icon-btn cmp-chip-btn" aria-label={`Remove ${name}`} onClick={() => remove(slug)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>}
                </li>
              );
            })}
          </ol>
        )}

        {!editing && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              ref={editRef}
              type="button"
              className="btn-secondary"
              onClick={() => {
                setEditing(true);
                requestAnimationFrame(() => inputRef.current?.focus());
              }}
            >
              Edit<span className="sr-only">: add, remove, reorder or choose what matters</span>
            </button>
            {view && (
              <>
                <ShareButton url={shareUrl} title={`${title}: compared on AIToolVerse`} label="Share" />
                {(() => {
                  // Only the tools that loaded are saved, in the order shown; a tool no longer listed is left out.
                  const tools = picked.filter((s) => details[s] && details[s] !== 'failed');
                  const key = tools.join(',');
                  const earlier = saved.collections.compares.find((c) => c.tools.join(',') === key);
                  const state = !earlier ? 'new' : earlier.care.join(',') === priorities.join(',') ? 'saved' : 'changed';
                  return (
                    <CollectionSaveButton
                      field="compares"
                      state={state}
                      labels={{ new: 'Save comparison', changed: 'Update saved comparison', saved: 'Saved' }}
                      name={title}
                      disabled={!saved.ready || tools.length < 2}
                      save={() => saveComparison({ tools, care: priorities })}
                      remove={() => removeComparison(tools)}
                    />
                  );
                })()}
                <button type="button" className="btn-secondary" onClick={() => window.print()}>
                  Print or PDF
                </button>
              </>
            )}
            {priorities.length > 0 && <span className="w-full text-sm muted">Shown first: {priorities.map((k) => ROW_LABEL[k].toLowerCase()).join(', ')}</span>}
          </div>
        )}

        {editing && (
          <div id="compare-editor">
            {full ? (
              <p className="mt-3 text-sm muted">Remove a tool to add a different one.</p>
            ) : (
              <div className="relative mt-3">
                <label htmlFor="compare-search" className="sr-only">Add a tool</label>
                <input
                  ref={inputRef}
                  id="compare-search"
                  type="search"
                  value={query}
                  maxLength={100}
                  autoComplete="off"
                  disabled={catalog === 'loading'}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && matches[0]) {
                      e.preventDefault();
                      add(matches[0].slug);
                    }
                  }}
                  placeholder={catalog === 'ready' ? 'Type a tool name or a task' : catalog === 'failed' ? 'Search could not load' : 'Loading the catalog…'}
                  className="input py-2.5"
                  aria-describedby="compare-hint"
                />
                <p id="compare-hint" className="sr-only">Results appear below as you type. Press Enter to add the first one.</p>
                {query.trim() && catalog === 'ready' && (
                  <ul className="mt-2 divide-y divide-(--rule) rounded-lg border border-(--rule)" aria-label="Matching tools">
                    {matches.length === 0 && <li className="p-3 text-sm muted">No tool matches “{query.trim()}”.</li>}
                    {matches.map((t) => (
                      <li key={t.slug}>
                        <button type="button" onClick={() => add(t.slug)} className="flex w-full items-center gap-3 p-2.5 text-left hover:bg-(--paper-3) focus-visible:bg-(--paper-3)">
                          <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} size="sm" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-(--text-strong)">{t.name}</span>
                            <span className="block truncate text-xs muted">{t.tagline}</span>
                          </span>
                          <span className="text-xs font-semibold text-(--accent-ink)" aria-hidden="true">Add</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {catalog === 'failed' && (
              <p className="mt-3 flex flex-wrap items-center gap-3 text-sm" role="alert">
                <span>The tool list could not load, so search is off.</span>
                <button type="button" className="btn-secondary" onClick={loadCatalog}>Retry</button>
              </p>
            )}

            {!query.trim() && suggestions.length > 0 && (
              <p className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
                <span className="muted">Often compared:</span>
                {suggestions.map((t) => (
                  <button key={t.slug} type="button" className="try-link" onClick={() => add(t.slug)}>
                    + {shortName(t.name)}
                  </button>
                ))}
              </p>
            )}

            {picked.length === 0 && examples.length > 0 && (
              <p className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                <span className="muted">Or start from:</span>
                {examples.map((ex) => (
                  <button key={ex.label} type="button" className="try-link" onClick={() => setPicked(ex.slugs.slice(0, MAX_TOOLS))}>
                    {ex.label}
                  </button>
                ))}
              </p>
            )}

            {picked.length >= 2 && (
              <fieldset className="mt-4">
                <legend className="text-sm font-semibold text-(--text-strong)">What matters most? <span className="font-normal muted">Up to {MAX_PRIORITIES}, shown first</span></legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {PRIORITY_KEYS.map((k) => (
                    <label key={k} className="cmp-care">
                      <input type="checkbox" checked={priorities.includes(k)} disabled={!priorities.includes(k) && priorities.length >= MAX_PRIORITIES} onChange={() => togglePriority(k)} />
                      {ROW_LABEL[k]}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {picked.length >= 2 && (
              <button
                type="button"
                className="btn-primary mt-4"
                onClick={() => {
                  setEditing(false);
                  requestAnimationFrame(() => editRef.current?.focus());
                }}
              >
                Done
              </button>
            )}
          </div>
        )}
      </div>

      {notices.length > 0 && (
        <div className="mt-4 space-y-1 text-sm muted" role="status">
          {notices.map((n) => (
            <p key={n}>{n}</p>
          ))}
        </div>
      )}

      {picked.length >= 2 && loading.length > 0 && (
        <p className="mt-6 text-sm muted" role="status">
          Loading {listNames(loading.map(nameOf))}…
        </p>
      )}

      {view && (
        <div className="mt-6">
          {curatedPair && (
            <p className="cmp-noprint">
              <a href={`/compare/${curatedPair}/`} className="try-link text-sm">
                There is a ready-made page for {title}
              </a>
            </p>
          )}
          {failed.length > 0 && (
            <p className="mt-4 text-sm" role="alert">
              {listNames(failed.map(nameOf))} could not load. Retry above, or remove {failed.length === 1 ? 'it' : 'them'} to see the verdict.
            </p>
          )}
          <h2 className="sr-only">{title}</h2>
          <div className="mt-4">
            <CompareView view={view} tools={loaded} date={longDate} id="custom" diffOnly={diffOnly} onDiffOnly={setDiffOnly} />
          </div>
          {context && (
            <p className="mt-10 text-xs muted">
              {trendLabel}: {context}. Shown for context; it is not part of the verdict. Prices and facts link to the official page we checked. Tools change, so confirm before you pay.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
