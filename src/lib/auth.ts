// Sign-in for every page: Google One Tap (signs returning visitors in automatically; off, see .env.production),
// the sign-in dialog's providers (Google, Microsoft, GitHub) and email with a password.
// All of it no-ops when Firebase is not configured (see firebase.ts).
import type { AuthCredential, AuthProvider, User, UserCredential } from 'firebase/auth';
import { holdAccount, isHeld, releaseAccount, whileChecking } from './ageStep';
import { getFirebaseAuth, isFirebaseConfigured, warmUpPopup } from './firebase';
import { clearAccountCache, notifyUserDataChange, syncLocalToAccount } from './userData';

export type ProviderId = 'google' | 'microsoft' | 'github' | 'email';
const ALL_PROVIDERS: ProviderId[] = ['google', 'microsoft', 'github', 'email'];

// Each provider must also be switched on in the Firebase console (Authentication → Sign-in method).
const configured = ((import.meta.env.PUBLIC_AUTH_PROVIDERS as string | undefined) || 'google').split(',').map((p) => p.trim().toLowerCase());
const enabled = ALL_PROVIDERS.filter((p) => configured.includes(p));
export const signInProviders: ProviderId[] = enabled.length ? enabled : ['google'];

/** The web OAuth client ID of the Firebase project. Public by design; it turns on One Tap. */
const googleClientId = import.meta.env.PUBLIC_GOOGLE_CLIENT_ID as string | undefined;

// Set on sign-out so One Tap stops signing the visitor straight back in. Cleared on the next sign-in.
const NO_AUTO_KEY = 'atv_no_auto_sign_in';

interface GoogleIdentity {
  accounts: {
    id: {
      initialize(options: Record<string, unknown>): void;
      prompt(): void;
      cancel(): void;
      disableAutoSelect(): void;
    };
  };
}
declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

export const PROVIDER_LABELS: Record<ProviderId, string> = { google: 'Google', microsoft: 'Microsoft', github: 'GitHub', email: 'email and password' };
const FIREBASE_IDS: Record<string, ProviderId> = { 'google.com': 'google', 'microsoft.com': 'microsoft', 'github.com': 'github', password: 'email' };

/**
 * Raised when someone signs in with a new option (say GitHub) whose email already has an account
 * through another option. The dialog asks them to sign in the old way; afterSignIn then links the
 * new option to that account, so both work from then on.
 */
export class LinkRequiredError extends Error {
  constructor(
    readonly email: string,
    readonly provider: ProviderId,
  ) {
    super('account-exists-with-different-credential');
  }
}

let pendingLink: { credential: AuthCredential; email: string; provider: ProviderId } | null = null;
export const clearPendingLink = () => {
  pendingLink = null;
};

/** Adds the waiting sign-in option to the account just signed in to, if the email matches. */
const linkPending = async (user: User) => {
  const pending = pendingLink;
  pendingLink = null;
  if (!pending) return;
  if (user.email?.toLowerCase() !== pending.email.toLowerCase()) {
    throw Object.assign(new Error('link-email-mismatch'), { code: 'atv/link-email-mismatch' });
  }
  const { linkWithCredential } = await import('firebase/auth');
  try {
    await linkWithCredential(user, pending.credential);
  } catch (e) {
    // Already linked (for example after a retry) is fine; anything else is reported.
    if (errorCode(e) !== 'auth/provider-already-linked') throw e;
  }
};

const afterSignIn = async () => {
  const fb = await getFirebaseAuth();
  if (fb?.auth.currentUser) await linkPending(fb.auth.currentUser);
  try {
    localStorage.removeItem(NO_AUTO_KEY);
  } catch {
    // storage blocked; nothing to clear
  }
  window.google?.accounts.id.cancel();
  // Runs in the background so the sign-in window closes at once; the dashboard refreshes when it is done.
  // Sign-in already succeeded, so a failed copy is only logged.
  void syncLocalToAccount().catch((e) => console.warn('Could not copy browser data to the account', e));
};

