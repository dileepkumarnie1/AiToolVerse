import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { PROVIDER_LABELS, connectProvider, isCancelled, linkedProviders, signInErrorMessage, signInProviders, type ProviderId } from '../lib/auth';
import { warmUpPopup } from '../lib/firebase';
import { PROVIDERS } from './SignInDialog';

/** Dashboard list of the sign-in options on this account, with buttons to connect the others. */
export default function SignInOptions({ user }: { user: User }) {
  const [linked, setLinked] = useState<ProviderId[]>(() => linkedProviders(user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const available = signInProviders.filter((p): p is Exclude<ProviderId, 'email'> => p !== 'email' && !linked.includes(p));

  // Members can connect another option here, so its window must open at once on phones and Safari.
  const canConnect = available.length > 0;
  useEffect(() => {
    if (canConnect) void warmUpPopup().catch(() => {});
  }, [canConnect]);

  const connect = async (id: Exclude<ProviderId, 'email'>) => {
    setBusy(true);
    setError('');
    try {
      await connectProvider(id);
      setLinked(linkedProviders(user));
    } catch (e) {
      if (!isCancelled(e)) setError(signInErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6">
      <h3 className="text-sm font-semibold text-ink-900 dark:text-white">Sign-in options</h3>
      <p className="mt-1 text-sm muted">
        You can sign in with {linked.map((p) => PROVIDER_LABELS[p]).join(', ') || 'your current option'}
        {user.email ? ` (${user.email})` : ''}.
      </p>
      {available.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {available.map((id) => {
            const { Icon } = PROVIDERS[id];
            return (
              <button key={id} type="button" className="btn-secondary" disabled={busy} onClick={() => connect(id)}>
                <Icon />
                Connect {PROVIDER_LABELS[id]}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p className="mt-2 text-sm text-rose-600 dark:text-rose-400" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
