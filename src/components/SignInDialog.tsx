import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import {
  LinkRequiredError,
  PROVIDER_LABELS,
  clearPendingLink,
  confirmAge,
  createEmailAccount,
  declineAge,
  isCancelled,
  registerSignInDialog,
  sendPasswordReset,
  signInErrorMessage,
  signInProviders,
  signInWithEmail,
  signInWithProvider,
  type ProviderId,
  type SignInResult,
} from '../lib/auth';

type Mode = 'signin' | 'create' | 'reset' | 'confirm' | 'age';

const GoogleIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8Z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
  </svg>
);
const MicrosoftIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4">
    <path fill="#F25022" d="M1 1h10.5v10.5H1z" />
    <path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z" />
    <path fill="#00A4EF" d="M1 12.5h10.5V23H1z" />
    <path fill="#FFB900" d="M12.5 12.5H23V23H12.5z" />
  </svg>
);
const GithubIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
    <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0C17.3 4.8 18.3 5.1 18.3 5.1c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z" />
  </svg>
);

export const PROVIDERS: Record<Exclude<ProviderId, 'email'>, { label: string; Icon: () => React.JSX.Element }> = {
  google: { label: 'Continue with Google', Icon: GoogleIcon },
  microsoft: { label: 'Continue with Microsoft', Icon: MicrosoftIcon },
  github: { label: 'Continue with GitHub', Icon: GithubIcon },
};

const TITLES: Record<Mode, string> = { signin: 'Sign in', create: 'Create an account', reset: 'Reset your password', confirm: 'Check your inbox', age: 'One last step' };

