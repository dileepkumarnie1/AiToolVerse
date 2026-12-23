import { useEffect, useMemo, useState } from 'react';
import taxonomy from '../data/taxonomy.json';
import ToolAvatar from './ToolAvatar';
import ShareButton from './ShareButton';
import { stackPath } from '../lib/stackLink';
import { describePlan, formatPrice, pageDate } from '../lib/offer';
import { shortName } from '../lib/labels';
import type { StackTool } from '../lib/costs';
import {
  cheaperCandidates,
  cheaperOption,
  choosablePlans,
  listNames,
  MAX_SEATS,
  planKey,
  readPrivate,
  renewalsSoon,
  summarize,
  type CheaperOption,
  type PrivateDetail,
  type PrivateDetails,
} from '../lib/stackView';
import { readStackPrivate, setStackTool, writeStackPrivate, type CollectionSave } from '../lib/userData';
import type { ToolCompareEntry, ToolIndexEntry } from '../lib/types';

const capLabel = new Map(taxonomy.capabilities.map((c) => [c.id, c.label]));
const label = (id: string) => capLabel.get(id) ?? id;
const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR'];
const digits = (currency: string) => new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
const shortDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

type Loaded = Record<string, ToolCompareEntry | 'failed'>;
const asStackTool = (t: ToolCompareEntry): StackTool => ({ slug: t.slug, capabilities: t.capabilities, pricing: t.pricing, offer: t.offer, openSource: t.openSource });
const load = (slug: string) => fetch(`/data/tool/${slug}.json`).then((r) => (r.ok ? (r.json() as Promise<ToolCompareEntry>) : Promise.reject(new Error(String(r.status)))));

interface Props {
  stack: string[];
  index: ToolIndexEntry[];
  /** The signed-in account's id, or null for a guest: private details are kept per person in this browser. */
  uid: string | null;
  onChange: (job: Promise<CollectionSave>) => void;
}

/**
 * U08b: what the visitor's stack costs. The plan, seats, what they really pay and when the plan started stay in
 * this browser only (stackView.ts); the totals never add currencies together and never count a missing price as free.
 */
