import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import ShareButton from './ShareButton';
import CollectionSaveButton from './CollectionSaveButton';
import { removeWorkflowChoices, saveWorkflowChoices, useCollections } from '../lib/userData';
import { encodeWorkflow as encodeSaved } from '../lib/collections';
import ToolAvatar from './ToolAvatar';
import PriceLabel from './PriceLabel';
import { formatPrice, pageDate } from '../lib/offer';
import type { Offer, Pipeline } from '../lib/types';
import { decodeWorkflow, resolveWorkflow, SHARE_VERSION, stepIds, validatePicks, type Picks, type WorkflowTool } from '../lib/workflow';
import { readFreeOnly, workflowCost, writeWorkflowAddress } from '../lib/workflowView';

export interface FlowTool extends WorkflowTool {
  name: string;
  logo: boolean;
  offer?: Offer;
}

interface Props {
  pipeline: Pick<Pipeline, 'slug' | 'title' | 'steps'>;
  /** Alternatives per step, from catalog.stepAlternatives at build time. */
  alternatives: string[][];
  tools: Record<string, FlowTool>;
  /** Step titles, for the overview. */
  titles: string[];
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * U07: choose one tool per step, swap it, keep to free tools, see what the chosen tools cost to start, and
 * share the choices. Choices live in the address (?v=1&picks=…&free=1) and never include progress, which
 * PipelineProgress keeps privately. The step text stays static HTML: controls render into [data-step-choose].
 */
export default function PipelineWorkflow({ pipeline, alternatives, tools, titles }: Props) {
  const map = useMemo(() => new Map(Object.entries(tools)), [tools]);
  const ids = useMemo(() => stepIds(pipeline), [pipeline]);
  const [picks, setPicks] = useState<Picks>({});
  const [freeOnly, setFreeOnly] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [slots, setSlots] = useState<{ choose: HTMLElement[]; copy: HTMLElement[] }>({ choose: [], copy: [] });
  const [copied, setCopied] = useState(-1);
  const saved = useCollections();

  // Read the address first, then write it back on every change.
  useEffect(() => {
    const shared = validatePicks(pipeline as Pipeline, decodeWorkflow(location.search), map, alternatives);
    const lost = shared.dropped.filter((d) => d.why !== 'default');
    // A link from a newer or older version of this page: its picks cannot be read, so say so instead of ignoring it.
    const params = new URLSearchParams(location.search);
    const oldLink = params.has('picks') && params.get('v') !== String(SHARE_VERSION);
    setNotes([
      ...(oldLink ? ['This link was made by a different version of this page, so its choices could not be read. The first pick is shown for each step.'] : []),
      ...lost.map((d) => {
        const i = ids.indexOf(d.stepId);
        const name = map.get(d.slug)?.name ?? d.slug;
        return i === -1 ? `${name} was chosen for a step this pipeline no longer has, so it is left out.` : `${name} is no longer offered for step ${i + 1}, so the first pick is shown.`;
      }),
    ]);
    setPicks(shared.picks);
    setFreeOnly(readFreeOnly(location.search));
    setSlots({
      choose: [...document.querySelectorAll<HTMLElement>('[data-step-choose]')],
      copy: [...document.querySelectorAll<HTMLElement>('[data-copy-prompt]')],
    });
    setReady(true);
  }, []);

  const validated = useMemo(() => validatePicks(pipeline as Pipeline, picks, map, alternatives), [pipeline, picks, map, alternatives]);
  const resolved = useMemo(() => resolveWorkflow(pipeline as Pipeline, validated.picks, map, alternatives, { freeOnly }), [pipeline, validated, map, alternatives, freeOnly]);
  const cost = useMemo(() => workflowCost(resolved, map, pageDate()), [resolved, map]);

  useEffect(() => {
    if (!ready) return;
    const next = writeWorkflowAddress(location.search, validated, freeOnly);
    if (next !== location.search) history.replaceState(history.state, '', `${location.pathname}${next}${location.hash}`);
  }, [ready, validated, freeOnly]);

  const name = (slug: string) => map.get(slug)?.name ?? slug;
  const choose = (i: number, slug: string) => setPicks((p) => ({ ...p, [ids[i]]: slug }));
  const changed = Object.keys(validated.picks).length > 0 || freeOnly;
  const shareUrl = () => {
    const q = writeWorkflowAddress('', validated, freeOnly);
    return `${location.origin}${location.pathname}${q}`;
  };

  const costLines: string[] = [];
  if (resolved.tools.length && !cost.paid.length && !cost.unchecked.length) costLines.push('Free to start: every tool here has a checked free plan.');
  else {
    if (cost.byCurrency.length)
      costLines.push(
        `${plural(cost.paid.length, 'paid tool')} from ${cost.byCurrency.map((t) => formatPrice(Math.round(t.yearly / 12), t.currency)).join(' and ')} a month, at the cheapest checked plans.`,
      );
    if (cost.free.length) costLines.push(`${plural(cost.free.length, 'tool')} free to start.`);
    if (cost.unchecked.length)
      costLines.push(`No current checked price for ${cost.unchecked.map(name).join(', ')}, so ${cost.unchecked.length === 1 ? 'it is' : 'they are'} not counted.`);
  }
  const blocked = resolved.steps.flatMap((s) =>
    s.status === 'no-free-option'
      ? [`Step ${s.index + 1} has no free tool listed.`]
      : s.status === 'pick-not-free'
        ? [`Step ${s.index + 1}: your pick, ${name(s.slug)}, is paid. Swap it for a free tool.`]
        : [],
  );

  const copyPrompt = async (i: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      window.setTimeout(() => setCopied(-1), 2000);
    } catch {
      setCopied(-2);
    }
  };

