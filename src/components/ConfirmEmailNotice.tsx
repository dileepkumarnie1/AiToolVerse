import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { needsEmailConfirmation, refreshEmailConfirmation, sendConfirmationEmail, signInErrorMessage } from '../lib/auth';

/**
 * Reminder for password accounts that have not confirmed their email yet, with a resend button.
 * It checks again whenever the person comes back to the tab (the link opens elsewhere) and
 * disappears once the address is confirmed.
 */
export default function ConfirmEmailNotice({ user, onConfirmed, className = '' }: { user: User; onConfirmed?: () => void; className?: string }) {
  const [pending, setPending] = useState(() => needsEmailConfirmation(user));
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');
  const confirmedCallback = useRef(onConfirmed);
  confirmedCallback.current = onConfirmed;

  useEffect(() => {
    if (!pending) return;
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      refreshEmailConfirmation(user)
        .then((confirmed) => {
          if (!confirmed) return;
          setPending(false);
          confirmedCallback.current?.();
        })
        .catch(() => {});
    };
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [pending, user]);

  if (!pending) return null;

  const resend = async () => {
    setStatus('sending');
    try {
      await sendConfirmationEmail();
      setStatus('sent');
    } catch (e) {
      setError(signInErrorMessage(e));
      setStatus('error');
    }
  };

  return (
    <div
      className={`card flex flex-col items-start justify-between gap-3 border-brand-200 bg-brand-50/60 p-5 sm:flex-row sm:items-center dark:bg-brand-500/5 ${className}`}
      role="status"
    >
      <p className="text-sm text-ink-700 dark:text-ink-200">
        <strong className="text-(--text-strong)">Please confirm your email.</strong> We sent a link to {user.email}. Open it to finish setting up your account.
        {status === 'sent' && ' A new link is on its way; check your spam folder too.'}
        {status === 'error' && ` ${error}`}
      </p>
      <button type="button" className="btn-secondary shrink-0" disabled={status === 'sending' || status === 'sent'} onClick={resend}>
        {status === 'sending' ? 'Sending…' : status === 'sent' ? 'Sent' : 'Resend email'}
      </button>
    </div>
  );
}
