import {
  concatTransformationMatrix,
  degrees,
  drawObject,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFRawStream,
  PDFRef,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';
import { ToolboxError } from './errors.ts';
import { checkFiles, LIMITS } from './limits.ts';
import { notA, sniff } from './sniff.ts';

/**
 * PDF merge, split, extract and reorder (D15); rotate, delete pages, page
 * numbers, watermark, images to PDF and metadata removal (D22). Everything runs
 * on bytes the visitor already has: nothing is fetched, uploaded or stored.
 * Works on the main thread or in a Web Worker.
 */
export interface PdfInput {
  name: string;
  bytes: Uint8Array;
}

const sizeOf = (f: PdfInput) => ({ name: f.name, size: f.bytes.byteLength });

async function open(file: PdfInput): Promise<PDFDocument> {
  const kind = sniff(file.bytes);
  if (kind !== 'pdf') throw new ToolboxError('wrong-type', notA(file.name, kind, 'a PDF'));
  let doc: PDFDocument;
  let pages: number;
  try {
    doc = await PDFDocument.load(file.bytes, { updateMetadata: false });
    pages = doc.getPageCount();
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/encrypt/i.test(msg)) {
      throw new ToolboxError('encrypted', `"${file.name}" is password-protected. Remove the password in your PDF reader, then try again.`);
    }
    throw new ToolboxError('unreadable', `"${file.name}" could not be read. It may be damaged.`);
  }
  if (pages === 0) throw new ToolboxError('unreadable', `"${file.name}" has no pages that can be read.`);
  if (pages > LIMITS.pdf.maxPages) {
    throw new ToolboxError('too-large', `"${file.name}" has ${pages} pages. The limit is ${LIMITS.pdf.maxPages}.`);
  }
  return doc;
}

const blank = () => PDFDocument.create({ updateMetadata: false });
const save = (doc: PDFDocument) => doc.save();

export async function pageCount(file: PdfInput): Promise<number> {
  checkFiles([sizeOf(file)], 'pdf');
  return (await open(file)).getPageCount();
}

/** Joins two or more PDFs, in the order given. */
export async function mergePdfs(files: PdfInput[]): Promise<Uint8Array> {
  checkFiles(files.map(sizeOf), 'pdf', 2);
  const out = await blank();
  let total = 0;
  for (const f of files) {
    const doc = await open(f);
    total += doc.getPageCount();
    if (total > LIMITS.pdf.maxPages) throw new ToolboxError('too-large', `The merged PDF would have more than ${LIMITS.pdf.maxPages} pages.`);
    const pages = await out.copyPages(doc, doc.getPageIndices());
    for (const p of pages) out.addPage(p);
  }
  return save(out);
}

/**
 * Reads a page list such as "1-3, 5, 8-" (1-based, as people count pages) into
 * groups of zero-based page indexes. "8-" runs to the last page, "-3" starts at 1.
 */
export function parsePageRanges(spec: string, pages: number): number[][] {
  const items = spec.split(',').map((s) => s.trim()).filter(Boolean);
  if (items.length === 0) throw new ToolboxError('bad-range', 'Type the pages you want, for example 1-3, 5.');
  if (items.length > 500) throw new ToolboxError('bad-range', 'Use at most 500 page ranges.');
  return items.map((item) => {
    const m = /^(\d*)\s*(-)?\s*(\d*)$/.exec(item);
    if (!m || (!m[1] && !m[3]) || (!m[2] && !m[1])) {
      throw new ToolboxError('bad-range', `"${item}" is not a page or a range. Use numbers like 4 or 2-6.`);
    }
    const from = m[1] ? Number(m[1]) : 1;
    const to = m[2] ? (m[3] ? Number(m[3]) : pages) : from;
    if (from < 1 || to < 1) throw new ToolboxError('bad-range', 'Pages start at 1.');
    if (from > pages || to > pages) throw new ToolboxError('bad-range', `"${item}" goes past the last page (${pages}).`);
    if (from > to) throw new ToolboxError('bad-range', `"${item}" runs backwards. Write it as ${to}-${from}.`);
    return Array.from({ length: to - from + 1 }, (_, i) => from - 1 + i);
  });
}

/** Groups of `size` pages: 10 pages split every 4 gives 1-4, 5-8, 9-10. */
export function everyNPages(pages: number, size: number): number[][] {
  if (!Number.isInteger(size) || size < 1) throw new ToolboxError('bad-range', 'Split every 1 page or more.');
  const groups: number[][] = [];
  for (let i = 0; i < pages; i += size) groups.push(Array.from({ length: Math.min(size, pages - i) }, (_, j) => i + j));
  return groups;
}

