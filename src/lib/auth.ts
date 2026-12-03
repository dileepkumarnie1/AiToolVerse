// Sign-in for every page: Google One Tap (signs returning visitors in automatically), the sign-in
// dialog's providers (Google, Microsoft, GitHub) and email with a password.
// All of it no-ops when Firebase is not configured (see firebase.ts).
import type { AuthProvider } from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from './firebase';
import { syncLocalToAccount } from './userData';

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

const afterSignIn = async () => {
  try {
    localStorage.removeItem(NO_AUTO_KEY);
  } catch {
    // storage blocked; nothing to clear
  }
  window.google?.accounts.id.cancel();
  await syncLocalToAccount();
};

const providerFor = async (id: Exclude<ProviderId, 'email'>): Promise<AuthProvider> => {
  const { GoogleAuthProvider, GithubAuthProvider, OAuthProvider } = await import('firebase/auth');
  if (id === 'google') return new GoogleAuthProvider();
  if (id === 'github') return new GithubAuthProvider();
  const microsoft = new OAuthProvider('microsoft.com');
  microsoft.setCustomParameters({ prompt: 'select_account' });
  return microsoft;
};

export const signInWithProvider = async (id: Exclude<ProviderId, 'email'>) => {
  const fb = await getFirebaseAuth();
  if (!fb) return;
  const { signInWithPopup } = await import('firebase/auth');
  await signInWithPopup(fb.auth, await providerFor(id));
  await afterSignIn();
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
  if (!fb) return;
  const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
  const { user } = await createUserWithEmailAndPassword(fb.auth, email, password);
  if (name) await updateProfile(user, { displayName: name });
  await afterSignIn();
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
  try {
    localStorage.setItem(NO_AUTO_KEY, '1');
  } catch {
    // storage blocked; One Tap may offer to sign in again
  }
  window.google?.accounts.id.disableAutoSelect();
  const { signOut } = await import('firebase/auth');
  await signOut(fb.auth);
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
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
    case 'auth/password-does-not-meet-requirements':
      return 'Please choose a longer password (at least 8 characters).';
    case 'auth/popup-blocked':
      return 'Your browser blocked the sign-in window. Allow pop-ups for this site and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/network-request-failed':
      return 'Could not reach the sign-in service. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'This sign-in option is not available right now. Please try another.';
    default:
      return 'Sign-in did not work. Please try again.';
  }
};

// The sign-in dialog (SignInDialog.tsx, mounted by the header) registers itself here, so any island can open it.
type Opener = () => Promise<boolean>;
let opener: Opener | null = null;
export const registerSignInDialog = (open: Opener) => {
  opener = open;
  return () => {
    if (opener === open) opener = null;
  };
};

/** Opens the sign-in options. Resolves true once signed in, false if the visitor closes it. */
export const requestSignIn = async (): Promise<boolean> => {
  const only = signInProviders.length === 1 ? signInProviders[0] : null;
  if (opener && only !== 'google') return opener();
  try {
    await signInWithProvider('google');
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
        await signInWithCredential(fb.auth, new OAuthProvider('google.com').credential({ idToken: credential, rawNonce }));
        await afterSignIn();
      } catch (e) {
        console.warn('One Tap sign-in failed', e);
      }
    },
  });
  window.google.accounts.id.prompt();
};
