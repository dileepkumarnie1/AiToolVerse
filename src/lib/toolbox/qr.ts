import { encode } from 'uqr';
import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * QR codes (D15), as SVG text or raw pixels for a PNG. The text is only
 * turned into black and white squares; it is never put into the SVG markup.
 */
export type Ecc = 'L' | 'M' | 'Q' | 'H';

export interface QrOptions {
  /** Error correction: L 7%, M 15%, Q 25%, H 30% of the code can be damaged. */
  ecc?: Ecc;
  /** Quiet zone in modules. Scanners want 4. */
  border?: number;
}

export interface Qr {
  /** Modules per side, border included. */
  size: number;
  /** true = dark module. */
  modules: boolean[][];
}

export function makeQr(text: string, opts: QrOptions = {}): Qr {
  if (text.length === 0) throw new ToolboxError('empty', 'Type the text or link for the QR code.');
  if (text.length > LIMITS.qr.maxChars) {
    throw new ToolboxError('too-long', `QR codes hold at most ${LIMITS.qr.maxChars} characters here, so phones can still scan them.`);
  }
  const border = Math.min(10, Math.max(0, Math.round(opts.border ?? 4)));
  try {
    const r = encode(text, { ecc: opts.ecc ?? 'M', border });
    return { size: r.size, modules: r.data };
  } catch {
    throw new ToolboxError('too-long', 'This text is too long for a QR code at this error correction. Shorten it or choose L.');
  }
}

/** A crisp, scalable SVG: one path of dark squares on a white background. */
export function qrSvg(qr: Qr, px = 10): string {
  const n = qr.size * px;
  let d = '';
  qr.modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) d += `M${x * px} ${y * px}h${px}v${px}h-${px}z`;
    }),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n}" height="${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path fill="#000" d="${d}"/></svg>`;
}

/** RGBA pixels (black on white) for a canvas `ImageData`, to save as PNG. */
export function qrPixels(qr: Qr, scale = 10): { width: number; height: number; data: Uint8ClampedArray } {
  const s = Math.min(40, Math.max(1, Math.round(scale)));
  const w = qr.size * s;
  const data = new Uint8ClampedArray(w * w * 4).fill(255);
  for (let y = 0; y < w; y++) {
    const row = qr.modules[Math.floor(y / s)];
    for (let x = 0; x < w; x++) {
      if (row[Math.floor(x / s)]) {
        const i = (y * w + x) * 4;
        data[i] = data[i + 1] = data[i + 2] = 0;
      }
    }
  }
  return { width: w, height: w, data };
}