async function pick(doc: PDFDocument, indexes: number[]): Promise<Uint8Array> {
  const out = await blank();
  const pages = await out.copyPages(doc, indexes);
  for (const p of pages) out.addPage(p);
  return save(out);
}

function checkIndexes(indexes: number[], pages: number): void {
  if (indexes.length === 0) throw new ToolboxError('bad-range', 'Choose at least one page.');
  if (indexes.length > LIMITS.pdf.maxPages) throw new ToolboxError('too-large', `Choose at most ${LIMITS.pdf.maxPages} pages.`);
  for (const i of indexes) {
    if (!Number.isInteger(i) || i < 0 || i >= pages) throw new ToolboxError('bad-range', `Page ${i + 1} does not exist; this PDF has ${pages}.`);
  }
}

/** One new PDF with the chosen pages (zero-based), in the order given. */
export async function extractPages(file: PdfInput, indexes: number[]): Promise<Uint8Array> {
  checkFiles([sizeOf(file)], 'pdf');
  const doc = await open(file);
  checkIndexes(indexes, doc.getPageCount());
  return pick(doc, indexes);
}

/** One new PDF per group of pages. */
export async function splitPdf(file: PdfInput, groups: number[][]): Promise<Uint8Array[]> {
  checkFiles([sizeOf(file)], 'pdf');
  const doc = await open(file);
  if (groups.length === 0) throw new ToolboxError('bad-range', 'Choose at least one range.');
  if (groups.length > 500) throw new ToolboxError('too-many', 'That would make more than 500 files.');
  const out: Uint8Array[] = [];
  for (const g of groups) {
    checkIndexes(g, doc.getPageCount());
    out.push(await pick(doc, g));
  }
  return out;
}

/** The same pages in a new order. `order` must use every page exactly once. */
export async function reorderPages(file: PdfInput, order: number[]): Promise<Uint8Array> {
  checkFiles([sizeOf(file)], 'pdf');
  const doc = await open(file);
  const n = doc.getPageCount();
  const seen = new Set(order);
  if (order.length !== n || seen.size !== n || order.some((i) => !Number.isInteger(i) || i < 0 || i >= n)) {
    throw new ToolboxError('bad-range', `The new order must list each of the ${n} pages once.`);
  }
  return pick(doc, order);
}

// --- D22 batch 1 ---

export type Turn = 90 | 180 | 270;

/** Turns the chosen pages (zero-based; all when omitted) clockwise, on top of any turn they already have. */
export async function rotatePages(file: PdfInput, turn: Turn, indexes?: number[]): Promise<Uint8Array> {
  checkFiles([sizeOf(file)], 'pdf');
  if (![90, 180, 270].includes(turn)) throw new ToolboxError('bad-range', 'Turn pages by 90, 180 or 270 degrees.');
  const doc = await open(file);
  const pages = doc.getPages();
  const chosen = indexes ?? doc.getPageIndices();
  checkIndexes(chosen, pages.length);
  for (const i of new Set(chosen)) {
    const page = pages[i];
    page.setRotation(degrees((((page.getRotation().angle + turn) % 360) + 360) % 360));
  }
  return save(doc);
}

/** A new PDF without the chosen pages (zero-based). At least one page must stay. */
export async function deletePages(file: PdfInput, indexes: number[]): Promise<Uint8Array> {
  checkFiles([sizeOf(file)], 'pdf');
  const doc = await open(file);
  const n = doc.getPageCount();
  checkIndexes(indexes, n);
  const gone = new Set(indexes);
  const keep = doc.getPageIndices().filter((i) => !gone.has(i));
  if (keep.length === 0) throw new ToolboxError('bad-range', 'That would delete every page. Keep at least one.');
  return pick(doc, keep);
}

