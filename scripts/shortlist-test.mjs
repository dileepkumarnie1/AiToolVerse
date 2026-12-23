// Tests for D04: the Compare tray, recent views and search history (src/lib/shortlist.ts, src/lib/shortlistStore.ts).
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:shortlist`.
import assert from 'node:assert/strict';
import { addPick, cleanList, compareHref, movePick, pushRecent, pushSearch, reconcile, removePick, replacePick, toolsFromSearch } from '../src/lib/shortlist.ts';
import { createShortlistStore } from '../src/lib/shortlistStore.ts';

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error(`✗ ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
};

// A browser's localStorage shared by several tabs: a write in one tab fires `storage` in the others.
const browser = () => {
  const data = new Map();
  const tabs = new Set();
  const notify = (from, key) => {
    for (const tab of tabs) if (tab !== from) tab.dispatchEvent(Object.assign(new Event('storage'), { key }));
  };
  const tab = () => {
    const events = new EventTarget();
    tabs.add(events);
    const storage = {
      getItem: (k) => (data.has(k) ? data.get(k) : null),
      setItem: (k, v) => {
        data.set(k, String(v));
        notify(events, k);
      },
      removeItem: (k) => {
        data.delete(k);
        notify(events, k);
      },
    };
    return { storage, events, store: createShortlistStore(storage, events) };
  };
  return { data, tab };
};
const denied = {
  getItem() {
    throw new Error('SecurityError');
  },
  setItem() {
    throw new Error('SecurityError');
  },
  removeItem() {
    throw new Error('SecurityError');
  },
};
const full = (data = new Map()) => ({
  getItem: (k) => (data.has(k) ? data.get(k) : null),
  setItem() {
    throw new Error('QuotaExceededError');
  },
  removeItem: (k) => data.delete(k),
});

// List rules.
test('adds in order; a duplicate is reported and changes nothing', () => {
  let r = addPick([], 'chatgpt');
  r = addPick(r.list, 'claude');
  assert.deepEqual(r, { list: ['chatgpt', 'claude'], outcome: 'added' });
  const dup = addPick(r.list, 'claude');
  assert.equal(dup.outcome, 'duplicate');
  assert.equal(dup.list, r.list);
});
test('a fifth pick is refused as "full": nothing is evicted; replace is the explicit way', () => {
  const four = ['a', 'b', 'c', 'd'];
  assert.deepEqual(addPick(four, 'e'), { list: four, outcome: 'full' });
  assert.deepEqual(replacePick(four, 'b', 'e'), { list: ['a', 'e', 'c', 'd'], outcome: 'replaced' });
  assert.equal(replacePick(four, 'b', 'c').outcome, 'duplicate');
  assert.equal(replacePick(four, 'z', 'e').outcome, 'missing');
});
test('remove, reorder and invalid slugs', () => {
  assert.deepEqual(removePick(['a', 'b'], 'a'), { list: ['b'], outcome: 'removed' });
  assert.equal(removePick(['a'], 'z').outcome, 'missing');
  assert.deepEqual(movePick(['a', 'b', 'c'], 'c', 0), { list: ['c', 'a', 'b'], outcome: 'moved' });
  assert.deepEqual(movePick(['a', 'b', 'c'], 'a', 99).list, ['b', 'c', 'a']);
  assert.equal(movePick(['a', 'b'], 'a', 0).outcome, 'unchanged');
  for (const bad of ['', 'Bad Slug', '../x', 'a'.repeat(61), 42]) assert.equal(addPick([], bad).outcome, 'invalid', String(bad));
});
test('removed tools are reported, never replaced', () => {
  assert.deepEqual(reconcile(['a', 'gone', 'b'], new Set(['a', 'b'])), { list: ['a', 'b'], removed: ['gone'] });
});
test('stored lists are cleaned: unique valid slugs, capped, extra counted', () => {
  assert.deepEqual(cleanList(['a', 'a', 'B!', 'b', 'c', 'd', 'e'], 4), { list: ['a', 'b', 'c', 'd'], extra: 1, invalid: true });
  assert.deepEqual(cleanList('nope', 4), { list: [], extra: 0, invalid: true });
});
test('a shared ?tools= link: first four used, a fifth reported', () => {
  assert.deepEqual(toolsFromSearch('?tools=chatgpt,claude,chatgpt,gemini,perplexity-ai,midjourney'), { slugs: ['chatgpt', 'claude', 'gemini', 'perplexity-ai'], extra: ['midjourney'] });
  assert.deepEqual(toolsFromSearch('?tools=%3Cscript%3E,claude'), { slugs: ['claude'], extra: [] });
  assert.equal(compareHref(['a', 'b']), '/compare/custom/?tools=a,b');
});
test('recent views: newest first, unique, ten at most', () => {
  let list = [];
  for (let i = 0; i < 12; i++) list = pushRecent(list, `t${i}`);
  assert.deepEqual(list.length, 10);
  assert.equal(pushRecent(list, 't5')[0], 't5');
  assert.equal(pushRecent(list, 't11'), list, 'viewing the newest again changes nothing');
});
test('searches: collapsed, case-insensitive unique, blank ignored', () => {
  assert.deepEqual(pushSearch(['Meeting notes'], '  meeting   NOTES '), ['meeting NOTES']);
  assert.deepEqual(pushSearch(['a'], '   '), ['a']);
});

