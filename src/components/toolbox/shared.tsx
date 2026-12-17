import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { isToolboxError } from '../../lib/toolbox/errors';
import { formatBytes } from '../../lib/toolbox/limits';

/**
 * Shared parts of the browser toolbox islands (U14). Files are read with the
 * File API and results are saved through object URLs: nothing leaves the page.
 */

/** A plain message for any failure: the toolbox's own message, or a general one. */
export function messageOf(e: unknown): string {
  if (isToolboxError(e)) return e.message;
  if (e instanceof RangeError || (e instanceof Error && /memory/i.test(e.message))) {
    return 'Your device ran out of memory. Try a smaller file, or fewer files at once.';
  }
  return 'Something went wrong in this browser. Try again, or try a newer browser.';
}

export const readBytes = async (file: File) => new Uint8Array(await file.arrayBuffer());

/** "report.pdf" + "-pages-1-3" + ".pdf" → "report-pages-1-3.pdf". */
export function outName(input: string, suffix: string, ext: string): string {
  const base = input.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-').trim() || 'file';
  return `${base}${suffix}.${ext}`;
}

export interface Saved {
  name: string;
  url: string;
  size: number;
  note?: string;
}

/** Object URLs for results; all revoked on reset and when the island goes away. */
export function useSaved() {
  const [saved, setSaved] = useState<Saved[]>([]);
  const urls = useRef<string[]>([]);
  const clear = () => {
    for (const u of urls.current) URL.revokeObjectURL(u);
    urls.current = [];
    setSaved([]);
  };
  const add = (blob: Blob, name: string, note?: string) => {
    const url = URL.createObjectURL(blob);
    urls.current.push(url);
    setSaved((s) => [...s, { name, url, size: blob.size, note }]);
    return url;
  };
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  return { saved, add, clear };
}

export const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });

interface DropZoneProps {
  accept: string;
  multiple?: boolean;
  label: string;
  hint: string;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
}

/** A large file picker that also takes dropped files. The real <input> stays reachable by keyboard. */
export function DropZone({ accept, multiple = false, label, hint, disabled, onFiles }: DropZoneProps) {
  const [over, setOver] = useState(false);
  return (
    <label
      className={`tb-drop${over ? ' is-over' : ''}${disabled ? ' is-disabled' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (disabled) return;
        const files = [...e.dataTransfer.files];
        if (files.length) onFiles(multiple ? files : files.slice(0, 1));
      }}
    >
      <input
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const files = [...(e.currentTarget.files ?? [])];
          e.currentTarget.value = '';
          if (files.length) onFiles(files);
        }}
      />
      <span className="tb-drop-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
      </span>
      <span className="tb-drop-label">{label}</span>
      <span className="text-sm muted">{hint}</span>
    </label>
  );
}

export type Phase = 'idle' | 'working' | 'done' | 'error';

/** One live line for progress, results and mistakes. */
export function Status({ phase, message, value, max }: { phase: Phase; message: string; value?: number; max?: number }) {
  return (
    <div className="tb-status" aria-live="polite">
      {phase === 'working' && (value !== undefined && max ? <progress className="tb-progress" value={value} max={max} /> : <progress className="tb-progress" />)}
      {message && (
        <p className={phase === 'error' ? 'tb-error' : 'text-sm muted'} role={phase === 'error' ? 'alert' : undefined}>
          {message}
        </p>
      )}
    </div>
  );
}

/** The files ready to save, each with its size. */
export function Downloads({ saved, children }: { saved: Saved[]; children?: ReactNode }) {
  if (saved.length === 0) return null;
  return (
    <div className="tb-results">
      <ul className="tb-list">
        {saved.map((s) => (
          <li key={s.url} className="tb-row">
            <span className="tb-row-main">
              <span className="tb-row-name">{s.name}</span>
              <span className="text-xs muted">
                {formatBytes(s.size)}
                {s.note ? ` · ${s.note}` : ''}
              </span>
            </span>
            <a className="btn-secondary" href={s.url} download={s.name}>
              Download
            </a>
          </li>
        ))}
      </ul>
      {children}
    </div>
  );
}

/** Move an item one place up (-1) or down (+1). */
export function move<T>(list: T[], index: number, by: -1 | 1): T[] {
  const to = index + by;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

/** Move an item from one place to another (drag and drop). */
export function moveTo<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Up, down and (optionally) remove buttons for one row, with labels that name the row. */
export function RowControls({ index, count, name, onMove, onRemove }: { index: number; count: number; name: string; onMove: (by: -1 | 1) => void; onRemove?: () => void }) {
  return (
    <span className="tb-row-controls">
      <button type="button" className="icon-btn" onClick={() => onMove(-1)} disabled={index === 0} aria-label={`Move ${name} up`} title="Move up">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-btn-icon">
          <path d="m6 15 6-6 6 6" />
        </svg>
      </button>
      <button type="button" className="icon-btn" onClick={() => onMove(1)} disabled={index === count - 1} aria-label={`Move ${name} down`} title="Move down">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-btn-icon">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {onRemove && (
        <button type="button" className="icon-btn" onClick={onRemove} aria-label={`Remove ${name}`} title="Remove">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="tb-btn-icon">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      )}
    </span>
  );
}

/** Drag handlers for a sortable row; buttons above remain the way on touch screens and keyboards. */
export function useDragSort(onMove: (from: number, to: number) => void) {
  const from = useRef<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const rowProps = (index: number) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      from.current = index;
      e.dataTransfer.effectAllowed = 'move';
    },
    onDragOver: (e: DragEvent) => {
      if (from.current === null) return;
      e.preventDefault();
      setOver(index);
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      if (from.current !== null) onMove(from.current, index);
      from.current = null;
      setOver(null);
    },
    onDragEnd: () => {
      from.current = null;
      setOver(null);
    },
  });
  return { rowProps, over };
}

/** Text to copy: a heading, the text in a code box, and Copy (plus Download when a file name is given). */
export function CodeBlock({ label, text, file, type = 'text/plain', wrap = false }: { label: string; text: string; file?: string; type?: string; wrap?: boolean }) {
  const [note, setNote] = useState('');
  const url = useRef<string | null>(null);
  useEffect(() => () => {
    if (url.current) URL.revokeObjectURL(url.current);
  }, []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setNote('Copied.');
    } catch {
      setNote('Copying is blocked in this browser. Select the text and copy it.');
    }
  };
  const download = () => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url.current;
    a.download = file ?? 'download.txt';
    a.click();
  };
  return (
    <div className="ar-file">
      <div className="ar-file-head">
        <span className="ar-file-name">{label}</span>
        <span className="tb-actions ml-auto">
          <button type="button" className="btn-secondary" onClick={copy}>
            Copy
          </button>
          {file && (
            <button type="button" className="btn-secondary" onClick={download}>
              Download
            </button>
          )}
        </span>
      </div>
      <pre className={`ar-file-body tb-code tb-output${wrap ? ' tb-wrap' : ''}`}>{text}</pre>
      {note && (
        <p className="px-4 pb-3 text-sm muted" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
