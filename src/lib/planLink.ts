/**
 * Shareable plans: a plan is just the assessment answers, so it fits in a link (/plan/?t=…&g=…).
 * Only taxonomy ids go in the link, never anything about the person. Unknown ids are dropped on read.
 */
import taxonomy from '../data/taxonomy.json' with { type: 'json' };
import type { Pricing, Profile, SkillLevel } from './types';

const SKILLS: SkillLevel[] = ['beginner', 'intermediate', 'advanced'];
const BUDGETS: Pricing[] = ['free', 'freemium', 'paid'];
const MAX_TASKS = 5;

export const planPath = (p: Profile) => {
  const q = new URLSearchParams();
  q.set('t', p.tasks.join(','));
  if (p.goals.length) q.set('g', p.goals.join(','));
  if (p.interests.length) q.set('i', p.interests.join(','));
  q.set('s', p.skill);
  q.set('b', p.budget);
  return `/plan/?${q.toString().replace(/%2C/g, ',')}`;
};

const ids = (value: string | null, known: { id: string }[], max: number) => {
  const allowed = new Set(known.map((k) => k.id));
  return [...new Set((value ?? '').split(',').filter((id) => allowed.has(id)))].slice(0, max);
};

/** The plan in a /plan/ link, or null when the link has no usable tasks. */
export const planFromSearch = (search: string): Profile | null => {
  const q = new URLSearchParams(search);
  const tasks = ids(q.get('t'), taxonomy.tasks, MAX_TASKS);
  if (!tasks.length) return null;
  const skill = q.get('s') as SkillLevel;
  const budget = q.get('b') as Pricing;
  return {
    tasks,
    goals: ids(q.get('g'), taxonomy.goals, taxonomy.goals.length),
    interests: ids(q.get('i'), taxonomy.interests, taxonomy.interests.length),
    skill: SKILLS.includes(skill) ? skill : 'beginner',
    budget: BUDGETS.includes(budget) ? budget : 'freemium',
  };
};
