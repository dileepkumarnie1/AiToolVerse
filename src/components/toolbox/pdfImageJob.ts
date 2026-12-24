/**
 * PDF to image (D22 batch 8). pdf.js (Apache-2.0, Mozilla) draws each page on a canvas in this tab; only this
 * page loads it. Its worker is a file served from this site, so the strict CSP needs no change. Nothing is
 * uploaded: the PDF is read from the device and the images are saved back to it.
 */
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ToolboxError } from '../../lib/toolbox/errors';
import { pageRenderSize, type PdfImageFormat } from '../../lib/toolbox/media';

GlobalWorkerOptions.workerSrc = workerUrl;

export async function openPdf(bytes: Uint8Array, name: string): Promise<PDFDocumentProxy> {
  // No font, character map or wasm addresses are given, so pdf.js never fetches anything: fonts missing
  // from the PDF fall back to the device's own.
  const task = getDocument({ data: bytes, useSystemFonts: true, enableXfa: false, stopAtErrors: false });
  try {
    return await task.promise;
  } catch (e) {
    if ((e as { name?: string })?.name === 'PasswordException') throw new ToolboxError('encrypted', `"${name}" is protected by a password. Remove the password first.`);
    throw new ToolboxError('unreadable', `"${name}" could not be read as a PDF. It may be damaged.`);
  }
}

export interface PageImage {
  blob: Blob;
  width: number;
  height: number;
  reduced: boolean;
}

/** Draws one page (0-based) at `dpi` and encodes it. Pages are drawn on white, as they print. */
export async function renderPage(doc: PDFDocumentProxy, index: number, dpi: number, format: PdfImageFormat, signal?: AbortSignal): Promise<PageImage> {
  const page = await doc.getPage(index + 1);
  try {
    const base = page.getViewport({ scale: 1 });
    const size = pageRenderSize(base.width, base.height, dpi);
    const viewport = page.getViewport({ scale: size.scale });
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const task = page.render({ canvas, viewport, background: '#ffffff' });
    const cancel = () => task.cancel();
    signal?.addEventListener('abort', cancel, { once: true });
    try {
      await task.promise;
    } finally {
      signal?.removeEventListener('abort', cancel);
    }
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format === 'jpeg' ? 'image/jpeg' : 'image/png', 0.9));
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) throw new ToolboxError('unsupported', 'This browser could not save the page as an image.');
    return { blob, width: size.width, height: size.height, reduced: size.reduced };
  } finally {
    page.cleanup();
  }
}
