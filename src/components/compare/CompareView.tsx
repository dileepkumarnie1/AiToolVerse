// U06: the one comparison layout. Curated pairs render it at build time with no JavaScript; the custom
// builder renders the same component in its island. All wording comes from src/lib/compareView.ts.
// - Desktop: a table with scoped headings and sticky tool names.
// - Phones: each criterion is a heading, then one labelled value per tool, so four tools fit at 320px
//   without sideways scrolling.
// - "Differences only" hides same and unchecked rows; without JavaScript the toggle is hidden and every row shows.
import type { CompareView as View, RowView, Source } from '../../lib/compareView';
import { shortName } from '../../lib/labels';
import type { ToolCompareEntry } from '../../lib/types';
import ToolAvatar from '../ToolAvatar';

interface Props {
  view: View;
  tools: ToolCompareEntry[];
  /** ISO date to a long date. */
  date: (iso: string) => string;
  /** Prefix for element ids, so two views could share a page. */
  id?: string;
  /** Controlled "Differences only" (the builder). Without it, a page script toggles it (curated pairs). */
  diffOnly?: boolean;
  onDiffOnly?: (on: boolean) => void;
}

function SourceLink({ source, date }: { source: Source; date: (iso: string) => string }) {
  return (
    <a className="cmp-src" href={source.href} target="_blank" rel="noopener noreferrer nofollow">
      {source.current ? `Checked ${date(source.checked)}` : `Checked ${date(source.checked)}, out of date`}
      <span className="sr-only"> (opens the official source)</span>
    </a>
  );
}

function Row({ row, tools, date }: { row: RowView; tools: ToolCompareEntry[]; date: (iso: string) => string }) {
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  return (
    <tr data-status={row.status}>
      <th scope="row">
        <span className="cmp-label">{row.label}</span>
        <span className={`cmp-status cmp-status-${row.status}`}>{row.statusLabel}</span>
      </th>
      {row.cells.map((c) => {
        const t = bySlug.get(c.slug);
        return (
          <td key={c.slug} data-unknown={c.unknown ? '' : undefined}>
            {t && (
              <span className="cmp-who" aria-hidden="true">
                <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} size="sm" />
                {shortName(t.name)}
              </span>
            )}
            <span className="cmp-val">
              <span className="cmp-text">{c.text}</span>
              {c.best && <span className="cmp-best">Best here</span>}
              {c.note && <span className="cmp-note">{c.note}</span>}
              {c.source && <SourceLink source={c.source} date={date} />}
            </span>
          </td>
        );
      })}
    </tr>
  );
}