/** The visible box of a page: the crop box, as readers show it. */
interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Where a point on the page as people see it (origin bottom left, after the
 * page's own rotation) sits in the page's own coordinates, and how far to turn
 * text so it reads upright there.
 */
export function placeOnPage(box: Box, rotation: number, vx: number, vy: number): { x: number; y: number; angle: number } {
  const r = ((rotation % 360) + 360) % 360;
  if (r === 90) return { x: box.x + box.width - vy, y: box.y + vx, angle: 90 };
  if (r === 180) return { x: box.x + box.width - vx, y: box.y + box.height - vy, angle: 180 };
  if (r === 270) return { x: box.x + vy, y: box.y + box.height - vx, angle: 270 };
  return { x: box.x + vx, y: box.y + vy, angle: 0 };
}

/** Width and height of the page as people see it. */
const shownSize = (box: Box, rotation: number) => (((rotation % 180) + 180) % 180 === 90 ? { w: box.height, h: box.width } : { w: box.width, h: box.height });

const STAMP_TEXT_MAX = 50;

/** Standard PDF fonts cover Western European letters only; say which character does not fit. */
function checkStampText(font: PDFFont, text: string, what: string): void {
  if (/[\u0000-\u001f\u007f]/.test(text)) throw new ToolboxError('unsupported', `The ${what} must be one line of plain text.`);
  for (const ch of text) {
    try {
      font.encodeText(ch);
    } catch {
      throw new ToolboxError('unsupported', `"${ch}" cannot be used in the ${what}. Use letters, numbers and punctuation from Western European languages.`);
    }
  }
}

function drawShown(page: PDFPage, text: string, font: PDFFont, size: number, vx: number, vy: number, opts: { opacity?: number; turn?: number; gray?: number } = {}) {
  const rotation = page.getRotation().angle;
  const p = placeOnPage(page.getCropBox(), rotation, vx, vy);
  const shade = opts.gray ?? 0.25;
  page.drawText(text, { x: p.x, y: p.y, size, font, color: rgb(shade, shade, shade), opacity: opts.opacity, rotate: degrees(p.angle + (opts.turn ?? 0)) });
}

export type NumberPosition = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
export type NumberFormat = 'n' | 'page-n' | 'n-of-total' | 'page-n-of-total';

export interface PageNumberOptions {
  position?: NumberPosition;
  format?: NumberFormat;
  /** The number on the first numbered page. */
  start?: number;
  /** Leave the first page (a cover) without a number. */
  skipFirst?: boolean;
}

/** The label for one page: 3, Page 3, 3 of 12 or Page 3 of 12. */
export function pageLabel(format: NumberFormat, n: number, total: number): string {
  if (format === 'page-n') return `Page ${n}`;
  if (format === 'n-of-total') return `${n} of ${total}`;
  if (format === 'page-n-of-total') return `Page ${n} of ${total}`;
  return String(n);
}

const NUMBER_SIZE = 10;
const NUMBER_MARGIN = 24;

/** Writes a page number on each page, as people see the page (rotated pages included). */
export async function addPageNumbers(file: PdfInput, options: PageNumberOptions = {}): Promise<Uint8Array> {
  checkFiles([sizeOf(file)], 'pdf');
  const { position = 'bottom-center', format = 'n', start = 1, skipFirst = false } = options;
  if (!Number.isInteger(start) || start < 0 || start > 99999) throw new ToolboxError('bad-range', 'Start from a whole number between 0 and 99999.');
  const doc = await open(file);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const numbered = pages.length - (skipFirst ? 1 : 0);
  if (numbered < 1) throw new ToolboxError('bad-range', 'This PDF has only one page, so there is nothing to number after the cover.');
  const total = start + numbered - 1;
  pages.forEach((page, i) => {
    if (skipFirst && i === 0) return;
    const label = pageLabel(format, start + i - (skipFirst ? 1 : 0), total);
    const { w, h } = shownSize(page.getCropBox(), page.getRotation().angle);
    const width = font.widthOfTextAtSize(label, NUMBER_SIZE);
    const [vertical, horizontal] = position.split('-');
    const vx = horizontal === 'left' ? NUMBER_MARGIN : horizontal === 'right' ? w - NUMBER_MARGIN - width : (w - width) / 2;
    const vy = vertical === 'top' ? h - NUMBER_MARGIN - NUMBER_SIZE * 0.72 : NUMBER_MARGIN;
    drawShown(page, label, font, NUMBER_SIZE, vx, vy);
  });
  return save(doc);
}

export interface WatermarkOptions {
  /** 0.1 to 0.6: how strongly it shows. */
  opacity?: number;
  /** Diagonal across the page, or straight across it. */
  layout?: 'diagonal' | 'straight';
}

/** Writes one line of text across the middle of every page, faint enough to read through. */
export async function addWatermark(file: PdfInput, text: string, options: WatermarkOptions = {}): Promise<Uint8Array> {
  checkFiles([sizeOf(file)], 'pdf');
  const line = text.trim();
  if (!line) throw new ToolboxError('empty', 'Type the watermark text.');
  if ([...line].length > STAMP_TEXT_MAX) throw new ToolboxError('too-long', `Keep the watermark to ${STAMP_TEXT_MAX} characters.`);
  const opacity = Math.min(0.6, Math.max(0.1, options.opacity ?? 0.2));
  const doc = await open(file);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  checkStampText(font, line, 'watermark');
  for (const page of doc.getPages()) {
    const { w, h } = shownSize(page.getCropBox(), page.getRotation().angle);
    const angle = options.layout === 'straight' ? 0 : (Math.atan2(h, w) * 180) / Math.PI;
    const room = options.layout === 'straight' ? w * 0.8 : Math.hypot(w, h) * 0.7;
    const size = Math.max(12, Math.min(120, room / Math.max(1, font.widthOfTextAtSize(line, 1))));
    const width = font.widthOfTextAtSize(line, size);
    const capHeight = size * 0.72;
    // Start so that the middle of the text sits on the middle of the page, along the chosen angle.
    const rad = (angle * Math.PI) / 180;
    const vx = w / 2 - (Math.cos(rad) * width) / 2 + (Math.sin(rad) * capHeight) / 2;
    const vy = h / 2 - (Math.sin(rad) * width) / 2 - (Math.cos(rad) * capHeight) / 2;
    drawShown(page, line, font, size, vx, vy, { opacity, turn: angle, gray: 0.5 });
  }
  return save(doc);
}

export interface ImageInput {
  name: string;
  bytes: Uint8Array;
}

export type PaperSize = 'a4' | 'letter' | 'image';
const PAPER: Record<Exclude<PaperSize, 'image'>, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };
const IMAGE_MARGIN = 28;

