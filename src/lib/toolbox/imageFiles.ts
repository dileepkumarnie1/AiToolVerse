import { ToolboxError } from './errors.ts';
import { checkFiles, formatBytes } from './limits.ts';
import { notA, sniff } from './sniff.ts';

/**
 * Byte-level image jobs (D22): strip metadata without re-encoding, pack PNGs
 * into a .ico, and write a data URI. Pure: no canvas, no network, nothing stored.
 */
export interface ImageBytes {
  name: string;
  bytes: Uint8Array;
}

const concat = (parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};
const ascii = (b: Uint8Array, at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));
const damaged = (name: string) => new ToolboxError('unreadable', `"${name}" could not be read. It may be damaged.`);

// --- EXIF: just enough to find the orientation and say what the block holds. ---

interface ExifFacts {
  orientation: number;
  gps: boolean;
  camera: boolean;
}

function readExif(tiff: Uint8Array): ExifFacts {
  const facts = { orientation: 1, gps: false, camera: false };
  if (tiff.length < 8) return facts;
  const little = tiff[0] === 0x49 && tiff[1] === 0x49;
  const u16 = (o: number) => (little ? tiff[o] | (tiff[o + 1] << 8) : (tiff[o] << 8) | tiff[o + 1]);
  const u32 = (o: number) => (little ? (tiff[o] | (tiff[o + 1] << 8) | (tiff[o + 2] << 16)) + tiff[o + 3] * 2 ** 24 : tiff[o] * 2 ** 24 + ((tiff[o + 1] << 16) | (tiff[o + 2] << 8) | tiff[o + 3]));
  const ifd = u32(4);
  if (ifd + 2 > tiff.length) return facts;
  const count = u16(ifd);
  for (let k = 0; k < count; k++) {
    const e = ifd + 2 + k * 12;
    if (e + 12 > tiff.length) break;
    const tag = u16(e);
    if (tag === 0x0112) {
      const v = u16(e + 8);
      if (v >= 1 && v <= 8) facts.orientation = v;
    } else if (tag === 0x8825) facts.gps = true;
    else if (tag === 0x010f || tag === 0x0110) facts.camera = true;
  }
  return facts;
}

/** A minimal EXIF block that keeps only the orientation, so a photo still shows upright. */
function orientationOnlyApp1(orientation: number): Uint8Array {
  const body = new Uint8Array(6 + 8 + 2 + 12 + 4);
  body.set([0x45, 0x78, 0x69, 0x66, 0, 0], 0); // "Exif\0\0"
  body.set([0x4d, 0x4d, 0, 42, 0, 0, 0, 8], 6); // big-endian TIFF header, first IFD at 8
  body.set([0, 1], 14); // one entry
  body.set([0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0], 16); // Orientation, SHORT, 1
  // The four bytes after the entry (no next IFD) are already zero.
  const len = body.length + 2;
  return concat([new Uint8Array([0xff, 0xe1, len >> 8, len & 255]), body]);
}

// --- Per format ---

