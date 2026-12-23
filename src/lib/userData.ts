import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { isHeld, onAgeStepChange } from './ageStep';
import { getFirebase, getFirebaseAuth, isFirebaseConfigured } from './firebase';
import { isValidProfile } from './match';
import { adoptGuestShortlist, clearShortlistScope } from './shortlistStore';
import { COLLECTIONS_DROPPED } from './compareEvents';
import {
  COLLECTION_FIELDS,
  COLLECTION_WRITES,
  isPreviousSiteDoc,
  mergeCollections,
  readCollections,
  removeCompare,
  removeWorkflow,
  saveCompare,
  saveWorkflow,
  setInList,
  writeCollection,
  type CollectionField,
  type CollectionOutcome,
  type CollectionResult,
  type Collections,
  type SavedCompare,
  type SavedWorkflow,
} from './collections';
import type { Profile } from './types';

// Where things are kept:
// - Signed out: the plan and saved tools live only in this browser (the GUEST keys).
// - Signed in: they live in the account (Firestore). A copy is cached in this browser under the
//   account's id so the dashboard opens instantly; signing out removes that copy.
// - Saved comparisons, workflow choices, stack and watched tools (D07) follow the same rules, under one
//   guest key; their writes stay off until COLLECTION_WRITES is switched on (docs/sync.md).
// - On sign-in, guest data made while signed out moves into the account and leaves the browser,
//   so the next person to sign in on a shared browser never receives it.
const GUEST_PROFILE_KEY = 'atv_guest_profile_v2';
const GUEST_SAVED_KEY = 'atv_guest_saved_v2';
const GUEST_PROGRESS_KEY = 'atv_guest_progress_v1';
const GUEST_COLLECTIONS_KEY = 'atv_guest_collections_v1';
const CACHE_PREFIX = 'atv_account_cache_v1:';
// U08b: the stack's private details (plan, seats, what the visitor pays, start date). Only in this browser,
// per account or guest: never written to the account, a share link or a public page.
const STACK_PRIVATE_PREFIX = 'atv_stack_private_v1:';
// Before Dec 2026 the site wrote these for signed-in people too, so on a shared browser they may
// hold another person's account data. They are never shown or copied, only removed.
const LEGACY_PROFILE_KEY = 'atv_profile_v1';
const LEGACY_SAVED_KEY = 'atv_saved_tools_v1';
const MAX_SAVED = 300;
const MAX_PROGRESS = 400;
const SYNC_EVENT = 'atv-user-data';
const DROPPED_EVENT = COLLECTIONS_DROPPED;

export interface UserState {
  ready: boolean;
  user: User | null;
  signInAvailable: boolean;
}

// Guest data is normally kept in localStorage. When storage is blocked (some private modes and privacy
// settings) or full, it is kept in memory for this page only, and browserKeepsData() says so, so the page
// can tell the visitor instead of claiming it was saved.
const memoryCopy = new Map<string, unknown>();
let storageWorks: boolean | null = null;
/** False when this browser refuses to keep data: guest saves then last only while this page is open. */
export const browserKeepsData = () => {
  if (storageWorks === null) {
    try {
      localStorage.setItem('atv_probe', '1');
      localStorage.removeItem('atv_probe');
      storageWorks = true;
    } catch {
      storageWorks = false;
    }
  }
  return storageWorks;
};

const readRaw = (key: string): unknown => {
  if (memoryCopy.has(key)) return memoryCopy.get(key);
  try {
    return JSON.parse(localStorage.getItem(key) || 'null');
  } catch {
    return null;
  }
};
const readLocal = <T,>(key: string, guard: (v: unknown) => v is T): T | null => {
  const value = readRaw(key);
  return guard(value) ? value : null;
};

const SLUG = /^[a-z0-9-]{1,60}$/;
/** Pipeline progress: one "pipeline-slug:step-index" entry per finished step. */
const STEP = /^[a-z0-9-]{1,60}:\d{1,2}$/;
/**
 * The valid items of a stored list, without repeats. One bad item is dropped on its own: it never empties
 * the whole list, which the next save would then write over the real one.
 */
