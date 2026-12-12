import { useRef, useState } from 'react';
import type { CheckResult, ScanError, ScanReport, Section, Status } from '../../worker/types';
import { draftLlmsTxt, fixFor } from '../lib/agentFixes';

// The agent-ready checker on /agent-ready/. Calls the Worker at /api/agent-check only when the visitor asks;
// everything from the scanned site is shown as text, never as HTML.

const SECTION_LABEL: Record<Section, string> = { access: 'Access', readable: 'Readable', usable: 'Usable', security: 'Security headers' };
const STATUS: Record<Status, { mark: string; label: string; className: string }> = {
  pass: { mark: '✓', label: 'Passed', className: 'text-emerald-700 dark:text-emerald-300' },
  warn: { mark: '!', label: 'Could be better', className: 'text-amber-700 dark:text-amber-300' },
  fail: { mark: '✕', label: 'Needs fixing', className: 'text-rose-700 dark:text-rose-300' },
  info: { mark: 'i', label: 'Good to know', className: 'text-sky-700 dark:text-sky-300' },
};
const ORDER: Record<Status, number> = { fail: 0, warn: 1, info: 2, pass: 3 };

const verdict = (score: number) =>
  score >= 85 ? 'Agent-ready' : score >= 70 ? 'Mostly ready' : score >= 50 ? 'Partly ready' : 'Not ready yet';
const longDate = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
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
    <button type="button" className="btn-secondary px-3 py-1 text-xs" onClick={copy}>
      {done ? 'Copied' : label}
    </button>
  );
}