function stripJpeg(f: ImageBytes): { bytes: Uint8Array; removed: Set<string> } {
  const b = f.bytes;
  const removed = new Set<string>();
  const keep: Uint8Array[] = [b.subarray(0, 2)];
  let orientation = 1;
  let i = 2;
  for (;;) {
    if (i + 4 > b.length || b[i] !== 0xff) throw damaged(f.name);
    const marker = b[i + 1];
    if (marker === 0xff) {
      i++; // fill byte
      continue;
    }
    if (marker === 0xd9) throw damaged(f.name); // end before any image data
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) throw damaged(f.name);
    const seg = b.subarray(i, i + 2 + len);
    if (marker === 0xda) {
      // Image data runs to the first real end marker: in it, 0xFF is only ever followed by 0x00 or a restart marker.
      let end = i + 2 + len;
      while (end + 1 < b.length && !(b[end] === 0xff && b[end + 1] === 0xd9)) end++;
      if (end + 1 >= b.length) throw damaged(f.name);
      keep.push(b.subarray(i, end + 2));
      if (end + 2 < b.length) removed.add('Extra images stored after the photo');
      break;
    }
    const id = ascii(seg, 4, 12);
    const isApp = marker >= 0xe0 && marker <= 0xef;
    if (marker === 0xe1 && id.startsWith('Exif\0')) {
      const facts = readExif(seg.subarray(10));
      orientation = facts.orientation;
      removed.add('EXIF data (date, settings)');
      if (facts.camera) removed.add('Camera make and model');
      if (facts.gps) removed.add('GPS location');
    } else if (marker === 0xe1) {
      removed.add('XMP data');
    } else if (marker === 0xed) {
      removed.add('IPTC data (captions, credits)');
    } else if (marker === 0xfe) {
      removed.add('Comments');
    } else if (marker === 0xe0 || (marker === 0xe2 && id.startsWith('ICC_PROFILE')) || marker === 0xee || !isApp) {
      // JFIF, the colour profile and Adobe's colour note change how the picture looks; tables and frame data are the picture.
      keep.push(seg);
    } else {
      removed.add('Other application data');
    }
    i += 2 + len;
  }
  if (orientation !== 1) keep.splice(1, 0, orientationOnlyApp1(orientation));
  return { bytes: concat(keep), removed };
}

const PNG_DROP: Record<string, string> = { tEXt: 'Text notes', zTXt: 'Text notes', iTXt: 'Text notes', eXIf: 'EXIF data (date, settings)', tIME: 'Last-edited time' };

function stripPng(f: ImageBytes): { bytes: Uint8Array; removed: Set<string> } {
  const b = f.bytes;
  const removed = new Set<string>();
  const keep: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8;
  let ended = false;
  while (i + 12 <= b.length) {
    const len = ((b[i] << 24) >>> 0) + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);
    const type = ascii(b, i + 4, 4);
    if (i + 12 + len > b.length) throw damaged(f.name);
    const chunk = b.subarray(i, i + 12 + len);
    if (type === 'eXIf') {
      const facts = readExif(chunk.subarray(8, 8 + len));
      if (facts.gps) removed.add('GPS location');
      if (facts.camera) removed.add('Camera make and model');
    }
    if (PNG_DROP[type]) removed.add(PNG_DROP[type]);
    else keep.push(chunk);
    i += 12 + len;
    if (type === 'IEND') {
      ended = true;
      break;
    }
  }
  if (!ended) throw damaged(f.name);
  return { bytes: concat(keep), removed };
}

function stripWebp(f: ImageBytes): { bytes: Uint8Array; removed: Set<string> } {
  const b = f.bytes;
  const removed = new Set<string>();
  const keep: Uint8Array[] = [];
  let i = 12;
  while (i + 8 <= b.length) {
    const type = ascii(b, i, 4);
    const len = b[i + 4] | (b[i + 5] << 8) | (b[i + 6] << 16) | (b[i + 7] * 2 ** 24);
    const padded = len + (len & 1);
    if (i + 8 + len > b.length) throw damaged(f.name);
    const chunk = b.slice(i, Math.min(b.length, i + 8 + padded));
    if (type === 'EXIF') {
      const facts = readExif(chunk.subarray(8, 8 + len));
      removed.add('EXIF data (date, settings)');
      if (facts.gps) removed.add('GPS location');
      if (facts.camera) removed.add('Camera make and model');
    } else if (type === 'XMP ') {
      removed.add('XMP data');
    } else {
      // VP8X says which extra chunks follow; clear the EXIF (0x08) and XMP (0x04) flags.
      if (type === 'VP8X') chunk[8] &= ~0x0c;
      keep.push(chunk);
    }
    i += 8 + padded;
  }
  if (keep.length === 0) throw damaged(f.name);
  const body = concat(keep);
  const head = new Uint8Array(12);
  head.set(b.subarray(0, 4), 0);
  const size = body.length + 4;
  head.set([size & 255, (size >> 8) & 255, (size >> 16) & 255, (size >>> 24) & 255], 4);
  head.set(b.subarray(8, 12), 8);
  return { bytes: concat([head, body]), removed };
}