/**
 * The EXIF orientation of a JPEG (1 to 8), read from its APP1 segment. Phones
 * store photos sideways and set this tag, so a PDF must turn them itself.
 */
export function jpegOrientation(b: Uint8Array): number {
  if (b[0] !== 0xff || b[1] !== 0xd8) return 1;
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const marker = b[i + 1];
    const len = (b[i + 2] << 8) | b[i + 3];
    if (marker === 0xda || len < 2) break;
    if (marker === 0xe1 && i + 10 <= b.length && String.fromCharCode(...b.subarray(i + 4, i + 8)) === 'Exif') {
      const t = i + 10;
      if (t + 8 > b.length) return 1;
      const little = b[t] === 0x49 && b[t + 1] === 0x49;
      const u16 = (o: number) => (little ? b[o] | (b[o + 1] << 8) : (b[o] << 8) | b[o + 1]);
      const u32 = (o: number) => (little ? (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16)) + b[o + 3] * 2 ** 24 : b[o] * 2 ** 24 + ((b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]));
      const ifd = t + u32(t + 4);
      if (ifd + 2 > b.length) return 1;
      const count = u16(ifd);
      for (let k = 0; k < count; k++) {
        const e = ifd + 2 + k * 12;
        if (e + 10 > b.length) return 1;
        if (u16(e) === 0x0112) {
          const v = u16(e + 8);
          return v >= 1 && v <= 8 ? v : 1;
        }
      }
      return 1;
    }
    i += 2 + len;
  }
  return 1;
}

/**
 * The drawing matrix that shows an image upright in a box of `w` × `h` at
 * (x, y), for each EXIF orientation: 2 and 4 mirror, 3 turns half way, 5 to 8
 * swap width and height.
 */
export function orientMatrix(o: number, x: number, y: number, w: number, h: number): [number, number, number, number, number, number] {
  const unit: Record<number, [number, number, number, number, number, number]> = {
    1: [1, 0, 0, 1, 0, 0],
    2: [-1, 0, 0, 1, 1, 0],
    3: [-1, 0, 0, -1, 1, 1],
    4: [1, 0, 0, -1, 0, 1],
    5: [0, -1, -1, 0, 1, 1],
    6: [0, -1, 1, 0, 0, 1],
    7: [0, 1, 1, 0, 0, 0],
    8: [0, 1, -1, 0, 1, 0],
  };
  const [a, b, c, d, e, f] = unit[o] ?? unit[1];
  return [a * w, b * h, c * w, d * h, e * w + x, f * h + y];
}

