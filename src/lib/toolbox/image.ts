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

/**
 * How to draw the source on the new canvas (D22): which part of it, turned how
 * far clockwise, and mirrored or not. Left out, the whole image is drawn as it is.
 */
export interface DrawPlan {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  turn: 0 | 90 | 180 | 270;
  flipH: boolean;
  flipV: boolean;
}

type Matrix = [number, number, number, number, number, number];
const times = ([a1, b1, c1, d1, e1, f1]: Matrix, [a2, b2, c2, d2, e2, f2]: Matrix): Matrix => [
  a1 * a2 + c1 * b2,
  b1 * a2 + d1 * b2,
  a1 * c2 + c1 * d2,
  b1 * c2 + d1 * d2,
  a1 * e2 + c1 * f2 + e1,
  b1 * e2 + d1 * f2 + f1,
];

/**
 * The canvas transform (setTransform order: a, b, c, d, e, f) and the size to
 * draw the source at, so that on a canvas of `width` × `height` it comes out
 * mirrored first, then turned clockwise.
 */
export function canvasTransform(plan: Pick<DrawPlan, 'turn' | 'flipH' | 'flipV'>, width: number, height: number): { matrix: Matrix; drawWidth: number; drawHeight: number } {
  const sideways = plan.turn === 90 || plan.turn === 270;
  const dw = sideways ? height : width;
  const dh = sideways ? width : height;
  const flip: Matrix = [plan.flipH ? -1 : 1, 0, 0, plan.flipV ? -1 : 1, plan.flipH ? dw : 0, plan.flipV ? dh : 0];
  const turn: Record<DrawPlan['turn'], Matrix> = {
    0: [1, 0, 0, 1, 0, 0],
    90: [0, 1, -1, 0, width, 0],
    180: [-1, 0, 0, -1, width, height],
    270: [0, -1, 1, 0, 0, height],
  };
  return { matrix: times(turn[plan.turn], flip), drawWidth: dw, drawHeight: dh };
}

/** What the browser needs. Pages use the default; tests pass fakes. */
export interface ImageEnv {
  decode(blob: Blob): Promise<{ width: number; height: number; source: unknown; close?: () => void }>;
  encode(source: unknown, size: { width: number; height: number }, type: ImageType, quality: number, plan?: DrawPlan): Promise<Blob>;
}

export const browserImageEnv = (): ImageEnv => ({
  async decode(blob) {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    return { width: bitmap.width, height: bitmap.height, source: bitmap, close: () => bitmap.close() };
  },
  async encode(source, { width, height }, type, quality, plan) {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new ToolboxError('unsupported', 'This browser cannot draw images.');
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#fff'; // JPEG has no transparency: use white, not black.
      ctx.fillRect(0, 0, width, height);
    }
    ctx.imageSmoothingQuality = 'high';
    if (plan) {
      const { matrix, drawWidth, drawHeight } = canvasTransform(plan, width, height);
      ctx.setTransform(...matrix);
      ctx.drawImage(source as CanvasImageSource, plan.sx, plan.sy, plan.sw, plan.sh, 0, 0, drawWidth, drawHeight);
    } else {
      ctx.drawImage(source as CanvasImageSource, 0, 0, width, height);
    }
    return canvas.convertToBlob({ type, quality });
  },
});

/** Checks a picked file is a JPEG, PNG or WebP image within the caps (read from its content), and returns its type. */
export async function checkImage(file: Blob & { name?: string }): Promise<ImageType> {
  const name = file.name ?? 'image';
  checkFiles([{ name, size: file.size }], 'image');
  const kind = sniff(new Uint8Array(await file.slice(0, 1024).arrayBuffer()));
  const inputType = TYPE_OF[kind];
  if (!inputType) {
    throw new ToolboxError('wrong-type', kind === 'gif' ? `"${name}" is a GIF. Use a JPEG, PNG or WebP image.` : notA(name, kind, 'a JPEG, PNG or WebP image'));
  }
  return inputType;
}

async function openImage(file: Blob & { name?: string }, env: ImageEnv) {
  const name = file.name ?? 'image';
  const inputType = await checkImage(file);
  let img;
  try {
    img = await env.decode(file);
  } catch {
    throw new ToolboxError('unreadable', `"${name}" could not be opened. It may be damaged.`);
  }
  return { name, inputType, img };
}

