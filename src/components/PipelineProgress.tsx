import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import SignInNudge, { shouldNudge } from './SignInNudge';
import { browserKeepsData, cachedUserData, loadUserData, onUserDataChange, resetPipeline, setStepDone, useAuthUser } from '../lib/userData';

/**
 * Progress through one pipeline: a summary above the steps, plus a "Mark as done" button inside each step
 * (rendered into the page's [data-step-done] slots, so the step text itself stays static HTML).
 * Guests keep progress in this browser; signed-in people keep it in their account.
 */
export default function PipelineProgress({ slug, stepCount, titles = [] }: { slug: string; stepCount: number; titles?: string[] }) {
  const { ready, user, signInAvailable } = useAuthUser();
  const [all, setAll] = useState<string[] | null>(null);
  const [slots, setSlots] = useState<HTMLElement[]>([]);
  const [error, setError] = useState('');
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    setSlots([...document.querySelectorAll<HTMLElement>('[data-step-done]')]);
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Like SaveToolButton: signed in, use this browser's copy of the account; read the database only without one.
    const refresh = () => {
      const cached = user ? cachedUserData(user.uid) : null;
      if (cached) return setAll(cached.progress);
      loadUserData()
        .then((d) => setAll(d.progress))
        .catch(() => setAll([]));
    };
    refresh();
    return onUserDataChange(refresh);
  }, [ready, user]);

  if (!all) return null;

  const key = (i: number) => `${slug}:${i}`;
  const done = Array.from({ length: stepCount }, (_, i) => all.includes(key(i)));
  const count = done.filter(Boolean).length;
  const next = done.indexOf(false);

  const toggle = async (i: number) => {
    const previous = all;
    const want = !done[i];
    setAll(want ? [...all, key(i)] : all.filter((k) => k !== key(i)));
    setError('');
    try {
      setAll(await setStepDone(key(i), want));
      if (!user && signInAvailable && want && browserKeepsData() && shouldNudge('progress')) setNudge(true);
    } catch {
      setAll(previous);
      setError(user ? 'Could not save your progress. Check your connection and try again.' : 'Could not save your progress. Please try again.');
    }
  };

  const reset = () => {
    const previous = all;
    setAll(all.filter((k) => !k.startsWith(`${slug}:`)));
    setError('');
    resetPipeline(slug)
      .then(setAll)
      .catch(() => {
        setAll(previous);
        setError('Could not start over. Check your connection and try again.');
      });
  };

  return (
    <>
      <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between" aria-live="polite">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-(--text-strong)">
            {count === stepCount ? `All ${stepCount} steps done. Nice work.` : count === 0 ? 'Track your progress' : `${count} of ${stepCount} steps done`}
          </p>
          <div className="mt-2 flex gap-1.5" aria-hidden="true">
            {done.map((d, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${d ? 'bg-ink-950 dark:bg-brand-300' : 'bg-(--rule-strong)'}`} />
            ))}
          </div>
          <p className="mt-2 text-xs muted">
            {count === 0 ? 'Mark each step as you finish it. ' : ''}
            {user ? 'Saved to your account.' : browserKeepsData() ? 'Saved in this browser.' : 'Your browser is not keeping data, so this lasts only while the page is open.'}
          </p>
          {count > 0 && next !== -1 && (
            <p className="mt-2 text-sm">
              <a href={`#step-${next + 1}`} className="try-link">
                Next: step {next + 1}{titles[next] ? `, ${titles[next]}` : ''}
              </a>
            </p>
          )}
          {error && (
            <p className="mt-2 text-sm text-rose-600 dark:text-rose-400" role="alert">
              {error}
            </p>
          )}
        </div>
        {count > 0 && (
          <button type="button" className="btn-secondary shrink-0" onClick={reset}>
            Start over
          </button>
        )}
      </div>

      {slots.map((slot) => {
        const i = Number(slot.dataset.stepDone);
        if (!(i >= 0 && i < stepCount)) return null;
        return createPortal(
          <button type="button" className="btn-secondary mt-5" aria-pressed={done[i]} onClick={() => toggle(i)}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={`h-4 w-4 fill-none ${done[i] ? 'stroke-brand-700 dark:stroke-brand-300' : 'stroke-current'}`}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {done[i] ? <path d="M5 12.5 10 17.5 19 7" /> : <circle cx="12" cy="12" r="8" />}
            </svg>
            {done[i] ? 'Done' : 'Mark as done'}
          </button>,
          slot,
          key(i),
        );
      })}

      {nudge && (
        <SignInNudge
          kind="progress"
          message="Your progress is saved in this browser. Sign in to pick up where you left off on any device."
          onClose={() => setNudge(false)}
        />
      )}
    </>
  );
}
