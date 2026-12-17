import { useEffect, useMemo, useRef, useState } from 'react';
import { createIndex, rank, type CapabilityKeywords } from '../lib/search';
import { SKILL_LABEL, longDate, midSentence, shortName } from '../lib/labels';
import { priceText, priceView } from '../lib/priceView';
import { today } from '../lib/offer';
import type { ToolCompareEntry, ToolIndexEntry } from '../lib/types';
import ShareButton from './ShareButton';
import ToolAvatar from './ToolAvatar';

interface Props {
  capabilityLabels: Record<string, string>;
  capabilityKeywords: CapabilityKeywords[];
  /** Slugs of the hand-written comparison pages ("a-vs-b"), to link to them when a pair is picked. */
  curated: string[];
  /** Label for the trend row, e.g. "Hacker News, last 30 days". */
  trendLabel: string;
  /** Ready-made starting points shown before anything is picked. */
  examples: { label: string; slugs: string[] }[];
}

const MAX = 4;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PRICE_RANK = { free: 0, freemium: 1, paid: 2 };
const SKILL_RANK = { beginner: 0, intermediate: 1, advanced: 2 };

/** Slugs from ?tools=a,b,c: well-formed and unique. Cut to four once unknown slugs are dropped. */
const slugsFromUrl = () => {
  const raw = new URLSearchParams(window.location.search).get('tools') ?? '';
  return [...new Set(raw.split(',').map((s) => s.trim().toLowerCase()).filter((s) => SLUG.test(s) && s.length <= 60))].slice(0, 8);
};

const pairSlug = (a: string, b: string) => [a, b].sort().join('-vs-');

export default function CompareBuilder({ capabilityLabels, capabilityKeywords, curated, trendLabel, examples }: Props) {
  const [all, setAll] = useState<ToolIndexEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [details, setDetails] = useState<Record<string, ToolCompareEntry>>({});
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPicked(slugsFromUrl());
    setReady(true);
    fetch('/data/tools.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: ToolIndexEntry[]) => setAll(data))
      .catch(() => setFailed(true));
  }, []);

  const bySlug = useMemo(() => new Map((all ?? []).map((t) => [t.slug, t])), [all]);

  // Once the catalog is loaded, drop slugs from the link that are not tools (a typo or a removed tool).
  useEffect(() => {
    if (all) setPicked((p) => p.filter((s) => bySlug.has(s)).slice(0, MAX));
  }, [all, bySlug]);

  // Keep the address shareable: /compare/custom/?tools=a,b,c
  useEffect(() => {
    if (!ready) return;
    // Slugs are [a-z0-9-] only, so the list can go in the address as is, with readable commas.
    window.history.replaceState(null, '', `${window.location.pathname}${picked.length ? `?tools=${picked.join(',')}` : ''}`);
  }, [picked, ready]);

  // Fetch the details of each picked tool once, after the catalog confirms it exists.
  const requested = useRef(new Set<string>());
  useEffect(() => {
    if (!all) return;
    for (const slug of picked) {
      if (requested.current.has(slug) || !bySlug.has(slug)) continue;
      requested.current.add(slug);
      fetch(`/data/tool/${slug}.json`)
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((entry: ToolCompareEntry) => setDetails((d) => ({ ...d, [slug]: entry })))
        .catch(() => {
          requested.current.delete(slug);
          setFailed(true);
        });
    }
  }, [picked, all, bySlug]);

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

  // Before anything is typed, suggest the best-known rivals of what is already picked: same main task.
  const suggestions = useMemo(() => {
    if (!all || picked.length === 0 || picked.length >= MAX) return [];
    const first = bySlug.get(picked[0]);
    if (!first) return [];
    return all.filter((t) => t.category === first.category && !picked.includes(t.slug) && t.capabilities[0] === first.capabilities[0]).slice(0, 5);
  }, [all, picked, bySlug]);

  const add = (slug: string) => {
    setPicked((p) => (p.includes(slug) || p.length >= MAX ? p : [...p, slug]));
    setQuery('');
    inputRef.current?.focus();
  };
  const remove = (slug: string) => setPicked((p) => p.filter((s) => s !== slug));

  const chosen = picked.map((s) => details[s]).filter((t) => t !== undefined);
  const loading = chosen.length < picked.length && !failed;
  const full = picked.length >= MAX;
  const label = (id: string) => capabilityLabels[id] ?? id;

  return (
    <div>
      <div className="card p-4 sm:p-5">
        <label htmlFor="compare-search" className="text-sm font-semibold text-(--text-strong)">
          {picked.length === 0 ? 'Pick the tools to compare' : full ? `${MAX} tools picked, the most we compare at once` : `Add ${picked.length === 1 ? 'at least one more tool' : 'another tool'} (up to ${MAX})`}
        </label>

        {picked.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Picked tools">
            {picked.map((slug) => {
              const t = bySlug.get(slug) ?? details[slug];
              const name = t ? shortName(t.name) : slug;
              return (
                <li key={slug} className="flex items-center gap-2 rounded-lg border border-(--rule-strong) py-1 pr-1 pl-1.5">
                  <ToolAvatar slug={slug} name={name} logo={t?.logo} size="sm" />
                  <span className="text-sm font-medium text-(--text-strong)">{name}</span>
                  <button type="button" className="icon-btn h-7 w-7 border-0" aria-label={`Remove ${name}`} onClick={() => remove(slug)}>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {!full && (
          <div className="relative mt-3">
            <input
              ref={inputRef}
              id="compare-search"
              type="search"
              value={query}
              maxLength={100}
              autoComplete="off"
              disabled={!all && !failed}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matches[0]) {
                  e.preventDefault();
                  add(matches[0].slug);
                }
              }}
              placeholder={all ? 'Type a tool name or a task' : 'Loading the catalog…'}
              className="input py-2.5"
              aria-describedby="compare-hint"
            />
            <p id="compare-hint" className="sr-only">Results appear below as you type. Press Enter to add the first one.</p>
            {query.trim() && (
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
              <button key={ex.label} type="button" className="try-link" onClick={() => setPicked(ex.slugs.slice(0, MAX))}>
                {ex.label}
              </button>
            ))}
          </p>
        )}
      </div>

      {failed && <p className="mt-4 text-sm muted" role="status">Some tool details could not be loaded. Check your connection and reload the page.</p>}
      {loading && picked.length >= 2 && <p className="mt-6 text-sm muted" role="status">Loading the comparison…</p>}
      {!loading && chosen.length >= 2 && <Comparison tools={chosen} label={label} curated={curated} trendLabel={trendLabel} />}
    </div>
  );
}