const keep = (v: unknown, max: number, pattern: RegExp): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && pattern.test(x)))].slice(0, max) : [];

const removeLocal = (...keys: string[]) => {
  keys.forEach((k) => memoryCopy.delete(k));
  try {
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // storage blocked; nothing stored
  }
};
const writeLocal = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    memoryCopy.delete(key);
  } catch {
    // Storage full or blocked: keep it for this page and remember that the browser does not keep data.
    memoryCopy.set(key, value);
    storageWorks = false;
  }
};

const readGuest = (): UserData => {
  removeLocal(LEGACY_PROFILE_KEY, LEGACY_SAVED_KEY);
  return {
    profile: readLocal(GUEST_PROFILE_KEY, isValidProfile),
    savedTools: keep(readRaw(GUEST_SAVED_KEY), MAX_SAVED, SLUG),
    progress: keep(readRaw(GUEST_PROGRESS_KEY), MAX_PROGRESS, STEP),
    collections: readCollections(readRaw(GUEST_COLLECTIONS_KEY) as Record<string, unknown> | null),
  };
};

/** The stored form of the collections: lists of short strings, as the account and the rules hold them. */
const storedCollections = (c: Collections) => Object.fromEntries(COLLECTION_FIELDS.map((f) => [f, writeCollection(f, c)]));

/** The account's plan, saved tools and progress as last seen in this browser, for an instant first paint. */
export const cachedUserData = (uid: string): UserData | null => {
  const raw = readRaw(CACHE_PREFIX + uid) as Partial<Record<keyof UserData, unknown>> | null;
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.savedTools)) return null;
  return {
    profile: isValidProfile(raw.profile) ? raw.profile : null,
    savedTools: keep(raw.savedTools, MAX_SAVED, SLUG),
    // Caches written before progress existed have no progress field.
    progress: keep(raw.progress, MAX_PROGRESS, STEP),
    // Caches written before collections existed have none.
    collections: readCollections(raw as Record<string, unknown>),
  };
};
const writeCache = (uid: string, data: UserData) =>
  writeLocal(CACHE_PREFIX + uid, { profile: data.profile, savedTools: data.savedTools, progress: data.progress, ...storedCollections(data.collections) });
/** Removes this browser's copy of an account's data (on sign-out and account deletion), Compare tray and history included. */
export const clearAccountCache = (uid: string) => {
  removeLocal(CACHE_PREFIX + uid, STACK_PRIVATE_PREFIX + uid);
  clearShortlistScope(uid);
};

/** The stack's private details for an account (uid) or the guest (null), as stored; stackView.readPrivate checks them. */
export const readStackPrivate = (uid: string | null): unknown => readRaw(STACK_PRIVATE_PREFIX + (uid ?? 'guest'));
/** Saves them in this browser only. `kept` is false when the browser keeps nothing. */
export const writeStackPrivate = (uid: string | null, details: Record<string, unknown>) => {
  writeLocal(STACK_PRIVATE_PREFIX + (uid ?? 'guest'), details);
  return browserKeepsData();
};

/** Tells every Save button, progress bar and dashboard on the page to read the data again. */
export const notifyUserDataChange = () => window.dispatchEvent(new Event(SYNC_EVENT));

/** The account was signed out (here, in another tab, or by Firebase): forget its copy in this browser. */
export const forgetAccount = (uid: string) => {
  clearAccountCache(uid);
  notifyUserDataChange();
};

/** The signed-in person, once Firebase has restored any saved session. Nobody while a new account waits for its age step. */
const signedInUser = async () => {
  const fb = await getFirebaseAuth();
  if (!fb) return null;
  await fb.auth.authStateReady();
  const user = fb.auth.currentUser;
  return user && !isHeld(user.uid) ? user : null;
};

/** True while the same account is still signed in, so a slow read finished after sign-out is not cached or shown. */
const stillSignedIn = async (uid: string) => (await getFirebaseAuth())?.auth.currentUser?.uid === uid;