/** 'age': the account is new and waits for the 18-and-over step. 'done': signed in. */
export type SignInResult = 'age' | 'done';

/** Signs in through a provider and holds the account if it was just created. */
const signInAndHoldNew = async (signIn: () => Promise<UserCredential>): Promise<SignInResult> => {
  const { getAdditionalUserInfo } = await import('firebase/auth');
  const uid = await whileChecking(async () => {
    const result = await signIn();
    if (getAdditionalUserInfo(result)?.isNewUser) holdAccount(result.user.uid);
    return result.user.uid;
  });
  if (isHeld(uid)) return 'age';
  await afterSignIn();
  return 'done';
};

/** The person confirmed they are 18 or over: the held account becomes a normal one. */
export const confirmAge = async () => {
  releaseAccount();
  await afterSignIn();
};

/** The person is under 18 or closed the step: the account made a moment ago is deleted, and nothing was stored in it. */
export const declineAge = async () => {
  const user = (await getFirebaseAuth())?.auth.currentUser;
  if (!user || !isHeld(user.uid)) return;
  const { deleteUser } = await import('firebase/auth');
  try {
    await deleteUser(user);
    releaseAccount();
  } catch (e) {
    // Offline, or signed in too long ago: sign out and keep the hold, so the step comes back at the next sign-in.
    console.warn('Could not remove the unconfirmed account', e);
    await signOutUser();
  }
};

const providerFor = async (id: Exclude<ProviderId, 'email'>): Promise<AuthProvider> => {
  const { GoogleAuthProvider, GithubAuthProvider, OAuthProvider } = await import('firebase/auth');
  if (id === 'google') return new GoogleAuthProvider();
  if (id === 'github') return new GithubAuthProvider();
  const microsoft = new OAuthProvider('microsoft.com');
  microsoft.setCustomParameters({ prompt: 'select_account' });
  return microsoft;
};

const credentialFromError = async (id: Exclude<ProviderId, 'email'>, e: unknown) => {
  const { GoogleAuthProvider, GithubAuthProvider, OAuthProvider } = await import('firebase/auth');
  const error = e as Parameters<typeof OAuthProvider.credentialFromError>[0];
  if (id === 'google') return GoogleAuthProvider.credentialFromError(error);
  if (id === 'github') return GithubAuthProvider.credentialFromError(error);
  return OAuthProvider.credentialFromError(error);
};

export const signInWithProvider = async (id: Exclude<ProviderId, 'email'>): Promise<SignInResult> => {
  const fb = await getFirebaseAuth();
  if (!fb) return 'done';
  const { signInWithPopup } = await import('firebase/auth');
  try {
    const provider = await providerFor(id);
    return await signInAndHoldNew(() => signInWithPopup(fb.auth, provider));
  } catch (e) {
    if (errorCode(e) !== 'auth/account-exists-with-different-credential') throw e;
    const credential = await credentialFromError(id, e);
    const email = (e as { customData?: { email?: string } }).customData?.email;
    if (!credential || !email) throw e;
    pendingLink = { credential, email, provider: id };
    throw new LinkRequiredError(email, id);
  }
};

/** Sign-in options already connected to the signed-in account. */
export const linkedProviders = (user: User): ProviderId[] =>
  user.providerData.map((p) => FIREBASE_IDS[p.providerId]).filter((p): p is ProviderId => Boolean(p));

/** Connects another sign-in option to the signed-in account (dashboard → Sign-in options). */
export const connectProvider = async (id: Exclude<ProviderId, 'email'>) => {
  const fb = await getFirebaseAuth();
  const user = fb?.auth.currentUser;
  if (!user) return;
  const { linkWithPopup } = await import('firebase/auth');
  await linkWithPopup(user, await providerFor(id));
};

