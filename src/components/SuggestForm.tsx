import { needsEmailConfirmation, requestSignIn } from '../lib/auth';
import ConfirmEmailNotice from './ConfirmEmailNotice';
import { useEffect, useState, type SubmitEvent } from 'react';
import { getFirebase } from '../lib/firebase';
import { useAuthUser } from '../lib/userData';

const MAX_PER_DAY = 5;
const SITE = 'https://aitoolverse.ai';
const NOTE_MAX = 500;
const PREFIX = 'Correction: ';

/** A tool the visitor wants to correct, from `?correct=<slug>` on a tool page. */
interface Target { slug: string; name: string }

/** Reads `?correct=` and loads the tool's name; anything unknown falls back to the plain suggestion form. */
function useCorrectionTarget(): { checking: boolean; target: Target | null } {
  const [state, setState] = useState<{ checking: boolean; target: Target | null }>(() => {
    const slug = new URLSearchParams(location.search).get('correct') ?? '';
    return { checking: /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 80, target: null };
  });
  useEffect(() => {
    if (!state.checking) return;
    const slug = new URLSearchParams(location.search).get('correct') ?? '';
    let live = true;
    fetch(`/data/tool/${slug}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { slug?: string; name?: string } | null) => {
        if (!live) return;
        const target = d && d.slug === slug && typeof d.name === 'string' ? { slug, name: d.name } : null;
        setState({ checking: false, target });
      })
      .catch(() => live && setState({ checking: false, target: null }));
    return () => { live = false; };
  }, [state.checking]);
  return state;
}

export default function SuggestForm() {
  const { ready, user, signInAvailable } = useAuthUser();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'limit' | 'invalid' | 'offline' | 'verify'>('idle');
  const [confirmed, setConfirmed] = useState(false);
  const { checking, target } = useCorrectionTarget();

  if (!ready || checking) return null;
  const pageUrl = target ? `${SITE}/tools/${target.slug}/` : '';
  const what = target ? 'suggest a correction' : 'suggest a tool';

  if (!signInAvailable) {
    return (
      <div className="card p-7">
        {target ? (
          <>
            <p className="text-ink-700 dark:text-ink-200">Email what is wrong on the {target.name} page, and a link to an official source if you have one. We review every correction.</p>
            <a className="btn-primary mt-5" href={`mailto:support@aitoolverse.ai?subject=${encodeURIComponent(`Correction: ${target.name}`)}&body=${encodeURIComponent(`Page: ${pageUrl}\n\nWhat is wrong:\n\nOfficial source (if any):\n`)}`}>Email support@aitoolverse.ai</a>
          </>
        ) : (
          <>
            <p className="text-ink-700 dark:text-ink-200">Email the tool name, website and what it helps with. We review every suggestion.</p>
            <a className="btn-primary mt-5" href="mailto:support@aitoolverse.ai?subject=Tool%20suggestion">Email support@aitoolverse.ai</a>
          </>
        )}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card p-7">
        <p className="text-ink-700 dark:text-ink-200">Sign in to {what}. This keeps the directory free of spam.</p>
        <button type="button" className="btn-primary mt-5" onClick={() => requestSignIn().catch(() => {})}>Sign in</button>
      </div>
    );
  }

  // Password accounts confirm their email first; the database rules ask for the same.
  if (needsEmailConfirmation(user) && !confirmed) {
    return (
      <div>
        <p className="mb-4 text-sm muted">Confirm your email address before you {what}. This keeps the directory free of spam.</p>
        <ConfirmEmailNotice user={user} onConfirmed={() => setConfirmed(true)} />
      </div>
    );
  }

  if (status === 'sent') {
    return (
      <div className="card p-7">
        <p className="font-semibold text-ink-900 dark:text-white">Thanks! Your {target ? 'correction' : 'suggestion'} is in the review queue.</p>
        <p className="mt-1 text-sm muted">{target ? 'A person checks it against the official source before the page changes.' : 'Approved tools usually appear within a few days.'}</p>
        {target ? (
          <a className="btn-secondary mt-5" href={`/tools/${target.slug}/`}>Back to {target.name}</a>
        ) : (
          <button type="button" className="btn-secondary mt-5" onClick={() => setStatus('idle')}>Suggest another</button>
        )}
      </div>
    );
  }

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    // A correction reuses the suggestion shape: the listing's address, the tool's name and a marked note.
    const url = target ? pageUrl : String(form.get('url') || '').trim();
    const name = target ? target.name : String(form.get('name') || '').trim();
    const raw = String(form.get('note') || '').trim();
    const note = target ? `${PREFIX}${raw}`.slice(0, NOTE_MAX) : raw;
    // The same checks as the rule, so a mistake is said here rather than sent and refused.
    if (!/^https:\/\/[^\s<>"]+$/.test(url) || url.length > 300 || !name || name.length > 80) {
      setStatus('invalid');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setStatus('offline');
      return;
    }
    setStatus('sending');
    try {
      const fb = await getFirebase();
      if (!fb) throw new Error('unavailable');
      const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
      // An unconfirmed email address is refused by the rule whatever the slot: say so instead of "limit".
      if (fb.auth.currentUser?.providerData.every((p) => p.providerId === 'password') && !fb.auth.currentUser.emailVerified) {
        setStatus('verify');
        return;
      }
      // The rule counts days in UTC by the server's clock. Within 15 minutes of midnight UTC, a visitor's clock
      // a little off could aim at the wrong day, so the day on the other side of midnight is tried too.
      const DAY = 86400000;
      const now = Math.floor(Date.now() / DAY);
      const sinceMidnight = Date.now() - now * DAY;
      const near = 15 * 60 * 1000;
      const days = sinceMidnight < near ? [now, now - 1] : DAY - sinceMidnight < near ? [now, now + 1] : [now];
      // Rules allow MAX_PER_DAY create-only slots per user per day; a taken slot is refused, so try the next.
      // Any refusal other than permission-denied (offline, quota) stops at once: it is not a full day.
      for (const day of days) {
        for (let n = 0; n < MAX_PER_DAY; n += 1) {
          try {
            await setDoc(doc(fb.db, 'suggestions', `${user.uid}_${day}_${n}`), { url, name, note, uid: user.uid, createdAt: serverTimestamp() });
            setStatus('sent');
            return;
          } catch (err) {
            if ((err as { code?: string })?.code !== 'permission-denied') throw err;
          }
        }
      }
      setStatus('limit');
    } catch (err) {
      setStatus((err as { code?: string })?.code === 'unavailable' ? 'offline' : 'error');
    }
  };

  return (
    <form onSubmit={submit} className="card space-y-5 p-7">
      {target ? (
        <>
          <p className="text-ink-700 dark:text-ink-200">
            Correction for <a className="font-semibold text-(--text-strong) hover:underline" href={`/tools/${target.slug}/`}>{target.name}</a>
          </p>
          <div>
            <label htmlFor="s-note" className="text-sm font-medium text-ink-800 dark:text-ink-100">What is wrong, and what is right?</label>
            <textarea id="s-note" name="note" required maxLength={NOTE_MAX - PREFIX.length} rows={5} className="input mt-1.5" aria-describedby="s-note-help" />
            <p id="s-note-help" className="mt-1.5 text-xs muted">A link to the official page that shows it helps us check faster.</p>
          </div>
        </>
      ) : (
        <>
          <div>
            <label htmlFor="s-url" className="text-sm font-medium text-ink-800 dark:text-ink-100">Website</label>
            <input id="s-url" name="url" type="url" required maxLength={300} pattern="https://.+" placeholder="https://" className="input mt-1.5" />
          </div>
          <div>
            <label htmlFor="s-name" className="text-sm font-medium text-ink-800 dark:text-ink-100">Tool name</label>
            <input id="s-name" name="name" required maxLength={80} className="input mt-1.5" />
          </div>
          <div>
            <label htmlFor="s-note" className="text-sm font-medium text-ink-800 dark:text-ink-100">What does it help with? <span className="muted">(optional)</span></label>
            <textarea id="s-note" name="note" maxLength={NOTE_MAX} rows={3} className="input mt-1.5" />
          </div>
        </>
      )}
      {status === 'error' && <p className="text-sm text-rose-600" role="alert">Something went wrong. Please try again.</p>}
      {status === 'invalid' && <p className="text-sm text-rose-600" role="alert">Check the website: it should start with https:// and have no spaces. The name can be up to 80 characters.</p>}
      {status === 'offline' && <p className="text-sm text-rose-600" role="alert">You seem to be offline. Nothing was sent. Connect and try again.</p>}
      {status === 'verify' && <p className="text-sm text-rose-600" role="alert">Confirm your email address first, using the link we sent you, then send this again.</p>}
      {status === 'limit' && <p className="text-sm text-rose-600" role="alert">You have reached today's limit of {MAX_PER_DAY} suggestions and corrections.</p>}
      <button type="submit" className="btn-primary" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : target ? 'Send correction' : 'Submit for review'}
      </button>
    </form>
  );
}