async function encodeChecked(env: ImageEnv, source: unknown, size: { width: number; height: number }, type: ImageType, quality: number, plan?: DrawPlan): Promise<Blob> {
  const blob = await env.encode(source, size, type, quality, plan);
  // Some browsers quietly fall back to PNG when they cannot write WebP.
  if (blob.type && blob.type !== type) {
    throw new ToolboxError('unsupported', `This browser cannot save ${type.slice(6).toUpperCase()} images. Choose another format.`);
  }
  return blob;
}

export type CropRatio = 'square' | '4:3' | '3:2' | '16:9' | '4:5' | '9:16' | '3:4' | '2:3';
export type CropAnchor = 'center' | 'start' | 'end';

/**
 * The largest box of the chosen shape inside the image. `anchor` keeps the
 * top (or left) edge, the middle, or the bottom (or right) edge.
 */
export function cropBox(width: number, height: number, ratio: CropRatio, anchor: CropAnchor = 'center'): { sx: number; sy: number; sw: number; sh: number } {
  if (!(width > 0 && height > 0)) throw new ToolboxError('unreadable', 'The image has no size.');
  const [rw, rh] = ratio === 'square' ? [1, 1] : ratio.split(':').map(Number);
  let sw = width;
  let sh = Math.round((width * rh) / rw);
  if (sh > height) {
    sh = height;
    sw = Math.round((height * rw) / rh);
  }
  sw = Math.max(1, Math.min(width, sw));
  sh = Math.max(1, Math.min(height, sh));
  const place = (room: number) => (anchor === 'start' ? 0 : anchor === 'end' ? room : Math.floor(room / 2));
  return { sx: place(width - sw), sy: place(height - sh), sw, sh };
}

export interface EditOptions {
  crop?: { ratio: CropRatio; anchor?: CropAnchor };
  turn?: DrawPlan['turn'];
  flipH?: boolean;
  flipV?: boolean;
  type?: ImageType;
  quality?: number;
}

/** Crop to a shape, turn and mirror an image, and save it in the same or another format. */
export async function editImage(file: Blob & { name?: string }, opts: EditOptions = {}, env: ImageEnv = browserImageEnv()): Promise<CompressResult> {
  const { inputType, img } = await openImage(file, env);
  try {
    checkPixels(img.width, img.height);
    const box = opts.crop ? cropBox(img.width, img.height, opts.crop.ratio, opts.crop.anchor) : { sx: 0, sy: 0, sw: img.width, sh: img.height };
    const turn = opts.turn ?? 0;
    if (![0, 90, 180, 270].includes(turn)) throw new ToolboxError('bad-range', 'Turn by 90, 180 or 270 degrees.');
    const sideways = turn === 90 || turn === 270;
    const size = { width: sideways ? box.sh : box.sw, height: sideways ? box.sw : box.sh };
    const type = opts.type ?? inputType;
    const blob = await encodeChecked(env, img.source, size, type, clampQuality(opts.quality ?? 0.92), { ...box, turn, flipH: !!opts.flipH, flipV: !!opts.flipV });
    return { blob, type, ...size, inputBytes: file.size, outputBytes: blob.size, notSmaller: blob.size >= file.size };
  } finally {
    img.close?.();
  }
}

/** Favicon and app icon sizes, in pixels, with the file each becomes. */
export const ICON_SIZES = [
  { size: 16, file: 'favicon-16x16.png' },
  { size: 32, file: 'favicon-32x32.png' },
  { size: 48, file: 'favicon-48x48.png' },
  { size: 180, file: 'apple-touch-icon.png' },
  { size: 192, file: 'android-chrome-192x192.png' },
  { size: 512, file: 'android-chrome-512x512.png' },
] as const;

/** Square PNG icons from one image, cropped to the middle square, never stretched. */
export async function makeIcons(file: Blob & { name?: string }, env: ImageEnv = browserImageEnv()): Promise<{ size: number; file: string; blob: Blob }[]> {
  const { img } = await openImage(file, env);
  try {
    checkPixels(img.width, img.height);
    const box = cropBox(img.width, img.height, 'square');
    const out = [];
    for (const icon of ICON_SIZES) {
      const blob = await encodeChecked(env, img.source, { width: icon.size, height: icon.size }, 'image/png', 1, { ...box, turn: 0, flipH: false, flipV: false });
      out.push({ ...icon, blob });
    }
    return out;
  } finally {
    img.close?.();
  }
}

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