  return (
    <>
      <section className="card wf p-5 sm:p-6" aria-labelledby="wf-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="wf-heading" className="text-lg font-semibold text-(--text-strong)">
            Your workflow
          </h2>
          <label className="wf-toggle">
            <input type="checkbox" checked={freeOnly} onChange={(e) => setFreeOnly(e.target.checked)} />
            Free tools only
          </label>
        </div>

        <ol className="wf-flow mt-4">
          {resolved.steps.map((s) => (
            <li key={s.stepId} className={s.status === 'no-free-option' || s.status === 'pick-not-free' ? 'is-blocked' : undefined}>
              <a href={`#step-${s.index + 1}`} className="wf-node">
                <span className="wf-head">
                  <span className="wf-n" aria-hidden="true">
                    {s.index + 1}
                  </span>
                  {s.status === 'no-free-option' ? (
                    <span className="wf-none" aria-hidden="true">
                      –
                    </span>
                  ) : (
                    <ToolAvatar slug={s.slug} name={name(s.slug)} size="sm" logo={map.get(s.slug)?.logo ?? false} />
                  )}
                </span>
                <span className="wf-text min-w-0">
                  <span className="sr-only">Step {s.index + 1}, </span>
                  <span className="block text-sm font-semibold text-(--text-strong)">{s.status === 'no-free-option' ? 'No free option' : name(s.slug)}</span>
                  <span className="block text-xs muted">{titles[s.index]}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>

        <div className="mt-4 space-y-1 text-sm" aria-live="polite">
          {costLines.map((l) => (
            <p key={l}>{l}</p>
          ))}
          {blocked.map((l) => (
            <p key={l} className="wf-warn">
              {l}
            </p>
          ))}
          {notes.map((l) => (
            <p key={l} className="muted">
              {l}
            </p>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ShareButton url={ready ? shareUrl() : ''} title={`${pipeline.title}: my workflow`} label="Share this workflow" />
          {(() => {
            // Saved choices are the address's choices: picks that differ from each step's first tool, and free-only.
            const earlier = saved.collections.workflows.find((w) => w.pipeline === pipeline.slug);
            const mine = { pipeline: pipeline.slug, picks: validated.picks, free: freeOnly };
            if (!earlier && !changed) return null;
            const state = !earlier ? 'new' : encodeSaved(earlier) === encodeSaved(mine) ? 'saved' : 'changed';
            return (
              <CollectionSaveButton
                field="workflows"
                state={state}
                labels={{ new: 'Save my choices', changed: changed ? 'Update saved choices' : 'Remove saved choices', saved: 'Saved' }}
                name={pipeline.title}
                disabled={!ready || !saved.ready}
                save={() => saveWorkflowChoices(mine)}
                remove={() => removeWorkflowChoices(pipeline.slug)}
              />
            );
          })()}
          {changed && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setPicks({});
                setFreeOnly(false);
                setNotes([]);
              }}
            >
              Reset choices
            </button>
          )}
        </div>
        <p className="mt-3 text-xs muted">The link keeps your tool choices. Your progress stays private.</p>
      </section>

      {slots.choose.map((slot) => {
        const i = Number(slot.dataset.stepChoose);
        const s = resolved.steps[i];
        const step = pipeline.steps[i];
        if (!s || !step) return null;
        const options = [...step.tools, ...(alternatives[i] ?? [])].filter((o, k, all) => map.has(o) && all.indexOf(o) === k);
        const shown = s.status === 'no-free-option' ? step.tools[0] : s.slug;
        const tool = map.get(shown);
        const compare = [shown, ...options.filter((o) => o !== shown)].slice(0, 4);
        const label = (o: string) => `${name(o)}${map.get(o)?.pricing === 'paid' ? ' (paid)' : ''}`;
        return createPortal(
          <div className="wf-pick mt-5">
            {tool && (
              <div className="flex items-center gap-3">
                <ToolAvatar slug={tool.slug} name={tool.name} size="sm" logo={tool.logo} />
                <p className="min-w-0 text-sm">
                  <span className="muted">Your pick: </span>
                  <a href={`/tools/${tool.slug}/`} className="font-semibold text-(--text-strong) hover:underline">
                    {tool.name}
                  </a>
                  <span className="muted">
                    {' · '}
                    <PriceLabel tool={tool} />
                  </span>
                  {s.status === 'free-swap' && <span className="block text-xs muted">Free stand-in for {name(s.instead)}</span>}
                </p>
              </div>
            )}
            {s.status === 'no-free-option' && <p className="wf-warn mt-2 text-sm">No free tool is listed for this step.</p>}
            {s.status === 'pick-not-free' && <p className="wf-warn mt-2 text-sm">Your pick is paid. Swap it to keep this workflow free.</p>}
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <label className="text-sm">
                <span className="block muted">Swap tool</span>
                <select className="input wf-select mt-1" value={shown} onChange={(e) => choose(i, e.target.value)}>
                  <optgroup label="Picked for this step">
                    {step.tools.filter((o) => map.has(o)).map((o) => (
                      <option key={o} value={o}>
                        {label(o)}
                      </option>
                    ))}
                  </optgroup>
                  {options.length > step.tools.length && (
                    <optgroup label="Alternatives">
                      {options
                        .filter((o) => !step.tools.includes(o))
                        .map((o) => (
                          <option key={o} value={o}>
                            {label(o)}
                          </option>
                        ))}
                    </optgroup>
                  )}
                </select>
              </label>
              {compare.length > 1 && (
                <a href={`/compare/custom/?tools=${compare.join(',')}`} className="btn-secondary">
                  Compare choices
                </a>
              )}
            </div>
          </div>,
          slot,
          `choose-${i}`,
        );
      })}

      {slots.copy.map((slot) => {
        const i = Number(slot.dataset.copyPrompt);
        const text = slot.dataset.prompt ?? '';
        return createPortal(
          <button type="button" className="btn-secondary mt-2" onClick={() => copyPrompt(i, text)}>
            {copied === i ? 'Copied' : 'Copy prompt'}
          </button>,
          slot,
          `copy-${i}`,
        );
      })}
    </>
  );
}