// The store.
test('one snapshot object until something changes', () => {
  const { store } = browser().tab();
  const first = store.getSnapshot();
  assert.equal(store.getSnapshot(), first);
  store.compare.add('chatgpt');
  assert.notEqual(store.getSnapshot(), first);
  assert.deepEqual(store.getSnapshot().compare, ['chatgpt']);
  const after = store.getSnapshot();
  store.compare.add('chatgpt');
  assert.equal(store.getSnapshot(), after, 'a duplicate does not publish');
});
test('reload: the tray, recent views and search history survive', () => {
  const b = browser();
  const { store } = b.tab();
  store.compare.add('chatgpt');
  store.compare.add('claude');
  store.recent.view('otter-ai');
  store.searches.setEnabled(true);
  store.searches.add('meeting notes');
  const again = b.tab().store.getSnapshot();
  assert.deepEqual([again.compare, again.recent, again.searchHistory, again.searches], [['chatgpt', 'claude'], ['otter-ai'], true, ['meeting notes']]);
  assert.equal(b.data.get('atv_compare_v1:guest'), '{"v":1,"items":["chatgpt","claude"]}');
});
test('search history is off by default; nothing is kept until it is turned on; off deletes it', () => {
  const b = browser();
  const { store } = b.tab();
  store.searches.add('secret search');
  assert.deepEqual(store.getSnapshot().searches, []);
  assert.equal(b.data.has('atv_searches_v1:guest'), false);
  store.searches.setEnabled(true);
  store.searches.add('meeting notes');
  store.searches.setEnabled(false);
  assert.deepEqual(store.getSnapshot().searches, []);
  assert.equal(b.data.has('atv_searches_v1:guest'), false);
});
test('invalid or old records are dropped, not trusted', () => {
  const b = browser();
  b.data.set('atv_compare_v1:guest', '{"v":0,"items":["x"]}');
  b.data.set('atv_recent_v1:guest', 'not json');
  b.data.set('atv_searches_v1:guest', '{"v":1,"enabled":"yes","items":["q"]}');
  const s = b.tab().store.getSnapshot();
  assert.deepEqual([s.compare, s.recent, s.searchHistory, s.searches], [[], [], false, []]);
  assert.equal(b.data.has('atv_compare_v1:guest'), false);
  b.data.set('atv_compare_v1:guest', '{"v":1,"items":["a","a","<b>","b","c","d","e"]}');
  assert.deepEqual(b.tab().store.getSnapshot().compare, ['a', 'b', 'c', 'd']);
});
test('storage denied: works in memory for the page and says so', () => {
  const store = createShortlistStore(denied, new EventTarget());
  assert.equal(store.compare.add('chatgpt').outcome, 'added');
  store.recent.view('claude');
  const s = store.getSnapshot();
  assert.deepEqual([s.compare, s.recent], [['chatgpt'], ['claude']]);
  assert.equal(s.persistent, false);
});
test('storage full: the change still applies in memory and the snapshot says so', () => {
  const store = createShortlistStore(full(), new EventTarget());
  store.compare.add('chatgpt');
  assert.deepEqual(store.getSnapshot().compare, ['chatgpt']);
  assert.equal(store.getSnapshot().persistent, false);
});
test('stale slugs: removed from the tray and recent views, reported', () => {
  const { store } = browser().tab();
  store.compare.add('a');
  store.compare.add('gone');
  store.recent.view('gone');
  assert.deepEqual(store.reconcile(new Set(['a'])), ['gone', 'gone']);
  assert.deepEqual([store.getSnapshot().compare, store.getSnapshot().recent, store.getSnapshot().removed], [['a'], [], ['gone', 'gone']]);
});
test('two tabs: a change in one reaches the other through its listener', () => {
  const b = browser();
  const one = b.tab();
  const two = b.tab();
  let calls = 0;
  const stop = two.store.subscribe(() => calls++);
  one.store.compare.add('chatgpt');
  assert.deepEqual(two.store.getSnapshot().compare, ['chatgpt']);
  assert.ok(calls >= 1);
  stop();
  one.store.compare.add('claude');
  assert.deepEqual(two.store.getSnapshot().compare, ['chatgpt'], 'no listener after unsubscribe');
});
test('guest to account: tray and recent views move into the account and leave the guest scope', () => {
  const b = browser();
  const { store } = b.tab();
  store.compare.add('chatgpt');
  store.recent.view('otter-ai');
  store.searches.setEnabled(true);
  store.searches.add('guest search');
  b.data.set('atv_compare_v1:uid-a', '{"v":1,"items":["claude","chatgpt"]}');
  store.adoptGuest('uid-a');
  const s = store.getSnapshot();
  assert.deepEqual([s.scope, s.compare, s.recent, s.searchHistory], ['uid-a', ['claude', 'chatgpt'], ['otter-ai'], false]);
  for (const key of ['atv_compare_v1:guest', 'atv_recent_v1:guest', 'atv_searches_v1:guest']) assert.equal(b.data.has(key), false, key);
});
test('sign-out and account switch: one account never sees another account\'s data', () => {
  const b = browser();
  const { store } = b.tab();
  store.setScope('uid-a');
  store.compare.add('chatgpt');
  store.recent.view('claude');
  store.clearScope('uid-a');
  assert.equal(store.getSnapshot().scope, 'guest');
  assert.deepEqual([store.getSnapshot().compare, store.getSnapshot().recent], [[], []]);
  assert.ok(![...b.data.keys()].some((k) => k.endsWith(':uid-a')), 'sign-out leaves nothing of the account');
  store.setScope('uid-b');
  store.compare.add('gemini');
  store.setScope('uid-c');
  assert.deepEqual(store.getSnapshot().compare, []);
  store.setScope('uid-b');
  assert.deepEqual(store.getSnapshot().compare, ['gemini']);
});
test('an invalid account id falls back to the guest scope', () => {
  const { store } = browser().tab();
  store.setScope('../../x');
  assert.equal(store.getSnapshot().scope, 'guest');
});

test('a reload while signed in starts in the account, so early views never reach the guest', () => {
  const w = browser();
  const first = w.tab();
  first.store.setScope('uidA');
  const reload = w.tab();
  assert.equal(reload.store.getSnapshot().scope, 'uidA');
  reload.store.recent.view('chatgpt');
  reload.store.setScope('uidA');
  assert.deepEqual(reload.store.getSnapshot().recent, ['chatgpt']);
  reload.store.clearScope('uidA');
  const guest = w.tab();
  assert.equal(guest.store.getSnapshot().scope, 'guest');
  assert.deepEqual(guest.store.getSnapshot().recent, []);
});

console.log(`${passed} tests passed.`);