/** Sign-in options in a modal. Mounted once by Base.astro after <main>; any island opens it with requestSignIn(). */
export default function SignInDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const [mode, setMode] = useState<Mode>('signin');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  // Set when a new sign-in option's email already has an account: sign in the old way to connect it.
  const [link, setLink] = useState<{ email: string; provider: ProviderId } | null>(null);
  // After "Create an account" the person is signed in, so closing the dialog counts as success.
  const [createdEmail, setCreatedEmail] = useState('');
  const [emailSent, setEmailSent] = useState(true);
  const signedIn = useRef(false);
  // A new account waits for the 18-and-over step. Closing the dialog then removes it.
  const ageOpen = useRef(false);

  const finish = (requested: boolean) => {
    if (ageOpen.current && !requested) void declineAge().catch((e) => console.warn('Could not close the age step', e));
    ageOpen.current = false;
    setEmailSent(true);
    const ok = requested || signedIn.current;
    signedIn.current = false;
    if (!ok) clearPendingLink();
    resolver.current?.(ok);
    resolver.current = null;
    ref.current?.close();
  };

  useEffect(
    () =>
      registerSignInDialog(
        (step) =>
          new Promise<boolean>((resolve) => {
            resolver.current?.(false);
            resolver.current = resolve;
            clearPendingLink();
            setLink(null);
            signedIn.current = false;
            ageOpen.current = step === 'age';
            setMode(step ?? 'signin');
            setError('');
            setNotice('');
            ref.current?.showModal();
          }),
      ),
    [],
  );

  const run = async (action: () => Promise<SignInResult | void>, closeAfter = true) => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if ((await action()) === 'age') {
        ageOpen.current = true;
        setMode('age');
      } else if (closeAfter) finish(true);
    } catch (e) {
      if (e instanceof LinkRequiredError) {
        setLink({ email: e.email, provider: e.provider });
        setMode('signin');
      } else if (!isCancelled(e)) setError(signInErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const submitEmail = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    const name = String(form.get('name') || '').trim();
    if (mode === 'reset') {
      return run(async () => {
        await sendPasswordReset(email);
        setNotice('If an account uses this email, a reset link is on its way. Check your inbox and spam folder.');
      }, false);
    }
    if (mode === 'create') {
      return run(async () => {
        const result = await createEmailAccount(email, password, name);
        setEmailSent(result.emailSent);
        signedIn.current = true;
        setCreatedEmail(email);
        setMode('confirm');
      }, false);
    }
    return run(() => signInWithEmail(email, password));
  };

  const oauth = signInProviders.filter((p): p is Exclude<ProviderId, 'email'> => p !== 'email' && p !== link?.provider);
  const withEmail = signInProviders.includes('email');
  const under18 = () =>
    run(async () => {
      ageOpen.current = false;
      await declineAge();
      setMode('signin');
      setNotice('No account was made. You can use the whole site without one, and your plan and saved tools stay in this browser.');
    }, false);
  const switchTo = (next: Mode) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const adultTick = (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
      <input type="checkbox" name="adult" required className="size-5 shrink-0 accent-(--accent)" />
      I am 18 or older
    </label>
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby="sign-in-title"
      onClose={() => finish(false)}
      onClick={(e) => e.target === ref.current && finish(false)}
      className="card m-auto w-[min(26rem,calc(100vw-2rem))] p-0 text-(--text) backdrop:bg-black/60"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="sign-in-title" className="text-xl font-semibold text-(--text-strong)">
              {link && mode === 'signin' ? `Connect ${PROVIDER_LABELS[link.provider]} to your account` : TITLES[mode]}
            </h2>
            {link && mode === 'signin' ? (
              <p className="mt-1 text-sm text-(--text)">
                There is already an account for <strong className="text-(--text-strong)">{link.email}</strong>. Sign in the way you did before, and we will
                connect {PROVIDER_LABELS[link.provider]} to it, so you can use either from now on.
              </p>
            ) : (
              <p className="mt-1 text-sm muted">
                {mode === 'age' ? 'Accounts are for people aged 18 and over. Everything else on the site works without one.' : 'Keep your plan and saved tools on every device.'}
              </p>
            )}
          </div>
          <button type="button" className="header-icon inline-flex shrink-0 hover:bg-(--paper-3)" aria-label="Close" onClick={() => finish(false)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {(mode === 'signin' || mode === 'create') && oauth.length > 0 && (
          <div className="mt-5 space-y-2">
            {oauth.map((id) => {
              const { label, Icon } = PROVIDERS[id];
              return (
                <button key={id} type="button" className="btn-secondary w-full" disabled={busy} onClick={() => run(() => signInWithProvider(id))}>
                  <Icon />
                  {label}
                </button>
              );
            })}
            {oauth.includes('microsoft') && <p className="text-xs muted">Microsoft works with Outlook, Hotmail, Live and work or school accounts.</p>}
          </div>
        )}

        {mode === 'confirm' && (
          <div className="mt-5 space-y-4">
            {emailSent ? (
              <p className="text-sm">
                Your account is ready and you are signed in. We sent a link to <strong className="text-(--text-strong)">{createdEmail}</strong> to confirm the
                address is yours. Open it when you can; it may take a minute and can land in spam.
              </p>
            ) : (
              <p className="text-sm">
                Your account is ready and you are signed in. We could not send the confirmation email to{' '}
                <strong className="text-(--text-strong)">{createdEmail}</strong> just now; you can resend it from your dashboard in a few minutes.
              </p>
            )}
            <button type="button" className="btn-primary w-full" onClick={() => finish(true)}>
              Continue
            </button>
          </div>
        )}

        {mode === 'age' && (
          <form
            className="mt-5 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void run(confirmAge);
            }}
          >
            {adultTick}
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : 'Create account'}
            </button>
            <button type="button" className="btn-secondary w-full" disabled={busy} onClick={under18}>
              I am under 18
            </button>
          </form>
        )}

        {withEmail && mode !== 'confirm' && mode !== 'age' && (
          <>
            {mode !== 'reset' && oauth.length > 0 && (
              <div className="my-5 flex items-center gap-3 text-xs muted">
                <span className="h-px flex-1 bg-(--rule)" />
                or use any email address
                <span className="h-px flex-1 bg-(--rule)" />
              </div>
            )}
            <form onSubmit={submitEmail} className="mt-5 space-y-3" noValidate={false}>
              {mode === 'create' && (
                <div>
                  <label htmlFor="si-name" className="text-sm font-medium">
                    Name <span className="muted">(optional)</span>
                  </label>
                  <input id="si-name" name="name" autoComplete="name" maxLength={60} className="input mt-1" />
                </div>
              )}
              <div>
                <label htmlFor="si-email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  key={link?.email ?? ''}
                  id="si-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  maxLength={254}
                  defaultValue={link?.email}
                  className="input mt-1"
                />
              </div>
              {mode !== 'reset' && (
                <div>
                  <label htmlFor="si-password" className="text-sm font-medium">
                    Password
                  </label>
                  <input
                    id="si-password"
                    name="password"
                    type="password"
                    required
                    minLength={mode === 'create' ? 8 : undefined}
                    maxLength={128}
                    autoComplete={mode === 'create' ? 'new-password' : 'current-password'}
                    className="input mt-1"
                  />
                  {mode === 'create' && <p className="mt-1 text-xs muted">At least 8 characters.</p>}
                </div>
              )}
              {mode === 'create' && adultTick}
              <button type="submit" className="btn-primary w-full" disabled={busy}>
                {busy ? 'Please wait…' : mode === 'create' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in with email'}
              </button>
            </form>
            <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
              {mode === 'signin' ? (
                <>
                  <button type="button" className="font-medium text-(--accent-ink) underline-offset-4 hover:underline" onClick={() => switchTo('create')}>
                    Create an account
                  </button>
                  <button type="button" className="font-medium text-(--accent-ink) underline-offset-4 hover:underline" onClick={() => switchTo('reset')}>
                    Forgot password?
                  </button>
                </>
              ) : (
                <button type="button" className="font-medium text-(--accent-ink) underline-offset-4 hover:underline" onClick={() => switchTo('signin')}>
                  Back to sign in
                </button>
              )}
            </div>
          </>
        )}

        <div aria-live="polite">
          {error && <p className="mt-4 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
          {notice && <p className="mt-4 text-sm text-(--text-strong)">{notice}</p>}
        </div>

        <p className="mt-5 text-xs muted">
          By signing in you agree to how we handle your data in our{' '}
          <a href="/privacy/" className="underline">
            privacy policy
          </a>
          .
        </p>
      </div>
    </dialog>
  );
}
