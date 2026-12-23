// D04: the Compare tray, recently viewed tools and (only after opt-in) recent searches, kept in this browser.
// One store per page: every card and the tray read the same snapshot (React: useSyncExternalStore with
// shortlist().subscribe and shortlist().getSnapshot), so there is one storage read and one listener, not one per card.
//
// Where things are kept (versioned records, `{ v: 1, … }`):
//   atv_compare_v1:<scope>   the tray, up to four slugs in order
//   atv_recent_v1:<scope>    up to ten recently viewed slugs, newest first
//   atv_searches_v1:<scope>  { enabled, items }: submitted searches, only once enabled. Keystrokes are never kept.
// <scope> is "guest" or the account's uid. Signing in moves the guest's tray and recent views into the account's
// scope and removes them from the guest one (as userData.ts does), so the next person on a shared browser never
// sees them. Signing out or deleting the account removes that account's records (clearScope).
// When storage is blocked or full, the store keeps working in memory for this page (`persistent: false`).
import { addPick, cleanList, cleanSearch, clearPicks, COMPARE_MAX, movePick, pushRecent, pushSearch, reconcile, RECENT_MAX, removePick, replacePick, SEARCHES_MAX, type ListResult } from './shortlist.ts';
import { COMPARE_MERGED } from './compareEvents.ts';

const VERSION = 1;
const PREFIX = { compare: 'atv_compare_v1:', recent: 'atv_recent_v1:', searches: 'atv_searches_v1:' } as const;
export const SHORTLIST_KEYS = Object.values(PREFIX);
const GUEST = 'guest';
// The account signed in when this browser last checked. Firebase restores a session only after the page has
// loaded, so without this the first views and picks of a signed-in person would land in the guest's records
// (and later be shown to the next guest). Removed on sign-out; it holds nothing but the account id.
const SCOPE_KEY = 'atv_scope_v1';
const UID = /^[A-Za-z0-9_-]{1,128}$/;

export interface ShortlistSnapshot {
  scope: string;
  compare: string[];
  recent: string[];
  searchHistory: boolean;
  searches: string[];
  /** False when storage failed: changes last only while this page is open. */
  persistent: boolean;
  /** Slugs taken out of the tray or recent list because they left the catalog (last reconcile). */
  removed: string[];
}

/** The parts of Storage the store uses. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Where `storage` events from other tabs arrive (window). */
export interface EventsLike {
  addEventListener(type: string, cb: (e: Event & { key?: string | null }) => void): void;
  removeEventListener(type: string, cb: (e: Event & { key?: string | null }) => void): void;
}

interface Records {
  compare: string[];
  recent: string[];
  searchHistory: boolean;
  searches: string[];
}

const EMPTY: Records = { compare: [], recent: [], searchHistory: false, searches: [] };

