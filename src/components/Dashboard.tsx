import { requestSignIn } from '../lib/auth';
import { useEffect, useMemo, useState } from 'react';
import taxonomy from '../data/taxonomy.json';
import ToolTile from './ToolTile';
import SignInOptions from './SignInOptions';
import ConfirmEmailNotice from './ConfirmEmailNotice';
import PipelineTile from './PipelineTile';
import ShareButton from './ShareButton';
import { planPath } from '../lib/planLink';
import { recommendPipelines, recommendTools, toolkitByCapability } from '../lib/match';
import { cachedUserData, deleteMyData, loadUserData, onUserDataChange, toggleSavedTool, useAuthUser } from '../lib/userData';
import removedTools from '../data/removed-tools.json';
import type { PipelineIndexEntry, Profile, ToolIndexEntry } from '../lib/types';

const capLabel = new Map(taxonomy.capabilities.map((c) => [c.id, c.label]));
const label = (id: string) => capLabel.get(id) ?? id;

// Tools taken off the catalog by the weekly health check, so a saved copy can say where to go instead.
type RemovedNote = { name: string; replacement: string | null; capability: string };
const removedNotes = removedTools as Record<string, RemovedNote>;

// "New for your tasks" lists tools added since the visit before today. The dates live in this browser only.
const SEEN_KEY = 'atv_dashboard_seen_v1';
const previousVisit = (): string | null => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null') as { prev?: string; last?: string } | null;
    const next = seen?.last === today ? seen : { prev: seen?.last, last: today };
    localStorage.setItem(SEEN_KEY, JSON.stringify(next));
    return next.prev ?? null;
  } catch {
    return null;
  }
};