/** One PDF page per JPEG or PNG image, in the order given, each upright and fitted to the paper. */
export async function imagesToPdf(images: ImageInput[], paper: PaperSize = 'a4'): Promise<Uint8Array> {
  checkFiles(images.map((f) => ({ name: f.name, size: f.bytes.byteLength })), 'image');
  const out = await blank();
  for (const img of images) {
    const kind = sniff(img.bytes);
    if (kind !== 'jpeg' && kind !== 'png') {
      throw new ToolboxError('wrong-type', kind === 'webp' || kind === 'gif' ? `"${img.name}" is ${kind === 'webp' ? 'a WebP' : 'a GIF'} image. Use JPEG or PNG images.` : notA(img.name, kind, 'a JPEG or PNG image'));
    }
    let embedded;
    try {
      embedded = kind === 'jpeg' ? await out.embedJpg(img.bytes) : await out.embedPng(img.bytes);
    } catch {
      throw new ToolboxError('unreadable', `"${img.name}" could not be read. It may be damaged.`);
    }
    if (embedded.width * embedded.height > LIMITS.image.maxPixels) {
      throw new ToolboxError('too-large', `"${img.name}" is larger than ${LIMITS.image.maxPixels / 1_000_000} megapixels.`);
    }
    const o = kind === 'jpeg' ? jpegOrientation(img.bytes) : 1;
    const sideways = o >= 5;
    const iw = sideways ? embedded.height : embedded.width;
    const ih = sideways ? embedded.width : embedded.height;
    let pw: number;
    let ph: number;
    let margin: number;
    if (paper === 'image') {
      // One image pixel to one point, so a 1200 px wide photo makes a page about 42 cm wide, as most tools do.
      [pw, ph, margin] = [iw, ih, 0];
    } else {
      const [a, b] = PAPER[paper];
      [pw, ph] = iw > ih ? [b, a] : [a, b];
      margin = IMAGE_MARGIN;
    }
    const scale = Math.min((pw - 2 * margin) / iw, (ph - 2 * margin) / ih, paper === 'image' ? 1 : Infinity);
    const dw = iw * scale;
    const dh = ih * scale;
    const page = out.addPage([pw, ph]);
    const name = page.node.newXObject('Image', embedded.ref);
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...orientMatrix(o, (pw - dw) / 2, (ph - dh) / 2, dw, dh)), drawObject(name), popGraphicsState());
  }
  return save(out);
}

// Keys only a document-information dictionary has. Title alone is not enough: bookmarks have one too.
const INFO_ONLY = ['Author', 'Creator', 'Producer', 'CreationDate', 'ModDate'];
const NOT_INFO = ['Type', 'Parent', 'Kids', 'First', 'Next', 'Prev', 'Dest', 'A', 'Subtype'];
const looksLikeInfo = (d: PDFDict) => INFO_ONLY.some((k) => d.has(PDFName.of(k))) && !NOT_INFO.some((k) => d.has(PDFName.of(k)));

/**
 * Removes the document information (title, author, software, dates), XMP
 * metadata streams and private application data. Pages, text, bookmarks and
 * forms are kept. Returns what was found, so the page can say what went.
 */
export async function removeMetadata(file: PdfInput): Promise<{ bytes: Uint8Array; removed: string[] }> {
  checkFiles([sizeOf(file)], 'pdf');
  const doc = await open(file);
  const ctx = doc.context;
  const found = new Set<string>();
  const info = ctx.lookup(ctx.trailerInfo.Info);
  if (info instanceof PDFDict) {
    for (const k of info.keys()) found.add(k.decodeText());
  }
  if (ctx.trailerInfo.Info instanceof PDFRef) ctx.delete(ctx.trailerInfo.Info);
  ctx.trailerInfo.Info = undefined;
  // Every object, not only the ones still linked: earlier saves of the file can leave old copies behind.
  for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
    const dict = obj instanceof PDFRawStream ? obj.dict : obj instanceof PDFDict ? obj : undefined;
    if (!dict) continue;
    if (dict.get(PDFName.of('Type')) === PDFName.of('Metadata')) {
      found.add('XMP metadata');
      ctx.delete(ref);
      continue;
    }
    if (dict.has(PDFName.of('Metadata'))) {
      dict.delete(PDFName.of('Metadata'));
      found.add('XMP metadata');
    }
    if (dict.has(PDFName.of('PieceInfo'))) {
      dict.delete(PDFName.of('PieceInfo'));
      found.add('Application data');
    }
    // An old document-information dictionary left by an earlier save.
    if (obj instanceof PDFDict && looksLikeInfo(dict)) {
      for (const k of dict.keys()) found.add(k.decodeText());
      ctx.delete(ref);
    }
  }
  // The file ID ties copies of a document together; a fresh pair says nothing about the original.
  ctx.trailerInfo.ID = undefined;
  const removed = [...found].filter((k) => k !== 'Trapped').sort();
  return { bytes: await save(doc), removed };
}

