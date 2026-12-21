import { useState } from 'react';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { COMPRESS_LEVELS, compressPdf, fitSide, type CompressLevel, type JpegEncoder } from '../../lib/toolbox/pdf';
import { DropZone, Downloads, messageOf, outName, pdfBlob, readBytes, Status, useSaved, type Phase } from './shared';

/**
 * Compress PDF (D24): re-encodes the JPEG photos and scans inside a PDF at a smaller size, with the browser's
 * own image decoder. Text and drawings are not touched. Nothing is uploaded.
 */
const LEVELS: [CompressLevel, string][] = [
  ['light', 'Light: best quality'],
  ['medium', 'Medium: good for sharing'],
  ['strong', 'Strong: smallest file'],
];

/** Decode a JPEG, draw it at the capped size on a canvas and save it as a new JPEG. */
const encodeJpeg: JpegEncoder = async (jpeg, { maxSide, quality }) => {
  const bitmap = await createImageBitmap(new Blob([jpeg as BlobPart], { type: 'image/jpeg' }));
  try {
    const { width, height } = fitSide(bitmap.width, bitmap.height, maxSide);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    return blob ? { bytes: new Uint8Array(await blob.arrayBuffer()), width, height } : null;
  } finally {
    bitmap.close();
  }
};

export default function PdfCompress() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [level, setLevel] = useState<CompressLevel>('medium');
  const [done, setDone] = useState(0);
  const [total, setTotal] = useState(0);
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';

  const run = async ([f]: File[]) => {
    clear();
    setPhase('working');
    setMessage('Reading the PDF…');
    setDone(0);
    setTotal(0);
    try {
      const r = await compressPdf({ name: f.name, bytes: await readBytes(f) }, level, encodeJpeg, (d, t) => {
        setDone(d);
        setTotal(t);
        setMessage(`Compressing image ${d} of ${t}…`);
      });
      if (r.unchanged) {
        setPhase('done');
        setMessage(
          r.images
            ? 'This PDF could not be made smaller: its images are already compact. Try "Strong", or keep the original.'
            : 'This PDF has no photos or scans to compress, so it is already about as small as it gets.',
        );
        return;
      }
      const saving = Math.round((1 - r.after / r.before) * 100);
      add(pdfBlob(r.bytes), outName(f.name, '-compressed', 'pdf'), `was ${formatBytes(r.before)}, ${saving}% smaller`);
      setPhase('done');
      setMessage(`${formatBytes(r.before)} → ${formatBytes(r.after)}. ${r.replaced} of ${r.images} ${r.images === 1 ? 'image was' : 'images were'} made smaller. Check the copy before you share it.`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <fieldset className="tb-options">
        <legend className="tb-legend">How much</legend>
        {LEVELS.map(([v, label]) => (
          <label key={v} className="tb-choice">
            <input type="radio" name="level" checked={level === v} onChange={() => setLevel(v)} disabled={busy} />
            {label}
          </label>
        ))}
        <p className="text-xs muted">Images are kept up to {COMPRESS_LEVELS[level].maxSide} pixels on their longest side.</p>
      </fieldset>
      <DropZone accept="application/pdf,.pdf" disabled={busy} label="Choose a PDF" hint={`Up to ${formatBytes(LIMITS.pdf.maxFileBytes)}, or drop it here`} onFiles={run} />
      <Status phase={phase} message={message} value={total ? done : undefined} max={total || undefined} />
      <Downloads saved={saved} />
    </div>
  );
}
