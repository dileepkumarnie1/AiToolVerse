import { useEffect, useRef, useState } from 'react';
import type { CheckResult, ScanError, ScanReport, ScoredSection, Section, Status } from '../../worker/types';
import { draftLlmsTxt, fixFor, reportMarkdown, shareText, shareUrl, verdict } from '../lib/agentFixes';

// The agent-ready checker on /agent-ready/. Calls the Worker at /api/agent-check only when the visitor asks;
// everything from the scanned site is shown as text, never as HTML.
// Motion only answers the visitor's own check (the path lights up, the ring fills); styles are .ar-* in motion.css.

type Stage = { id: Section; n: number; name: string; hint: string };
const STAGES: Stage[] = [
  { id: 'access', n: 1, name: 'Find', hint: 'Can agents get in?' },
  { id: 'readable', n: 2, name: 'Read', hint: 'Can they understand it?' },
  { id: 'usable', n: 3, name: 'Use', hint: 'Can they act on it?' },
  { id: 'security', n: 4, name: 'Security', hint: 'Public headers' },
];
const STATUS_LABEL: Record<Status, string> = { pass: 'Passed', warn: 'Could be better', fail: 'Needs fixing', info: 'Good to know' };
const ORDER: Record<Status, number> = { fail: 0, warn: 1, info: 2, pass: 3 };
const STEP_MS = 900;
const PREVIEW_LINES = 9;

const tone = (score: number): Status => (score >= 85 ? 'pass' : score >= 50 ? 'warn' : 'fail');
const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** 0–100 as one of the 5% width classes (.heat-1…20): no inline styles under the CSP. */
const heat = (value: number) => `heat-${Math.max(1, Math.min(20, Math.round(value / 5)))}`;

function Mark({ status }: { status: Status }) {
  const paths: Record<Status, string> = {
    pass: 'M5.5 10.5l3 3 6-6.5',
    warn: 'M10 5.5v5.5M10 14.2v.3',
    fail: 'M6.5 6.5l7 7M13.5 6.5l-7 7',
    info: 'M10 9v5M10 5.8v.3',
  };
  return (
    <span className={`ar-mark ar-${status}`} role="img" aria-label={STATUS_LABEL[status]}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d={paths[status]} />
      </svg>
    </span>
  );
}

function CopyButton({ text, label = 'Copy', className = 'btn-secondary px-3 py-1 text-xs' }: { text: string; label?: string; className?: string }) {
  const [done, setDone] = useState(false);
  const copy = () =>
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      })
      .catch(() => {});
  return (
    <button type="button" className={className} onClick={copy}>
      {done ? 'Copied' : label}
    </button>
  );
}

