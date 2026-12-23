import { useState } from 'react';
import type { CollectionField } from '../lib/collections';
import { saveMessage } from '../lib/collectionsView';
import type { CollectionSave } from '../lib/userData';

interface Props {
  field: CollectionField;
  /** "saved": this exact item is saved. "changed": an earlier version of it is saved. "new": nothing yet. */
  state: 'new' | 'changed' | 'saved';
  labels: { new: string; changed: string; saved: string };
  /** The visible name of what is saved, for screen readers. */
  name: string;
  save: () => Promise<CollectionSave>;
  remove: () => Promise<CollectionSave>;
  disabled?: boolean;
}

/**
 * U08: one Save button for a private collection (a comparison, a workflow, a stack tool). Pressed when the
 * item is saved; pressing it again removes it. The line under it says what happened, including a full list,
 * a browser that keeps nothing, or a failed save, which never reads as saved.
 */
export default function CollectionSaveButton({ field, state, labels, name, save, remove, disabled }: Props) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [link, setLink] = useState(false);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        className="btn-secondary js-only"
        aria-pressed={state === 'saved'}
        disabled={disabled || busy}
        aria-busy={busy || undefined}
        onClick={async () => {
          setBusy(true);
          setNote('');
          setLink(false);
          try {
            const r = await (state === 'saved' ? remove() : save());
            setNote(saveMessage(field, r));
            setLink(r.outcome === 'saved' && r.kept);
          } catch {
            setNote(saveMessage(field, { failed: true }));
          } finally {
            setBusy(false);
          }
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
          {state === 'saved' ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <path d="M6 4h12v17l-6-4-6 4z" />}
        </svg>
        {labels[state]}
        <span className="sr-only">: {name}</span>
      </button>
      <span className="text-sm muted" role="status">
        {note}
        {link && (
          <>
            {' '}
            <a href="/dashboard/" className="font-semibold text-(--accent-ink) hover:underline">
              Open dashboard
            </a>
          </>
        )}
      </span>
    </span>
  );
}