// --- Compress (D24) ---------------------------------------------------------------------------------------
//
// Most of a large PDF is usually its photos and scans. Compress re-encodes each JPEG image inside the file at a
// smaller size and lower quality, and packs the rest into object streams. Text, links and vector drawings are
// not touched, so text stays selectable. Images in other formats (lossless, CMYK, masks) are left as they are,
// and an image is only replaced when the new copy is clearly smaller.

export type CompressLevel = 'light' | 'medium' | 'strong';

/** Longest side in pixels and JPEG quality (0 to 1) for each level. */
export const COMPRESS_LEVELS: Record<CompressLevel, { maxSide: number; quality: number }> = {
  light: { maxSide: 2400, quality: 0.8 },
  medium: { maxSide: 1600, quality: 0.68 },
  strong: { maxSide: 1100, quality: 0.5 },
};

/** A new image counts only when it saves at least this share of the old one. */
export const MIN_SAVING = 0.1;

/** Re-encodes one JPEG: the browser decodes it on a canvas (see the island); tests pass a fake. */
export type JpegEncoder = (jpeg: Uint8Array, opts: { maxSide: number; quality: number }) => Promise<{ bytes: Uint8Array; width: number; height: number } | null>;

export interface CompressResult {
  bytes: Uint8Array;
  before: number;
  after: number;
  /** JPEG images found in the file. */
  images: number;
  /** Images replaced with a smaller copy. */
  replaced: number;
  /** True when the result was not smaller and the original is returned. */
  unchanged: boolean;
}

const nameOf = (v: unknown) => (v instanceof PDFName ? v.asString() : undefined);

/** True for a plain 8-bit RGB or grey JPEG image the canvas can redraw faithfully. */
export function isPlainJpegImage(dict: PDFDict): boolean {
  if (nameOf(dict.get(PDFName.of('Subtype'))) !== '/Image') return false;
  const filter = dict.get(PDFName.of('Filter'));
  const filters = filter instanceof PDFArray ? filter.asArray().map(nameOf) : [nameOf(filter)];
  if (filters.length !== 1 || filters[0] !== '/DCTDecode') return false;
  const bpc = dict.get(PDFName.of('BitsPerComponent'));
  if (bpc && String(bpc) !== '8') return false;
  if (dict.get(PDFName.of('Decode')) || dict.get(PDFName.of('ImageMask')) || dict.get(PDFName.of('Mask'))) return false;
  const cs = nameOf(dict.get(PDFName.of('ColorSpace')));
  return cs === '/DeviceRGB' || cs === '/DeviceGray';
}

/** Size to draw an image at: the longest side capped at `maxSide`, never enlarged. */
export function fitSide(width: number, height: number, maxSide: number): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export async function compressPdf(file: PdfInput, level: CompressLevel, encode: JpegEncoder, onImage?: (done: number, total: number) => void): Promise<CompressResult> {
  checkFiles([sizeOf(file)], 'pdf');
  const doc = await open(file);
  const opts = COMPRESS_LEVELS[level];
  const found: [PDFRef, PDFRawStream][] = [];
  for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
    if (obj instanceof PDFRawStream && isPlainJpegImage(obj.dict)) found.push([ref, obj]);
  }
  let replaced = 0;
  for (const [i, [ref, stream]] of found.entries()) {
    const old = stream.getContents();
    const next = await encode(old, opts).catch(() => null);
    onImage?.(i + 1, found.length);
    if (!next || next.bytes.length > old.length * (1 - MIN_SAVING)) continue;
    const dict = stream.dict.clone(doc.context);
    dict.set(PDFName.of('Width'), doc.context.obj(next.width));
    dict.set(PDFName.of('Height'), doc.context.obj(next.height));
    dict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
    dict.set(PDFName.of('BitsPerComponent'), doc.context.obj(8));
    dict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    dict.delete(PDFName.of('DecodeParms'));
    dict.set(PDFName.of('Length'), doc.context.obj(next.bytes.length));
    doc.context.assign(ref, PDFRawStream.of(dict, next.bytes));
    replaced++;
  }
  const bytes = await doc.save({ useObjectStreams: true });
  const before = file.bytes.byteLength;
  if (bytes.byteLength >= before) return { bytes: file.bytes, before, after: before, images: found.length, replaced: 0, unchanged: true };
  return { bytes, before, after: bytes.byteLength, images: found.length, replaced, unchanged: false };
}