/** Counts up to the score once, unless the visitor asked for less motion. */
function useCountUp(target: number) {
  const [value, setValue] = useState(target);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

function ScoreRing({ score, partial = false }: { score: number; partial?: boolean }) {
  const shown = useCountUp(score);
  return (
    <div className="ar-ring">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="ar-ring-track" cx="60" cy="60" r="52" pathLength={100} />
        <circle className={`ar-ring-fill ar-${partial ? 'info' : tone(score)}`} cx="60" cy="60" r="52" pathLength={100} strokeDasharray={`${score} 100`} />
      </svg>
      <p className={score >= 100 ? 'ar-ring-value is-full' : 'ar-ring-value'}>
        <span className="sr-only">Score: {score} out of 100</span>
        <span aria-hidden="true">{shown}</span>
        <span className="ar-ring-of" aria-hidden="true">
          / 100
        </span>
      </p>
    </div>
  );
}

/** The agent's path: four tiles that explain the check, light up in turn while it runs, then carry the results. */
function AgentPath({ phase, step, report }: { phase: 'idle' | 'loading' | 'done'; step: number; report: ScanReport | null }) {
  return (
    <ol className="ar-path" aria-label="What the check looks at">
      {STAGES.map((s, i) => {
        const state = phase === 'done' ? 'done' : phase === 'loading' ? (i < step ? 'passed' : i === step ? 'active' : 'waiting') : 'idle';
        const isSecurity = s.id === 'security';
        const value = report ? (isSecurity ? Math.round((report.security.passed / Math.max(1, report.security.total)) * 100) : report.sections[s.id as ScoredSection]) : 0;
        return (
          <li key={s.id} className={`ar-stage is-${state}`}>
            <span className="ar-stage-num" aria-hidden="true">
              {s.n}
            </span>
            <span className="ar-stage-name">{s.name}</span>
            {report ? (
              <>
                {isSecurity && !report.security.total ? (
                  <>
                    <span className="ar-stage-score ar-info">–</span>
                    <span className="ar-stage-hint">Not checked</span>
                  </>
                ) : (
                  <>
                    <span className={`ar-stage-score ar-${tone(value)}`}>{isSecurity ? `${report.security.passed}/${report.security.total}` : value}</span>
                    <span className="heat ar-stage-bar" aria-hidden="true">
                      <span className={`heat-fill ar-bar ar-${tone(value)} ${heat(value)}`} />
                    </span>
                  </>
                )}
              </>
            ) : (
              <span className="ar-stage-hint">{state === 'active' ? 'Checking…' : state === 'passed' ? 'Done' : s.hint}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function FixTile({ check, report, index }: { check: CheckResult; report: ScanReport; index: number }) {
  const fix = fixFor(check, report);
  return (
    <li className={`ar-tile ar-in ar-d${Math.min(index, 8)}`}>
      <details>
        <summary className="ar-tile-head">
          <Mark status={check.status} />
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-ink-900 dark:text-white">{check.title}</span>
            <span className="ar-detail mt-0.5 block text-sm muted">{check.detail}</span>
          </span>
          <span className="ar-chevron" aria-hidden="true" />
        </summary>
        {fix && (
          <div className="mt-4 space-y-3 text-sm text-ink-700 dark:text-ink-200">
            <ol className="ar-steps">
              {fix.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {fix.code?.map((block) => (
              <div key={block.label} className="ar-code">
                <div className="ar-code-head">
                  <span>{block.label}</span>
                  <CopyButton text={block.text} />
                </div>
                <pre>
                  <code>{block.text}</code>
                </pre>
              </div>
            ))}
          </div>
        )}
      </details>
    </li>
  );
}

function saveFile(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Share the result (a link that re-runs the check; nothing is stored) or save it as a PDF or Markdown file. */
function ReportActions({ report }: { report: ScanReport }) {
  const text = shareText(report);
  const link = shareUrl(report);
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const day = report.checkedAt.slice(0, 10);
  return (
    <div className="ar-actions ar-noprint">
      <div className="ar-action-group">
        <span className="ar-action-label">Share</span>
        <a className="btn-primary ar-action-btn" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener">
          WhatsApp
        </a>
        <a className="btn-primary ar-action-btn" href={`mailto:?subject=${encodeURIComponent(`Agent check: ${report.host} scored ${report.score}/100`)}&body=${encodeURIComponent(text)}`}>
          Email
        </a>
        <CopyButton text={link} label="Copy link" className="btn-primary ar-action-btn" />
        {canShare && (
          <button type="button" className="btn-primary ar-action-btn" onClick={() => navigator.share({ title: `Agent check: ${report.host}`, text, url: link }).catch(() => {})}>
            More…
          </button>
        )}
      </div>
      <div className="ar-action-group">
        <span className="ar-action-label">Save</span>
        <button type="button" className="btn-primary ar-action-btn" onClick={() => window.print()}>
          PDF
        </button>
        <button type="button" className="btn-primary ar-action-btn" onClick={() => saveFile(`agent-check-${report.host}-${day}.md`, reportMarkdown(report), 'text/markdown')} title="Best for code: every fix keeps its exact formatting">
          Markdown
        </button>
      </div>
    </div>
  );
}

function Chip({ check }: { check: CheckResult }) {
  return (
    <li className="ar-chip" title={check.detail}>
      <Mark status={check.status} />
      <span>{check.title}</span>
    </li>
  );
}

export default function AgentCheck() {
  const [state, setState] = useState<{ kind: 'idle' } | { kind: 'loading'; site: string } | { kind: 'error'; message: string } | { kind: 'done'; report: ScanReport }>({ kind: 'idle' });
  const [step, setStep] = useState(0);
  const [fullDraft, setFullDraft] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);

  // While the check runs, walk the path one stage at a time; the last stage waits for the answer.
  useEffect(() => {
    if (state.kind !== 'loading') return;
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STAGES.length - 1)), STEP_MS);
    return () => clearInterval(timer);
  }, [state.kind]);

  useEffect(() => {
    if (state.kind === 'done') results.current?.focus({ preventScroll: true });
  }, [state.kind]);

  // Printing (the PDF button, or the browser's own print): open every fix and use the light look, so the
  // page prints dark text on white with all steps and code; put things back afterwards.
  useEffect(() => {
    if (state.kind !== 'done') return;
    const root = document.documentElement;
    let theme: string | undefined;
    let closed: HTMLDetailsElement[] = [];
    let printing = false; // a print can fire these events more than once
    const before = () => {
      if (printing) return;
      printing = true;
      theme = root.dataset.theme;
      root.dataset.theme = 'light';
      closed = [...(results.current?.querySelectorAll<HTMLDetailsElement>('details:not([open])') ?? [])];
      closed.forEach((d) => (d.open = true));
    };
    const after = () => {
      if (!printing) return;
      printing = false;
      if (theme === undefined) delete root.dataset.theme;
      else root.dataset.theme = theme;
      closed.forEach((d) => (d.open = false));
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, [state.kind]);

  // A shared link (?url=site) runs that check when the page opens.
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get('url');
    if (shared && input.current) {
      input.current.value = shared.slice(0, 500);
      void check();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const check = async () => {
    const site = input.current?.value.trim() ?? '';
    if (!site) return;
    setFullDraft(false);
    setState({ kind: 'loading', site });
    try {
      const response = await fetch(`/api/agent-check?url=${encodeURIComponent(site)}`);
      const body = (await response.json().catch(() => null)) as ScanReport | ScanError | null;
      if (!response.ok || !body || 'error' in body) setState({ kind: 'error', message: body && 'error' in body ? body.error : 'The check is not available right now. Please try again later.' });
      else {
        setState({ kind: 'done', report: body });
        // Keep the address bar shareable: it now re-runs this check.
        history.replaceState(null, '', `${location.pathname}?url=${encodeURIComponent(site)}`);
      }
    } catch {
      setState({ kind: 'error', message: 'The check could not be reached. Check your connection and try again.' });
    }
  };

  const report = state.kind === 'done' ? state.report : null;
  const scored = report ? report.checks.filter((c) => c.section !== 'security') : [];
  const toFix = scored.filter((c) => c.status === 'fail' || c.status === 'warn').sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.weight - a.weight);
  const working = scored.filter((c) => c.status === 'pass');
  const notes = scored.filter((c) => c.status === 'info');
  const security = report ? report.checks.filter((c) => c.section === 'security').sort((a, b) => ORDER[a.status] - ORDER[b.status]) : [];
  const securityToFix = security.filter((c) => c.status !== 'pass');
  const securityPassed = security.filter((c) => c.status === 'pass');
  const llms = report ? draftLlmsTxt(report) : '';
  const llmsLines = llms.split('\n');
  const phase = state.kind === 'loading' ? 'loading' : report ? 'done' : 'idle';

  const hasLlms = report?.checks.some((c) => c.id === 'llms-txt' && c.status === 'pass') ?? false;

  return (
    <div className="space-y-8">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void check();
        }}
        className="card ar-noprint p-5 sm:p-6">
        <label htmlFor="agent-url" className="text-sm font-medium text-ink-800 dark:text-ink-100">
          Website address
        </label>
        <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
          <input id="agent-url" ref={input} name="url" type="text" inputMode="url" autoComplete="url" required maxLength={500} placeholder="example.com" className="input flex-1" />
          <button type="submit" className="btn-primary" disabled={state.kind === 'loading'}>
            {state.kind === 'loading' ? 'Checking…' : 'Check'}
          </button>
        </div>
        <p className="mt-3 text-xs muted">Public pages only. No logins, nothing stored.</p>
      </form>

      {report && (
        <p className="ar-print-only text-sm">
          AIToolVerse Agent check · run it again: {shareUrl(report)}
        </p>
      )}

      <AgentPath phase={phase} step={step} report={report} />

      <div aria-live="polite">
        {state.kind === 'loading' && <p className="sr-only">Checking {state.site}.</p>}
        {state.kind === 'error' && <p className="ar-error">{state.message}</p>}
      </div>

      {report && (
        <div ref={results} tabIndex={-1} className="ar-report space-y-12 outline-none">
          <section className="card ar-score ar-in" aria-label="Result">
            <ScoreRing score={report.score} partial={!!report.partial} />
            <div className="min-w-0">
              <p className="eyebrow break-all">{report.host}</p>
              <p className="heading-lg mt-1">{report.partial ? 'Partial check' : verdict(report.score)}</p>
              {report.partial && <p className="ar-partial">{report.partial}</p>}
              <ul className="ar-tally">
                <li>
                  <strong>{toFix.length}</strong> to fix
                </li>
                <li>
                  <strong>{working.length}</strong> working
                </li>
                <li>
                  {report.security.total ? (
                    <>
                      <strong>
                        {report.security.passed}/{report.security.total}
                      </strong>{' '}
                      security headers
                    </>
                  ) : (
                    'Security headers not checked'
                  )}
                </li>
              </ul>
              <p className="mt-3 text-xs muted">
                {[report.site.platform && `Built with ${report.site.platform}`, report.site.hosting && `served by ${report.site.hosting}`, `checked ${longDate(report.checkedAt)}`].filter(Boolean).join(' · ')}
              </p>
              <p className="mt-1 text-xs muted">One page, checked once from a cloud server. A guide, not a guarantee: real agents and visitors may be treated differently.</p>
              <ReportActions report={report} />
            </div>
          </section>

          {toFix.length > 0 && (
            <section>
              <h2 className="ar-h2">What to fix first</h2>
              <p className="ar-noprint mt-1 text-sm muted">Open a tile for steps and code to copy.</p>
              <ul className="ar-grid mt-4">
                {toFix.map((c, i) => (
                  <FixTile key={c.id} check={c} report={report} index={i} />
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="ar-h2">{hasLlms ? 'You already have an llms.txt' : 'Your llms.txt, ready to copy'}</h2>
            {hasLlms && <p className="mt-1 text-sm muted">Here is one built from your pages, to compare with yours.</p>}
            <div className="ar-file mt-4">
              <div className="ar-file-head">
                <span className="ar-file-name">llms.txt</span>
                <span className="ml-auto flex gap-2">
                  <CopyButton text={llms} />
                  <button type="button" className="btn-secondary px-3 py-1 text-xs" onClick={() => saveFile('llms.txt', llms, 'text/plain')}>
                    Download
                  </button>
                </span>
              </div>
              <pre className={fullDraft ? 'ar-file-body' : 'ar-file-body is-short'}>
                <code>{fullDraft ? llms : llmsLines.slice(0, PREVIEW_LINES).join('\n')}</code>
              </pre>
              <pre className="ar-file-body ar-print-only">
                <code>{llms}</code>
              </pre>
              <div className="ar-file-foot">
                <span className="text-xs muted">Made from your pages. Check it, then publish it at {new URL(report.finalUrl).origin}/llms.txt</span>
                {llmsLines.length > PREVIEW_LINES && (
                  <button type="button" className="text-sm text-brand-700 hover:underline dark:text-brand-300" onClick={() => setFullDraft((v) => !v)} aria-expanded={fullDraft}>
                    {fullDraft ? 'Show less' : `Show all ${llmsLines.length} lines`}
                  </button>
                )}
              </div>
            </div>
          </section>

          <section>
            <h2 className="ar-h2">Security headers</h2>
            <p className="mt-1 text-sm muted">
              {report.security.total ? `${report.security.passed} of ${report.security.total} passed. A quick look at public headers, not a security audit.` : 'Not checked: the page itself did not load for our checker.'}
            </p>
            {securityToFix.length > 0 && (
              <ul className="ar-grid mt-4">
                {securityToFix.map((c, i) => (
                  <FixTile key={c.id} check={c} report={report} index={i} />
                ))}
              </ul>
            )}
            {securityPassed.length > 0 && (
              <ul className="ar-chips mt-4">
                {securityPassed.map((c) => (
                  <Chip key={c.id} check={c} />
                ))}
              </ul>
            )}
          </section>

          {notes.length > 0 && (
            <section>
              <h2 className="ar-h2">Good to know</h2>
              <ul className="ar-grid mt-4">
                {notes.map((c) => (
                  <li key={c.id} className="ar-tile">
                    <div className="ar-tile-head">
                      <Mark status={c.status} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium text-ink-900 dark:text-white">{c.title}</span>
                        <span className="mt-0.5 block text-sm muted">{c.detail}</span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {working.length > 0 && (
            <section>
              <h2 className="ar-h2">Already working</h2>
              <ul className="ar-chips mt-4">
                {working.map((c) => (
                  <Chip key={c.id} check={c} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