function CheckItem({ check, report }: { check: CheckResult; report: ScanReport }) {
  const s = STATUS[check.status];
  const fix = check.status === 'pass' ? null : fixFor(check, report);
  const head = (
    <>
      <span className={`mt-0.5 w-5 shrink-0 text-center font-bold ${s.className}`} aria-label={s.label}>
        {s.mark}
      </span>
      <span>
        <span className="font-medium text-ink-900 dark:text-white">{check.title}</span>
        <span className="mt-0.5 block text-sm muted">{check.detail}</span>
      </span>
    </>
  );
  if (!fix) return <li className="flex gap-3 py-3">{head}</li>;
  return (
    <li className="py-3">
      <details className="group">
        <summary className="flex cursor-pointer list-none gap-3">
          {head}
          <span className="ml-auto shrink-0 text-sm text-brand-700 group-open:hidden dark:text-brand-300">How to fix</span>
          <span className="ml-auto hidden shrink-0 text-sm text-brand-700 group-open:inline dark:text-brand-300">Hide</span>
        </summary>
        <div className="mt-3 space-y-3 pl-8 text-sm text-ink-700 dark:text-ink-200">
          <ol className="list-decimal space-y-1.5 pl-4">
            {fix.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {fix.code?.map((block) => (
            <div key={block.label} className="rounded-xl border border-ink-200 dark:border-ink-700">
              <div className="flex items-center justify-between gap-2 border-b border-ink-200 px-3 py-1.5 text-xs muted dark:border-ink-700">
                <span>{block.label}</span>
                <CopyButton text={block.text} />
              </div>
              <pre className="overflow-x-auto p-3 text-xs leading-relaxed">
                <code>{block.text}</code>
              </pre>
            </div>
          ))}
        </div>
      </details>
    </li>
  );
}

export default function AgentCheck() {
  const [state, setState] = useState<{ kind: 'idle' } | { kind: 'loading'; site: string } | { kind: 'error'; message: string } | { kind: 'done'; report: ScanReport }>({ kind: 'idle' });
  const input = useRef<HTMLInputElement>(null);

  const check = async () => {
    const site = input.current?.value.trim() ?? '';
    if (!site) return;
    setState({ kind: 'loading', site });
    try {
      const response = await fetch(`/api/agent-check?url=${encodeURIComponent(site)}`);
      const body = (await response.json().catch(() => null)) as ScanReport | ScanError | null;
      if (!response.ok || !body || 'error' in body) setState({ kind: 'error', message: body && 'error' in body ? body.error : 'The check is not available right now. Please try again later.' });
      else setState({ kind: 'done', report: body });
    } catch {
      setState({ kind: 'error', message: 'The check could not be reached. Check your connection and try again.' });
    }
  };

  const report = state.kind === 'done' ? state.report : null;
  const scored = report ? report.checks.filter((c) => c.section !== 'security') : [];
  const toFix = scored.filter((c) => c.status !== 'pass').sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.weight - a.weight);
  const passed = scored.filter((c) => c.status === 'pass');
  const security = report ? report.checks.filter((c) => c.section === 'security').sort((a, b) => ORDER[a.status] - ORDER[b.status]) : [];
  const llms = report ? draftLlmsTxt(report) : '';

  const download = () => {
    const url = URL.createObjectURL(new Blob([llms], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'llms.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void check();
        }}
        className="card p-6 sm:p-7">
        <label htmlFor="agent-url" className="text-sm font-medium text-ink-800 dark:text-ink-100">
          Website or page address
        </label>
        <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
          <input id="agent-url" ref={input} name="url" type="text" inputMode="url" autoComplete="url" required maxLength={500} placeholder="example.com" className="input flex-1" />
          <button type="submit" className="btn-primary" disabled={state.kind === 'loading'}>
            {state.kind === 'loading' ? 'Checking…' : 'Check'}
          </button>
        </div>
        <p className="mt-3 text-xs muted">We read a few public files from that site, like an agent would. No logins, no forms sent, nothing stored.</p>
      </form>

      <div aria-live="polite">
        {state.kind === 'loading' && <p className="muted">Checking {state.site}. This usually takes 2 to 10 seconds.</p>}
        {state.kind === 'error' && <p className="text-rose-700 dark:text-rose-300">{state.message}</p>}
      </div>

      {report && (
        <div className="space-y-6">
          <section className="card p-6 sm:p-7" aria-label="Result">
            <p className="eyebrow break-all">{report.host}</p>
            <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-1">
              <p className="heading-lg">
                {report.score}
                <span className="text-lg font-normal muted"> / 100</span>
              </p>
              <p className="pb-1 font-semibold text-ink-900 dark:text-white">{verdict(report.score)}</p>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
              {(['access', 'readable', 'usable'] as const).map((s) => (
                <div key={s} className="rounded-xl border border-ink-200 p-3 dark:border-ink-700">
                  <dt className="text-xs muted">{SECTION_LABEL[s]}</dt>
                  <dd className="text-xl font-semibold text-ink-900 dark:text-white">{report.sections[s]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-ink-700 dark:text-ink-200">
              Security headers: {report.security.passed} of {report.security.total} passed · checked {longDate(report.checkedAt)}
            </p>
            <p className="mt-1 text-xs muted">A quick look at public headers, not a security audit. No scan can prove a site cannot be hacked.</p>
            {(report.site.platform || report.site.hosting) && (
              <p className="mt-3 text-xs muted">
                Looks like {[report.site.platform && `it is built with ${report.site.platform}`, report.site.hosting && `served by ${report.site.hosting}`].filter(Boolean).join(', ')}. Fixes below are matched to that.
              </p>
            )}
          </section>

          {toFix.length > 0 && (
            <section className="card p-6 sm:p-7">
              <h2 className="text-lg font-semibold text-ink-950 dark:text-white">What to fix, most important first</h2>
              <ul className="mt-2 divide-y divide-ink-200 dark:divide-ink-700">
                {toFix.map((c) => (
                  <CheckItem key={c.id} check={c} report={report} />
                ))}
              </ul>
            </section>
          )}

          <section className="card p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Your draft llms.txt</h2>
              <div className="flex gap-2">
                <CopyButton text={llms} />
                <button type="button" className="btn-secondary px-3 py-1 text-xs" onClick={download}>
                  Download
                </button>
              </div>
            </div>
            <p className="mt-1 text-sm muted">Built from your own pages. Edit the descriptions, remove anything private, then publish it at {new URL(report.finalUrl).origin}/llms.txt.</p>
            <label htmlFor="llms-draft" className="sr-only">
              Draft llms.txt
            </label>
            <textarea id="llms-draft" readOnly value={llms} rows={14} className="input mt-3 font-mono text-xs" />
          </section>

          <section className="card p-6 sm:p-7">
            <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Security headers</h2>
            <p className="mt-1 text-sm muted">
              {report.security.passed} of {report.security.total} passed. These are the headers anyone can see. A full security review also covers your code, logins, data and suppliers.
            </p>
            <ul className="mt-2 divide-y divide-ink-200 dark:divide-ink-700">
              {security.map((c) => (
                <CheckItem key={c.id} check={c} report={report} />
              ))}
            </ul>
          </section>

          {passed.length > 0 && (
            <details className="card p-6 sm:p-7">
              <summary className="cursor-pointer font-semibold text-ink-950 dark:text-white">Passed checks ({passed.length})</summary>
              <ul className="mt-2 divide-y divide-ink-200 dark:divide-ink-700">
                {passed.map((c) => (
                  <CheckItem key={c.id} check={c} report={report} />
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
