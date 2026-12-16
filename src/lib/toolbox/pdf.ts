import { PDFDocument } from 'pdf-lib';
import { ToolboxError } from './errors.ts';
import { checkFiles, LIMITS } from './limits.ts';
import { notA, sniff } from './sniff.ts';

/**
 * PDF merge, split, extract and reorder (D15). Everything runs on bytes the
 * visitor already has: nothing is fetched, uploaded or stored. Works on the
 * main thread or in a Web Worker.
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
