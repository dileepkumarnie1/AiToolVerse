import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { isHeld, onAgeStepChange } from './ageStep';
import { getFirebase, getFirebaseAuth, isFirebaseConfigured } from './firebase';
import { isValidProfile } from './match';
import { adoptGuestShortlist, clearShortlistScope } from './shortlistStore';
import type { Profile } from './types';

// Where things are kept:
// - Signed out: the plan and saved tools live only in this browser (the GUEST keys).
// - Signed in: they live in the account (Firestore). A copy is cached in this browser under the
//   account's id so the dashboard opens instantly; signing out removes that copy.
// - On sign-in, guest data made while signed out moves into the account and leaves the browser,
//   so the next person to sign in on a shared browser never receives it.
const GUEST_PROFILE_KEY = 'atv_guest_profile_v2';
const GUEST_SAVED_KEY = 'atv_guest_saved_v2';
const GUEST_PROGRESS_KEY = 'atv_guest_progress_v1';
const CACHE_PREFIX = 'atv_account_cache_v1:';
// Before Dec 2026 the site wrote these for signed-in people too, so on a shared browser they may
// hold another person's account data. They are never shown or copied, only removed.
const LEGACY_PROFILE_KEY = 'atv_profile_v1';
const LEGACY_SAVED_KEY = 'atv_saved_tools_v1';
const MAX_SAVED = 300;
const MAX_PROGRESS = 400;
const SYNC_EVENT = 'atv-user-data';

export interface UserState {
  ready: boolean;
  user: User | null;
  signInAvailable: boolean;
}

const readLocal = <T,>(key: string, guard: (v: unknown) => v is T): T | null => {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return guard(value) ? value : null;
  } catch {
    return null;
  }
};

const isSlugList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= MAX_SAVED && v.every((x) => typeof x === 'string' && /^[a-z0-9-]{1,60}$/.test(x));

/** Pipeline progress: one "pipeline-slug:step-index" entry per finished step. */
const isProgressList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= MAX_PROGRESS && v.every((x) => typeof x === 'string' && /^[a-z0-9-]{1,60}:\d{1,2}$/.test(x));

const removeLocal = (...keys: string[]) => {
  try {
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // storage blocked; nothing stored
  }
};
const writeLocal = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked; the data still reaches the account when signed in
  }
};

const readGuest = (): UserData => {
  removeLocal(LEGACY_PROFILE_KEY, LEGACY_SAVED_KEY);
  return {
    profile: readLocal(GUEST_PROFILE_KEY, isValidProfile),
    savedTools: readLocal(GUEST_SAVED_KEY, isSlugList) ?? [],
    progress: readLocal(GUEST_PROGRESS_KEY, isProgressList) ?? [],
  };
};

const isUserData = (v: unknown): v is UserData =>
  typeof v === 'object' &&
  v !== null &&
  (v as UserData).profile !== undefined &&
  isSlugList((v as UserData).savedTools) &&
  ((v as UserData).profile === null || isValidProfile((v as UserData).profile)) &&
  ((v as UserData).progress === undefined || isProgressList((v as UserData).progress));

/** The account's plan, saved tools and progress as last seen in this browser, for an instant first paint. */
export const cachedUserData = (uid: string): UserData | null => {
  const data = readLocal(CACHE_PREFIX + uid, isUserData);
  // Caches written before progress existed have no progress field.
  return data ? { ...data, progress: data.progress ?? [] } : null;
};
const writeCache = (uid: string, data: UserData) => writeLocal(CACHE_PREFIX + uid, data);
/** Removes this browser's copy of an account's data (on sign-out and account deletion), Compare tray and history included. */
export const clearAccountCache = (uid: string) => {
  removeLocal(CACHE_PREFIX + uid);
  clearShortlistScope(uid);
};

/** The signed-in person, once Firebase has restored any saved session. Nobody while a new account waits for its age step. */
const signedInUser = async () => {
  const fb = await getFirebaseAuth();
  if (!fb) return null;
  await fb.auth.authStateReady();
  const user = fb.auth.currentUser;
  return user && !isHeld(user.uid) ? user : null;
};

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
  return { firestore, ref: firestore.doc(fb.db, 'users', user.uid), user };
};

export interface UserData {
  profile: Profile | null;
  savedTools: string[];
  progress: string[];
}

const CURRENT_FIELDS = ['profile', 'savedTools', 'progress', 'updatedAt'];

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
const readAccount = async (d: NonNullable<Awaited<ReturnType<typeof userDoc>>>) => {
  const data = (await d.firestore.getDoc(d.ref)).data();
  if (!data || Object.keys(data).every((k) => CURRENT_FIELDS.includes(k))) return data;
  const savedTools = await fromLegacyFavorites(data.favoriteToolIds);
  await d.firestore.setDoc(d.ref, { savedTools, updatedAt: d.firestore.serverTimestamp() });
  return { savedTools };
};

