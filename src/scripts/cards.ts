// U04: one listener for every Save and Compare button on the page (ToolActions.tsx), static or React-rendered.
// - Compare goes to the shared D04 store (shortlistStore.ts); the tray (CompareTray.tsx) reads the same store.
//   A fifth pick is never added by evicting one: the tray is asked to offer an explicit replacement.
// - Save goes to the saved tools in userData.ts (this browser for guests, the account when signed in), loaded
//   only on pages that have a Save button. Saved and compared stay independent.
// - Buttons added later (more results, the dashboard) are found by a MutationObserver and given their state.
import { COLLECTIONS_DROPPED, COMPARE_ACK, COMPARE_FULL } from '../lib/compareEvents';
import { shortlist } from '../lib/shortlistStore';

const store = shortlist();
let saved: Set<string> | null = null;
const busy = new Set<string>();

const buttons = (attr: string, root: ParentNode = document) => root.querySelectorAll<HTMLButtonElement>(`[${attr}]`);

function paint(root: ParentNode = document) {
  const picks = new Set(store.getSnapshot().compare);
  for (const b of buttons('data-compare-tool', root)) b.setAttribute('aria-pressed', String(picks.has(b.dataset.compareTool!)));
  for (const b of buttons('data-save-tool', root)) {
    const slug = b.dataset.saveTool!;
    if (saved) b.setAttribute('aria-pressed', String(saved.has(slug)));
    b.toggleAttribute('aria-busy', busy.has(slug));
    b.disabled = busy.has(slug);
  }
}

// ---- Status line: what happened, with Undo where it can be undone. One polite live region per page. ----
let statusEl: HTMLElement | null = null;
let statusTimer: number | undefined;
function status(text: string, undo?: () => void) {
  if (!statusEl) {
    statusEl = document.createElement('div');
    statusEl.className = 'card-status';
    statusEl.setAttribute('role', 'status');
    statusEl.setAttribute('aria-live', 'polite');
    document.body.append(statusEl);
  }
  statusEl.replaceChildren();
  const p = document.createElement('p');
  p.textContent = text;
  statusEl.append(p);
  if (undo) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card-status-undo';
    b.textContent = 'Undo';
    b.addEventListener('click', () => {
      hide();
      undo();
    });
    statusEl.append(b);
  }
  statusEl.dataset.show = '';
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(hide, undo ? 6000 : 4000);
}
function hide() {
  if (statusEl) delete statusEl.dataset.show;
}

// ---- Compare ----
function toggleCompare(slug: string, name: string) {
  if (store.getSnapshot().compare.includes(slug)) {
    store.compare.remove(slug);
    status(`Removed ${name} from compare.`, () => store.compare.add(slug));
    return;
  }
  const { outcome } = store.compare.add(slug);
  if (outcome === 'full') window.dispatchEvent(new CustomEvent(COMPARE_FULL, { detail: { slug, name } }));
  else if (outcome === 'added') window.dispatchEvent(new CustomEvent(COMPARE_ACK, { detail: { slug } }));
}

// ---- Save ----
async function loadSaved() {
  const data = await import('../lib/userData');
  const { getFirebaseAuth } = await import('../lib/firebase');
  const fb = await getFirebaseAuth();
  if (fb) await fb.auth.authStateReady();
  const user = fb?.auth.currentUser ?? null;
  // Signed in: this browser's copy of the account first, as SaveToolButton does; read the account only without one.
  const cached = user ? data.cachedUserData(user.uid) : null;
  const list = cached ? cached.savedTools : (await data.loadUserData()).savedTools;
  saved = new Set(list);
  paint();
}

async function toggleSave(slug: string, name: string, undoing = false) {
  if (busy.has(slug)) return;
  busy.add(slug);
  paint();
  try {
    const { toggleSavedTool } = await import('../lib/userData');
    // Ask for the state the button offered, so a change made meanwhile in another tab is not undone.
    const result = await toggleSavedTool(slug, !saved?.has(slug));
    saved = new Set(result.savedTools);
    const now = result.saved;
    if (!result.kept) status(`${now ? `Saved ${name}` : `Removed ${name}`} for this visit only. Your browser is not keeping data.`);
    else if (!undoing) status(now ? `Saved ${name}.` : `Removed ${name} from saved tools.`, () => void toggleSave(slug, name, true));
  } catch {
    status(`Could not update saved tools for ${name}. Check your connection and try again.`);
  } finally {
    busy.delete(slug);
    paint();
  }
}

// ---- Wiring ----
document.addEventListener('click', (e) => {
  const target = e.target as Element | null;
  const compare = target?.closest<HTMLButtonElement>('[data-compare-tool]');
  if (compare) {
    e.preventDefault();
    toggleCompare(compare.dataset.compareTool!, compare.dataset.toolName || compare.dataset.compareTool!);
    return;
  }
  const save = target?.closest<HTMLButtonElement>('[data-save-tool]');
  if (save) {
    e.preventDefault();
    void toggleSave(save.dataset.saveTool!, save.dataset.toolName || save.dataset.saveTool!);
  }
});

store.subscribe(() => paint());

// After sign-in, things saved while signed out that did not fit the account's lists are named, not lost silently.
window.addEventListener(COLLECTIONS_DROPPED, (e) => {
  const n = (e as CustomEvent<number>).detail;
  status(`${n} ${n === 1 ? 'item' : 'items'} saved before you signed in did not fit your account's lists, so ${n === 1 ? 'it was' : 'they were'} not added.`);
});

let saveStarted = false;
const startSave = () => {
  if (saveStarted || !document.querySelector('[data-save-tool]')) return;
  saveStarted = true;
  loadSaved().catch(() => {});
  import('../lib/userData').then(({ onUserDataChange }) => onUserDataChange(() => loadSaved().catch(() => {})));
};

// Cards that appear later (React results, "Show more", the dashboard) get their state as they arrive.
let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    paint();
    startSave();
  });
}).observe(document.body, { childList: true, subtree: true });

paint();
startSave();

// The tray belongs to whoever is signed in: follow the account, so a reload keeps the right picks.
const followAccount = () =>
  import('../lib/firebase')
    .then(({ getFirebaseAuth }) => getFirebaseAuth())
    .then(async (fb) => {
      if (!fb) return;
      const { onAuthStateChanged } = await import('firebase/auth');
      onAuthStateChanged(fb.auth, (user) => {
        // Signed out (here, in another tab, or because the session ended elsewhere): leave nothing of that
        // account behind in this browser, and let Save buttons drop its state.
        const was = store.getSnapshot().scope;
        if (!user && was !== 'guest') void import('../lib/userData').then(({ forgetAccount }) => forgetAccount(was));
        store.setScope(user?.uid ?? null);
      });
    })
    .catch(() => {});
if ('requestIdleCallback' in window) requestIdleCallback(followAccount, { timeout: 2000 });
else setTimeout(followAccount, 300);
