import { requestSignIn } from '../lib/auth';

// Each prompt shows at most once per browser; after that the person knows where sign-in is.
const KEY = 'atv_nudge_v1:';
export type NudgeKind = 'saved' | 'progress';

export const shouldNudge = (kind: NudgeKind) => {
  try {
    return !localStorage.getItem(KEY + kind);
  } catch {
    return false;
  }
};

const markNudged = (kind: NudgeKind) => {
  try {
    localStorage.setItem(KEY + kind, '1');
  } catch {
    // storage blocked: the prompt may show again, which is harmless
  }
};

/** A small, dismissible prompt to sign in, shown at the moment it pays off (not on arrival). */
export default function SignInNudge({ kind, message, onClose }: { kind: NudgeKind; message: string; onClose: () => void }) {
  const close = () => {
    markNudged(kind);
    onClose();
  };
  return (
    <div role="status" className="card fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-lg flex-col gap-3 p-4 shadow-lg sm:flex-row sm:items-center">
      <p className="text-sm text-(--text)">{message}</p>
      <div className="flex shrink-0 gap-2">
        <button type="button" className="btn-secondary" onClick={close}>
          Not now
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            close();
            requestSignIn().catch(() => {});
          }}
        >
          Sign in
        </button>
      </div>
    </div>
  );
}