function Comparison({ tools, label, curated, trendLabel }: { tools: ToolCompareEntry[]; label: (id: string) => string; curated: string[]; trendLabel: string }) {
  const names = tools.map((t) => shortName(t.name));
  const others = (t: ToolCompareEntry) => tools.filter((o) => o !== t);
  const shared = tools[0].capabilities.filter((c) => tools.every((t) => t.capabilities.includes(c)));
  const unique = (t: ToolCompareEntry) => t.capabilities.filter((c) => others(t).every((o) => !o.capabilities.includes(c)));
  const two = tools.length === 2;

  // Reasons to pick a tool over all the others; every line comes from the data in the table.
  const reasons = (t: ToolCompareEntry) => {
    const rest = others(t);
    const list: string[] = [];
    if (rest.every((o) => PRICE_RANK[t.pricing] < PRICE_RANK[o.pricing])) list.push(t.pricing === 'free' ? 'You want a tool that is free to use.' : 'You want to start on a free plan.');
    if (rest.every((o) => SKILL_RANK[t.skillLevel] < SKILL_RANK[o.skillLevel])) list.push(`You want the easiest of the ${two ? 'two' : 'group'} to start with.`);
    if (t.openSource && rest.every((o) => !o.openSource)) list.push('You prefer open-source software.');
    for (const c of unique(t).slice(0, 2)) list.push(`You also need ${midSentence(label(c))}.`);
    if (t.pipelines > 0 && rest.every((o) => t.pipelines > o.pipelines)) list.push(`You want a ready-made path: it is used in ${t.pipelines} of our pipelines.`);
    return list;
  };
  const allReasons = tools.map(reasons);

  const rows = [
    { label: 'Pricing', values: tools.map((t) => priceText(priceView(t, today()), longDate)) },
    { label: 'Level', values: tools.map((t) => SKILL_LABEL[t.skillLevel]) },
    { label: 'Open source', values: tools.map((t) => (t.openSource ? 'Yes' : 'No')) },
    { label: 'Main task', values: tools.map((t) => label(t.capabilities[0])) },
    { label: 'Used in our pipelines', values: tools.map((t) => String(t.pipelines)) },
    { label: trendLabel, values: tools.map((t) => (t.trendPoints ? `${t.trendPoints.toLocaleString('en')} points` : 'Not discussed')) },
  ].filter((row) => row.label !== 'Used in our pipelines' || row.values.some((v) => v !== '0'));

  const taskGroups = [
    { title: two ? 'Both' : `All ${tools.length}`, caps: shared },
    ...tools.map((t, i) => ({ title: `Only ${names[i]}`, caps: unique(t) })),
  ].filter((g) => g.caps.length > 0);

  const pairs: { slug: string; text: string }[] = [];
  for (let i = 0; i < tools.length; i++)
    for (let j = i + 1; j < tools.length; j++) {
      const slug = pairSlug(tools[i].slug, tools[j].slug);
      if (curated.includes(slug)) pairs.push({ slug, text: `${names[i]} vs ${names[j]}` });
    }

  const cols = tools.length === 2 ? 'md:grid-cols-2' : tools.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4';
  const title = names.join(' vs ');

  return (
    <article className="mt-10" aria-labelledby="custom-title">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-(--rule) pb-6">
        <h2 id="custom-title" className="heading-lg">{title}</h2>
        <ShareButton url={`${window.location.origin}/compare/custom/?tools=${tools.map((t) => t.slug).join(',')}`} title={`${title}: compared on AIToolVerse`} label="Share this comparison" />
      </div>

      {pairs.length > 0 && (
        <p className="mt-4 text-sm">
          <span className="muted">We have a full write-up for </span>
          {pairs.map((p, i) => (
            <span key={p.slug}>
              {i > 0 && ', '}
              <a href={`/compare/${p.slug}/`} className="try-link">{p.text}</a>
            </span>
          ))}
          .
        </p>
      )}

      <div className={`mt-6 grid gap-6 ${cols}`}>
        {tools.map((t, i) => (
          <div key={t.slug} className="flex gap-3">
            <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} />
            <p className="text-sm text-(--text)">
              <a href={`/tools/${t.slug}/`} className="font-semibold text-(--text-strong) hover:underline">{names[i]}.</a> {t.tagline}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-12" aria-labelledby="custom-glance">
        <h3 id="custom-glance" className="font-display text-3xl text-(--text-strong)">At a glance</h3>
        <div className="mt-5 overflow-x-auto border-y border-(--rule)">
          <table className={`w-full text-left text-sm ${tools.length > 2 ? 'min-w-[40rem]' : 'min-w-[30rem]'}`}>
            <thead>
              <tr className="border-b border-ink-200/70 dark:border-white/10">
                <td className="p-4"></td>
                {names.map((n) => (
                  <th key={n} scope="col" className="p-4 font-semibold text-ink-950 dark:text-white">{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-ink-200/70 last:border-0 dark:border-white/10">
                  <th scope="row" className="p-4 font-medium muted">{row.label}</th>
                  {row.values.map((v, i) => (
                    <td key={tools[i].slug} className="p-4 text-ink-800 dark:text-ink-100">{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {taskGroups.length > 0 && (
        <section className="mt-12" aria-labelledby="custom-tasks">
          <h3 id="custom-tasks" className="font-display text-3xl text-(--text-strong)">What each one does</h3>
          <div className={`mt-5 grid gap-8 ${taskGroups.length >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : taskGroups.length === 3 ? 'md:grid-cols-3' : taskGroups.length === 2 ? 'md:grid-cols-2' : ''}`}>
            {taskGroups.map((g) => (
              <div key={g.title} className="rule-top pt-4">
                <h4 className="text-sm font-semibold text-(--text-strong)">{g.title}</h4>
                <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {g.caps.map((c) => (
                    <a key={c} href={`/best/${c}/`} className="try-link">{label(c)}</a>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12" aria-labelledby="custom-choose">
        <h3 id="custom-choose" className="font-display text-3xl text-(--text-strong)">Which should you choose?</h3>
        {allReasons.every((r) => r.length === 0) ? (
          <p className="mt-3 max-w-2xl muted">On price, level and tasks these are listed alike. The pros and cons below are the best guide.</p>
        ) : (
          <div className={`mt-5 grid gap-10 ${cols}`}>
            {tools.map((t, i) => (
              <div key={t.slug} className="rule-top pt-5">
                <h4 className="font-semibold text-(--text-strong)">Choose {names[i]} if</h4>
                {allReasons[i].length > 0 ? (
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ink-700 dark:text-ink-200">
                    {allReasons[i].map((r) => <li key={r}>{r}</li>)}
                  </ul>
                ) : (
                  <p className="mt-3 text-sm muted">Its strengths below match what you need.</p>
                )}
                <a href={`/tools/${t.slug}/`} className="btn-secondary mt-5">See {names[i]}</a>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-12" aria-labelledby="custom-proscons">
        <h3 id="custom-proscons" className="font-display text-3xl text-(--text-strong)">Pros and cons</h3>
        <div className={`mt-5 grid gap-10 ${cols}`}>
          {tools.map((t, i) => (
            <div key={t.slug} className="rule-top pt-5">
              <h4 className="font-semibold text-(--text-strong)">{names[i]}</h4>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-700 dark:text-ink-200">
                {t.pros.map((p) => (
                  <li key={`p${p}`} className="flex gap-2"><span className="muted" aria-hidden="true">+</span><span><span className="sr-only">Pro: </span>{p}</span></li>
                ))}
                {t.cons.map((c) => (
                  <li key={`c${c}`} className="flex gap-2"><span className="muted" aria-hidden="true">−</span><span><span className="sr-only">Con: </span>{c}</span></li>
                ))}
                {t.pros.length + t.cons.length === 0 && <li className="muted">We have not listed pros and cons for this tool yet.</li>}
              </ul>
              {t.alternatives && <a href={`/alternatives/${t.slug}/`} className="mt-4 inline-block text-sm font-semibold text-(--accent-ink) hover:underline">{names[i]} alternatives</a>}
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs muted">Based on our catalog listings. Tools change; check each site for current pricing and features. We are not affiliated with any of them.</p>
      </section>
    </article>
  );
}