export const useAuthUser = (): UserState => {
  const [state, setState] = useState<UserState>({ ready: !isFirebaseConfigured, user: null, signInAvailable: isFirebaseConfigured });
  useEffect(() => {
    let unsubscribe = () => {};
    let current: User | null = null;
    const show = () => setState({ ready: true, user: current && !isHeld(current.uid) ? current : null, signInAvailable: true });
    getFirebaseAuth().then(async (fb) => {
      if (!fb) return setState({ ready: true, user: null, signInAvailable: false });
      const { onAuthStateChanged } = await import('firebase/auth');
      const stopAuth = onAuthStateChanged(fb.auth, (user) => {
        current = user;
        show();
      });
      const stopAge = onAgeStepChange(show);
      unsubscribe = () => {
        stopAuth();
        stopAge();
      };
    });
    return () => unsubscribe();
  }, []);
  return state;
};

const userDoc = async () => {
  const user = await signedInUser();
  if (!user) return null;
  const fb = await getFirebase();
  if (!fb) return null;
  const firestore = await import('firebase/firestore');
  return { firestore, db: fb.db, ref: firestore.doc(fb.db, 'users', user.uid), user };
};
type Doc = NonNullable<Awaited<ReturnType<typeof userDoc>>>;

export interface UserData {
  profile: Profile | null;
  savedTools: string[];
  progress: string[];
  /** D07: saved comparisons, workflow choices, stack and watched tools (docs/sync.md). */
  collections: Collections;
}


/** How the previous site derived a tool id from its name. */
const legacyToolId = (name: string) =>
  name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[().]/g, '').replace(/[^a-z0-9-]/g, '');

/** Maps favourites saved on the previous site to current tool slugs. Tools that no longer exist are dropped. */
const fromLegacyFavorites = async (ids: unknown): Promise<string[]> => {
  if (!Array.isArray(ids) || ids.length === 0) return [];
  const tools: { slug: string; name: string }[] = await fetch('/data/tools.json').then((r) => r.json());
  const slugById = new Map(tools.map((t) => [legacyToolId(t.name), t.slug]));
  tools.forEach((t) => slugById.set(t.slug, t.slug));
  return [...new Set(ids.map((id) => slugById.get(String(id))).filter((slug) => slug !== undefined))].slice(0, MAX_SAVED);
};

/**
 * Reads the account document. Documents written by the previous site hold fields the
 * current security rules reject, so they are replaced once with the current shape.
 */
const readAccount = async (d: Doc) => {
  const data = (await d.firestore.getDoc(d.ref)).data();
  if (!data || !isPreviousSiteDoc(data)) return data;
  const savedTools = await fromLegacyFavorites(data.favoriteToolIds);
  await d.firestore.setDoc(d.ref, { savedTools, updatedAt: d.firestore.serverTimestamp() });
  return { savedTools };
};

const hasCollections = (c: Collections) => COLLECTION_FIELDS.some((f) => c[f].length > 0);
const hasGuestData = () => {
  const g = readGuest();
  return Boolean(g.profile || g.savedTools.length || g.progress.length || hasCollections(g.collections));
};

const fromAccount = (data: Record<string, unknown> | undefined): UserData => ({
  profile: isValidProfile(data?.profile) ? data.profile : null,
  savedTools: keep(data?.savedTools, MAX_SAVED, SLUG),
  progress: keep(data?.progress, MAX_PROGRESS, STEP),
  collections: readCollections(data),
});

export const loadUserData = async (): Promise<UserData> => {
  const d = await userDoc();
  if (!d) return readGuest();
  // Finish a move from guest data that was cut short (for example by leaving the page right after sign-in).
  if (hasGuestData()) await syncLocalToAccount().catch(() => {});
  const result = fromAccount(await readAccount(d));
  // Signed out while the read was on its way: show and keep nothing of the account.
  if (!(await stillSignedIn(d.user.uid))) return readGuest();
  writeCache(d.user.uid, result);
  return result;
};