export default function Dashboard() {
  const { ready, user, signInAvailable } = useAuthUser();
  const [tools, setTools] = useState<ToolIndexEntry[] | null>(null);
  const [pipelines, setPipelines] = useState<PipelineIndexEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [progress, setProgress] = useState<string[]>([]);
  const [since] = useState(previousVisit);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetch('/data/tools.json').then((r) => r.json()), fetch('/data/pipelines.json').then((r) => r.json())])
      .then(([t, p]) => {
        setTools(t);
        setPipelines(p);
      })
      .catch(() => setError('Could not load tools. Please refresh.'));
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Show this browser's copy of the account at once, then refresh it from the account.
    const cached = user ? cachedUserData(user.uid) : null;
    if (cached) {
      setProfile(cached.profile);
      setSaved(cached.savedTools);
      setProgress(cached.progress);
      setLoaded(true);
    }
    const refresh = () =>
      loadUserData()
        .then((d) => {
          setProfile(d.profile);
          setSaved(d.savedTools);
          setProgress(d.progress);
        })
        .catch(() => {
          if (!cached) setError('Could not load your saved data.');
        })
        .finally(() => setLoaded(true));
    refresh();
    return onUserDataChange(refresh);
  }, [ready, user]);

  const plan = useMemo(() => {
    if (!tools || !profile) return null;
    // Kept short on purpose: three picks and two pipelines first, the rest one click away.
    return {
      picks: recommendTools(tools, profile, 3),
      pipelines: recommendPipelines(pipelines, profile, 2),
      toolkit: toolkitByCapability(tools, profile, 4, 3),
    };
  }, [tools, pipelines, profile]);

  const trending = useMemo(
    () => {
      if (!tools) return [];
      // Tools someone new can try today: not developer-only, not pay-to-start, and one per task so
      // the list is not three chat assistants from one maker.
      const seen = new Set<string>();
      return [...tools]
        .filter((t) => t.skillLevel !== 'advanced' && t.pricing !== 'paid')
        .sort((a, b) => (b.trend ?? 0) - (a.trend ?? 0) || b.popularity - a.popularity)
        .filter((t) => !seen.has(t.capabilities[0]) && seen.add(t.capabilities[0]))
        .slice(0, 4);
    },
    [tools],
  );
  // Pipelines started but not finished, most complete first.
  const inProgress = useMemo(() => {
    const done = new Map<string, number>();
    progress.forEach((entry) => {
      const slug = entry.slice(0, entry.lastIndexOf(':'));
      done.set(slug, (done.get(slug) ?? 0) + 1);
    });
    return pipelines
      .map((p) => ({ pipeline: p, done: Math.min(done.get(p.slug) ?? 0, p.stepCount) }))
      .filter((x) => x.done > 0 && x.done < x.pipeline.stepCount)
      .sort((a, b) => b.done / b.pipeline.stepCount - a.done / a.pipeline.stepCount)
      .slice(0, 3);
  }, [progress, pipelines]);

  // Tools added since the last visit that fit the plan. Empty on a first visit, so new accounts stay simple.
  const newForYou = useMemo(() => {
    if (!tools || !profile || !since) return [];
    return recommendTools(
      tools.filter((t) => t.addedAt > since),
      profile,
      3,
    );
  }, [tools, profile, since]);

  const savedTools = useMemo(() => (tools ? saved.map((s) => tools.find((t) => t.slug === s)).filter((t) => t !== undefined) : []), [tools, saved]);
  const goneSaved = useMemo(
    () =>
      tools
        ? saved
            .filter((s) => removedNotes[s] && !tools.some((t) => t.slug === s))
            .map((s) => ({ slug: s, ...removedNotes[s], instead: tools.find((t) => t.slug === removedNotes[s].replacement) }))
        : [],
    [tools, saved],
  );

  if (error) return <p className="card p-6 text-rose-600">{error}</p>;
  if (!loaded || !tools) return <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-white/5" aria-label="Loading" />;

  const name = user?.displayName?.split(' ')[0];

  const savedSection = (
    <section className="mt-14" aria-labelledby="saved">
      <h2 id="saved" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">Saved tools</h2>
      {savedTools.length === 0 && goneSaved.length === 0 && <p className="mt-3 text-sm muted">Tap “Save” on any tool page to keep it here.</p>}
      {savedTools.length > 0 && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {savedTools.map((t) => (
            <ToolTile key={t.slug} tool={t} capabilityLabel={label(t.capabilities[0])} />
          ))}
        </div>
      )}
      {goneSaved.length > 0 && (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {goneSaved.map((g) => (
            <li key={g.slug} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4 text-sm">
              <p className="min-w-0 flex-1">
                <span className="font-semibold text-ink-900 dark:text-white">{g.name}</span> <span className="muted">is no longer listed.</span>
              </p>
              {g.instead ? (
                <a href={`/tools/${g.instead.slug}/`} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">
                  Try {g.instead.name}
                </a>
              ) : (
                <a href={`/best/${g.capability}/`} className="font-semibold text-brand-700 hover:underline dark:text-brand-300">
                  See alternatives
                </a>
              )}
              <button
                type="button"
                className="muted hover:underline"
                onClick={() =>
                  toggleSavedTool(g.slug)
                    .then(() => setSaved((list) => list.filter((s) => s !== g.slug)))
                    .catch(() => setError('Could not update your saved tools. Please try again.'))
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const dataSection = (
    <section className="mt-16 border-t border-ink-200 pt-8 dark:border-white/10">
      <h2 className="text-sm font-semibold text-ink-900 dark:text-white">Your data</h2>
      <p className="mt-1 text-sm muted">We store only your answers, saved tools and pipeline progress{user ? ' in your account' : ' in this browser'}.</p>
      {user && <SignInOptions user={user} />}
      <button
        type="button"
        className="mt-4 text-sm font-semibold text-rose-600 hover:underline"
        onClick={async () => {
          if (!window.confirm('Delete your answers, saved tools, progress' + (user ? ' and your account' : '') + '? This cannot be undone.')) return;
          try {
            await deleteMyData();
            window.location.assign('/');
          } catch {
            setError('For security, please sign out and sign in again, then retry deleting your account.');
          }
        }}
      >
        Delete my data{user ? ' and account' : ''}
      </button>
    </section>
  );

  const progressSection = inProgress.length > 0 && (
    <section className="mt-12" aria-labelledby="continue">
      <h2 id="continue" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">Continue where you left off</h2>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {inProgress.map(({ pipeline, done }) => (
          <li key={pipeline.slug}>
            <a href={`/pipelines/${pipeline.slug}/`} className="card card-hover block p-5">
              <span className="block font-semibold text-(--text-strong)">{pipeline.title}</span>
              <span className="mt-3 flex gap-1" aria-hidden="true">
                {Array.from({ length: pipeline.stepCount }, (_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i < done ? 'bg-ink-950 dark:bg-brand-300' : 'bg-(--rule-strong)'}`} />
                ))}
              </span>
              <span className="mt-2 block text-sm muted">
                {done} of {pipeline.stepCount} steps done
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );

  if (!profile) {
    return (
      <div>
        {user && <ConfirmEmailNotice user={user} className="mb-6" />}
        <div className="card p-8 sm:p-10">
          <p className="eyebrow">Welcome{name ? `, ${name}` : ''}</p>
          <h1 className="heading-lg mt-2">Let's build your personal AI toolkit</h1>
          <p className="mt-2 max-w-xl muted">Answer five quick questions and we will recommend the tools and pipelines that fit your goals, skills and budget.</p>
          <a href="/start/" className="btn-primary mt-6">Start the assessment</a>
        </div>
        {progressSection}
        {(savedTools.length > 0 || goneSaved.length > 0) && savedSection}
        <h2 className="mt-14 text-xl font-semibold tracking-tight text-ink-900 dark:text-white">Popular right now</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trending.map((t) => (
            <ToolTile key={t.slug} tool={t} capabilityLabel={label(t.capabilities[0])} />
          ))}
        </div>
        {(user || savedTools.length > 0) && dataSection}
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Your plan</p>
          <h1 className="heading-lg mt-2">{name ? `${name}, here` : 'Here'} is your AI toolkit</h1>
          <p className="mt-2 muted">
            Based on: {profile.tasks.map((t) => taxonomy.tasks.find((x) => x.id === t)?.label).filter(Boolean).join(', ')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <ShareButton url={planPath(profile)} title="My AI toolkit on AIToolVerse" label="Share my plan" />
          <a href="/start/" className="btn-secondary">Edit answers</a>
        </div>
      </div>

      {user && <ConfirmEmailNotice user={user} className="mt-6" />}

      {signInAvailable && !user && (
        <div className="card mt-6 flex flex-col items-start justify-between gap-3 border-brand-200 bg-brand-50/60 p-5 sm:flex-row sm:items-center dark:bg-brand-500/5">
          <p className="text-sm text-ink-700 dark:text-ink-200">Your plan is saved in this browser only. Sign in to keep it across devices.</p>
          <button type="button" className="btn-primary" onClick={() => requestSignIn().catch(() => {})}>Sign in</button>
        </div>
      )}

      {progressSection}

      {newForYou.length > 0 && (
        <section className="mt-12" aria-labelledby="new-for-you">
          <h2 id="new-for-you" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">New for your tasks</h2>
          <p className="mt-1 text-sm muted">Added since your last visit.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {newForYou.map((t) => (
              <ToolTile key={t.slug} tool={t} capabilityLabel={label(t.capabilities[0])} />
            ))}
          </div>
        </section>
      )}

      <section className="mt-12" aria-labelledby="picks">
        <h2 id="picks" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">Your top picks</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plan?.picks.map((t) => (
            <ToolTile key={t.slug} tool={t} capabilityLabel={label(t.capabilities[0])} reason={`Matches: ${t.capabilities.slice(0, 2).map(label).join(' · ')}`} />
          ))}
        </div>
      </section>

      {plan && plan.pipelines.length > 0 && (
        <section className="mt-14" aria-labelledby="paths">
          <h2 id="paths" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">Pipelines for you</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {plan.pipelines.map((p) => (
              <PipelineTile key={p.slug} pipeline={p} />
            ))}
          </div>
        </section>
      )}

      <details className="group mt-14">
        <summary className="cursor-pointer list-none text-xl font-semibold tracking-tight text-ink-900 dark:text-white [&::-webkit-details-marker]:hidden">
          More tools for each of your tasks <span className="text-sm font-normal muted group-open:hidden">(show)</span>
        </summary>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {plan?.toolkit.map((s) => (
            <div key={s.capability} className="card p-5">
              <div className="flex items-baseline justify-between">
                <h3 className="font-semibold text-ink-900 dark:text-white">{label(s.capability)}</h3>
                <a href={`/best/${s.capability}/`} className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300">More →</a>
              </div>
              <ul className="mt-3 divide-y divide-ink-100 dark:divide-white/5">
                {s.tools.map((t) => (
                  <li key={t.slug}>
                    <a href={`/tools/${t.slug}/`} className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-brand-700 dark:hover:text-brand-300">
                      <span className="font-medium">{t.name}</span>
                      <span className="truncate text-xs muted">{t.tagline.slice(0, 60)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>

      {savedSection}
      {dataSection}
    </div>
  );
}
