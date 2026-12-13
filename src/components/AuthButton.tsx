import { useEffect, useRef, useState } from 'react';
import { requestSignIn, signOutUser, startOneTap } from '../lib/auth';
import { useAuthUser } from '../lib/userData';
import SignInDialog from './SignInDialog';

const PersonIcon = () => (
  <svg aria-hidden="true" className="size-5 @xl:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="12" cy="8" r="4"></circle>
    <path d="M4 21a8 8 0 0 1 16 0"></path>
  </svg>
);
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      menuRef.current?.querySelector('button')?.focus();
    };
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

  if (!ready) return <span className="header-account invisible" aria-hidden="true" />;

  if (!signInAvailable) {
    return (
      <a href="/dashboard/" className="header-account" aria-label="My tools" title="My tools">
        <PersonIcon />
        <span className="hidden @xl:inline">My tools</span>
      </a>
    );
  }

  if (!user) {
    // Keep the opener focusable so the native dialog can restore focus on dismissal.
    return (
      <button
        type="button"
        className="header-account"
        aria-label="Sign in"
        title="Sign in"
        aria-disabled={busy}
        onClick={async () => {
          if (busy) return;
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
        <span className="hidden @xl:inline">Sign in</span>
      </button>
    );
  }

  const initial = (user.displayName || user.email || '?').charAt(0).toUpperCase();
  return (
    <div ref={menuRef} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex size-11 items-center justify-center overflow-hidden rounded-full border border-(--rule-strong) bg-(--paper-2) text-sm font-semibold"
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