// ---- Changes ----
// Every change runs one after another in this page, and each reads the latest data before it writes:
// a transaction in the account (so two tabs or two devices never overwrite each other), a fresh read of
// localStorage for guests. Two quick saves therefore keep both. The browser copy of the account is
// written only once the account has accepted the change, so a failed save never comes back on reload.
let queue: Promise<unknown> = Promise.resolve();
const inTurn = <T,>(job: () => Promise<T>): Promise<T> => {
  const run = queue.then(job, job);
  queue = run.catch(() => {});
  return run;
};

// A change patches only the fields it names (merge), so fields it does not name, each collection it does
// not touch and any field a newer release adds, stay as they are in the account.
type Patch = Partial<Omit<UserData, 'collections'>> & { collections?: Partial<Collections> };
type Change = (current: UserData) => Patch;

/** The stored fields of a patch: a collection goes as its stored list, and only the ones it names. */
const storedPatch = (patch: Patch) => {
  const { collections, ...rest } = patch;
  const lists = Object.keys(collections ?? {}) as CollectionField[];
  const full = { ...({} as Collections), ...collections } as Collections;
  return { ...rest, ...Object.fromEntries(lists.map((f) => [f, writeCollection(f, full)])) };
};
const applyPatch = (current: UserData, patch: Patch): UserData => ({
  ...current,
  ...patch,
  collections: { ...current.collections, ...patch.collections },
});
const migrated = new Set<string>();

const changeAccount = async (d: Doc, change: Change) => {
  // An old document must take the current shape first, or the rules refuse every write to it.
  if (!migrated.has(d.user.uid)) {
    await readAccount(d);
    migrated.add(d.user.uid);
  }
  const result = await d.firestore.runTransaction(d.db, async (tx) => {
    const current = fromAccount((await tx.get(d.ref)).data());
    const patch = change(current);
    tx.set(d.ref, { ...storedPatch(patch), updatedAt: d.firestore.serverTimestamp() }, { merge: true });
    return applyPatch(current, patch);
  });
  if (await stillSignedIn(d.user.uid)) writeCache(d.user.uid, result);
  return result;
};

const changeGuest = (change: Change) => {
  const current = readGuest();
  const patch = change(current);
  if (patch.profile) writeLocal(GUEST_PROFILE_KEY, patch.profile);
  if (patch.savedTools) writeLocal(GUEST_SAVED_KEY, patch.savedTools);
  if (patch.progress) writeLocal(GUEST_PROGRESS_KEY, patch.progress);
  const next = applyPatch(current, patch);
  if (patch.collections) writeLocal(GUEST_COLLECTIONS_KEY, storedCollections(next.collections));
  return next;
};

const update = (change: Change) =>
  inTurn(async () => {
    const d = await userDoc();
    const result = d ? await changeAccount(d, change) : changeGuest(change);
    notifyUserDataChange();
    return { data: result, signedIn: Boolean(d) };
  });

export const saveProfile = (profile: Profile) => update(() => ({ profile })).then(() => undefined);

/** Marks one pipeline step done or not done. Progress keys are "pipeline-slug:step-index". */
export const setStepDone = (key: string, done: boolean) =>
  update((c) => {
    const has = c.progress.includes(key);
    if (has === done) return {};
    return { progress: done ? [...c.progress, key].slice(0, MAX_PROGRESS) : c.progress.filter((k) => k !== key) };
  }).then((r) => r.data.progress);

/** Clears one pipeline's progress ("Start over"). */
export const resetPipeline = (slug: string) =>
  update((c) => ({ progress: c.progress.filter((k) => !k.startsWith(`${slug}:`)) })).then((r) => r.data.progress);

/**
 * Saves or unsaves one tool. `want` is the state the visitor asked for (from the button they pressed), so a
 * change made meanwhile in another tab is not undone; without it the tool's current state is flipped.
 * `kept` is false for a guest whose browser keeps nothing: the save lasts only while this page is open.
 */
