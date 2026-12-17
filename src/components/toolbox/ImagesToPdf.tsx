import { useState } from 'react';
import { checkFiles, formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { imagesToPdf, type ImageInput, type PaperSize } from '../../lib/toolbox/pdf';
import { DropZone, Downloads, messageOf, move, moveTo, pdfBlob, readBytes, RowControls, Status, useDragSort, useSaved, type Phase } from './shared';

/**
 * JPEG and PNG images into one PDF, a page each (D22). Phone photos are turned
 * upright from their EXIF tag. Nothing is uploaded.
 */
interface Item extends ImageInput {
  id: number;
}

let nextId = 1;

const PAPERS: [PaperSize, string][] = [
  ['a4', 'A4'],
  ['letter', 'US Letter'],
  ['image', 'Same size as each image'],
];

export default function ImagesToPdf() {
  const [items, setItems] = useState<Item[]>([]);
  const [paper, setPaper] = useState<PaperSize>('a4');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';

  const addFiles = async (files: File[]) => {
    clear();
    const room = LIMITS.image.maxFiles - items.length;
    const picked = files.slice(0, Math.max(0, room));
    try {
      // Sizes first, so a huge file is refused before it is read into memory.
      checkFiles([...items.map((it) => ({ name: it.name, size: it.bytes.byteLength })), ...picked.map((f) => ({ name: f.name, size: f.size }))], 'image');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
      return;
    }
    const added: Item[] = [];
    for (const f of picked) added.push({ name: f.name, bytes: await readBytes(f), id: nextId++ });
    const next = [...items, ...added];
    setItems(next);
    setPhase('idle');
    setMessage(
      files.length > room
        ? `Only the first ${LIMITS.image.maxFiles} images were added.`
        : `${next.length} ${next.length === 1 ? 'image' : 'images'}, ${formatBytes(next.reduce((s, it) => s + it.bytes.byteLength, 0))} in all.`,
    );
  };

  const run = async () => {
    clear();
    setPhase('working');
    setMessage('Working…');
    await new Promise((r) => setTimeout(r, 30));
    try {
      const bytes = await imagesToPdf(items, paper);
      add(pdfBlob(bytes), items.length === 1 ? items[0].name.replace(/\.[^.]+$/, '') + '.pdf' : 'images.pdf', `${items.length} ${items.length === 1 ? 'page' : 'pages'}`);
      setPhase('done');
      setMessage('Your PDF is ready.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const reset = () => {
    clear();
    setItems([]);
    setPhase('idle');
    setMessage('');
  };

  const sort = useDragSort((from, to) => setItems((list) => moveTo(list, from, to)));

  return (
    <div className="tb-tool">
      <DropZone accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple disabled={busy} label={items.length ? 'Add more images' : 'Choose images'} hint="JPEG or PNG, or drop them here" onFiles={addFiles} />

      {items.length > 0 && (
        <ol className="tb-list" aria-label="Images, in page order">
          {items.map((it, i) => (
            <li key={it.id} className={`tb-row tb-sortable${sort.over === i ? ' is-over' : ''}`} {...sort.rowProps(i)}>
              <span className="tb-row-num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="tb-row-main">
                <span className="tb-row-name">{it.name}</span>
                <span className="text-xs muted">{formatBytes(it.bytes.byteLength)}</span>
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

      {items.length > 0 && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Page size</legend>
          {PAPERS.map(([v, label]) => (
            <label key={v} className="tb-choice">
              <input type="radio" name="paper" checked={paper === v} onChange={() => setPaper(v)} />
              {label}
            </label>
          ))}
        </fieldset>
      )}

      <Status phase={phase} message={message} />

      {(items.length > 0 || saved.length > 0) && (
        <div className="tb-actions">
          <button type="button" className="btn-primary" onClick={run} disabled={busy || items.length === 0}>
            {items.length > 1 ? `Make a ${items.length}-page PDF` : 'Make PDF'}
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
