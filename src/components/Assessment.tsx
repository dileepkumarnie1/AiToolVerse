import { requestSignIn } from '../lib/auth';
import { useEffect, useRef, useState } from 'react';
import taxonomy from '../data/taxonomy.json';
import { planPath } from '../lib/planLink';
import { browserKeepsData, loadUserData, saveProfile, useAuthUser } from '../lib/userData';
import type { Choice, Pricing, Profile, SkillLevel } from '../lib/types';

// Two steps to a first result (U08c): what to do with AI, then level and budget. Goals and interests are optional extras.
type StepId = 'tasks' | 'about';
const STEPS: { id: StepId; title: string; hint: string }[] = [
  { id: 'tasks', title: 'What do you want AI to help with?', hint: 'Pick up to five. This shapes your picks most.' },
  { id: 'about', title: 'A bit about you', hint: 'Change these any time on your plan.' },
];

const SKILLS: { id: SkillLevel; label: string; description: string }[] = [
  { id: 'beginner', label: 'New to AI', description: 'I have tried ChatGPT a few times, at most.' },
  { id: 'intermediate', label: 'Comfortable', description: 'I use a few AI tools regularly.' },
  { id: 'advanced', label: 'Power user', description: 'I am technical or happy to set things up.' },
];
const BUDGETS: { id: Pricing; label: string; description: string }[] = [
  { id: 'free', label: 'Free only', description: 'Free tools and free plans.' },
  { id: 'freemium', label: 'Mostly free', description: 'Free plans first; paid if it is clearly worth it.' },
  { id: 'paid', label: 'Paid is fine', description: 'Show me the best, whatever the price.' },
];

const MAX_TASKS = 5;

