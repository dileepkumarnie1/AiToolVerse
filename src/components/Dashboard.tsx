import { requestSignIn } from '../lib/auth';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import taxonomy from '../data/taxonomy.json';
import { CompareToggle } from './ToolActions';
import ToolAvatar from './ToolAvatar';
import SignInOptions from './SignInOptions';
import ConfirmEmailNotice from './ConfirmEmailNotice';
import ShareButton from './ShareButton';
import StackPanel from './StackPanel';
import { planPath } from '../lib/planLink';
import { recommendPipelines, recommendTools, toolkitByCapability, whyFits } from '../lib/match';
import {
  cachedUserData,
  deleteMyData,
  loadUserData,
  onCollectionsDropped,
  onUserDataChange,
  RecentSignInNeeded,
  saveProfile,
  removeComparison,
  removeWorkflowChoices,
  setStackTool,
  toggleSavedTool,
  useAuthUser,
  type CollectionSave,
} from '../lib/userData';
import { EMPTY_COLLECTIONS, type Collections } from '../lib/collections';
import { writeCompareAddress } from '../lib/compareUrl';
import { writeWorkflowAddress } from '../lib/workflowView';
import type { RowKey } from '../lib/compare';
import { ROW_LABEL } from '../lib/compareView';
import removedTools from '../data/removed-tools.json';
import { shortName } from '../lib/labels';
import type { PipelineIndexEntry, Pricing, Profile, SkillLevel, ToolIndexEntry } from '../lib/types';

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

type ToolLite = Pick<ToolIndexEntry, 'slug' | 'name' | 'logo' | 'capabilities'>;

/** A small tile: logo and name, with what it is for underneath. The tool page has the details. */
const SKILL_OPTIONS: { id: SkillLevel; label: string }[] = [
  { id: 'beginner', label: 'New to AI' },
  { id: 'intermediate', label: 'Comfortable' },
  { id: 'advanced', label: 'Power user' },
];
const BUDGET_OPTIONS: { id: Pricing; label: string }[] = [
  { id: 'free', label: 'Free only' },
  { id: 'freemium', label: 'Mostly free' },
  { id: 'paid', label: 'Paid is fine' },
];

function ToolChip({ tool, reason }: { tool: ToolLite; reason?: string }) {
  return (
    <div className="card card-hover tool-tile group flex items-center gap-3 p-3">
      <ToolAvatar slug={tool.slug} name={tool.name} logo={tool.logo} />
      <span className="min-w-0 flex-1">
        <a href={`/tools/${tool.slug}/`} className="tile-link block truncate text-sm font-semibold text-(--text-strong) group-hover:underline">
          {shortName(tool.name)}
        </a>
        <span className="block truncate text-xs muted">{label(tool.capabilities[0])}</span>
        {reason && <span className="block text-xs text-(--text)">{reason}</span>}
      </span>
      <CompareToggle slug={tool.slug} name={tool.name} />
    </div>
  );
}

/** A proven path in one glance: the tools in order as logos, the title, and how long it takes. */
function PathCard({ pipeline }: { pipeline: PipelineIndexEntry }) {
  return (
    <a href={`/pipelines/${pipeline.slug}/`} className="card card-hover group flex h-full flex-col gap-3 p-4">
      <span className="flow" aria-hidden="true">
        {pipeline.flow.map((t, i) => (
          <span key={`${t.slug}-${i}`} className="contents">
            {i > 0 && <span className="flow-link" />}
            <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} size="sm" />
          </span>
        ))}
      </span>
      <span className="font-semibold leading-snug text-(--text-strong) group-hover:underline">{pipeline.title}</span>
      <span className="mt-auto text-xs muted">
        {pipeline.stepCount} steps · {pipeline.timeToResult}
      </span>
    </a>
  );
}