export default function CompareView({ view, tools, date, id = 'cmp', diffOnly, onDiffOnly }: Props) {
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const name = (slug: string) => shortName(bySlug.get(slug)?.name ?? slug);
  const diffRows = view.rows.filter((r) => r.status === 'different' || r.status === 'partial').length;
  const hidden = [view.sameCount ? `${view.sameCount} the same` : '', view.uncheckedCount ? `${view.uncheckedCount} not checked for any tool` : ''].filter(Boolean).join(' and ');
  const shown = view.tools.map((v) => bySlug.get(v.slug)).filter((t): t is ToolCompareEntry => !!t);

  return (
    <div className="cmp" data-cmp="" data-count={shown.length} data-diff-only={diffOnly ? '' : undefined}>
      <section className="cmp-verdict" aria-labelledby={`${id}-verdict`}>
        <h2 id={`${id}-verdict`} className="cmp-kicker">Short answer</h2>
        <p className="cmp-headline">{view.headline}</p>
        {view.tradeoff && <p className="cmp-tradeoff">{view.tradeoff}</p>}
        {view.more && <p className="cmp-more">{view.more}</p>}
        {view.lastChecked && <p className="cmp-checked">Last checked {date(view.lastChecked)}</p>}
      </section>

      {view.hasVerdict && (
        <section className="mt-10" aria-labelledby={`${id}-choose`}>
          <h2 id={`${id}-choose`} className="heading-lg">Which should you choose?</h2>
          <div className="cmp-choose mt-5">
            {view.tools.map((v) => {
              const t = bySlug.get(v.slug);
              if (!t) return null;
              return (
                <div key={v.slug} className="card cmp-pick">
                  <h3 className="flex items-center gap-3 font-semibold text-(--text-strong)">
                    <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} size="sm" />
                    <span>Choose {name(v.slug)} if</span>
                  </h3>
                  {v.choose.length > 0 ? (
                    <ul className="cmp-reasons">
                      {v.choose.map((r) => (
                        <li key={r.text}>
                          {r.text}
                          {r.listingOnly && <span className="cmp-note">Only it is listed for this here. The others may still do it.</span>}
                          {r.source && <SourceLink source={r.source} date={date} />}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-sm muted">Nothing we have checked sets it apart. See its pros and cons below.</p>
                  )}
                  {v.drawbacks.length > 0 && (
                    <>
                      <h4 className="mt-4 text-sm font-semibold muted">Keep in mind</h4>
                      <ul className="cmp-reasons">
                        {v.drawbacks.map((r) => (
                          <li key={r.text}>{r.text}</li>
                        ))}
                      </ul>
                    </>
                  )}
                  <a href={`/tools/${t.slug}/`} className="btn-secondary cmp-noprint mt-5">See {name(v.slug)}</a>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-12" aria-labelledby={`${id}-details`}>
        <div className="cmp-bar">
          <h2 id={`${id}-details`} className="heading-lg">Side by side</h2>
          {onDiffOnly ? (
            <label className="cmp-toggle">
              <input type="checkbox" checked={!!diffOnly} onChange={(e) => onDiffOnly(e.currentTarget.checked)} />
              Differences only
            </label>
          ) : (
            <label className="cmp-toggle js-only">
              <input type="checkbox" data-cmp-diff="" />
              Differences only
            </label>
          )}
        </div>
        {hidden && <p className="cmp-hidden-note">Hiding {hidden}.</p>}
        {view.noDifferences && <p className="cmp-empty">{view.noDifferences}</p>}
        <table className="cmp-table" data-empty={diffRows === 0 ? '' : undefined}>
          <caption className="sr-only">{shown.map((t) => shortName(t.name)).join(' compared with ')}, criterion by criterion</caption>
          <thead>
            <tr>
              <td />
              {shown.map((t) => (
                <th key={t.slug} scope="col">
                  <a href={`/tools/${t.slug}/`} className="cmp-head">
                    <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} size="sm" />
                    <span>{shortName(t.name)}</span>
                  </a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.rows.map((row) => (
              <Row key={row.key} row={row} tools={shown} date={date} />
            ))}
          </tbody>
        </table>
        {view.notCheckedYet.length > 0 && <p className="mt-4 text-sm muted">Not checked yet for these tools: {view.notCheckedYet.join(', ').toLowerCase()}.</p>}
        <p className="mt-2 text-xs muted">"Not checked" means we have not confirmed it yet, not that the tool lacks it. Prices are compared only in the same currency and billing.</p>
      </section>

      {view.matrix.length > 0 && (
        <section className="mt-12" aria-labelledby={`${id}-jobs`}>
          <h2 id={`${id}-jobs`} className="heading-lg">What each one is listed for</h2>
          <ul className="cmp-jobs mt-5">
            {view.matrix.map((m) => (
              <li key={m.capability}>
                <a href={`/best/${m.capability}/`} className="try-link">{m.label}</a>
                <span className="muted">{m.notListed.length === 0 ? (shown.length === 2 ? 'Both' : 'All') : m.listed.map(name).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12" aria-labelledby={`${id}-proscons`}>
        <h2 id={`${id}-proscons`} className="heading-lg">Pros and cons</h2>
        <div className="cmp-choose mt-5">
          {shown.map((t) => (
            <div key={t.slug} className="rule-top pt-5">
              <h3 className="font-semibold text-(--text-strong)">{shortName(t.name)}</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-(--text)">
                {t.pros.map((p) => (
                  <li key={`p${p}`} className="flex gap-2">
                    <span className="muted" aria-hidden="true">+</span>
                    <span><span className="sr-only">Pro: </span>{p}</span>
                  </li>
                ))}
                {t.cons.map((c) => (
                  <li key={`c${c}`} className="flex gap-2">
                    <span className="muted" aria-hidden="true">−</span>
                    <span><span className="sr-only">Con: </span>{c}</span>
                  </li>
                ))}
                {t.pros.length + t.cons.length === 0 && <li className="muted">We have not listed pros and cons for this tool yet.</li>}
              </ul>
              {t.alternatives && (
                <a href={`/alternatives/${t.slug}/`} className="mt-4 inline-block text-sm font-semibold text-(--accent-ink) hover:underline">
                  {shortName(t.name)} alternatives
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
