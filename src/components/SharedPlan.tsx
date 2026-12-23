import { useEffect, useMemo, useState } from 'react';
import taxonomy from '../data/taxonomy.json';
import ToolTile from './ToolTile';
import PipelineTile from './PipelineTile';
import ShareButton from './ShareButton';
import { recommendPipelines, recommendTools, whyFits } from '../lib/match';
import { planFromSearch, planPath } from '../lib/planLink';
import { loadUserData, saveProfile } from '../lib/userData';
import type { PipelineIndexEntry, Profile, ToolIndexEntry } from '../lib/types';

const capLabel = new Map(taxonomy.capabilities.map((c) => [c.id, c.label]));
const label = (id: string) => capLabel.get(id) ?? id;
const SKILL = { beginner: 'New to AI', intermediate: 'Comfortable with AI', advanced: 'AI power user' };
const BUDGET = { free: 'Free tools only', freemium: 'Mostly free', paid: 'Paid is fine' };

/** A plan someone shared as a link (/plan/?t=…). Shows it read-only, with a way to make your own or adopt it. */
export default function SharedPlan() {
  const [plan, setPlan] = useState<Profile | null | undefined>(undefined);
  const [tools, setTools] = useState<ToolIndexEntry[] | null>(null);
  const [pipelines, setPipelines] = useState<PipelineIndexEntry[]>([]);
  const [error, setError] = useState('');
  const [adopting, setAdopting] = useState(false);

  useEffect(() => {
    setPlan(planFromSearch(window.location.search));
    Promise.all([fetch('/data/tools.json').then((r) => r.json()), fetch('/data/pipelines.json').then((r) => r.json())])
      .then(([t, p]) => {
        setTools(t);
        setPipelines(p);
      })
      .catch(() => setError('Could not load tools. Please refresh.'));
  }, []);

  const result = useMemo(
    () => (plan && tools ? { picks: recommendTools(tools, plan, 6), pipelines: recommendPipelines(pipelines, plan, 3) } : null),
    [plan, tools, pipelines],
  );

  if (plan === null)
    return (
      <div className="card p-8">
        <h1 className="heading-lg">This plan link is incomplete</h1>
        <p className="mt-2 muted">It may have been cut off when it was copied. You can make your own plan in about a minute.</p>
        <a href="/start/" className="btn-primary mt-6">
          Make my plan
        </a>
      </div>
    );
  if (error) return <p className="card p-6 text-rose-600">{error}</p>;
  if (!plan || !result) return <div className="h-64 animate-pulse rounded-2xl bg-ink-100 dark:bg-white/5" aria-label="Loading" />;

  const tasks = plan.tasks.map((t) => taxonomy.tasks.find((x) => x.id === t)?.label).filter(Boolean);

  const adopt = async () => {
    setAdopting(true);
    try {
      const { profile } = await loadUserData();
      if (profile && !window.confirm('Replace your current plan with this one?')) return setAdopting(false);
      await saveProfile(plan);
      window.location.assign('/dashboard/');
    } catch {
      setAdopting(false);
    }
  };

  return (
    <div>
      <p className="eyebrow">Shared plan</p>
      <h1 className="heading-lg mt-2">A shared AI toolkit</h1>
      <p className="mt-2 muted">
        Based on: {tasks.join(', ')} · {SKILL[plan.skill]} · {BUDGET[plan.budget]}
      </p>

      <div className="card mt-8 flex flex-col items-start justify-between gap-4 border-brand-200 bg-brand-50/60 p-5 sm:flex-row sm:items-center dark:bg-brand-500/5">
        <p className="text-sm text-ink-700 dark:text-ink-200">
          <strong className="text-(--text-strong)">Someone shared this plan with you.</strong> Answer two quick steps to get one picked for you, or start
          from this one.
        </p>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button type="button" className="btn-secondary" disabled={adopting} onClick={adopt}>
            {adopting ? 'Saving…' : 'Use this plan'}
          </button>
          <a href="/start/" className="btn-primary">
            Make my own
          </a>
        </div>
      </div>

      <section className="mt-12" aria-labelledby="picks">
        <h2 id="picks" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">
          Top picks
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.picks.map((t) => (
            <ToolTile
              key={t.slug}
              tool={t}
              capabilityLabel={label(t.capabilities[0])}
              reason={`Why it fits: ${(whyFits(t, plan).join(' · ') || t.capabilities.slice(0, 2).map(label).join(' · '))}`}
            />
          ))}
        </div>
      </section>

      {result.pipelines.length > 0 && (
        <section className="mt-14" aria-labelledby="paths">
          <h2 id="paths" className="text-xl font-semibold tracking-tight text-ink-900 dark:text-white">
            Step-by-step pipelines
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {result.pipelines.map((p) => (
              <PipelineTile key={p.slug} pipeline={p} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-14 flex flex-wrap items-center gap-3 border-t border-(--rule) pt-8">
        <ShareButton url={planPath(plan)} title="An AI toolkit on AIToolVerse" label="Share this plan" />
        <p className="text-sm muted">The link holds only the answers above, nothing about who made it.</p>
      </div>
    </div>
  );
}
