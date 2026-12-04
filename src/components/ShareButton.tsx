import { useEffect, useState } from 'react';
import { shareLink } from '../lib/share';

/** "Share" button for React views (the dashboard and shared plans). Astro pages use ShareLink.astro. */
export default function ShareButton({
  url,
  title,
  label = 'Share',
  className = 'btn-secondary',
}: {
  url: string;
  title: string;
  label?: string;
  className?: string;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    if (status === 'idle') return;
    const t = window.setTimeout(() => setStatus('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [status]);

  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const result = await shareLink(url, title);
        if (result === 'copied') setStatus('copied');
        if (result === 'failed') setStatus('failed');
      }}
    >
      <ShareIcon />
      <span aria-live="polite">{status === 'copied' ? 'Link copied' : status === 'failed' ? 'Could not copy' : label}</span>
    </button>
  );
}

export const ShareIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" />
  </svg>
);