export default function Assessment() {
  const { ready, user, signInAvailable } = useAuthUser();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<Profile>({ goals: [], tasks: [], interests: [], skill: 'beginner', budget: 'freemium' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const touched = useRef(false);

  useEffect(() => {
    if (!ready) return;
    loadUserData()
      .then(({ profile: existing }) => {
        // Answers that arrive after the visitor started ticking never overwrite their choices.
        if (touched.current) return;
        const goal = new URLSearchParams(window.location.search).get('goal');
        const preset = goal && taxonomy.goals.some((g) => g.id === goal) ? [goal] : [];
        if (existing) setProfile({ ...existing, goals: [...new Set([...existing.goals, ...preset])] });
        else if (preset.length) setProfile((p) => ({ ...p, goals: preset }));
      })
      .catch(() => {});
  }, [ready, user]);

  const current = STEPS[step];
  const toggle = (key: 'goals' | 'tasks' | 'interests', id: string) => {
    touched.current = true;
    setProfile((p) => {
      const list = p[key];
      if (list.includes(id)) return { ...p, [key]: list.filter((x) => x !== id) };
      if (key === 'tasks' && list.length >= MAX_TASKS) return p;
      return { ...p, [key]: [...list, id] };
    });
  };

  const canContinue = current.id === 'tasks' ? profile.tasks.length > 0 : true;

  const finish = async (withSignIn: boolean) => {
    setSaving(true);
    setError('');
    try {
      if (withSignIn && !(await requestSignIn())) {
        setSaving(false);
        return;
      }
      await saveProfile(profile);
      // A browser that keeps nothing would show an empty dashboard: open the plan from its link instead.
      window.location.assign(!withSignIn && !user && !browserKeepsData() ? planPath(profile) : '/dashboard/');
    } catch (e) {
      console.warn(e);
      setError('Could not save your answers. Check your connection and try again.');
      setSaving(false);
    }
  };

  const multi = (key: 'goals' | 'tasks' | 'interests', options: Choice[]) => (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const active = profile[key].includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={active}
            onClick={() => toggle(key, o.id)}
            className={`rounded-xl border p-4 text-left transition-colors duration-150 ${
              active
                ? 'border-ink-950 bg-(--paper-2) ring-1 ring-ink-950 dark:border-brand-300 dark:bg-(--paper-3) dark:ring-brand-300'
                : 'border-(--rule) bg-(--paper-2) hover:border-(--rule-strong)'
            }`}
          >
            <span className="block font-medium text-(--text-strong)">{o.label}</span>
            {o.description && <span className="mt-0.5 block text-sm muted">{o.description}</span>}
          </button>
        );
      })}
    </div>
  );

  const single = <T extends string>(value: T, options: { id: T; label: string; description: string }[], set: (v: T) => void) => (
    <div className="grid gap-3" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => {
            touched.current = true;
            set(o.id);
          }}
          className={`rounded-xl border p-4 text-left transition-colors duration-150 ${
            value === o.id
              ? 'border-ink-950 bg-(--paper-2) ring-1 ring-ink-950 dark:border-brand-300 dark:bg-(--paper-3) dark:ring-brand-300'
              : 'border-(--rule) bg-(--paper-2) hover:border-(--rule-strong)'
          }`}
        >
          <span className="block font-medium text-(--text-strong)">{o.label}</span>
          <span className="mt-0.5 block text-sm muted">{o.description}</span>
        </button>
      ))}
    </div>
  );

  const isLast = step === STEPS.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-2" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s.id} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-ink-950 dark:bg-brand-300' : 'bg-(--rule)'}`} />
        ))}
      </div>
      <p className="mt-6 text-sm muted">
        Step {step + 1} of {STEPS.length}
      </p>
      <h1 className="heading-lg mt-1">{current.title}</h1>
      <p className="mt-2 muted">{current.hint}</p>

      <div className="mt-8">
        {current.id === 'tasks' && multi('tasks', taxonomy.tasks)}
        {current.id === 'about' && (
          <div className="grid gap-8">
            <fieldset>
              <legend className="font-medium text-(--text-strong)">How comfortable are you with AI tools?</legend>
              <div className="mt-3">{single(profile.skill, SKILLS, (skill) => setProfile((p) => ({ ...p, skill })))}</div>
            </fieldset>
            <fieldset>
              <legend className="font-medium text-(--text-strong)">What is your budget?</legend>
              <div className="mt-3">{single(profile.budget, BUDGETS, (budget) => setProfile((p) => ({ ...p, budget })))}</div>
            </fieldset>
            <details className="card p-4" open={profile.goals.length + profile.interests.length > 0}>
              <summary className="cursor-pointer font-medium text-(--text-strong)">Anything else? (optional)</summary>
              <p className="mt-3 text-sm muted">Why you are here and your hobbies add a few picks and pipelines.</p>
              <h3 className="mt-4 text-sm font-semibold text-(--text-strong)">What brings you here?</h3>
              <div className="mt-2">{multi('goals', taxonomy.goals)}</div>
              <h3 className="mt-6 text-sm font-semibold text-(--text-strong)">Any hobbies or passions?</h3>
              <div className="mt-2">{multi('interests', taxonomy.interests)}</div>
            </details>
          </div>
        )}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-secondary" disabled={step === 0 || saving} onClick={() => setStep((s) => s - 1)}>
          Back
        </button>
        {!isLast && (
          <button type="button" className="btn-primary" disabled={!canContinue} onClick={() => setStep((s) => s + 1)}>
            Continue
          </button>
        )}
        {isLast && (
          <div className="flex flex-wrap gap-2">
            {signInAvailable && !user ? (
              <>
                <button type="button" className="btn-secondary" disabled={saving} onClick={() => finish(false)}>
                  Continue without account
                </button>
                <button type="button" className="btn-primary" disabled={saving} onClick={() => finish(true)}>
                  {saving ? 'Saving…' : 'Sign in & save my plan'}
                </button>
              </>
            ) : (
              <button type="button" className="btn-primary" disabled={saving} onClick={() => finish(false)}>
                {saving ? 'Saving…' : 'See my plan'}
              </button>
            )}
          </div>
        )}
      </div>
      {error && (
        <p className="mt-3 text-sm text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}
      <p className="mt-8 text-xs muted">
        Your answers are only used to recommend tools. Without an account they stay in this browser. With an account they are stored privately
        and you can delete them any time.
      </p>
    </div>
  );
}
