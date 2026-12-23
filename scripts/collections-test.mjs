// Tests for D07: private collections (src/lib/collections.ts) and their Firestore rule (firestore.rules).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CAPS,
  COLLECTION_FIELDS,
  decodeCompare,
  decodeWorkflow,
  encodeCompare,
  encodeWorkflow,
  isPreviousSiteDoc,
  MAX_PRIORITIES,
  MAX_TOOLS,
  PRIORITY_KEYS,
  mergeCollections,
  removeCompare,
  removeWorkflow,
  saveCompare,
  saveWorkflow,
  setInList,
  EMPTY_COLLECTIONS,
  readCollections,
  writeCollection,
} from '../src/lib/collections.ts';
import { saveMessage } from '../src/lib/collectionsView.ts';
import * as compareUrl from '../src/lib/compareUrl.ts';
import * as compare from '../src/lib/compare.ts';

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (e) {
    process.exitCode = 1;
    console.error(`✗ ${name}\n  ${e.message}`);
  }
};

test('compare: order and priorities round-trip; bad ones are refused', () => {
  const c = { tools: ['claude', 'chatgpt', 'gemini'], care: ['cost', 'platforms'] };
  assert.equal(encodeCompare(c), 'claude,chatgpt,gemini|cost,platforms');
  assert.deepEqual(decodeCompare('claude,chatgpt,gemini|cost,platforms'), c);
  assert.deepEqual(decodeCompare('otter-ai,fathom'), { tools: ['otter-ai', 'fathom'], care: [] });
  assert.equal(encodeCompare({ tools: ['one'], care: [] }), null, 'one tool is not a comparison');
  assert.equal(encodeCompare({ tools: ['a', 'b', 'c', 'd', 'e'], care: [] }), null, 'five is too many');
  assert.equal(encodeCompare({ tools: ['a', 'b'], care: ['colour'] }), null);
  assert.equal(encodeCompare({ tools: ['a', 'b'], care: ['cost', 'api', 'trial', 'skill'] }), null, 'four priorities');
  for (const bad of ['a,b|', 'A,b', 'a,,b', 'a,b|cost|api', 'a;b', 'a,a', 'a,b|cost,cost', 42, null, '<a>,b']) {
    assert.equal(decodeCompare(bad), null, String(bad));
  }
});

test('workflow: picks and the free switch round-trip; bad ones are refused', () => {
  const w = { pipeline: 'start-a-podcast', picks: { 'audio-editing': 'descript', 'transcription-2': 'otter-ai' }, free: true };
  const s = encodeWorkflow(w);
  assert.equal(s, 'start-a-podcast|audio-editing:descript,transcription-2:otter-ai|free');
  assert.deepEqual(decodeWorkflow(s), w);
  assert.deepEqual(decodeWorkflow('p|'), null, 'nothing chosen and not free-only: nothing to keep');
  assert.deepEqual(decodeWorkflow('p||free'), { pipeline: 'p', picks: {}, free: true });
  for (const bad of ['p', 'p|a:b|paid', 'p|a:b:c', 'p|a:b,a:c', 'P|a:b', 'p|a:', 'p|a:b;x']) assert.equal(decodeWorkflow(bad), null, bad);
  const many = Object.fromEntries(Array.from({ length: 13 }, (_, i) => [`s-${i}`, 't']));
  assert.equal(encodeWorkflow({ pipeline: 'p', picks: many, free: false }), null, 'more steps than any pipeline');
});

test('reading a record drops bad items one by one, repeats, and anything past the cap', () => {
  const c = readCollections({
    compares: ['a,b', 'nonsense|', 'a,b', 'c,d|api'],
    workflows: ['p|x:y', 'p|x:z', 'q||free', 7],
    stack: ['chatgpt', 'Bad Slug', 'chatgpt', 'claude'],
    watched: Array.from({ length: 150 }, (_, i) => `tool-${i}`),
    unrelated: ['kept elsewhere'],
  });
  assert.deepEqual(c.compares, [{ tools: ['a', 'b'], care: [] }, { tools: ['c', 'd'], care: ['api'] }]);
  assert.deepEqual(c.workflows.map((w) => w.pipeline), ['p', 'q'], 'one set of choices per pipeline, the first wins');
  assert.equal(c.workflows[0].picks.x, 'y');
  assert.deepEqual(c.stack, ['chatgpt', 'claude']);
  assert.equal(c.watched.length, CAPS.watched);
  assert.deepEqual(readCollections(undefined), { compares: [], workflows: [], stack: [], watched: [] });
  assert.deepEqual(readCollections({ compares: 'a,b' }).compares, [], 'not a list');
});

