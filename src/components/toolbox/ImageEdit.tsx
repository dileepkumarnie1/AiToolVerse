import { useEffect, useState } from 'react';
import { checkImage, editImage, type CropAnchor, type CropRatio, type DrawPlan, type ImageType } from '../../lib/toolbox/image';
import { formatBytes } from '../../lib/toolbox/limits';
import { Downloads, DropZone, messageOf, outName, Status, useSaved, type Phase } from './shared';

/**
 * Convert, crop and turn one image at a time (D22). The browser redraws the
 * pixels on a canvas, so camera and location data is never copied. Nothing is uploaded.
 */
type Mode = 'convert' | 'crop' | 'rotate';

const EXT: Record<ImageType, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const TYPES: [ImageType, string][] = [
  ['image/jpeg', 'JPEG: smallest for photos'],
  ['image/png', 'PNG: lossless, keeps transparency'],
  ['image/webp', 'WebP: small, keeps transparency'],
];
const RATIOS: [CropRatio, string][] = [
  ['square', 'Square (1:1)'],
  ['4:5', 'Portrait post (4:5)'],
  ['9:16', 'Story or reel (9:16)'],
  ['16:9', 'Widescreen (16:9)'],
  ['4:3', 'Classic photo (4:3)'],
  ['3:2', 'Camera photo (3:2)'],
  ['3:4', 'Tall (3:4)'],
  ['2:3', 'Tall photo (2:3)'],
];
const ANCHORS: [CropAnchor, string][] = [
  ['center', 'Keep the middle'],
  ['start', 'Keep the top or left'],
  ['end', 'Keep the bottom or right'],
];

export default function ImageEdit({ mode }: { mode: Mode }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [type, setType] = useState<ImageType>('image/jpeg');
  const [quality, setQuality] = useState(90);
  const [ratio, setRatio] = useState<CropRatio>('square');
  const [anchor, setAnchor] = useState<CropAnchor>('center');
  const [turn, setTurn] = useState<DrawPlan['turn']>(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const pick = async (files: File[]) => {
    clear();
    const f = files[0];
    try {
      await checkImage(f);
    } catch (e) {
      // Empty, too large or not an image: said at once, before any work.
      setFile(null);
      setPreview('');
      setPhase('error');
      setMessage(messageOf(e));
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setTurn(0);
    setFlipH(false);
    setFlipV(false);
    setPhase('idle');
    setMessage(`${f.name}: ${formatBytes(f.size)}.`);
  };

  const run = async () => {
    if (!file) return;
    clear();
    setPhase('working');
    setMessage('Working…');
    try {
      const r = await editImage(file, {
        type: mode === 'convert' ? type : undefined,
        quality: mode === 'convert' ? quality / 100 : undefined,
        crop: mode === 'crop' ? { ratio, anchor } : undefined,
        turn: mode === 'rotate' ? turn : 0,
        flipH: mode === 'rotate' && flipH,
        flipV: mode === 'rotate' && flipV,
      });
      const suffix = mode === 'crop' ? `-${ratio.replace(':', 'x')}` : mode === 'rotate' ? '-turned' : '';
      add(r.blob, outName(file.name, suffix, EXT[r.type]), `${r.width} × ${r.height}`);
      setPhase('done');
      setMessage(`Your image is ready: ${r.width} × ${r.height} pixels, ${formatBytes(r.outputBytes)}.`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const reset = () => {
    clear();
    setFile(null);
    setPreview('');
    setPhase('idle');
    setMessage('');
  };

  const unchanged = mode === 'rotate' && turn === 0 && !flipH && !flipV;
  const lossy = type !== 'image/png';
  const turnBy = (by: 90 | 270) => setTurn((t) => ((t + by) % 360) as DrawPlan['turn']);
  const imgClass = [turn ? `is-turn-${turn}` : '', flipH ? 'is-flip-h' : '', flipV ? 'is-flip-v' : ''].filter(Boolean).join(' ');

  return (
    <div className="tb-tool">
      {!file && <DropZone accept="image/jpeg,image/png,image/webp" disabled={busy} label="Choose an image" hint="JPEG, PNG or WebP, or drop it here" onFiles={pick} />}

      {file && preview && (
        <div className="tb-preview">
          <img src={preview} alt={`Preview of ${file.name}`} className={mode === 'rotate' ? imgClass : undefined} />
        </div>
      )}

      {file && mode === 'convert' && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Save as</legend>
          {TYPES.map(([v, label]) => (
            <label key={v} className="tb-choice">
              <input type="radio" name="type" checked={type === v} onChange={() => setType(v)} />
              {label}
            </label>
          ))}
          {lossy && (
            <label className="tb-field">
              <span className="text-sm">Quality: {quality}%</span>
              <input type="range" className="tb-range" min={10} max={100} step={5} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
            </label>
          )}
          {type === 'image/jpeg' && <p className="text-xs muted">JPEG has no transparency: clear areas turn white.</p>}
        </fieldset>
      )}

      {file && mode === 'crop' && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Crop</legend>
          <label className="tb-field">
            <span className="text-sm">Shape</span>
            <select className="input" value={ratio} onChange={(e) => setRatio(e.target.value as CropRatio)}>
              {RATIOS.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <span className="tb-legend mt-2">Which part</span>
          {ANCHORS.map(([v, label]) => (
            <label key={v} className="tb-choice">
              <input type="radio" name="anchor" checked={anchor === v} onChange={() => setAnchor(v)} />
              {label}
            </label>
          ))}
        </fieldset>
      )}

      {file && mode === 'rotate' && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Turn and flip</legend>
          <div className="tb-actions">
            <button type="button" className="btn-secondary" onClick={() => turnBy(270)} disabled={busy}>
              Turn left
            </button>
            <button type="button" className="btn-secondary" onClick={() => turnBy(90)} disabled={busy}>
              Turn right
            </button>
          </div>
          <label className="tb-choice">
            <input type="checkbox" checked={flipH} onChange={(e) => setFlipH(e.target.checked)} />
            Mirror left to right
          </label>
          <label className="tb-choice">
            <input type="checkbox" checked={flipV} onChange={(e) => setFlipV(e.target.checked)} />
            Flip upside down
          </label>
          <p className="text-xs muted" aria-live="polite">
            {unchanged ? 'No change yet.' : `Turned ${turn}° to the right${flipH ? ', mirrored' : ''}${flipV ? ', flipped' : ''}.`}
          </p>
        </fieldset>
      )}

      <Status phase={phase} message={message} />

      {(file || saved.length > 0) && (
        <div className="tb-actions">
          <button type="button" className="btn-primary" onClick={run} disabled={busy || !file || unchanged}>
            {mode === 'convert' ? 'Convert image' : mode === 'crop' ? 'Crop image' : 'Save image'}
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
