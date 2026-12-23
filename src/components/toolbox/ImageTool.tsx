import { useState } from 'react';
import { checkImage, compressImage, DEFAULT_QUALITY, type ImageType } from '../../lib/toolbox/image';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { DropZone, messageOf, outName, Status, useSaved, type Phase } from './shared';

/**
 * Image compress and resize (U14 over D15). The browser redraws each image on
 * a canvas, so camera and location data is never copied. Nothing is uploaded.
 */
type Mode = 'compress' | 'resize';
type Format = 'keep' | ImageType;

const EXT: Record<ImageType, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

interface Done {
  name: string;
  url: string;
  before: number;
  after: number;
  width: number;
  height: number;
  notSmaller: boolean;
}

export default function ImageTool({ mode }: { mode: Mode }) {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(Math.round(DEFAULT_QUALITY * 100));
  const [format, setFormat] = useState<Format>('keep');
  const [maxWidth, setMaxWidth] = useState(mode === 'resize' ? '1600' : '');
  const [maxHeight, setMaxHeight] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState<{ value: number; max: number } | undefined>();
  const [done, setDone] = useState<Done[]>([]);
  const { add, clear } = useSaved();
  const busy = phase === 'working';

  const pick = async (list: File[]) => {
    clear();
    setDone([]);
    // Empty, too large or not an image: said at once, before any work, and left out.
    const problems: string[] = [];
    const good: File[] = [];
    for (const f of list) {
      try {
        await checkImage(f);
        good.push(f);
      } catch (e) {
        problems.push(messageOf(e));
      }
    }
    const next = [...files, ...good].slice(0, LIMITS.image.maxFiles);
    setFiles(next);
    setPhase(problems.length && !next.length ? 'error' : 'idle');
    const summary =
      good.length + files.length > LIMITS.image.maxFiles
        ? `Only the first ${LIMITS.image.maxFiles} images were added.`
        : next.length
          ? `${next.length} ${next.length === 1 ? 'image' : 'images'}, ${formatBytes(next.reduce((s, f) => s + f.size, 0))} in all.`
          : '';
    setMessage([...problems, summary].filter(Boolean).join(' '));
  };

  const size = (v: string) => {
    const n = Math.round(Number(v));
    return v.trim() !== '' && n > 0 ? n : undefined;
  };

  const run = async () => {
    clear();
    setDone([]);
    setPhase('working');
    const results: Done[] = [];
    const problems: string[] = [];
    for (const [i, f] of files.entries()) {
      setProgress({ value: i, max: files.length });
      setMessage(`Image ${i + 1} of ${files.length}: ${f.name}`);
      try {
        const r = await compressImage(f, {
          quality: quality / 100,
          type: format === 'keep' ? undefined : format,
          maxWidth: size(maxWidth),
          maxHeight: size(maxHeight),
        });
        const name = outName(f.name, mode === 'resize' ? `-${r.width}x${r.height}` : '-small', EXT[r.type]);
        const url = add(r.blob, name);
        results.push({ name, url, before: r.inputBytes, after: r.outputBytes, width: r.width, height: r.height, notSmaller: r.notSmaller });
      } catch (e) {
        problems.push(messageOf(e));
      }
    }
    setProgress(undefined);
    setDone(results);
    if (results.length === 0) {
      setPhase('error');
      setMessage(problems[0] ?? 'Nothing could be saved.');
      return;
    }
    const before = results.reduce((s, r) => s + r.before, 0);
    const after = results.reduce((s, r) => s + r.after, 0);
    const saving = before > 0 ? Math.round((1 - after / before) * 100) : 0;
    setPhase(problems.length ? 'error' : 'done');
    setMessage(
      [
        `${results.length} ${results.length === 1 ? 'image is' : 'images are'} ready: ${formatBytes(before)} → ${formatBytes(after)}${saving > 0 ? `, ${saving}% smaller` : ''}.`,
        ...problems,
      ].join(' '),
    );
  };

  const reset = () => {
    clear();
    setDone([]);
    setFiles([]);
    setPhase('idle');
    setMessage('');
    setProgress(undefined);
  };

  const lossless = format === 'image/png' || (format === 'keep' && files.length > 0 && files.every((f) => /png$/i.test(f.type)));

  return (
    <div className="tb-tool">
      <DropZone
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={busy}
        label={files.length ? 'Add more images' : 'Choose images'}
        hint="JPEG, PNG or WebP, or drop them here"
        onFiles={pick}
      />

      {files.length > 0 && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Settings</legend>
          <div className="tb-grid">
            {mode === 'compress' && (
              <label className="tb-field">
                <span className="text-sm">
                  Quality: {quality}%{lossless ? ' (not used for PNG)' : ''}
                </span>
                <input type="range" className="tb-range" min={10} max={100} step={5} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
              </label>
            )}
            <label className="tb-field">
              <span className="text-sm">Save as</span>
              <select className="input" value={format} onChange={(e) => setFormat(e.target.value as Format)}>
                <option value="keep">Same format</option>
                <option value="image/jpeg">JPEG (smallest photos)</option>
                <option value="image/webp">WebP (small, modern)</option>
                <option value="image/png">PNG (lossless)</option>
              </select>
            </label>
            <label className="tb-field">
              <span className="text-sm">Largest width, in pixels{mode === 'compress' ? ' (optional)' : ''}</span>
              <input className="input tb-number" type="number" min={1} max={LIMITS.image.maxSide} inputMode="numeric" value={maxWidth} onChange={(e) => setMaxWidth(e.target.value)} />
            </label>
            <label className="tb-field">
              <span className="text-sm">Largest height, in pixels (optional)</span>
              <input className="input tb-number" type="number" min={1} max={LIMITS.image.maxSide} inputMode="numeric" value={maxHeight} onChange={(e) => setMaxHeight(e.target.value)} />
            </label>
          </div>
          {mode === 'compress' && quality < 100 && <p className="mt-3 text-xs muted">{quality >= 75 ? 'Most people will not see a difference.' : 'Lower quality makes smaller files; check the preview.'}</p>}
        </fieldset>
      )}

      <Status phase={phase} message={message} value={progress?.value} max={progress?.max} />

      {files.length > 0 && (
        <div className="tb-actions">
          <button type="button" className="btn-primary" onClick={run} disabled={busy || (mode === 'resize' && !size(maxWidth) && !size(maxHeight))}>
            {mode === 'resize' ? 'Resize' : 'Compress'} {files.length === 1 ? 'image' : `${files.length} images`}
          </button>
          <button type="button" className="btn-secondary" onClick={reset} disabled={busy}>
            Start over
          </button>
        </div>
      )}

      {done.length > 0 && (
        <ul className="tb-list">
          {done.map((d) => (
            <li key={d.url} className="tb-row tb-image-row">
              <img className="tb-thumb" src={d.url} alt="" width={d.width} height={d.height} />
              <span className="tb-row-main">
                <span className="tb-row-name">{d.name}</span>
                <span className="text-xs muted">
                  {d.width} × {d.height} · {formatBytes(d.before)} → {formatBytes(d.after)}
                </span>
                {d.notSmaller && <span className="text-xs muted">Not smaller than the original: keep the original, or try JPEG or WebP.</span>}
              </span>
              <a className="btn-secondary" href={d.url} download={d.name}>
                Download
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
