import { useMemo, useState } from 'react';
import { LIMITS } from '../../lib/toolbox/limits';
import { makeQr, qrPixels, qrSvg, type Ecc, type Qr } from '../../lib/toolbox/qr';
import { messageOf } from './shared';

/**
 * QR codes (U14 over D15). The code holds exactly the text typed: no short
 * link in between, so it never expires and scans are not tracked.
 */
const ECC_LABEL: Record<Ecc, string> = {
  L: 'Low (7%): smallest code',
  M: 'Medium (15%): the usual choice',
  Q: 'High (25%): for print that may get worn',
  H: 'Highest (30%): for labels and outdoors',
};

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function savePng(qr: Qr) {
  const { width, height, data } = qrPixels(qr, 16);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.putImageData(new ImageData(data as Uint8ClampedArray<ArrayBuffer>, width, height), 0, 0);
  canvas.toBlob((b) => b && save(b, 'qr-code.png'), 'image/png');
}

export default function QrTool() {
  const [text, setText] = useState('');
  const [ecc, setEcc] = useState<Ecc>('M');

  const result = useMemo(() => {
    if (text.trim() === '') return { qr: null, error: '' };
    try {
      return { qr: makeQr(text, { ecc }), error: '' };
    } catch (e) {
      return { qr: null, error: messageOf(e) };
    }
  }, [text, ecc]);

  // One path of dark squares, drawn as React elements: the text itself never becomes markup.
  const path = useMemo(() => {
    if (!result.qr) return '';
    let d = '';
    result.qr.modules.forEach((row, y) => row.forEach((dark, x) => dark && (d += `M${x} ${y}h1v1h-1z`)));
    return d;
  }, [result.qr]);

  const isLink = /^https?:\/\/\S+$/i.test(text.trim());

  return (
    <div className="tb-tool">
      <label className="tb-field">
        <span className="text-sm">Link or text</span>
        <textarea className="input tb-textarea is-short" value={text} maxLength={LIMITS.qr.maxChars} onChange={(e) => setText(e.target.value)} placeholder="Paste a link or type a message" rows={3} />
        <span className="text-xs muted">
          {text.length.toLocaleString('en')} of {LIMITS.qr.maxChars.toLocaleString('en')} characters
          {text.trim() && !isLink && ' · Phones show this as text, not a link.'}
        </span>
      </label>

      <label className="tb-field">
        <span className="text-sm">Error correction</span>
        <select className="input" value={ecc} onChange={(e) => setEcc(e.target.value as Ecc)}>
          {(Object.keys(ECC_LABEL) as Ecc[]).map((k) => (
            <option key={k} value={k}>
              {ECC_LABEL[k]}
            </option>
          ))}
        </select>
      </label>

      <div className="tb-qr-wrap" aria-live="polite">
        {result.qr ? (
          <svg className="tb-qr" viewBox={`0 0 ${result.qr.size} ${result.qr.size}`} shapeRendering="crispEdges" role="img" aria-label="QR code preview">
            <rect width={result.qr.size} height={result.qr.size} fill="#fff" />
            <path fill="#000" d={path} />
          </svg>
        ) : (
          <p className="text-sm muted">{result.error ? 'No code yet.' : 'Your QR code appears here as you type.'}</p>
        )}
      </div>
      {result.error && (
        <p className="tb-error" role="alert">
          {result.error}
        </p>
      )}

      <div className="tb-actions">
        <button type="button" className="btn-primary" disabled={!result.qr} onClick={() => result.qr && savePng(result.qr)}>
          Save PNG
        </button>
        <button type="button" className="btn-secondary" disabled={!result.qr} onClick={() => result.qr && save(new Blob([qrSvg(result.qr)], { type: 'image/svg+xml' }), 'qr-code.svg')}>
          Save SVG
        </button>
        <button type="button" className="btn-secondary" disabled={text === ''} onClick={() => setText('')}>
          Start over
        </button>
      </div>
      <p className="text-xs muted">Scan it with your phone before you print it.</p>
    </div>
  );
}
