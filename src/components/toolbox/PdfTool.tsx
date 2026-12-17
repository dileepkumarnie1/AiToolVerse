import { useState } from 'react';
import { formatBytes } from '../../lib/toolbox/limits';
import {
  addPageNumbers,
  addWatermark,
  deletePages,
  everyNPages,
  extractPages,
  mergePdfs,
  pageCount,
  parsePageRanges,
  removeMetadata,
  reorderPages,
  rotatePages,
  splitPdf,
  type NumberFormat,
  type NumberPosition,
  type PdfInput,
  type Turn,
} from '../../lib/toolbox/pdf';
import { DropZone, Downloads, messageOf, move, moveTo, outName, pdfBlob, readBytes, RowControls, Status, useDragSort, useSaved, type Phase } from './shared';

/**
 * PDF merge, split, extract and reorder (U14 over D15); rotate, delete pages,
 * page numbers, watermark and metadata removal (D22). Every step runs on the
 * bytes in this tab: nothing is uploaded, and the page works offline once loaded.
 */
type Mode = 'merge' | 'split' | 'extract' | 'reorder' | 'rotate' | 'delete' | 'numbers' | 'watermark' | 'metadata';

const POSITIONS: [NumberPosition, string][] = [
  ['bottom-center', 'Bottom, centre'],
  ['bottom-right', 'Bottom, right'],
  ['bottom-left', 'Bottom, left'],
  ['top-center', 'Top, centre'],
  ['top-right', 'Top, right'],
  ['top-left', 'Top, left'],
];
const FORMATS: [NumberFormat, string][] = [
  ['n', '1'],
  ['page-n', 'Page 1'],
  ['n-of-total', '1 of 12'],
  ['page-n-of-total', 'Page 1 of 12'],
];
const STRENGTH: [number, string][] = [
  [0.12, 'Light'],
  [0.22, 'Medium'],
  [0.4, 'Strong'],
];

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
  const [turn, setTurn] = useState<Turn>(90);
  const [which, setWhich] = useState<'all' | 'some'>('all');
  const [position, setPosition] = useState<NumberPosition>('bottom-center');
  const [format, setFormat] = useState<NumberFormat>('n');
  const [start, setStart] = useState(1);
  const [skipFirst, setSkipFirst] = useState(false);
  const [mark, setMark] = useState('');
  const [strength, setStrength] = useState(0.22);
  const [layout, setLayout] = useState<'diagonal' | 'straight'>('diagonal');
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
      } else if (mode === 'reorder') {
        const bytes = await reorderPages(file, order);
        add(pdfBlob(bytes), outName(file.name, '-reordered', 'pdf'));
        setMessage('Your reordered PDF is ready.');
      } else if (mode === 'rotate') {
        const indexes = which === 'all' ? undefined : parsePageRanges(ranges, file.pages).flat();
        const bytes = await rotatePages(file, turn, indexes);
        add(pdfBlob(bytes), outName(file.name, '-rotated', 'pdf'), indexes ? pagesWord(new Set(indexes).size) + ' turned' : 'every page turned');
        setMessage('Your rotated PDF is ready.');
      } else if (mode === 'delete') {
        const indexes = parsePageRanges(ranges, file.pages).flat();
        const bytes = await deletePages(file, indexes);
        const left = file.pages - new Set(indexes).size;
        add(pdfBlob(bytes), outName(file.name, '-edited', 'pdf'), `${pagesWord(left)} left`);
        setMessage('Your new PDF is ready.');
      } else if (mode === 'numbers') {
        const bytes = await addPageNumbers(file, { position, format, start, skipFirst });
        add(pdfBlob(bytes), outName(file.name, '-numbered', 'pdf'));
        setMessage('Your numbered PDF is ready.');
      } else if (mode === 'watermark') {
        const bytes = await addWatermark(file, mark, { opacity: strength, layout });
        add(pdfBlob(bytes), outName(file.name, '-watermarked', 'pdf'));
        setMessage('Your watermarked PDF is ready.');
      } else {
        const { bytes, removed } = await removeMetadata(file);
        add(pdfBlob(bytes), outName(file.name, '-clean', 'pdf'));
        setMessage(removed.length ? `Removed: ${removed.join(', ')}. Your clean PDF is ready.` : 'No document details were found. A clean copy is ready anyway.');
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
    setMark('');
    setPhase('idle');
    setMessage('');
    setProgress(undefined);
  };

  const fileSort = useDragSort((from, to) => setItems((list) => moveTo(list, from, to)));
  const pageSort = useDragSort((from, to) => setOrder((list) => moveTo(list, from, to)));

  const needsRanges = mode === 'extract' || mode === 'delete' || (mode === 'split' && splitBy === 'ranges') || (mode === 'rotate' && which === 'some');
  const canRun =
    !busy && (mode === 'merge' ? items.length >= 2 : !!file && (!needsRanges || ranges.trim() !== '') && (mode !== 'watermark' || mark.trim() !== ''));
  const action = {
    merge: items.length >= 2 ? `Merge ${items.length} PDFs` : 'Merge PDFs',
    split: 'Split PDF',
    extract: 'Extract pages',
    reorder: 'Save new order',
    rotate: 'Rotate pages',
    delete: 'Delete pages',
    numbers: 'Add page numbers',
    watermark: 'Add watermark',
    metadata: 'Remove metadata',
  }[mode];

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

      {mode === 'rotate' && file && (
        <fieldset className="tb-options">
          <legend className="tb-legend">How far to turn</legend>
          {(
            [
              [90, 'A quarter turn to the right'],
              [180, 'Upside down'],
              [270, 'A quarter turn to the left'],
            ] as [Turn, string][]
          ).map(([t, label]) => (
            <label key={t} className="tb-choice">
              <input type="radio" name="turn" checked={turn === t} onChange={() => setTurn(t)} />
              {label}
            </label>
          ))}
          <span className="tb-legend mt-2">Which pages</span>
          <label className="tb-choice">
            <input type="radio" name="which" checked={which === 'all'} onChange={() => setWhich('all')} />
            Every page
          </label>
          <label className="tb-choice">
            <input type="radio" name="which" checked={which === 'some'} onChange={() => setWhich('some')} />
            Only some pages
          </label>
          {which === 'some' && (
            <label className="tb-field">
              <span className="text-sm">Pages to turn</span>
              <input className="input" inputMode="text" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="1, 4-6" />
            </label>
          )}
        </fieldset>
      )}

      {mode === 'delete' && file && (
        <label className="tb-field">
          <span className="text-sm">Pages to delete</span>
          <input className="input" inputMode="text" value={ranges} onChange={(e) => setRanges(e.target.value)} placeholder="2, 5-7" />
        </label>
      )}

      {mode === 'numbers' && file && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Page numbers</legend>
          <label className="tb-field">
            <span className="text-sm">Where</span>
            <select className="input" value={position} onChange={(e) => setPosition(e.target.value as NumberPosition)}>
              {POSITIONS.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="tb-field">
            <span className="text-sm">Style</span>
            <select className="input" value={format} onChange={(e) => setFormat(e.target.value as NumberFormat)}>
              {FORMATS.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="tb-field">
            <span className="text-sm">First number</span>
            <input className="input tb-number" type="number" min={0} max={99999} value={start} onChange={(e) => setStart(Math.max(0, Math.min(99999, Math.round(Number(e.target.value)) || 0)))} />
          </label>
          <label className="tb-choice">
            <input type="checkbox" checked={skipFirst} onChange={(e) => setSkipFirst(e.target.checked)} />
            Leave the first page (a cover) without a number
          </label>
        </fieldset>
      )}

      {mode === 'watermark' && file && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Watermark</legend>
          <label className="tb-field">
            <span className="text-sm">Text, one line</span>
            <input className="input" maxLength={50} value={mark} onChange={(e) => setMark(e.target.value)} placeholder="DRAFT" />
          </label>
          <span className="tb-legend mt-2">How strong</span>
          {STRENGTH.map(([v, label]) => (
            <label key={v} className="tb-choice">
              <input type="radio" name="strength" checked={strength === v} onChange={() => setStrength(v)} />
              {label}
            </label>
          ))}
          <span className="tb-legend mt-2">Direction</span>
          <label className="tb-choice">
            <input type="radio" name="layout" checked={layout === 'diagonal'} onChange={() => setLayout('diagonal')} />
            Corner to corner
          </label>
          <label className="tb-choice">
            <input type="radio" name="layout" checked={layout === 'straight'} onChange={() => setLayout('straight')} />
            Straight across
          </label>
        </fieldset>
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
