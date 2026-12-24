import { useRef, useState, type PointerEvent } from 'react';
import { checkImage } from '../../lib/toolbox/image';
import { paletteOf, pixelAt, toHex, toHslString, toRgbString, type Rgb } from '../../lib/toolbox/utility';
import { DropZone, messageOf, Status, type Phase } from './shared';

/**
 * Picks colors from an image (D22 batch 7): tap the picture for one pixel, or take its main colors.
 * The image is drawn on a canvas in this tab; it is never uploaded.
 */
const MAX_SIDE = 1600;

export default function ColorPicker() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [palette, setPalette] = useState<{ color: Rgb; share: number }[]>([]);
  const [picked, setPicked] = useState<Rgb | null>(null);
  const [note, setNote] = useState('');

  const open = async (files: File[]) => {
    const file = files[0];
    setPicked(null);
    setPalette([]);
    try {
      await checkImage(file);
      setPhase('working');
      setMessage('Opening…');
      let bitmap: ImageBitmap;
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch {
        throw new Error(`"${file.name}" could not be opened. It may be damaged.`);
      }
      const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
      const el = canvas.current;
      const ctx = el?.getContext('2d', { willReadFrequently: true });
      if (!el || !ctx) throw new Error('This browser cannot draw images.');
      el.width = Math.max(1, Math.round(bitmap.width * scale));
      el.height = Math.max(1, Math.round(bitmap.height * scale));
      ctx.drawImage(bitmap, 0, 0, el.width, el.height);
      bitmap.close();
      const colors = paletteOf(ctx.getImageData(0, 0, el.width, el.height).data);
      setPalette(colors);
      setPicked(colors[0]?.color ?? null);
      setLoaded(true);
      setPhase('done');
      setMessage(`Tap the picture to pick any point. Main colors are listed below.`);
    } catch (e) {
      setLoaded(false);
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const pick = (e: PointerEvent<HTMLCanvasElement>) => {
    const el = canvas.current;
    const ctx = el?.getContext('2d', { willReadFrequently: true });
    if (!el || !ctx) return;
    const box = el.getBoundingClientRect();
    const x = Math.min(el.width - 1, Math.max(0, ((e.clientX - box.left) / box.width) * el.width));
    const y = Math.min(el.height - 1, Math.max(0, ((e.clientY - box.top) / box.height) * el.height));
    setPicked(pixelAt(ctx.getImageData(Math.floor(x), Math.floor(y), 1, 1).data, 1, 0, 0));
  };

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setNote(`Copied ${value}.`);
    } catch {
      setNote('Copying is blocked in this browser. Select the text and copy it.');
    }
  };

  return (
    <div className="tb-tool">
      <DropZone accept="image/jpeg,image/png,image/webp" label="Choose an image" hint="JPEG, PNG or WebP. It stays on your device." onFiles={open} />
      <Status phase={phase} message={message} />
      <canvas ref={canvas} className={`tb-pick-canvas${loaded ? '' : ' hidden'}`} onPointerDown={pick} aria-label="Your image. Tap a point to pick its color; the main colors are also listed as buttons below." />

      {picked && (
        <div className="tb-color-out" aria-live="polite">
          <svg className="tb-swatch" viewBox="0 0 40 40" role="img" aria-label={`Picked color ${toHex(picked)}`}>
            <rect width="40" height="40" rx="8" fill={toHex({ ...picked, a: 1 })} />
          </svg>
          <dl className="tb-color-list">
            {[
              ['HEX', toHex({ ...picked, a: 1 })],
              ['RGB', toRgbString({ ...picked, a: 1 })],
              ['HSL', toHslString({ ...picked, a: 1 })],
            ].map(([name, value]) => (
              <div key={name} className="tb-color-row">
                <dt className="text-xs muted">{name}</dt>
                <dd className="tb-code">{value}</dd>
                <dd>
                  <button type="button" className="btn-secondary" onClick={() => copy(value)}>
                    Copy
                  </button>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {palette.length > 0 && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Main colors</legend>
          <div className="tb-palette">
            {palette.map(({ color, share }) => (
              <button key={toHex(color)} type="button" className="tb-palette-item" onClick={() => setPicked(color)} aria-label={`${toHex(color)}, about ${share}% of the picture`}>
                <svg viewBox="0 0 40 40" aria-hidden="true">
                  <rect width="40" height="40" rx="8" fill={toHex(color)} />
                </svg>
                <span className="tb-code text-xs">{toHex(color)}</span>
                <span className="text-xs muted">{share}%</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {note && (
        <p className="text-sm muted" role="status">
          {note}
        </p>
      )}
    </div>
  );
}