const hasGuestData = () =>
  Boolean(readLocal(GUEST_PROFILE_KEY, isValidProfile) || readLocal(GUEST_SAVED_KEY, isSlugList)?.length || readLocal(GUEST_PROGRESS_KEY, isProgressList)?.length);

const fromAccount = (data: Record<string, unknown> | undefined): UserData => ({
  profile: isValidProfile(data?.profile) ? data.profile : null,
  savedTools: isSlugList(data?.savedTools) ? data.savedTools : [],
  progress: isProgressList(data?.progress) ? data.progress : [],
});

export const loadUserData = async (): Promise<UserData> => {
  const d = await userDoc();
  if (!d) return readGuest();
  // Finish a move from guest data that was cut short (for example by leaving the page right after sign-in).
  if (hasGuestData()) await syncLocalToAccount().catch(() => {});
  const result = fromAccount(await readAccount(d));
  writeCache(d.user.uid, result);
  return result;
};

const writeUserData = async (patch: Partial<UserData>) => {
  if (patch.savedTools) patch = { ...patch, savedTools: patch.savedTools.slice(0, MAX_SAVED) };
  if (patch.progress) patch = { ...patch, progress: patch.progress.slice(0, MAX_PROGRESS) };
  const d = await userDoc();
  if (!d) {
    if (patch.profile) writeLocal(GUEST_PROFILE_KEY, patch.profile);
    if (patch.savedTools) writeLocal(GUEST_SAVED_KEY, patch.savedTools);
    if (patch.progress) writeLocal(GUEST_PROGRESS_KEY, patch.progress);
    window.dispatchEvent(new Event(SYNC_EVENT));
    return;
  }
  const cached = cachedUserData(d.user.uid);
  if (cached) writeCache(d.user.uid, { ...cached, ...patch });
  await d.firestore.setDoc(d.ref, { ...patch, updatedAt: d.firestore.serverTimestamp() }, { merge: true });
  window.dispatchEvent(new Event(SYNC_EVENT));
};

export const saveProfile = (profile: Profile) => writeUserData({ profile });

/** Saves the full list of finished pipeline steps (see isProgressList). */
export const saveProgress = (progress: string[]) => writeUserData({ progress });

export const toggleSavedTool = async (slug: string) => {
  const { savedTools } = await loadUserData();
  const next = savedTools.includes(slug) ? savedTools.filter((s) => s !== slug) : [slug, ...savedTools];
  await writeUserData({ savedTools: next });
  return next.includes(slug);
};

/**
 * After sign-in, moves anything the visitor set up while signed out into the account, then removes
 * it from the browser. Data under the legacy keys may belong to someone else, so it is dropped.
 */
export const syncLocalToAccount = async () => {
  const d = await userDoc();
  if (!d) return;
  adoptGuestShortlist(d.user.uid);
  const profile = readLocal(GUEST_PROFILE_KEY, isValidProfile);
  const saved = readLocal(GUEST_SAVED_KEY, isSlugList) ?? [];
  const progress = readLocal(GUEST_PROGRESS_KEY, isProgressList) ?? [];
  removeLocal(LEGACY_PROFILE_KEY, LEGACY_SAVED_KEY);
  const result = fromAccount(await readAccount(d));
  const patch: Partial<UserData> = {};
  if (!result.profile && profile) patch.profile = profile;
  if (saved.some((slug) => !result.savedTools.includes(slug))) patch.savedTools = [...new Set([...result.savedTools, ...saved])].slice(0, MAX_SAVED);
  if (progress.some((p) => !result.progress.includes(p))) patch.progress = [...new Set([...result.progress, ...progress])].slice(0, MAX_PROGRESS);
  writeCache(d.user.uid, { ...result, ...patch });
  if (Object.keys(patch).length) await d.firestore.setDoc(d.ref, { ...patch, updatedAt: d.firestore.serverTimestamp() }, { merge: true });
  removeLocal(GUEST_PROFILE_KEY, GUEST_SAVED_KEY, GUEST_PROGRESS_KEY);
  window.dispatchEvent(new Event(SYNC_EVENT));
};

/** Deletes the account document, the sign-in account and local data. */
export const deleteMyData = async () => {
  removeLocal(GUEST_PROFILE_KEY, GUEST_SAVED_KEY, GUEST_PROGRESS_KEY, LEGACY_PROFILE_KEY, LEGACY_SAVED_KEY);
  clearShortlistScope(null);
  const d = await userDoc();
  if (d) {
    clearAccountCache(d.user.uid);
    await d.firestore.deleteDoc(d.ref);
    const { deleteUser } = await import('firebase/auth');
    await deleteUser(d.user);
  }
  window.dispatchEvent(new Event(SYNC_EVENT));
};

export const onUserDataChange = (cb: () => void) => {
  window.addEventListener(SYNC_EVENT, cb);
  return () => window.removeEventListener(SYNC_EVENT, cb);
};