export const signInWithEmail = async (email: string, password: string) => {
  const fb = await getFirebaseAuth();
  if (!fb) return;
  const { signInWithEmailAndPassword } = await import('firebase/auth');
  await signInWithEmailAndPassword(fb.auth, email, password);
  await afterSignIn();
};

export const createEmailAccount = async (email: string, password: string, name: string) => {
  const fb = await getFirebaseAuth();
  if (!fb) return { emailSent: false };
  const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
  const { user } = await createUserWithEmailAndPassword(fb.auth, email, password);
  if (name) await updateProfile(user, { displayName: name });
  // The account works straight away; the email proves the address belongs to whoever typed it.
  const emailSent = await sendConfirmationEmail().then(
    () => true,
    (e) => (console.warn('Could not send the confirmation email', e), false),
  );
  await afterSignIn();
  return { emailSent };
};

/** True for a password account whose email address has not been confirmed yet. */
export const needsEmailConfirmation = (user: User | null) => Boolean(user && !user.emailVerified && user.providerData.some((p) => p.providerId === 'password'));

/** Sends (or resends) the "confirm your email" link. It brings the person back to their dashboard. */
export const sendConfirmationEmail = async () => {
  const user = (await getFirebaseAuth())?.auth.currentUser;
  if (!user || user.emailVerified) return;
  const { sendEmailVerification } = await import('firebase/auth');
  try {
    await sendEmailVerification(user, { url: `${location.origin}/dashboard/` });
  } catch (e) {
    // The return link must be on an approved domain (Firebase → Authentication → Settings); on any
    // other address, such as a new branch preview, send Firebase's standard link instead.
    if (!['auth/unauthorized-continue-uri', 'auth/unauthorized-domain', 'auth/invalid-continue-uri'].includes(errorCode(e))) throw e;
    await sendEmailVerification(user);
  }
};

/**
 * Checks with Firebase whether the address has been confirmed since sign-in (the link opens in
 * another tab). Once it has, the sign-in token is refreshed so the database rules see it too.
 */
export const refreshEmailConfirmation = async (user: User) => {
  await user.reload();
  if (user.emailVerified) await user.getIdToken(true);
  return user.emailVerified;
};

export const sendPasswordReset = async (email: string) => {
  const fb = await getFirebaseAuth();
  if (!fb) return;
  const { sendPasswordResetEmail } = await import('firebase/auth');
  await sendPasswordResetEmail(fb.auth, email);
};

export const signOutUser = async () => {
  const fb = await getFirebaseAuth();
  if (!fb) return;
  // Leave nothing of this account behind for the next person on a shared browser.
  if (fb.auth.currentUser) clearAccountCache(fb.auth.currentUser.uid);
  try {
    localStorage.setItem(NO_AUTO_KEY, '1');
  } catch {
    // storage blocked; One Tap may offer to sign in again
  }
  window.google?.accounts.id.disableAutoSelect();
  const { signOut } = await import('firebase/auth');
  await signOut(fb.auth);
  // Save buttons and progress on this page drop the account's state at once.
  notifyUserDataChange();
};

/**
 * Asks the signed-in person to confirm it is them again, in a sign-in window, before a sensitive step
 * such as deleting the account. False when the account has only a password, which the site never holds:
 * the person then signs out and in again.
 */
export const reauthenticate = async (): Promise<boolean> => {
  const user = (await getFirebaseAuth())?.auth.currentUser;
  if (!user) return false;
  const id = linkedProviders(user).find((p): p is Exclude<ProviderId, 'email'> => p !== 'email');
  if (!id) return false;
  const { reauthenticateWithPopup } = await import('firebase/auth');
  await reauthenticateWithPopup(user, await providerFor(id));
  return true;
};

const errorCode = (e: unknown) => (typeof e === 'object' && e && 'code' in e ? String((e as { code: unknown }).code) : '');

/** True when the visitor closed the sign-in window themselves: not worth an error message. */
export const isCancelled = (e: unknown) => ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'].includes(errorCode(e));