export const toggleSavedTool = (slug: string, want?: boolean) =>
  update((c) => {
    const has = c.savedTools.includes(slug);
    const next = want ?? !has;
    if (next === has) return {};
    return { savedTools: next ? [slug, ...c.savedTools].slice(0, MAX_SAVED) : c.savedTools.filter((s) => s !== slug) };
  }).then((r) => ({ saved: r.data.savedTools.includes(slug), kept: r.signedIn || browserKeepsData(), savedTools: r.data.savedTools }));

/** Collection writes are switched off (COLLECTION_WRITES): nothing was saved. */
export class CollectionWritesOff extends Error {
  code = 'atv/collection-writes-off';
}

/**
 * The result of a collection change. `outcome` says what happened: `full` and `invalid` saved nothing, and
 * nothing was dropped to make room. `kept` is false for a guest whose browser keeps nothing. A failed
 * account save rejects instead, and the browser copy is left as it was, so a page never says "saved" for it.
 */
export interface CollectionSave {
  outcome: CollectionOutcome;
  kept: boolean;
  signedIn: boolean;
  collections: Collections;
}

const changeCollections = (step: (c: Collections) => CollectionResult): Promise<CollectionSave> => {
  if (!COLLECTION_WRITES) return Promise.reject(new CollectionWritesOff());
  // A transaction can run its change more than once; the outcome of the run that was written counts.
  let outcome: CollectionOutcome = 'unchanged';
  return update((current) => {
    const r = step(current.collections);
    outcome = r.outcome;
    if (r.outcome !== 'saved' && r.outcome !== 'removed') return {};
    return { collections: { [r.field]: r.collections[r.field] } as Partial<Collections> };
  }).then((r) => ({ outcome, kept: r.signedIn || browserKeepsData(), signedIn: r.signedIn, collections: r.data.collections }));
};

/** Saves a comparison (its tools in order and up to three rows to put first) at the top of the list. */
export const saveComparison = (item: SavedCompare) => changeCollections((c) => saveCompare(c, item));
/** Removes the saved comparison of these tools, in this order. */
export const removeComparison = (tools: string[]) => changeCollections((c) => removeCompare(c, tools));
/** Saves a pipeline's chosen tools and free-only switch; the pipeline's defaults remove the entry. */
export const saveWorkflowChoices = (w: SavedWorkflow) => changeCollections((c) => saveWorkflow(c, w));
/** Removes a pipeline's saved choices. */
export const removeWorkflowChoices = (pipeline: string) => changeCollections((c) => removeWorkflow(c, pipeline));
/** Adds a tool to, or takes it out of, the visitor's stack or watched list, as `want` says. */
export const setStackTool = (slug: string, want: boolean) => changeCollections((c) => setInList(c, 'stack', slug, want));
export const setWatchedTool = (slug: string, want: boolean) => changeCollections((c) => setInList(c, 'watched', slug, want));

/** Fires when items saved while signed out did not fit the account's lists after sign-in. */
export const onCollectionsDropped = (cb: (dropped: number) => void) => {
  const listener = (e: Event) => cb((e as CustomEvent<number>).detail);
  window.addEventListener(DROPPED_EVENT, listener);
  return () => window.removeEventListener(DROPPED_EVENT, listener);
};

/**
 * After sign-in, moves anything the visitor set up while signed out into the account, then removes
 * it from the browser. Data under the legacy keys may belong to someone else, so it is dropped.
 */