export default function StackPanel({ stack, index, uid, onChange }: Props) {
  const today = pageDate();
  const [loaded, setLoaded] = useState<Loaded>({});
  const [details, setDetails] = useState<PrivateDetails>({});
  const [kept, setKept] = useState(true);
  const [view, setView] = useState<'month' | 'year'>('month');
  const [cheaper, setCheaper] = useState<Record<string, CheaperOption | null> | 'loading' | null>(null);
  // Sharing (U08c): a preview of the public tool names first; only the ticked ones go in the link.
  const [sharing, setSharing] = useState<string[] | null>(null);

  useEffect(() => setDetails(readPrivate(readStackPrivate(uid), stack)), [uid, stack]);
  useEffect(() => {
    for (const slug of stack)
      if (!(slug in loaded))
        load(slug)
          .then((t) => setLoaded((l) => ({ ...l, [slug]: t })))
          .catch(() => setLoaded((l) => ({ ...l, [slug]: 'failed' })));
  }, [stack]); // eslint-disable-line react-hooks/exhaustive-deps

  const tools = useMemo(() => new Map(Object.values(loaded).flatMap((t) => (t === 'failed' ? [] : [[t.slug, asStackTool(t)] as const]))), [loaded]);
  const waiting = stack.filter((s) => !(s in loaded));
  const failed = stack.filter((s) => loaded[s] === 'failed' && index.some((t) => t.slug === s));
  const summary = useMemo(() => summarize(stack, tools, details, today), [stack, tools, details, today]);
  const renewals = useMemo(() => renewalsSoon(summary.lines, details, today), [summary, details, today]);
  const nameOf = (slug: string) => index.find((t) => t.slug === slug)?.name ?? slug;

  const edit = (slug: string, change: Partial<PrivateDetail> | null) => {
    const next = { ...details };
    const merged = { ...next[slug], ...change };
    if (change === null) delete next[slug];
    else next[slug] = Object.fromEntries(Object.entries(merged).filter(([, v]) => v !== undefined)) as PrivateDetail;
    setDetails(next);
    setKept(writeStackPrivate(uid, next as Record<string, unknown>));
    setCheaper(null);
  };

  const findCheaper = async () => {
    setCheaper('loading');
    const found: Record<string, CheaperOption | null> = {};
    for (const line of summary.lines) {
      const current = tools.get(line.slug);
      if (!current) continue;
      const slugs = cheaperCandidates(line, current, index, today);
      const candidates = (await Promise.all(slugs.map((s) => load(s).catch(() => null)))).filter((t): t is ToolCompareEntry => t !== null).map(asStackTool);
      found[line.slug] = cheaperOption(line, current, candidates, today, details[line.slug]?.seats ?? 1);
    }
    setCheaper(found);
  };

  const per = view === 'month' ? 'a month' : 'a year';
  const amountOf = (t: (typeof summary.totals.byCurrency)[number]) => Math.round(view === 'month' ? t.yearly / 12 : t.yearly);
  const counted = summary.lines.length - summary.missing['choose-plan'].length - summary.missing['no-price'].length - summary.missing.usage.length;
  const comparable = summary.lines.some((l) => l.plan && !l.own && !l.plan.region && l.charge.kind === 'recurring');

  return (
    <div className="stack-panel">
      <div className="card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-(--text-strong)">What your stack costs</p>
          <div className="flex gap-1" role="group" aria-label="Show costs">
            {(['month', 'year'] as const).map((v) => (
              <button key={v} type="button" className="chip" aria-pressed={view === v} onClick={() => setView(v)}>
                {v === 'month' ? 'Monthly' : 'Yearly'}
              </button>
            ))}
          </div>
        </div>
        {waiting.length > 0 ? (
          <p className="mt-3 text-sm muted">Loading prices…</p>
        ) : (
          <div className="mt-3 text-sm" aria-live="polite">
            {summary.totals.byCurrency.length === 0 ? (
              <p className="muted">{counted > 0 ? 'Free to use, at the plans you chose.' : 'Choose a plan for each tool below to see a total.'}</p>
            ) : (
              <p className="stack-total">
                {summary.totals.byCurrency.map((t, i) => (
                  <span key={t.currency}>
                    {i > 0 && <span className="muted"> and </span>}
                    <strong className="text-2xl text-(--text-strong)">{formatPrice(amountOf(t), t.currency)}</strong>
                  </span>
                ))}{' '}
                <span className="muted">{per}</span>
              </p>
            )}
            {summary.totals.byCurrency.length > 1 && <p className="mt-1 text-xs muted">Currencies are kept apart, never converted.</p>}
            {summary.totals.byCurrency.some((t) => t.once > 0) && (
              <p className="mt-1 text-xs muted">
                Plus one-time: {summary.totals.byCurrency.filter((t) => t.once > 0).map((t) => formatPrice(t.once, t.currency)).join(' and ')}.
              </p>
            )}
            <ul className="mt-2 space-y-1 text-xs muted">
              {summary.totals.free > 0 && <li>{summary.totals.free} free at the plan you use.</li>}
              {summary.missing['choose-plan'].length > 0 && <li>Not counted until you choose a plan: {summary.missing['choose-plan'].map(nameOf).join(', ')}.</li>}
              {summary.missing['no-price'].length > 0 && <li>Not counted, no current checked price: {summary.missing['no-price'].map(nameOf).join(', ')}.</li>}
              {summary.missing.usage.length > 0 && <li>Priced by use, so not in the total: {summary.missing.usage.map(nameOf).join(', ')}.</li>}
              {failed.length > 0 && <li>Could not load prices for {failed.map(nameOf).join(', ')}. Reload to try again.</li>}
            </ul>
          </div>
        )}

        {renewals.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-(--text-strong)">Renews in the next 30 days</p>
            <ul className="mt-1 space-y-1 text-sm">
              {renewals.map((r) => (
                <li key={r.slug}>
                  {nameOf(r.slug)}: {shortDate(r.on)}, {formatPrice(r.amount, r.currency)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {summary.overlaps.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-semibold text-(--text-strong)">Doing the same job</p>
            <ul className="mt-1 space-y-1 text-sm">
              {summary.overlaps.slice(0, 5).map((o) => (
                <li key={o.capability}>
                  {listNames(o.slugs.map(nameOf))} are {o.slugs.length === 2 ? 'both' : 'all'} listed as {label(o.capability)}.{' '}
                  <span className="muted">Worth a look; it does not mean you can drop one.</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {comparable && cheaper === null && (
            <button type="button" className="btn-secondary" onClick={() => void findCheaper()}>
              Look for cheaper options
            </button>
          )}
          {cheaper === 'loading' && <p className="text-sm muted">Checking prices…</p>}
          {cheaper && cheaper !== 'loading' && !Object.values(cheaper).some(Boolean) && (
            <p className="text-sm muted">No cheaper tool with a checked price for the same main job and currency.</p>
          )}
        </div>
        <p className="mt-3 text-xs muted">
          Plans, seats, what you pay and start dates stay in this browser only. They are not saved to your account or shared.
          {!kept && ' Your browser is not keeping data, so they last only while this page is open.'}
        </p>
        {sharing === null ? (
          <button type="button" className="btn-secondary mt-3" onClick={() => setSharing(stack.filter((s) => index.some((t) => t.slug === s)))}>
            Share my stack
          </button>
        ) : (
          <div className="mt-4 grid gap-3 border-t border-(--rule) pt-4" role="group" aria-labelledby="share-stack-title">
            <h3 id="share-stack-title" className="text-sm font-semibold text-(--text-strong)">
              Share my stack: check what the link shows
            </h3>
            <p className="text-sm muted">
              The link lists only the tool names you tick. Never plans, prices, seats, dates or anything about your account.
            </p>
            <div className="share-picks">
              {stack
                .filter((s) => index.some((t) => t.slug === s))
                .map((slug) => (
                  <label key={slug}>
                    <input
                      type="checkbox"
                      checked={sharing.includes(slug)}
                      onChange={(e) => setSharing((list) => (list ? (e.target.checked ? stack.filter((s) => s === slug || list.includes(s)) : list.filter((s) => s !== slug)) : list))}
                    />
                    {nameOf(slug)}
                  </label>
                ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {sharing.length > 0 ? (
                <ShareButton url={stackPath(sharing)} title="My AI stack on AIToolVerse" label={`Share ${sharing.length} ${sharing.length === 1 ? 'tool' : 'tools'}`} className="btn-primary" />
              ) : (
                <p className="text-sm muted">Tick at least one tool to make a link.</p>
              )}
              <button type="button" className="btn-secondary" onClick={() => setSharing(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <ul className="mt-3 grid gap-3">
        {stack.map((slug) => {
          const entry = loaded[slug];
          const tool = index.find((t) => t.slug === slug);
          const line = summary.lines.find((l) => l.slug === slug);
          const plans = choosablePlans(entry && entry !== 'failed' ? entry.offer : undefined, today);
          const d = details[slug] ?? {};
          const option = cheaper && cheaper !== 'loading' ? cheaper[slug] : null;
          const name = tool?.name ?? slug;
          const currency = d.actual?.currency ?? line?.plan?.currency ?? 'USD';
          return (
            <li key={slug} className="card p-4" data-stack-item={slug}>
              <div className="flex items-center gap-3">
                {tool && <ToolAvatar slug={slug} name={tool.name} logo={tool.logo} />}
                <span className="min-w-0 flex-1">
                  {tool ? (
                    <a href={`/tools/${slug}/`} className="block truncate text-sm font-semibold text-(--text-strong) hover:underline">
                      {shortName(tool.name)}
                    </a>
                  ) : (
                    <span className="block truncate text-sm font-semibold text-(--text-strong)">{name}</span>
                  )}
                  <span className="block truncate text-xs muted">{tool ? label(tool.capabilities[0]) : 'No longer listed'}</span>
                </span>
                <button
                  type="button"
                  className="text-sm muted hover:underline"
                  onClick={() => {
                    edit(slug, null);
                    onChange(setStackTool(slug, false));
                  }}
                >
                  Remove<span className="sr-only"> {name}</span>
                </button>
              </div>

              {tool && (
                <div className="stack-fields mt-3">
                  {plans.length > 0 && !d.actual && (
                    <label className="stack-field">
                      <span>Plan</span>
                      <select value={d.plan ?? ''} onChange={(e) => edit(slug, { plan: e.target.value || undefined })}>
                        <option value="">Choose your plan</option>
                        {plans.map((p) => (
                          <option key={planKey(p)} value={planKey(p)}>
                            {describePlan(p)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {line?.plan && line.plan.unit === 'person' && !d.actual && (
                    <label className="stack-field stack-field-short">
                      <span>Seats</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={MAX_SEATS}
                        value={d.seats ?? 1}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          edit(slug, { seats: Number.isInteger(n) && n >= 1 && n <= MAX_SEATS ? n : undefined });
                        }}
                      />
                    </label>
                  )}
                  <details className="stack-own" open={Boolean(d.actual || d.startedOn) || undefined}>
                    <summary className="cursor-pointer text-xs font-semibold text-(--accent-ink)">What I really pay, and when it started</summary>
                    <div className="stack-fields mt-2">
                      <label className="stack-field stack-field-short">
                        <span>Amount</span>
                        <input
                          type="number"
                          inputMode="decimal"
                          min={0}
                          step="any"
                          value={d.actual ? d.actual.amount / 10 ** digits(d.actual.currency) : ''}
                          onChange={(e) => {
                            const v = e.target.value === '' ? NaN : Number(e.target.value);
                            const amount = Math.round(v * 10 ** digits(currency));
                            edit(slug, {
                              actual: Number.isFinite(v) && v >= 0 && amount <= 1_000_000_000 ? { amount, currency, period: d.actual?.period ?? 'month' } : undefined,
                            });
                          }}
                        />
                      </label>
                      <label className="stack-field stack-field-short">
                        <span>Currency</span>
                        <select
                          value={currency}
                          onChange={(e) => d.actual && edit(slug, { actual: { ...d.actual, currency: e.target.value } })}
                          disabled={!d.actual}
                        >
                          {[...new Set([currency, ...CURRENCIES])].map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                      <label className="stack-field stack-field-short">
                        <span>Every</span>
                        <select
                          value={d.actual?.period ?? 'month'}
                          onChange={(e) => d.actual && edit(slug, { actual: { ...d.actual, period: e.target.value as 'month' | 'year' } })}
                          disabled={!d.actual}
                        >
                          <option value="month">month</option>
                          <option value="year">year</option>
                        </select>
                      </label>
                      <label className="stack-field">
                        <span>Started on</span>
                        <input type="date" max={today} value={d.startedOn ?? ''} onChange={(e) => edit(slug, { startedOn: e.target.value || undefined })} />
                      </label>
                    </div>
                    {d.actual && <p className="mt-2 text-xs muted">Your own figure replaces the listed price in your totals.</p>}
                  </details>
                </div>
              )}

              {option && (
                <p className="stack-cheaper mt-3 text-sm">
                  Could cost up to {formatPrice(option.yearly, option.currency)} less a year with {nameOf(option.slug)} ({describePlan(option.plan)}), if it does what you use{' '}
                  {shortName(name)} for.{' '}
                  <a href={`/compare/custom/?tools=${slug},${option.slug}`} className="font-semibold text-(--accent-ink) hover:underline">
                    Compare them
                  </a>
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
