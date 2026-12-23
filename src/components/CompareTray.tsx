// U04: the Compare tray. It appears after the first pick and reads the shared D04 store (shortlistStore.ts), so
// picks made on any page, tab or card show here and survive navigation. Two or more picks open a
// /compare/custom/?tools= link. A fifth pick never evicts one silently: it asks which pick to replace.
// On a phone it collapses to the count and the Compare action, and expands for edits.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import ToolAvatar from './ToolAvatar';
import { COMPARE_ACK, COMPARE_FULL, COMPARE_MERGED } from '../lib/compareEvents';
import { compareHref } from '../lib/shortlist';
import { shortlist } from '../lib/shortlistStore';

interface Lite {
  name: string;
  logo?: boolean;
}

const store = shortlist();
const empty: string[] = [];

export default function CompareTray() {
  const snap = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const picks = snap?.compare ?? empty;
  const [info, setInfo] = useState<Record<string, Lite>>({});
  const [open, setOpen] = useState(false);
  const [ack, setAck] = useState(0);
  const [replacing, setReplacing] = useState<{ slug: string; name: string } | null>(null);
  const [notice, setNotice] = useState('');
  const requested = useRef(new Set<string>());
  const replaceRef = useRef<HTMLDivElement>(null);

  // Name and logo of each pick, once per page. A pick that is no longer listed leaves the tray, and says so.
  useEffect(() => {
    for (const slug of picks) {
      if (requested.current.has(slug)) continue;
      requested.current.add(slug);
      fetch(`/data/tool/${slug}.json`)
        .then((r) => {
          if (r.status === 404) {
            store.compare.remove(slug);
            setNotice('A tool you picked is no longer listed, so it left the tray.');
            return null;
          }
          return r.ok ? r.json() : Promise.reject(r.status);
        })
        .then((d: { name?: string; logo?: boolean } | null) => {
          if (d && typeof d.name === 'string') setInfo((m) => ({ ...m, [slug]: { name: d.name!, logo: d.logo } }));
        })
        .catch(() => requested.current.delete(slug));
    }
  }, [picks]);

  useEffect(() => {
    const onFull = (e: Event) => setReplacing((e as CustomEvent<{ slug: string; name: string }>).detail);
    const onAck = () => setAck((n) => n + 1);
    const onMerged = (e: Event) => {
      const n = (e as CustomEvent<{ dropped: number }>).detail?.dropped ?? 0;
      if (n > 0) setNotice(`Your account already had picks, so ${n} from before you signed in did not fit. The tray holds four.`);
    };
    window.addEventListener(COMPARE_FULL, onFull);
    window.addEventListener(COMPARE_ACK, onAck);
    window.addEventListener(COMPARE_MERGED, onMerged);
    return () => {
      window.removeEventListener(COMPARE_FULL, onFull);
      window.removeEventListener(COMPARE_ACK, onAck);
      window.removeEventListener(COMPARE_MERGED, onMerged);
    };
  }, []);

  // Reserve room at the bottom of the page while the tray is showing, so it never covers the footer.
  const showing = picks.length > 0 || replacing !== null;
  useEffect(() => {
    document.documentElement.toggleAttribute('data-tray', showing);
    return () => document.documentElement.removeAttribute('data-tray');
  }, [showing]);

  useEffect(() => {
    if (replacing) replaceRef.current?.querySelector('button')?.focus();
  }, [replacing]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);

  if (!showing) return null;

  const n = picks.length;
  // Until a pick's details arrive, its name from any button on this page, then its slug.
  const name = (slug: string) =>
    info[slug]?.name ?? document.querySelector<HTMLElement>(`[data-compare-tool="${slug}"]`)?.dataset.toolName ?? slug;

  return (
    <aside className="ctray" aria-label="Compare" data-open={open ? '' : undefined}>
      {replacing && (
        <div className="ctray-replace" ref={replaceRef} role="group" aria-labelledby="ctray-replace-title">
          <p id="ctray-replace-title" className="text-sm text-(--text-strong)">
            Compare holds four tools. Replace one with {replacing.name}?
          </p>
          <div className="ctray-replace-choices">
            {picks.map((slug) => (
              <button
                key={slug}
                type="button"
                className="tool-act"
                onClick={() => {
                  store.compare.replace(slug, replacing.slug);
                  setReplacing(null);
                }}
              >
                Replace {name(slug)}
              </button>
            ))}
            <button type="button" className="tool-act" onClick={() => setReplacing(null)}>
              Keep these four
            </button>
          </div>
        </div>
      )}
      <div className="ctray-bar">
        <p className="ctray-count" aria-live="polite">
          <span key={ack} className="ctray-n">
            {n}
          </span>{' '}
          {n === 1 ? 'tool' : 'tools'}
          <span className="ctray-count-more"> to compare</span>
        </p>
        <ul className="ctray-list" id="ctray-list">
          {picks.map((slug) => (
            <li key={slug} className="ctray-pick">
              <ToolAvatar slug={slug} name={name(slug)} logo={info[slug]?.logo} size="sm" />
              <span className="ctray-name">{name(slug)}</span>
              <button type="button" className="ctray-remove" aria-label={`Remove ${name(slug)} from compare`} onClick={() => store.compare.remove(slug)}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
        <div className="ctray-actions">
          <button type="button" className="ctray-toggle tool-act" aria-expanded={open} aria-controls="ctray-list" onClick={() => setOpen((o) => !o)}>
            {open ? 'Done' : 'Edit'}
          </button>
          <button type="button" className="ctray-clear tool-act" onClick={() => store.compare.clear()}>
            Clear
          </button>
          {n >= 2 ? (
            <a className="btn-primary" href={compareHref(picks)}>
              Compare {n}
            </a>
          ) : (
            <span className="ctray-hint">Pick one more</span>
          )}
        </div>
      </div>
      {(notice || !snap?.persistent) && (
        <p className="ctray-note">{notice || 'Your browser is not keeping these picks, so they last only while this page is open.'}</p>
      )}
    </aside>
  );
}