export function createShortlistStore(storage: StorageLike | null, events: EventsLike | null) {
  let persistent = storage !== null;
  const hinted = (() => {
    try {
      const value = storage?.getItem(SCOPE_KEY);
      return value && UID.test(value) ? value : GUEST;
    } catch {
      return GUEST;
    }
  })();
  let scope = hinted;
  const remember = (s: string) => {
    if (!storage) return;
    try {
      if (s === GUEST) storage.removeItem(SCOPE_KEY);
      else storage.setItem(SCOPE_KEY, s);
    } catch {
      // storage blocked: the scope is then found only once the account is known
    }
  };
  // Memory copy per scope: the source of truth when storage fails, and what is written when it works.
  const memory = new Map<string, Records>();
  let removed: string[] = [];
  let snapshot: ShortlistSnapshot;
  const listeners = new Set<() => void>();

  const read = (key: string): unknown => {
    if (!storage) return undefined;
    try {
      const text = storage.getItem(key);
      return text === null ? undefined : JSON.parse(text);
    } catch {
      return null; // unreadable: treated as invalid and replaced
    }
  };
  const write = (key: string, value: unknown) => {
    if (!storage || !persistent) return;
    try {
      if (value === undefined) storage.removeItem(key);
      else storage.setItem(key, JSON.stringify(value));
    } catch {
      persistent = false;
    }
  };

  /** A record's items, or [] (and the bad record removed) when it is not this version's shape. */
  const items = (key: string, max: number, clean: (v: unknown, max: number) => string[]) => {
    const value = read(key) as { v?: unknown; items?: unknown } | undefined | null;
    if (value === undefined) return { list: [] as string[], record: value };
    if (!value || value.v !== VERSION) {
      write(key, undefined);
      return { list: [] as string[], record: undefined };
    }
    return { list: clean(value.items, max), record: value };
  };
  const slugs = (v: unknown, max: number) => cleanList(v, max).list;
  const queries = (v: unknown, max: number) => (Array.isArray(v) ? v.map(cleanSearch).filter(Boolean).slice(0, max) : []);

  const load = (s: string): Records => {
    if (!persistent) return memory.get(s) ?? EMPTY;
    const searches = items(PREFIX.searches + s, SEARCHES_MAX, queries);
    const enabled = (searches.record as { enabled?: unknown } | undefined)?.enabled === true;
    const records = {
      compare: items(PREFIX.compare + s, COMPARE_MAX, slugs).list,
      recent: items(PREFIX.recent + s, RECENT_MAX, slugs).list,
      searchHistory: enabled,
      searches: enabled ? searches.list : [],
    };
    memory.set(s, records);
    return records;
  };

  const publish = (records: Records) => {
    snapshot = { scope, ...records, persistent, removed };
    listeners.forEach((cb) => cb());
  };

  const save = (patch: Partial<Records>) => {
    const next = { ...(memory.get(scope) ?? load(scope)), ...patch };
    memory.set(scope, next);
    if (patch.compare) write(PREFIX.compare + scope, next.compare.length ? { v: VERSION, items: next.compare } : undefined);
    if (patch.recent) write(PREFIX.recent + scope, next.recent.length ? { v: VERSION, items: next.recent } : undefined);
    if (patch.searchHistory !== undefined || patch.searches)
      write(PREFIX.searches + scope, next.searchHistory ? { v: VERSION, enabled: true, items: next.searches } : undefined);
    publish(next);
  };

  const current = () => memory.get(scope) ?? load(scope);
  const apply = (fn: (list: string[]) => ListResult): ListResult => {
    const result = fn(current().compare);
    if (result.list !== current().compare) save({ compare: result.list });
    return result;
  };

  // Another tab changed one of this scope's records: read them again.
  const onStorage = (e: Event & { key?: string | null }) => {
    if (e.key === null || (e.key && SHORTLIST_KEYS.some((p) => e.key === p + scope))) publish(load(scope));
  };

  publish(load(scope));

  return {
    getSnapshot: () => snapshot,
    subscribe(cb: () => void) {
      if (listeners.size === 0 && events) {
        events.addEventListener('storage', onStorage);
      }
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && events) {
          events.removeEventListener('storage', onStorage);
        }
      };
    },

    /** Switches to the signed-in account (uid) or back to the guest (null). */
    setScope(uid: string | null) {
      const next = uid && UID.test(uid) ? uid : GUEST;
      remember(next);
      if (next === scope) return;
      scope = next;
      removed = [];
      publish(load(scope));
    },
    /**
     * After sign-in: the guest's tray and recent views join the account's (account first, no duplicates) and are
     * removed from the guest scope. Search history is never moved: it stays off until the account opts in.
     */
    adoptGuest(uid: string) {
      if (!UID.test(uid)) return;
      const guest = load(GUEST);
      const account = load(uid);
      const merged = cleanList([...account.compare, ...guest.compare], COMPARE_MAX);
      const compare = merged.list;
      // Never dropped silently: the tray says how many of this browser's picks did not fit.
      if (merged.extra > 0 && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(COMPARE_MERGED, { detail: { dropped: merged.extra } }));
      const recent = cleanList([...account.recent, ...guest.recent], RECENT_MAX).list;
      for (const key of SHORTLIST_KEYS) write(key + GUEST, undefined);
      memory.set(GUEST, EMPTY);
      scope = uid;
      remember(uid);
      memory.set(uid, account);
      save({ compare, recent });
    },
    /** Removes an account's (or the guest's) records from this browser: on sign-out and account deletion. */
    clearScope(uid: string | null) {
      const s = uid && UID.test(uid) ? uid : GUEST;
      for (const key of SHORTLIST_KEYS) write(key + s, undefined);
      memory.set(s, EMPTY);
      if (s === scope) {
        if (uid) {
          scope = GUEST;
          remember(GUEST);
        }
        publish(load(scope));
      }
    },

    compare: {
      add: (slug: string) => apply((l) => addPick(l, slug)),
      remove: (slug: string) => apply((l) => removePick(l, slug)),
      replace: (old: string, slug: string) => apply((l) => replacePick(l, old, slug)),
      move: (slug: string, to: number) => apply((l) => movePick(l, slug, to)),
      clear: () => apply(clearPicks),
    },
    recent: {
      /** Call once per tool page view. */
      view(slug: string) {
        const next = pushRecent(current().recent, slug);
        if (next !== current().recent) save({ recent: next });
      },
      clear: () => save({ recent: [] }),
    },
    searches: {
      /** Turns search history on or off. Turning it off deletes what was kept. */
      setEnabled: (enabled: boolean) => save({ searchHistory: enabled, searches: [] }),
      /** Call when a search is submitted (Enter or a chosen result), never while typing. Ignored unless enabled. */
      add(q: string) {
        if (!current().searchHistory) return;
        const next = pushSearch(current().searches, q);
        if (next !== current().searches) save({ searches: next });
      },
      clear: () => save({ searches: [] }),
    },

    /** Drops slugs that left the catalog, once the catalog is loaded. Never picks a replacement. */
    reconcile(known: { has(slug: string): boolean }) {
      const records = current();
      const tray = reconcile(records.compare, known);
      const seen = reconcile(records.recent, known);
      removed = [...tray.removed, ...seen.removed];
      if (removed.length) save({ compare: tray.list, recent: seen.list });
      return removed;
    },
  };
}

export type ShortlistStore = ReturnType<typeof createShortlistStore>;

let shared: ShortlistStore | undefined;
/** The page's one store, over localStorage (memory only when it is blocked). Browser only. */
export function shortlist(): ShortlistStore {
  if (shared) return shared;
  let storage: StorageLike | null = null;
  try {
    storage = window.localStorage;
    storage.getItem('atv_compare_v1:guest');
  } catch {
    storage = null;
  }
  shared = createShortlistStore(storage, window);
  return shared;
}

/** Removes an account's records (uid) or the guest's (null) from this browser and from the page's store. */
export function clearShortlistScope(uid: string | null) {
  if (typeof window === 'undefined') return;
  shortlist().clearScope(uid);
}

/** After sign-in: moves the guest's tray and recent views into the account (see adoptGuest). */
export function adoptGuestShortlist(uid: string) {
  if (typeof window === 'undefined') return;
  shortlist().adoptGuest(uid);
}
