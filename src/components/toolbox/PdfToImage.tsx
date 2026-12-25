import { useEffect, useRef, useState } from 'react';
import { checkFiles, formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { checkPageCount, PDF_IMAGE_DPI, pageFileName, type PdfImageDpi, type PdfImageFormat } from '../../lib/toolbox/media';
import { parsePageRanges } from '../../lib/toolbox/pdf';
import { notA, sniff } from '../../lib/toolbox/sniff';
import { makeZip } from '../../lib/toolbox/zip';
import { DropZone, Downloads, messageOf, readBytes, Status, useSaved, type Phase } from './shared';
import * as pdfImageJob from './pdfImageJob';
import type { PDFDocumentProxy } from 'pdfjs-dist';

/**
 * PDF to JPG or PNG (D22 batch 8). Each page is drawn in this tab by pdf.js and saved as an image; several
 * pages also come as one ZIP. Nothing is uploaded.
 */
const DPI_LABEL: Record<PdfImageDpi, string> = { 72: '72 dpi: small, for screens', 150: '150 dpi: clear, the usual choice', 300: '300 dpi: sharp, for print' };
const PREVIEWS = 12;
const SEPARATE_MAX = 10;

export default function PdfToImage() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState(0);
  const [spec, setSpec] = useState('');
  const [dpi, setDpi] = useState<PdfImageDpi>(150);
  const [format, setFormat] = useState<PdfImageFormat>('jpeg');
  const [previews, setPreviews] = useState<Array<{ url: string; page: number }>>([]);
  const { saved, add, clear } = useSaved();
  const doc = useRef<PDFDocumentProxy | null>(null);
  const job = useRef(0);
  const previewUrls = useRef<string[]>([]);
  const dropPreviews = () => {
    previewUrls.current.forEach((u) => URL.revokeObjectURL(u));
    previewUrls.current = [];
    setPreviews([]);
  };
  const abort = useRef<AbortController | null>(null);
  const busy = phase === 'working';
  useEffect(() => () => previewUrls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const reset = () => {
    job.current++;
    abort.current?.abort();
    void doc.current?.loadingTask.destroy();
    doc.current = null;
    clear();
    dropPreviews();
    setFile(null);
    setPages(0);
    setSpec('');
    setPhase('idle');
    setMessage('');
  };

  const choose = async ([f]: File[]) => {
    reset();
    const id = job.current;
    try {
      checkFiles([{ name: f.name, size: f.size }], 'pdf');
      const bytes = await readBytes(f);
      const kind = sniff(bytes.subarray(0, 1024));
      if (kind !== 'pdf') throw new Error(notA(f.name, kind, 'a PDF'));
      setPhase('working');
      setMessage('Reading the PDF…');
      const opened = await pdfImageJob.openPdf(bytes, f.name);
      if (id !== job.current) {
        void opened.loadingTask.destroy();
        return;
      }
      doc.current = opened;
      setFile(f);
      setPages(opened.numPages);
      setPhase('idle');
      setMessage(`${opened.numPages} ${opened.numPages === 1 ? 'page' : 'pages'}, ${formatBytes(f.size)}.`);
    } catch (e) {
      if (id !== job.current) return;
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const run = async () => {
    const d = doc.current;
    if (!d || !file) return;
    const id = job.current;
    clear();
    dropPreviews();
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    try {
      const indexes = spec.trim() ? [...new Set(parsePageRanges(spec, pages).flat())] : Array.from({ length: pages }, (_, i) => i);
      checkPageCount(indexes);
      setPhase('working');
      setProgress(0);
      setMessage('Drawing the pages… Keep this tab open.');
      const ext = format === 'jpeg' ? 'jpg' : 'png';
      const done: Array<{ name: string; blob: Blob; page: number }> = [];
      let reduced = false;
      for (const [n, i] of indexes.entries()) {
        if (controller.signal.aborted || id !== job.current) throw new DOMException('Stopped', 'AbortError');
        const image = await pdfImageJob.renderPage(d, i, dpi, format, controller.signal);
        reduced ||= image.reduced;
        done.push({ name: pageFileName(file.name, i + 1, pages, ext), blob: image.blob, page: i + 1 });
        setProgress(Math.round(((n + 1) / indexes.length) * 100));
      }
      if (id !== job.current) return;
      if (done.length > 1) {
        setMessage('Packing the ZIP…');
        const entries = await Promise.all(done.map(async (p) => ({ name: p.name, data: new Uint8Array(await p.blob.arrayBuffer()) })));
        const zip = makeZip(entries);
        add(new Blob([zip as BlobPart], { type: 'application/zip' }), `${file.name.replace(/\.[^.]+$/, '') || 'pages'}-${ext}.zip`, `${done.length} images in one file`);
      }
      // Up to 10 pages also come as separate files; the first pages are shown either way.
      const separate = done.length <= SEPARATE_MAX;
      setPreviews(
        done.slice(0, PREVIEWS).map((p) => {
          if (separate) return { url: add(p.blob, p.name), page: p.page };
          const url = URL.createObjectURL(p.blob);
          previewUrls.current.push(url);
          return { url, page: p.page };
        }),
      );
      setPhase('done');
      setMessage(
        `Done: ${done.length} ${done.length === 1 ? 'image' : 'images'}.${reduced ? ' Some very large pages were drawn smaller to fit in memory.' : ''}${done.length > SEPARATE_MAX ? ' Save the ZIP below.' : ' Save them below.'}`,
      );
    } catch (e) {
      if (id !== job.current) return;
      if (controller.signal.aborted) {
        setPhase('idle');
        setMessage('Stopped. Nothing was saved.');
        return;
      }
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      {!file && <DropZone accept="application/pdf,.pdf" disabled={busy} label="Choose a PDF" hint={`Up to ${formatBytes(LIMITS.pdf.maxFileBytes)}, or drop it here`} onFiles={choose} />}
      {file && (
        <>
          <p className="text-sm">
            <strong>{file.name}</strong> <span className="muted">· {pages} {pages === 1 ? 'page' : 'pages'}</span>
          </p>
          <fieldset className="tb-options">
            <legend className="tb-legend">Image type</legend>
            <label className="tb-choice">
              <input type="radio" name="img-format" checked={format === 'jpeg'} onChange={() => setFormat('jpeg')} disabled={busy} />
              JPG: smaller files, best for photos and scans
            </label>
            <label className="tb-choice">
              <input type="radio" name="img-format" checked={format === 'png'} onChange={() => setFormat('png')} disabled={busy} />
              PNG: sharp text and lines, larger files
            </label>
          </fieldset>
          <fieldset className="tb-options">
            <legend className="tb-legend">Resolution</legend>
            {PDF_IMAGE_DPI.map((v) => (
              <label key={v} className="tb-choice">
                <input type="radio" name="dpi" checked={dpi === v} onChange={() => setDpi(v)} disabled={busy} />
                {DPI_LABEL[v]}
              </label>
            ))}
          </fieldset>
          <label className="tb-field">
            <span className="text-sm">Pages (leave empty for all)</span>
            <input className="input" placeholder={pages > 1 ? `1-${pages}` : '1'} value={spec} onChange={(e) => setSpec(e.target.value)} disabled={busy} />
          </label>
          <p className="text-xs muted">Like 1-3, 5. Up to {LIMITS.pdfImage.maxPages} pages at a time.</p>
          <div className="tb-actions">
            <button type="button" className="btn-primary" onClick={run} disabled={busy}>
              Convert to {format === 'jpeg' ? 'JPG' : 'PNG'}
            </button>
            {busy ? (
              <button type="button" className="btn-secondary" onClick={() => abort.current?.abort()}>
                Cancel
              </button>
            ) : (
              <button type="button" className="btn-secondary" onClick={reset}>
                Start over
              </button>
            )}
          </div>
        </>
      )}
      <Status phase={phase} message={message} value={busy && progress ? progress : undefined} max={100} />
      {previews.length > 0 && (
        <ul className="tb-page-grid" aria-label="The first pages">
          {previews.map((p) => (
            <li key={p.page}>
              <img src={p.url} alt={`Page ${p.page}`} loading="lazy" />
              <span className="text-xs muted">Page {p.page}</span>
            </li>
          ))}
        </ul>
      )}
      <Downloads saved={saved} />
    </div>
  );
}