test('what is written reads back the same', () => {
  const c = readCollections({ compares: ['x,y|cost', 'y,z'], workflows: ['p|a:b'], stack: ['s'], watched: ['w'] });
  const stored = Object.fromEntries(COLLECTION_FIELDS.map((f) => [f, writeCollection(f, c)]));
  assert.deepEqual(stored, { compares: ['x,y|cost', 'y,z'], workflows: ['p|a:b'], stack: ['s'], watched: ['w'] });
  assert.deepEqual(readCollections(stored), c);
});

test('merge after sign-in: the account comes first, nothing past a cap, and what did not fit is counted', () => {
  const account = readCollections({ compares: ['a,b'], workflows: ['p|x:account'], stack: Array.from({ length: 49 }, (_, i) => `s${i}`) });
  const guest = readCollections({ compares: ['a,b', 'c,d'], workflows: ['p|x:guest', 'q|y:z'], stack: ['s1', 'new-1', 'new-2'] });
  const { merged, dropped } = mergeCollections(account, guest);
  assert.deepEqual(merged.compares.map(encodeCompare), ['a,b', 'c,d']);
  assert.deepEqual(merged.workflows.map(encodeWorkflow), ['p|x:account', 'q|y:z'], "the account's choices win for a pipeline");
  assert.equal(merged.stack.length, 50);
  assert.equal(merged.stack.at(-1), 'new-1');
  assert.equal(dropped, 1, 'new-2 did not fit');
});

test('only a document the previous site wrote is rewritten on read', () => {
  assert.equal(isPreviousSiteDoc({ favoriteToolIds: ['x'] }), true);
  assert.equal(isPreviousSiteDoc({ favoriteToolIds: ['x'], updatedAt: 1 }), true, 'its list marks it even with a date');
  assert.equal(isPreviousSiteDoc({ theme: 'dark', email: 'x' }), true, 'unknown fields and no date');
  assert.equal(isPreviousSiteDoc({ savedTools: [], updatedAt: 1 }), false);
  assert.equal(isPreviousSiteDoc({ savedTools: [], compares: ['a,b'], updatedAt: 1 }), false, 'the new lists are known');
  // A field a newer release adds is kept by this page: the document has a date, so this site wrote it.
  assert.equal(isPreviousSiteDoc({ savedTools: [], notesFromTheFuture: ['x'], updatedAt: 1 }), false);
  assert.equal(isPreviousSiteDoc({ savedTools: [] }), false, 'current fields only');
});

test('the copied comparison limits match the comparison code', () => {
  assert.equal(MAX_TOOLS, compare.MAX_TOOLS);
  assert.equal(MAX_PRIORITIES, compareUrl.MAX_PRIORITIES);
  assert.deepEqual(PRIORITY_KEYS, compareUrl.PRIORITY_KEYS);
});

test('saving a comparison: top of the list, one per tool order, never past the cap', () => {
  let r = saveCompare(EMPTY_COLLECTIONS, { tools: ['claude', 'chatgpt'], care: [] });
  assert.equal(r.outcome, 'saved');
  assert.equal(r.field, 'compares');
  r = saveCompare(r.collections, { tools: ['a', 'b'], care: [] });
  r = saveCompare(r.collections, { tools: ['claude', 'chatgpt'], care: ['cost'] });
  assert.equal(r.outcome, 'saved', 'new rows to put first update it');
  assert.deepEqual(r.collections.compares.map((c) => c.tools.join(',')), ['claude,chatgpt', 'a,b'], 'moved to the top, not doubled');
  assert.equal(saveCompare(r.collections, { tools: ['claude', 'chatgpt'], care: ['cost'] }).outcome, 'unchanged');
  assert.equal(saveCompare(r.collections, { tools: ['chatgpt', 'claude'], care: [] }).collections.compares.length, 3, 'another order is another comparison');
  assert.equal(saveCompare(r.collections, { tools: ['solo'], care: [] }).outcome, 'invalid');
  const full = { ...EMPTY_COLLECTIONS, compares: Array.from({ length: 20 }, (_, i) => ({ tools: [`t${i}`, 'x'], care: [] })) };
  const f = saveCompare(full, { tools: ['new', 'x'], care: [] });
  assert.equal(f.outcome, 'full');
  assert.equal(f.collections, full, 'nothing is dropped to make room');
  assert.equal(saveCompare(full, { tools: ['t5', 'x'], care: ['api'] }).outcome, 'saved', 'updating one is fine when full');
  assert.equal(removeCompare(r.collections, ['a', 'b']).outcome, 'removed');
  assert.equal(removeCompare(r.collections, ['b', 'a']).outcome, 'unchanged');
});

