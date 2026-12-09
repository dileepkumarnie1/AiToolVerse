import { useEffect, useRef, useState } from 'react';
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
  const menuRef = useRef<HTMLDivElement>(null);
  // Close the account menu on a tap outside it or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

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
    <div className="relative" ref={menuRef}>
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
        <div role="menu" className="account-menu">
          <p className="account-menu-name truncate">{user.displayName || user.email}</p>
          <a role="menuitem" href="/dashboard/" className="account-menu-item">
            My dashboard
          </a>
          <a role="menuitem" href="/start/" className="account-menu-item">
            Retake assessment
          </a>
          <button role="menuitem" type="button" className="account-menu-item" onClick={() => signOutUser().then(() => setOpen(false))}>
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