/** A short, plain message for a failed sign-in. */
export const signInErrorMessage = (e: unknown) => {
  switch (errorCode(e)) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'That email and password do not match. Check them, or reset your password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Sign in instead.';
    case 'auth/account-exists-with-different-credential':
      return 'You already have an account with this email through another sign-in option. Please use that one.';
    case 'atv/link-email-mismatch':
      return 'You are signed in, but to a different email address, so the new sign-in option was not connected.';
    case 'auth/credential-already-in-use':
      return 'That account already has its own AIToolVerse account. To combine them, sign in with it, delete that account from your dashboard, then connect it here.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Please choose a longer password (at least 8 characters).';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/quota-exceeded':
      return 'We could not send the email just now. Please try again later.';
    case 'auth/network-request-failed':
      return 'Could not reach the sign-in service. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in option is not available right now. Please try another.';
    default:
      return 'Sign-in did not work. Please try again.';
  }
};

// The sign-in dialog (SignInDialog.tsx, mounted once by Base.astro) registers itself here, so any island can open it.
type Opener = (step?: 'age') => Promise<boolean>;
let opener: Opener | null = null;
export const registerSignInDialog = (open: Opener) => {
  opener = open;
  return () => {
    if (opener === open) opener = null;
  };
};

/** Opens the sign-in options. Resolves true once signed in, false if the visitor closes it. */
export const requestSignIn = async (): Promise<boolean> => {
  // Asking to sign in is what lets Google's script load; a failure here shows up when the option is pressed.
  void warmUpPopup().catch(() => {});
  // A new account whose age step was left half-way goes straight back to it.
  const waiting = (await getFirebaseAuth())?.auth.currentUser;
  if (opener && waiting && isHeld(waiting.uid)) return opener('age');
  const only = signInProviders.length === 1 ? signInProviders[0] : null;
  if (opener && only !== 'google') return opener();
  try {
    if ((await signInWithProvider('google')) === 'age') return opener ? opener('age') : false;
    return true;
  } catch (e) {
    if (isCancelled(e)) return false;
    throw e;
  }
};

const loadScript = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(script);
  });

const sha256Hex = async (text: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

let oneTapStarted = false;

/**
 * Google One Tap: offers a one-click sign-in to visitors already signed in to Google, and signs
 * returning visitors in automatically. Google's script only loads for visitors who are not signed in.
 */
export const startOneTap = async () => {
  if (oneTapStarted || !isFirebaseConfigured || !googleClientId || !signInProviders.includes('google')) return;
  oneTapStarted = true;
  const fb = await getFirebaseAuth();
  if (!fb) return;
  await fb.auth.authStateReady();
  if (fb.auth.currentUser) return;
  let autoSelect = true;
  try {
    autoSelect = localStorage.getItem(NO_AUTO_KEY) !== '1';
  } catch {
    // storage blocked; keep the default
  }
  await loadScript('https://accounts.google.com/gsi/client');
  if (!window.google || fb.auth.currentUser) return;
  // The nonce ties Google's ID token to this page, so a captured token cannot be replayed elsewhere.
  const rawNonce = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  window.google.accounts.id.initialize({
    client_id: googleClientId,
    nonce: await sha256Hex(rawNonce),
    auto_select: autoSelect,
    cancel_on_tap_outside: true,
    context: 'signin',
    itp_support: true,
    use_fedcm_for_prompt: true,
    callback: async ({ credential }: { credential: string }) => {
      try {
        const { OAuthProvider, signInWithCredential } = await import('firebase/auth');
        const result = await signInAndHoldNew(() => signInWithCredential(fb.auth, new OAuthProvider('google.com').credential({ idToken: credential, rawNonce })));
        if (result === 'age') await opener?.('age');
      } catch (e) {
        console.warn('One Tap sign-in failed', e);
      }
    },
  });
  window.google.accounts.id.prompt();
};