export const syncLocalToAccount = () =>
  inTurn(async () => {
    const d = await userDoc();
    if (!d) return;
    adoptGuestShortlist(d.user.uid);
    removeLocal(LEGACY_PROFILE_KEY, LEGACY_SAVED_KEY);
    const guest = readGuest();
    let dropped = 0;
    if (guest.profile || guest.savedTools.length || guest.progress.length || hasCollections(guest.collections)) {
      await changeAccount(d, (c) => {
        const patch: Patch = {};
        if (!c.profile && guest.profile) patch.profile = guest.profile;
        if (guest.savedTools.some((slug) => !c.savedTools.includes(slug))) patch.savedTools = [...new Set([...c.savedTools, ...guest.savedTools])].slice(0, MAX_SAVED);
        if (guest.progress.some((k) => !c.progress.includes(k))) patch.progress = [...new Set([...c.progress, ...guest.progress])].slice(0, MAX_PROGRESS);
        const joined = mergeCollections(c.collections, guest.collections);
        dropped = joined.dropped;
        const lists = COLLECTION_FIELDS.filter((f) => joined.merged[f].length !== c.collections[f].length);
        if (lists.length) patch.collections = Object.fromEntries(lists.map((f) => [f, joined.merged[f]])) as Partial<Collections>;
        return patch;
      });
    } else {
      const result = fromAccount(await readAccount(d));
      if (await stillSignedIn(d.user.uid)) writeCache(d.user.uid, result);
    }
    // The guest's private stack details follow the stack to this account's key in this browser; the account's own win.
    const guestPrivate = readRaw(STACK_PRIVATE_PREFIX + 'guest');
    if (guestPrivate && typeof guestPrivate === 'object') {
      const mine = readRaw(STACK_PRIVATE_PREFIX + d.user.uid);
      writeLocal(STACK_PRIVATE_PREFIX + d.user.uid, { ...(guestPrivate as object), ...(mine && typeof mine === 'object' ? mine : {}) });
    }
    // Removed only once the account has them.
    removeLocal(GUEST_PROFILE_KEY, GUEST_SAVED_KEY, GUEST_PROGRESS_KEY, GUEST_COLLECTIONS_KEY, STACK_PRIVATE_PREFIX + 'guest');
    notifyUserDataChange();
    // What did not fit is said, never lost silently; it cannot stay in the browser for the next person.
    if (dropped > 0) window.dispatchEvent(new CustomEvent(DROPPED_EVENT, { detail: dropped }));
  });

/** Firebase deletes a sign-in only within a few minutes of signing in; older sign-ins must confirm again first. */
export class RecentSignInNeeded extends Error {
  code = 'atv/recent-sign-in-needed';
}
const RECENT_MS = 4 * 60_000;

/**
 * Deletes the account document, the sign-in account and local data. For an account, the sign-in must be
 * recent; this is checked before anything is deleted, so a refusal never leaves the account half deleted.
 */
export const deleteMyData = () =>
  inTurn(async () => {
    const d = await userDoc();
    if (d) {
      const { authTime } = await d.user.getIdTokenResult();
      if (Date.now() - Date.parse(authTime) > RECENT_MS) throw new RecentSignInNeeded();
      await d.firestore.deleteDoc(d.ref);
      const { deleteUser } = await import('firebase/auth');
      await deleteUser(d.user);
      clearAccountCache(d.user.uid);
    }
    removeLocal(GUEST_PROFILE_KEY, GUEST_SAVED_KEY, GUEST_PROGRESS_KEY, GUEST_COLLECTIONS_KEY, STACK_PRIVATE_PREFIX + 'guest', LEGACY_PROFILE_KEY, LEGACY_SAVED_KEY);
    clearShortlistScope(null);
    notifyUserDataChange();
  });

/**
 * The visitor's saved comparisons, workflow choices, stack and watched tools. Signed in, this browser's copy
 * of the account is read first, so browsing does not touch the database; the account is read only without one.
 */
export const useCollections = () => {
  const { ready, user } = useAuthUser();
  const [collections, setCollections] = useState<Collections | null>(null);
  useEffect(() => {
    if (!ready) return;
    const refresh = () => {
      const cached = user ? cachedUserData(user.uid) : null;
      if (cached) return setCollections(cached.collections);
      loadUserData()
        .then((d) => setCollections(d.collections))
        .catch(() => setCollections((c) => c ?? readCollections(null)));
    };
    refresh();
    return onUserDataChange(refresh);
  }, [ready, user]);
  return { ready: collections !== null, collections: collections ?? readCollections(null), signedIn: Boolean(user) };
};

export const onUserDataChange = (cb: () => void) => {
  window.addEventListener(SYNC_EVENT, cb);
  return () => window.removeEventListener(SYNC_EVENT, cb);
};
