import { useEffect, useState } from 'react';
import { cachedUserData, loadUserData, onUserDataChange, toggleSavedTool, useAuthUser } from '../lib/userData';
import SignInNudge, { shouldNudge } from './SignInNudge';

export default function SaveToolButton({ slug }: { slug: string }) {
  const { ready, user, signInAvailable } = useAuthUser();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    if (!ready) return;
    // Signed in: read this browser's copy of the account (kept fresh by the dashboard and every save),
    // so browsing tool pages does not touch the database or App Check. Only without a copy, read once.
    const refresh = () => {
      const cached = user ? cachedUserData(user.uid) : null;
      if (cached) return setSaved(cached.savedTools.includes(slug));
      loadUserData()
        .then((d) => setSaved(d.savedTools.includes(slug)))
        .catch(() => {});
    };
    refresh();
    return onUserDataChange(refresh);
  }, [ready, user, slug]);

  return (
    <>
      <button
        type="button"
        className="btn-secondary js-only"
        aria-pressed={saved}
        disabled={!ready || busy}
        onClick={async () => {
          setBusy(true);
          try {
            const nowSaved = await toggleSavedTool(slug);
            setSaved(nowSaved);
            // A guest's third save is when keeping them in one browser starts to matter.
            if (nowSaved && !user && signInAvailable && shouldNudge('saved')) {
              const { savedTools } = await loadUserData();
              if (savedTools.length >= 3) setNudge(true);
            }
          } finally {
            setBusy(false);
          }
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={`h-4 w-4 ${saved ? 'fill-brand-700 stroke-brand-700 dark:fill-brand-300 dark:stroke-brand-300' : 'fill-none stroke-current'}`}
          strokeWidth="2"
        >
          <path d="M12 21s-7-4.35-9.5-8.5C.9 9.6 2.6 5.5 6.5 5.5c2.1 0 3.5 1.2 5.5 3.3 2-2.1 3.4-3.3 5.5-3.3 3.9 0 5.6 4.1 4 7-2.5 4.15-9.5 8.5-9.5 8.5Z" />
        </svg>
        {saved ? 'Saved' : 'Save'}
      </button>
      {nudge && (
        <SignInNudge kind="saved" message="You have saved 3 tools in this browser. Sign in to keep them on every device." onClose={() => setNudge(false)} />
      )}
    </>
  );
}