function Section({ id, title, more, children }: { id: string; title: string; more?: { href: string; text: string }; children: ReactNode }) {
  return (
    <section className="mt-10" aria-labelledby={id}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id} className="text-lg font-semibold tracking-tight text-(--text-strong)">{title}</h2>
        {more && (
          <a href={more.href} className="shrink-0 text-sm font-semibold text-(--accent-ink) hover:underline">
            {more.text}
          </a>
        )}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const chipGrid = 'grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3';

export default function Dashboard() {
  const { ready, user, signInAvailable } = useAuthUser();
  const [tools, setTools] = useState<ToolIndexEntry[] | null>(null);
  const [pipelines, setPipelines] = useState<PipelineIndexEntry[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [progress, setProgress] = useState<string[]>([]);
  const [collections, setCollections] = useState<Collections>(EMPTY_COLLECTIONS);
  // A failed removal or a merge that did not fit: said once at the top, never instead of the dashboard.
  const [notice, setNotice] = useState('');
  const [since] = useState(previousVisit);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  // Account and data problems show next to the delete button, not instead of the whole dashboard.
  const [dataError, setDataError] = useState('');

  useEffect(() => {
    const ok = (r: Response) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))));
    Promise.all([fetch('/data/tools.json').then(ok), fetch('/data/pipelines.json').then(ok)])
      .then(([t, p]) => {
        setError('');
        setTools(t);
        setPipelines(p);
      })
      .catch(() => setError('Could not load the tools.'));
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Show this browser's copy of the account at once, then refresh it from the account.
    const cached = user ? cachedUserData(user.uid) : null;
    if (cached) {
      setProfile(cached.profile);
      setSaved(cached.savedTools);
      setProgress(cached.progress);
      setCollections(cached.collections);
      setLoaded(true);
    }
    const refresh = () =>
      loadUserData()
        .then((d) => {
          setProfile(d.profile);
          setSaved(d.savedTools);
          setProgress(d.progress);
          setCollections(d.collections);
        })
        .catch(() => {
          if (!cached) setError('Could not load your saved data.');
        })
        .finally(() => setLoaded(true));
    refresh();
    return onUserDataChange(refresh);
  }, [ready, user]);

  useEffect(
    () =>
      onCollectionsDropped((n) =>
        setNotice(`${n} ${n === 1 ? 'item' : 'items'} saved before you signed in did not fit your account's lists, so ${n === 1 ? 'it was' : 'they were'} not added.`),
      ),
    [],
  );

  const plan = useMemo(() => {
    if (!tools || !profile) return null;
    // Logos, not paragraphs: six picks, three proven paths, then a short row per task without repeating the picks.
    const picks = recommendTools(tools, profile, 6);
    const shown = new Set(picks.map((t) => t.slug));
    return {
      picks,
      pipelines: recommendPipelines(pipelines, profile, 3),
      toolkit: toolkitByCapability(tools, profile, 4, 6)
        .map((s) => ({ ...s, tools: s.tools.filter((t) => !shown.has(t.slug)).slice(0, 3) }))
        .filter((s) => s.tools.length > 0),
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
        .slice(0, 6);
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
      4,
    );
  }, [tools, profile, since]);

  const savedTools = useMemo(() => (tools ? saved.map((s) => tools.find((t) => t.slug === s)).filter((t) => t !== undefined) : []), [tools, saved]);
  const goneSaved = useMemo(
    () =>
      tools
        ? saved
            // Every saved tool no longer in the catalog stays visible with a Remove button, with or without a note.
            .filter((s) => !tools.some((t) => t.slug === s))
            .map((s) => {
              const note: Partial<RemovedNote> = removedNotes[s] ?? {};
              return { slug: s, name: note.name ?? s, capability: note.capability, instead: tools.find((t) => t.slug === note.replacement) };
            })
        : [],
    [tools, saved],
  );

  const toolName = (slug: string) => tools?.find((t) => t.slug === slug)?.name ?? removedNotes[slug]?.name ?? slug;
  const listed = (slug: string) => Boolean(tools?.some((t) => t.slug === slug));
  const change = (job: Promise<CollectionSave>) => {
    setNotice('');
    job
      .then((r) => setCollections(r.collections))
      .catch(() => setNotice(navigator.onLine ? 'Could not remove it. Please try again.' : 'You seem to be offline. Nothing was removed.'));
  };

  if (error)
    return (
      <div className="card p-6" role="alert">
        <p className="text-rose-600 dark:text-rose-400">{error} Check your connection.</p>
        <button
          type="button"
          className="btn-secondary mt-4"
          // Tools or saved data: loading the page again retries both.
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  if (!loaded || !tools) return <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-white/5" aria-label="Loading" />;

  const name = user?.displayName?.split(' ')[0];

  const savedSection = (
    <Section id="saved" title="Saved tools">
      {savedTools.length === 0 && goneSaved.length === 0 && <p className="text-sm muted">Tap “Save” on any tool page to keep it here.</p>}
      {savedTools.length > 0 && (
        <div className={chipGrid}>
          {savedTools.map((t) => (
            <ToolChip key={t.slug} tool={t} />
          ))}
        </div>
      )}
      {goneSaved.length > 0 && (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {goneSaved.map((g) => (
            <li key={g.slug} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4 text-sm">
              <p className="min-w-0 flex-1">
                <span className="font-semibold text-(--text-strong)">{g.name}</span> <span className="muted">is no longer listed.</span>
              </p>
              {g.instead ? (
                <a href={`/tools/${g.instead.slug}/`} className="font-semibold text-(--accent-ink) hover:underline">
                  Try {g.instead.name}
                </a>
              ) : (
                <a href={g.capability ? `/best/${g.capability}/` : '/tools/'} className="font-semibold text-(--accent-ink) hover:underline">
                  See alternatives
                </a>
              )}
              <button
                type="button"
                className="muted hover:underline"
                onClick={() =>
                  toggleSavedTool(g.slug, false)
                    .then((r) => setSaved(r.savedTools))
                    .catch(() => setError('Could not update your saved tools. Please try again.'))
                }
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );

  const removeButton = (what: string, job: () => Promise<CollectionSave>) => (
    <button type="button" className="text-sm muted hover:underline" onClick={() => change(job())}>
      Remove<span className="sr-only"> {what}</span>
    </button>
  );

  const workflowsSection = collections.workflows.length > 0 && (
    <Section id="saved-workflows" title="Your saved workflows">
      <ul className="grid gap-3 sm:grid-cols-2">
        {collections.workflows.map((w) => {
          const p = pipelines.find((x) => x.slug === w.pipeline);
          const title = p?.title ?? w.pipeline;
          const n = Object.keys(w.picks).length;
          const q = writeWorkflowAddress('', { picks: w.picks, dropped: [] }, w.free);
          return (
            <li key={w.pipeline} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-(--text-strong)">{title}</span>
                <span className="block text-xs muted">
                  {p ? [n > 0 && `${n} ${n === 1 ? 'tool' : 'tools'} chosen`, w.free && 'free tools only'].filter(Boolean).join(' · ') : 'This pipeline is no longer listed.'}
                </span>
              </span>
              {p && (
                <a href={`/pipelines/${w.pipeline}/${q}`} className="text-sm font-semibold text-(--accent-ink) hover:underline">
                  Open<span className="sr-only"> {title}</span>
                </a>
              )}
              {removeButton(title, () => removeWorkflowChoices(w.pipeline))}
            </li>
          );
        })}
      </ul>
    </Section>
  );

  const comparesSection = collections.compares.length > 0 && (
    <Section id="saved-compares" title="Saved comparisons" more={{ href: '/compare/custom/', text: 'New comparison →' }}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {collections.compares.map((c) => {
          const title = c.tools.map(toolName).join(' vs ');
          const gone = c.tools.filter((t) => !listed(t));
          return (
            <li key={c.tools.join(',')} className="card flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <span className="min-w-0 flex-1">
                <span className="flex gap-1" aria-hidden="true">
                  {c.tools.map((t) => {
                    const tool = tools.find((x) => x.slug === t);
                    return tool ? <ToolAvatar key={t} slug={t} name={tool.name} logo={tool.logo} size="sm" /> : null;
                  })}
                </span>
                <span className="mt-2 block font-semibold text-(--text-strong)">{title}</span>
                {c.care.length > 0 && (
                  <span className="block text-xs muted">Shown first: {c.care.map((k) => ROW_LABEL[k as RowKey].toLowerCase()).join(', ')}</span>
                )}
                {gone.length > 0 && <span className="block text-xs muted">{gone.map(toolName).join(', ')} no longer listed, so left out when opened.</span>}
              </span>
              <a href={`/compare/custom/${writeCompareAddress('', c.tools, c.care as RowKey[])}`} className="text-sm font-semibold text-(--accent-ink) hover:underline">
                Open<span className="sr-only"> {title}</span>
              </a>
              {removeButton(title, () => removeComparison(c.tools))}
            </li>
          );
        })}
      </ul>
    </Section>
  );

  const stackSection = collections.stack.length > 0 && (
    <Section id="stack" title="My AI stack">
      <StackPanel stack={collections.stack} index={tools} uid={user?.uid ?? null} onChange={change} />
    </Section>
  );

  const noticeLine = notice && (
    <p className="mt-6 text-sm text-rose-600 dark:text-rose-400" role="alert">
      {notice}
    </p>
  );
  const hasCollections = collections.workflows.length + collections.compares.length + collections.stack.length > 0;

  // Account settings are needed rarely, so they stay folded away at the bottom.
  const dataSection = (
    <details className="group mt-14 border-t border-(--rule) pt-6">
      <summary className="cursor-pointer list-none text-sm font-semibold text-(--text-strong) [&::-webkit-details-marker]:hidden">
        Account and data <span className="font-normal muted group-open:hidden">(show)</span>
      </summary>
      <p className="mt-3 text-sm muted">
        We store only your answers, saved tools, pipeline progress, saved comparisons and workflows, and your stack{user ? ' in your account' : ' in this browser'}.
      </p>
      {user && <SignInOptions user={user} />}
      <button
        type="button"
        className="mt-4 text-sm font-semibold text-rose-600 hover:underline"
        onClick={async () => {
          if (!window.confirm('Delete your answers, saved tools, progress, saved comparisons, workflows and stack' + (user ? ' and your account' : '') + '? This cannot be undone.')) return;
          setDataError('');
          try {
            try {
              await deleteMyData();
            } catch (e) {
              if (!(e instanceof RecentSignInNeeded)) throw e;
              // Nothing is deleted yet. Confirm it is really this person, then delete.
              const { reauthenticate } = await import('../lib/auth');
              // A closed or blocked window counts as "not confirmed": still nothing deleted.
              if (!(await reauthenticate().catch(() => false))) {
                setDataError('For your safety, sign out and sign in again, then delete within a few minutes. Nothing was deleted.');
                return;
              }
              await deleteMyData();
            }
            window.location.assign('/');
          } catch {
            setDataError(
              navigator.onLine
                ? 'Could not finish deleting your data. Please try again.'
                : 'You seem to be offline. Nothing was deleted. Connect and try again.',
            );
          }
        }}
      >
        Delete my data{user ? ' and account' : ''}
      </button>
      {dataError && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400" role="alert">
          {dataError}
        </p>
      )}
    </details>
  );

  const progressSection = inProgress.length > 0 && (
    <Section id="continue" title="Continue where you left off">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {inProgress.map(({ pipeline, done }) => (
          <li key={pipeline.slug}>
            <a href={`/pipelines/${pipeline.slug}/`} className="card card-hover block p-4">
              <span className="block font-semibold text-(--text-strong)">{pipeline.title}</span>
              <span className="mt-3 flex gap-1" aria-hidden="true">
                {Array.from({ length: pipeline.stepCount }, (_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i < done ? 'bg-ink-950 dark:bg-brand-300' : 'bg-(--rule-strong)'}`} />
                ))}
              </span>
              <span className="mt-2 block text-xs muted">
                {done} of {pipeline.stepCount} steps done
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );

  if (!profile) {
    return (
      <div>
        {user && <ConfirmEmailNotice user={user} className="mb-6" />}
        <div className="card p-6 sm:p-8">
          <p className="eyebrow">Welcome{name ? `, ${name}` : ''}</p>
          <h1 className="heading-lg mt-2">Let's build your AI toolkit</h1>
          <p className="mt-2 max-w-xl muted">Five quick questions, then the tools and step-by-step paths that fit you.</p>
          <a href="/start/" className="btn-primary mt-6">Start the assessment</a>
        </div>
        {noticeLine}
        {progressSection}
        {workflowsSection}
        {comparesSection}
        {stackSection}
        {(savedTools.length > 0 || goneSaved.length > 0) && savedSection}
        <Section id="popular" title="Popular right now" more={{ href: '/trending/', text: 'Trending →' }}>
          <div className={chipGrid}>
            {trending.map((t) => (
              <ToolChip key={t.slug} tool={t} />
            ))}
          </div>
        </Section>
        {(user || savedTools.length > 0 || goneSaved.length > 0 || progress.length > 0 || hasCollections) && dataSection}
      </div>
    );
  }

  const taskLabels = profile.tasks.map((t) => taxonomy.tasks.find((x) => x.id === t)?.label).filter(Boolean);
  // Level and budget change the picks at once; the answers are saved the same way as the assessment's.
  const changeAnswer = (patch: Partial<Profile>) => {
    const before = profile;
    const next = { ...profile, ...patch };
    setProfile(next);
    setNotice('');
    saveProfile(next).catch(() => {
      setProfile(before);
      setNotice(navigator.onLine ? 'Could not save that change. Please try again.' : 'You seem to be offline. Nothing was changed.');
    });
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="eyebrow">Your plan</p>
          <h1 className="heading-lg mt-2">{name ? `Hi ${name}, here's your toolkit` : 'Your AI toolkit'}</h1>
          {taskLabels.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Based on your tasks">
              {taskLabels.map((t) => (
                <li key={t} className="chip">{t}</li>
              ))}
            </ul>
          )}
          <div className="plan-answers mt-3">
            <label className="stack-field">
              Level
              <select value={profile.skill} onChange={(e) => changeAnswer({ skill: e.target.value as SkillLevel })}>
                {SKILL_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="stack-field">
              Budget
              <select value={profile.budget} onChange={(e) => changeAnswer({ budget: e.target.value as Pricing })}>
                {BUDGET_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>{o.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <ShareButton url={planPath(profile)} title="My AI toolkit on AIToolVerse" label="Share" />
          <a href="/start/" className="btn-secondary">Edit answers</a>
        </div>
      </div>

      {user && <ConfirmEmailNotice user={user} className="mt-6" />}

      {signInAvailable && !user && (
        <div className="card mt-6 flex flex-col items-start justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <p className="text-sm text-(--text)">Your plan is saved in this browser only. Sign in to keep it across devices.</p>
          <button type="button" className="btn-primary" onClick={() => requestSignIn().catch(() => {})}>Sign in</button>
        </div>
      )}

      {noticeLine}
      {progressSection}
      {workflowsSection}
      {comparesSection}
      {stackSection}
      {(savedTools.length > 0 || goneSaved.length > 0) && savedSection}

      <Section id="picks" title="Your top tools, and why they fit">
        <div className={chipGrid}>
          {plan?.picks.map((t) => (
            <ToolChip key={t.slug} tool={t} reason={whyFits(t, profile).join(' · ')} />
          ))}
        </div>
      </Section>

      {plan && plan.pipelines.length > 0 && (
        <Section id="paths" title="Proven paths for you" more={{ href: '/pipelines/', text: 'All paths →' }}>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {plan.pipelines.map((p) => (
              <PathCard key={p.slug} pipeline={p} />
            ))}
          </div>
        </Section>
      )}

      {newForYou.length > 0 && (
        <Section id="new-for-you" title="New since your last visit">
          <div className={chipGrid}>
            {newForYou.map((t) => (
              <ToolChip key={t.slug} tool={t} />
            ))}
          </div>
        </Section>
      )}

      {plan && plan.toolkit.length > 0 && (
        <Section id="by-task" title="More for each task">
          <ul className="card divide-y divide-(--rule)">
            {plan.toolkit.map((s) => (
              <li key={s.capability} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <span className="w-full text-sm font-semibold text-(--text-strong) sm:w-44 sm:shrink-0">{label(s.capability)}</span>
                <span className="flex min-w-0 flex-1 flex-wrap gap-x-4 gap-y-2">
                  {s.tools.map((t) => (
                    <a key={t.slug} href={`/tools/${t.slug}/`} className="flex items-center gap-2 text-sm text-(--text) hover:text-(--text-strong) hover:underline">
                      <ToolAvatar slug={t.slug} name={t.name} logo={t.logo} size="sm" />
                      {shortName(t.name)}
                    </a>
                  ))}
                </span>
                <a href={`/best/${s.capability}/`} className="text-sm font-semibold text-(--accent-ink) hover:underline">
                  See all
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {savedTools.length === 0 && goneSaved.length === 0 && savedSection}
      {dataSection}
    </div>
  );
}
