// New accounts are for people aged 18 and over (owner decision, 23 Dec 2026). A Google or GitHub window creates the
// account before the site can ask, so a new one is "held" until the person confirms: the site treats them as signed
// out and copies nothing into the account. Saying no, or closing the step, deletes it (see declineAge in auth.ts).
// Only the id of a held account is kept, in this browser, so the step comes back if the page is closed half-way.
const KEY = 'atv_age_step_v1';
const EVENT = 'atv-age-step';

// Memory first: storage can be blocked, and the hold must still work on this page.
let held: string | null = null;
// A provider window is finishing and it is not known yet whether the account is new.
let checking = false;

const announce = () => window.dispatchEvent(new Event(EVENT));

const stored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

/** True while this account must not be used yet. */
export const isHeld = (uid: string) => checking || held === uid || stored() === uid;

export const holdAccount = (uid: string) => {
  held = uid;
  try {
    localStorage.setItem(KEY, uid);
  } catch {
    // storage blocked; the hold lasts as long as this page
  }
  announce();
};

export const releaseAccount = () => {
  held = null;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // storage blocked; nothing stored
  }
  announce();
};

/** Holds whoever signs in while `signIn` runs, so no page part uses a new account before it is known to be new. */
export const whileChecking = async <T,>(signIn: () => Promise<T>): Promise<T> => {
  checking = true;
  try {
    return await signIn();
  } finally {
    checking = false;
    announce();
  }
};

export const onAgeStepChange = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