test('saving workflow choices: one per pipeline, defaults remove it, never past the cap', () => {
  let r = saveWorkflow(EMPTY_COLLECTIONS, { pipeline: 'make-a-video', picks: { script: 'claude' }, free: false });
  assert.equal(r.outcome, 'saved');
  r = saveWorkflow(r.collections, { pipeline: 'make-a-video', picks: { script: 'chatgpt' }, free: true });
  assert.equal(r.collections.workflows.length, 1);
  assert.deepEqual(r.collections.workflows[0], { pipeline: 'make-a-video', picks: { script: 'chatgpt' }, free: true });
  assert.equal(saveWorkflow(r.collections, { pipeline: 'make-a-video', picks: { script: 'chatgpt' }, free: true }).outcome, 'unchanged');
  const back = saveWorkflow(r.collections, { pipeline: 'make-a-video', picks: {}, free: false });
  assert.equal(back.outcome, 'removed', 'back to the defaults');
  assert.equal(back.collections.workflows.length, 0);
  assert.equal(saveWorkflow(r.collections, { pipeline: 'Bad Slug', picks: { a: 'b' }, free: false }).outcome, 'invalid');
  const full = { ...EMPTY_COLLECTIONS, workflows: Array.from({ length: 30 }, (_, i) => ({ pipeline: `p${i}`, picks: { a: 'b' }, free: false })) };
  assert.equal(saveWorkflow(full, { pipeline: 'new', picks: { a: 'b' }, free: false }).outcome, 'full');
  assert.equal(saveWorkflow(full, { pipeline: 'p3', picks: { a: 'c' }, free: false }).outcome, 'saved');
  assert.equal(removeWorkflow(full, 'p3').collections.workflows.length, 29);
});

test('stack and watched: add to the top, remove, and refuse past the cap', () => {
  let r = setInList(EMPTY_COLLECTIONS, 'stack', 'claude', true);
  assert.equal(r.outcome, 'saved');
  assert.equal(r.field, 'stack');
  r = setInList(r.collections, 'stack', 'chatgpt', true);
  assert.deepEqual(r.collections.stack, ['chatgpt', 'claude']);
  assert.equal(setInList(r.collections, 'stack', 'claude', true).outcome, 'unchanged', 'asked state already holds');
  assert.deepEqual(setInList(r.collections, 'stack', 'claude', false).collections.stack, ['chatgpt']);
  assert.equal(setInList(r.collections, 'watched', 'Not OK', true).outcome, 'invalid');
  const full = { ...EMPTY_COLLECTIONS, watched: Array.from({ length: 100 }, (_, i) => `t${i}`) };
  assert.equal(setInList(full, 'watched', 'new', true).outcome, 'full');
  assert.equal(setInList(full, 'watched', 't1', false).outcome, 'removed');
});

test('save wording: full, a browser that keeps nothing, and a failure never read as saved', () => {
  assert.equal(saveMessage('compares', { outcome: 'saved', kept: true }), 'Saved to your dashboard.');
  assert.match(saveMessage('compares', { outcome: 'saved', kept: false }), /this visit only/);
  assert.equal(saveMessage('compares', { outcome: 'full', kept: true }), 'Your saved comparisons are full (20). Remove one on your dashboard, then save again.');
  assert.match(saveMessage('stack', { outcome: 'full', kept: true }), /^Your stack is full \(50\)/);
  const failed = saveMessage('workflows', { failed: true });
  assert.match(failed, /Nothing changed/);
  assert.doesNotMatch(failed, /Saved/);
});

// The rules check the same shapes; a change to one must change the other.
const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
test('the rules allow exactly these fields, with the same caps and priorities', () => {
  for (const f of COLLECTION_FIELDS) assert.ok(rules.includes(`'${f}'`), `rules list ${f}`);
  assert.match(rules, new RegExp(`isSlugList\\(d\\.stack, ${CAPS.stack}\\)`));
  assert.match(rules, new RegExp(`isSlugList\\(d\\.watched, ${CAPS.watched}\\)`));
  assert.match(rules, new RegExp(`semiJoinedMatches\\(v, ${CAPS.compares}, `));
  assert.match(rules, new RegExp(`semiJoinedMatches\\(v, ${CAPS.workflows}, `));
  assert.ok(rules.includes(`(${PRIORITY_KEYS.join('|')})`), 'the rule names every priority the site offers');
});

test('every item the site writes matches the rule pattern', () => {
  const item = (fn) => {
    const body = rules.slice(rules.indexOf(`function ${fn}`));
    return new RegExp(`^${body.match(/'([^']+)'\);/)[1]}$`);
  };
  const compare = item('isCompareList');
  const workflow = item('isWorkflowList');
  for (const s of ['a,b', 'claude,chatgpt,gemini,grok|cost,platforms,open-source']) assert.match(s, compare);
  for (const s of ['a', 'a,b|', 'a,b|colour', 'a,b,c,d,e']) assert.doesNotMatch(s, compare);
  for (const s of ['p|a:b', 'p||free', 'start-a-podcast|audio-editing:descript,transcription-2:otter-ai|free']) assert.match(s, workflow);
  for (const s of ['p|a:b|paid', 'p|a', 'P|a:b']) assert.doesNotMatch(s, workflow);
});

console.log(`${passed} collection tests passed${process.exitCode ? ' (with failures)' : ''}`);
