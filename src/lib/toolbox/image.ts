import { ToolboxError } from './errors.ts';
import { checkFiles, LIMITS } from './limits.ts';
import { notA, sniff, type FileKind } from './sniff.ts';

/**
 * Image compress and resize (D15). The browser decodes the image and draws it
 * on a canvas; the new file is encoded from the pixels alone, so camera data
 * (EXIF, GPS location) is never copied. Nothing is uploaded.
 */
export type ImageType = 'image/jpeg' | 'image/png' | 'image/webp';

export interface CompressOptions {
  /** Longest allowed width and height in pixels; the image is never enlarged. */
  maxWidth?: number;
  maxHeight?: number;
  /** 0.1 to 1. Used for JPEG and WebP; PNG is lossless. */
  quality?: number;
  /** Keep the input's type when not set. */
  type?: ImageType;
}

export interface CompressResult {
  blob: Blob;
  type: ImageType;
  width: number;
  height: number;
  inputBytes: number;
  outputBytes: number;
  /** True when the new file is not smaller; pages can offer the original instead. */
  notSmaller: boolean;
}

const TYPE_OF: Partial<Record<FileKind, ImageType>> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export const DEFAULT_QUALITY = 0.8;

export function clampQuality(q: number | undefined): number {
  if (q === undefined || !Number.isFinite(q)) return DEFAULT_QUALITY;
  return Math.min(1, Math.max(0.1, q));
}

/** The largest size within the box that keeps the shape; never larger than the input. */
export function fitWithin(width: number, height: number, maxWidth = Infinity, maxHeight = Infinity): { width: number; height: number } {
  if (!(width > 0 && height > 0)) throw new ToolboxError('unreadable', 'The image has no size.');
  const mw = maxWidth > 0 ? maxWidth : Infinity;
  const mh = maxHeight > 0 ? maxHeight : Infinity;
  const scale = Math.min(1, mw / width, mh / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export function checkPixels(width: number, height: number): void {
  if (width > LIMITS.image.maxSide || height > LIMITS.image.maxSide || width * height > LIMITS.image.maxPixels) {
    throw new ToolboxError('too-large', `The image is ${width} × ${height} pixels. The limit is ${LIMITS.image.maxPixels / 1_000_000} megapixels.`);
  }
}

/** What the browser needs. Pages use the default; tests pass fakes. */
export interface ImageEnv {
  decode(blob: Blob): Promise<{ width: number; height: number; source: unknown; close?: () => void }>;
  encode(source: unknown, size: { width: number; height: number }, type: ImageType, quality: number): Promise<Blob>;
}

export const browserImageEnv = (): ImageEnv => ({
  async decode(blob) {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    return { width: bitmap.width, height: bitmap.height, source: bitmap, close: () => bitmap.close() };
  },
  async encode(source, { width, height }, type, quality) {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new ToolboxError('unsupported', 'This browser cannot draw images.');
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#fff'; // JPEG has no transparency: use white, not black.
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source as CanvasImageSource, 0, 0, width, height);
    return canvas.convertToBlob({ type, quality });
  },
});

export async function compressImage(file: Blob & { name?: string }, opts: CompressOptions = {}, env: ImageEnv = browserImageEnv()): Promise<CompressResult> {
  const name = file.name ?? 'image';
  checkFiles([{ name, size: file.size }], 'image');
  const kind = sniff(new Uint8Array(await file.slice(0, 1024).arrayBuffer()));
  const inputType = TYPE_OF[kind];
  if (!inputType) {
    throw new ToolboxError('wrong-type', kind === 'gif' ? `"${name}" is a GIF. Use a JPEG, PNG or WebP image.` : notA(name, kind, 'a JPEG, PNG or WebP image'));
  }
  const type = opts.type ?? inputType;
  let img;
  try {
    img = await env.decode(file);
  } catch {
    throw new ToolboxError('unreadable', `"${name}" could not be opened. It may be damaged.`);
  }
  try {
    checkPixels(img.width, img.height);
    const size = fitWithin(img.width, img.height, opts.maxWidth, opts.maxHeight);
    const blob = await env.encode(img.source, size, type, clampQuality(opts.quality));
    // Some browsers quietly fall back to PNG when they cannot write WebP.
    if (blob.type && blob.type !== type) {
      throw new ToolboxError('unsupported', `This browser cannot save ${type.slice(6).toUpperCase()} images. Choose another format.`);
    }
    return { blob, type, ...size, inputBytes: file.size, outputBytes: blob.size, notSmaller: blob.size >= file.size };
  } finally {
    img.close?.();
  }
}
