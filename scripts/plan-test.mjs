// U08c: "Why this fits", old plan links and stack share links. Run: npm run test:plan
import assert from 'node:assert/strict';
import { whyFits } from '../src/lib/match.ts';
import { planFromSearch, planPath } from '../src/lib/planLink.ts';
import { STACK_SHARE_MAX, stackFromSearch, stackPath } from '../src/lib/stackLink.ts';

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`✘ ${name}\n  ${e.message}`);
    process.exitCode = 1;
  }
};

const profile = { goals: [], tasks: ['write'], interests: ['youtube'], skill: 'beginner', budget: 'freemium' };

test('why this fits: the task it serves, a free start and an easy start', () => {
  assert.deepEqual(whyFits({ capabilities: ['writing'], pricing: 'freemium', skillLevel: 'beginner' }, profile), [
    'For Write & communicate',
    'Free plan',
    'Easy to start',
  ]);
});

test('why this fits: an interest counts; a paid tool is never called free; at most three', () => {
  const r = whyFits({ capabilities: ['video-editing'], pricing: 'paid', skillLevel: 'intermediate' }, profile);
  assert.deepEqual(r, ['For YouTube & short video']);
  assert.ok(whyFits({ capabilities: ['writing', 'video-editing'], pricing: 'free', skillLevel: 'beginner' }, profile).length <= 3);
});

test('why this fits: no budget reason when paid is fine', () => {
  assert.ok(!whyFits({ capabilities: ['writing'], pricing: 'free', skillLevel: 'advanced' }, { ...profile, budget: 'paid' }).some((r) => /Free/.test(r)));
});

test('old plan links still open, including ones with goals and interests', () => {
  const old = '/plan/?t=write,code&g=work&i=youtube&s=intermediate&b=free';
  const p = planFromSearch(old.slice(old.indexOf('?')));
  assert.deepEqual(p, { tasks: ['write', 'code'], goals: ['work'], interests: ['youtube'], skill: 'intermediate', budget: 'free' });
  assert.equal(planPath(p), old);
  const short = planFromSearch('?t=write&s=beginner&b=freemium');
  assert.deepEqual(short.goals, []);
});

test('stack share links hold well-formed slugs only, once, in order, capped', () => {
  assert.equal(stackPath(['chatgpt', 'claude', 'chatgpt']), '/stack/?tools=chatgpt,claude');
  assert.deepEqual(stackFromSearch('?tools=claude,ChatGPT,../x,claude,canva-ai'), { slugs: ['claude', 'canva-ai'], extra: 0 });
  const many = Array.from({ length: STACK_SHARE_MAX + 3 }, (_, i) => `t${i}`).join(',');
  const r = stackFromSearch(`?tools=${many}`);
  assert.equal(r.slugs.length, STACK_SHARE_MAX);
  assert.equal(r.extra, 3);
  assert.deepEqual(stackFromSearch(''), { slugs: [], extra: 0 });
});

console.log(`${passed} plan and share tests passed${process.exitCode ? ' (with failures)' : ''}`);
