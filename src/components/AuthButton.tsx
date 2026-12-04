import { useEffect, useState } from 'react';
import { requestSignIn, signOutUser, startOneTap } from '../lib/auth';
import { useAuthUser } from '../lib/userData';
import SignInDialog from './SignInDialog';

const PersonIcon = () => (
  <svg aria-hidden="true" className="h-4 w-4 sm:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <circle cx="12" cy="8" r="4"></circle>
    <path d="M4 21a8 8 0 0 1 16 0"></path>
  </svg>
);
// On phones the label is hidden and the button becomes a round icon, so the header fits.
const compact = 'btn-secondary max-sm:h-9 max-sm:w-9 max-sm:px-0';

/** The header's sign-in button, or the account menu once signed in. */
function AccountButton() {
  const { ready, user, signInAvailable } = useAuthUser();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  // Offer Google One Tap once the page has settled, only to visitors who are not signed in.
  useEffect(() => {
    if (ready && signInAvailable && !user) startOneTap().catch((e) => console.warn('One Tap unavailable', e));
  }, [ready, signInAvailable, user]);

  if (!ready) return <span className="inline-block h-9 w-9 sm:w-20" aria-hidden="true" />;

  if (!signInAvailable) {
    return (
      <a href="/dashboard/" className={compact} aria-label="My tools" title="My tools">
        <PersonIcon />
        <span className="max-sm:hidden">My tools</span>
      </a>
    );
  }

  if (!user) {
    return (
      <button
        type="button"
        className={compact}
        aria-label="Sign in"
        title="Sign in"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await requestSignIn();
          } catch (e) {
            console.warn('Sign-in failed', e);
          } finally {
            setBusy(false);
          }
        }}
      >
        <PersonIcon />
        <span className="max-sm:hidden">Sign in</span>
      </button>
    );
  }

  const initial = (user.displayName || user.email || '?').charAt(0).toUpperCase();
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-ink-200 bg-white text-sm font-semibold dark:border-white/10 dark:bg-ink-800"
        aria-label="Account menu"
      >
        {user.photoURL ? <img src={user.photoURL} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : initial}
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 mt-2 w-52 p-1.5 text-sm shadow-xl">
          <p className="truncate px-3 py-2 text-xs muted">{user.displayName || user.email}</p>
          <a role="menuitem" href="/dashboard/" className="block rounded-lg px-3 py-2 hover:bg-ink-100 dark:hover:bg-white/5">
            My dashboard
          </a>
          <a role="menuitem" href="/start/" className="block rounded-lg px-3 py-2 hover:bg-ink-100 dark:hover:bg-white/5">
            Retake assessment
          </a>
          <button
            role="menuitem"
            type="button"
            className="block w-full rounded-lg px-3 py-2 text-left hover:bg-ink-100 dark:hover:bg-white/5"
            onClick={() => signOutUser().then(() => setOpen(false))}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * The sign-in dialog stays mounted whether or not someone is signed in: signing in changes the
 * button to the account menu mid-flow, and the dialog must survive that to finish (for example the
 * "check your inbox" step, or telling the assessment that sign-in succeeded).
 */
export default function AuthButton() {
  return (
    <>
      <AccountButton />
      <SignInDialog />
    </>
  );
}
