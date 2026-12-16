import { useState } from 'react';
import { formatBytes } from '../../lib/toolbox/limits';
import { everyNPages, extractPages, mergePdfs, pageCount, parsePageRanges, reorderPages, splitPdf, type PdfInput } from '../../lib/toolbox/pdf';
import { DropZone, Downloads, messageOf, move, moveTo, outName, pdfBlob, readBytes, RowControls, Status, useDragSort, useSaved, type Phase } from './shared';

/**
 * PDF merge, split, extract and reorder (U14 over D15). Every step runs on the
 * bytes in this tab: nothing is uploaded, and the page works offline once loaded.
 */
type Mode = 'merge' | 'split' | 'extract' | 'reorder';

interface Item extends PdfInput {
  id: number;
  pages: number;
}

let nextId = 1;

const rangeLabel = (g: number[]) => (g.length === 1 ? `${g[0] + 1}` : `${g[0] + 1}-${g[g.length - 1] + 1}`);
const pagesWord = (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`;

export default function PdfTool({ mode }: { mode: Mode }) {
  const multiple = mode === 'merge';
  const [items, setItems] = useState<Item[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState<{ value: number; max: number } | undefined>();
  const [ranges, setRanges] = useState('');
  const [splitBy, setSplitBy] = useState<'ranges' | 'every'>('ranges');
  const [every, setEvery] = useState(1);
  const [order, setOrder] = useState<number[]>([]);
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';
  const file = items[0];

  const fail = (e: unknown) => {
    setPhase('error');
    setMessage(messageOf(e));
    setProgress(undefined);
  };

  const addFiles = async (files: File[]) => {
    clear();
    setPhase('working');
    setMessage(files.length > 1 ? `Reading ${files.length} files…` : `Reading ${files[0].name}…`);
    const added: Item[] = [];
    try {
      for (const [i, f] of files.entries()) {
        if (files.length > 1) setProgress({ value: i, max: files.length });
        const input = { name: f.name, bytes: await readBytes(f) };
        added.push({ ...input, id: nextId++, pages: await pageCount(input) });
      }
    } catch (e) {
      fail(e);
      return;
    }
    setProgress(undefined);
    const next = multiple ? [...items, ...added] : added.slice(0, 1);
    setItems(next);
    if (mode === 'reorder' && next[0]) setOrder(Array.from({ length: next[0].pages }, (_, i) => i));
    setPhase('idle');
    const total = next.reduce((s, it) => s + it.pages, 0);
    setMessage(multiple ? `${next.length} ${next.length === 1 ? 'file' : 'files'}, ${pagesWord(total)} in all.` : `${next[0].name}: ${pagesWord(next[0].pages)}.`);
  };

  const run = async () => {
    clear();
    setPhase('working');
    setMessage('Working…');
    // Let the progress bar paint before the work holds the main thread.
    await new Promise((r) => setTimeout(r, 30));
    try {
      if (mode === 'merge') {
        const bytes = await mergePdfs(items);
        add(pdfBlob(bytes), 'merged.pdf');
        setMessage(`Merged ${items.length} files. Your PDF is ready.`);
      } else if (mode === 'split') {
        const groups = splitBy === 'every' ? everyNPages(file.pages, every) : parsePageRanges(ranges, file.pages);
        setMessage(`Making ${groups.length} files…`);
        const parts = await splitPdf(file, groups);
        parts.forEach((bytes, i) => add(pdfBlob(bytes), outName(file.name, `-pages-${rangeLabel(groups[i])}`, 'pdf'), pagesWord(groups[i].length)));
        setMessage(`${parts.length} ${parts.length === 1 ? 'file is' : 'files are'} ready.`);
      } else if (mode === 'extract') {
        const indexes = parsePageRanges(ranges, file.pages).flat();
        const bytes = await extractPages(file, indexes);
        add(pdfBlob(bytes), outName(file.name, '-extract', 'pdf'), pagesWord(indexes.length));
        setMessage('Your new PDF is ready.');
      } else {
        const bytes = await reorderPages(file, order);
        add(pdfBlob(bytes), outName(file.name, '-reordered', 'pdf'));
        setMessage('Your reordered PDF is ready.');
      }
      setPhase('done');
    } catch (e) {
      fail(e);
    }
  };

  const reset = () => {
    clear();
    setItems([]);
    setOrder([]);
    setRanges('');
    setPhase('idle');
    setMessage('');
    setProgress(undefined);
  };

  const fileSort = useDragSort((from, to) => setItems((list) => moveTo(list, from, to)));
  const pageSort = useDragSort((from, to) => setOrder((list) => moveTo(list, from, to)));

  const canRun =
    !busy &&
    (mode === 'merge' ? items.length >= 2 : !!file && (mode === 'reorder' || (mode === 'split' && splitBy === 'every') || ranges.trim() !== ''));
  const action = { merge: items.length >= 2 ? `Merge ${items.length} PDFs` : 'Merge PDFs', split: 'Split PDF', extract: 'Extract pages', reorder: 'Save new order' }[mode];

  return (
    <div className="tb-tool">
      {(multiple || !file) && (
        <DropZone
          accept="application/pdf,.pdf"
          multiple={multiple}
          disabled={busy}
          label={multiple ? (items.length ? 'Add more PDFs' : 'Choose PDFs') : 'Choose a PDF'}
          hint="or drop them here"
          onFiles={addFiles}
        />
      )}

      {multiple && items.length > 0 && (
        <ol className="tb-list" aria-label="Files, in merge order">
          {items.map((it, i) => (
            <li key={it.id} className={`tb-row tb-sortable${fileSort.over === i ? ' is-over' : ''}`} {...fileSort.rowProps(i)}>
              <span className="tb-row-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="tb-row-main">
                <span className="tb-row-name">{it.name}</span>
                <span className="text-xs muted">
                  {pagesWord(it.pages)} · {formatBytes(it.bytes.byteLength)}
                </span>
              </span>
              <RowControls
                index={i}
                count={items.length}
                name={it.name}
                onMove={(by) => setItems((list) => move(list, i, by))}
                onRemove={() => setItems((list) => list.filter((x) => x.id !== it.id))}
              />
            </li>
          ))}
        </ol>
      )}

      {!multiple && file && (
        <div className="tb-file">
          <span className="tb-row-main">
            <span className="tb-row-name">{file.name}</span>
            <span className="text-xs muted">
              {pagesWord(file.pages)} · {formatBytes(file.bytes.byteLength)}
            </span>
          </span>
        </div>
      )}

      {mode === 'split' && file && (
        <fieldset className="tb-options">
          <legend className="tb-legend">How to split</legend>
          <label className="tb-choice">
            <input type="radio" name="split-by" checked={splitBy === 'ranges'} onChange={() => setSplitBy('ranges')} />
            By page ranges, one file each
          </label>
          <label className="tb-choice">
            <input type="radio" name="split-by" checked={splitBy === 'every'} onChange={() => setSplitBy('every')} />
            Every few pages
          </label>
          {splitBy === 'ranges' ? (
            <label className="tb-field">
              <span className="text-sm">Page ranges, separated by commas</span>
              <input className="input" inputMode="text" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="1-3, 4-6, 7-" />
            </label>
          ) : (
            <label className="tb-field">
              <span className="text-sm">Pages in each file</span>
              <input className="input tb-number" type="number" min={1} max={file.pages} value={every} onChange={(e) => setEvery(Math.max(1, Math.round(Number(e.target.value)) || 1))} />
            </label>
          )}
        </fieldset>
      )}

      {mode === 'extract' && file && (
        <label className="tb-field">
          <span className="text-sm">Pages to keep, in the order you want them</span>
          <input className="input" inputMode="text" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="1-3, 7" />
        </label>
      )}

      {mode === 'reorder' && file && order.length > 0 && (
        <div>
          <div className="tb-actions">
            <button type="button" className="btn-secondary" onClick={() => setOrder((o) => [...o].reverse())} disabled={busy}>
              Reverse order
            </button>
            <button type="button" className="btn-secondary" onClick={() => setOrder((o) => [...o].sort((a, b) => a - b))} disabled={busy}>
              Original order
            </button>
          </div>
          <ol className="tb-list tb-pages" aria-label="Pages, in the new order">
            {order.map((p, i) => (
              <li key={p} className={`tb-row tb-sortable${pageSort.over === i ? ' is-over' : ''}`} {...pageSort.rowProps(i)}>
                <span className="tb-row-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="tb-row-main">
                  <span className="tb-row-name">Page {p + 1}</span>
                  {p !== i && <span className="text-xs muted">was {p + 1}, now {i + 1}</span>}
                </span>
                <RowControls index={i} count={order.length} name={`page ${p + 1}`} onMove={(by) => setOrder((list) => move(list, i, by))} />
              </li>
            ))}
          </ol>
        </div>
      )}

      <Status phase={phase} message={message} value={progress?.value} max={progress?.max} />

      {(items.length > 0 || saved.length > 0) && (
        <div className="tb-actions">
          <button type="button" className="btn-primary" onClick={run} disabled={!canRun}>
            {action}
          </button>
          <button type="button" className="btn-secondary" onClick={reset} disabled={busy}>
            Start over
          </button>
        </div>
      )}

      <Downloads saved={saved} />
    </div>
  );
}