/**
 * Removes camera, location and editing data from a JPEG, PNG or WebP without
 * re-encoding, so the picture is exactly the same. A JPEG keeps its
 * orientation, so it still shows upright. Returns what was found.
 */
export function stripImageMetadata(f: ImageBytes): { bytes: Uint8Array; removed: string[] } {
  checkFiles([{ name: f.name, size: f.bytes.byteLength }], 'image');
  const kind = sniff(f.bytes);
  const job = kind === 'jpeg' ? stripJpeg : kind === 'png' ? stripPng : kind === 'webp' ? stripWebp : null;
  if (!job) throw new ToolboxError('wrong-type', notA(f.name, kind, 'a JPEG, PNG or WebP image'));
  const { bytes, removed } = job(f);
  return { bytes, removed: [...removed].sort() };
}

/** A .ico file holding the given PNG images (each at most 256 pixels square), smallest first. */
export function packIco(icons: { size: number; png: Uint8Array }[]): Uint8Array {
  if (icons.length === 0 || icons.length > 16) throw new ToolboxError('bad-range', 'An icon file holds 1 to 16 images.');
  const sorted = [...icons].sort((a, b) => a.size - b.size);
  const head = new Uint8Array(6 + 16 * sorted.length);
  const view = new DataView(head.buffer);
  view.setUint16(2, 1, true); // type: icon
  view.setUint16(4, sorted.length, true);
  let offset = head.length;
  sorted.forEach((icon, k) => {
    if (!Number.isInteger(icon.size) || icon.size < 1 || icon.size > 256) throw new ToolboxError('bad-range', 'Icon images must be 1 to 256 pixels.');
    if (sniff(icon.png) !== 'png') throw new ToolboxError('wrong-type', 'Icon images must be PNG.');
    const e = 6 + 16 * k;
    head[e] = icon.size === 256 ? 0 : icon.size;
    head[e + 1] = icon.size === 256 ? 0 : icon.size;
    view.setUint16(e + 4, 1, true); // colour planes
    view.setUint16(e + 6, 32, true); // bits per pixel
    view.setUint32(e + 8, icon.png.length, true);
    view.setUint32(e + 12, offset, true);
    offset += icon.png.length;
  });
  return concat([head, ...sorted.map((i) => i.png)]);
}

/** The HTML that links the icons, to paste into a page's head. */
export const ICON_HTML = [
  '<link rel="icon" href="/favicon.ico" sizes="48x48">',
  '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
  '<link rel="manifest" href="/site.webmanifest">',
].join('\n');

/** A web app manifest naming the two Android icons. */
export function webManifest(name: string): string {
  const clean = name.replace(/[\u0000-\u001f]/g, '').trim().slice(0, 45) || 'My site';
  return JSON.stringify(
    {
      name: clean,
      short_name: clean.slice(0, 12),
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      display: 'standalone',
    },
    null,
    2,
  );
}

export const BASE64_MAX_BYTES = 2 * 1024 * 1024;
const MIME: Record<string, string> = { png: 'image/png', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

/** A data: URI for a small image, read from its content, not its name. */
export function toDataUri(f: ImageBytes): { uri: string; mime: string } {
  if (f.bytes.length === 0) throw new ToolboxError('empty', `"${f.name}" is empty.`);
  if (f.bytes.length > BASE64_MAX_BYTES) {
    throw new ToolboxError('too-large', `"${f.name}" is ${formatBytes(f.bytes.length)}. The limit is ${formatBytes(BASE64_MAX_BYTES)}: larger images load faster as normal files.`);
  }
  const kind = sniff(f.bytes);
  const mime = MIME[kind];
  if (!mime) throw new ToolboxError('wrong-type', notA(f.name, kind, 'a JPEG, PNG, WebP or GIF image'));
  let bin = '';
  for (let i = 0; i < f.bytes.length; i += 0x8000) bin += String.fromCharCode(...f.bytes.subarray(i, i + 0x8000));
  return { uri: `data:${mime};base64,${btoa(bin)}`, mime };
}
