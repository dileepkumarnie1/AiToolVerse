import { ToolboxError } from './errors.ts';

/**
 * Size caps for each utility. They keep a phone from running out of memory
 * and give a plain message instead of a frozen tab.
 */
const MB = 1024 * 1024;

export const LIMITS = {
  pdf: { maxFileBytes: 50 * MB, maxFiles: 20, maxTotalBytes: 200 * MB, maxPages: 2000 },
  image: { maxFileBytes: 30 * MB, maxFiles: 20, maxPixels: 50_000_000, maxSide: 16_384 },
  text: { maxChars: 2_000_000 },
  json: { maxChars: 10_000_000, maxDepth: 500 },
  data: { maxChars: 10_000_000 },
  qr: { maxChars: 1000 },
  dev: { maxChars: 2_000_000, maxHashBytes: 200 * MB, maxUuids: 1000 },
  video: { maxFileBytes: 500 * MB, maxSeconds: 30 * 60, gifMaxSeconds: 15, gifMaxWidth: 480, gifMaxFps: 15 },
  // D22 batch 8. Merging and mixing hold the decoded sound in memory (about 23 MB a minute), so they have shorter caps.
  media: { audioMaxBytes: 200 * MB, audioMaxSeconds: 60 * 60, mergeMaxFiles: 10, mergeMaxSeconds: 10 * 60, mixMaxSeconds: 10 * 60, recordMaxSeconds: 30 * 60 },
  pdfImage: { maxPages: 100, maxPixels: 40_000_000 },
} as const;

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < MB) return `${Math.round(n / 1024)} KB`;
  return `${(n / MB).toFixed(n < 10 * MB ? 1 : 0)} MB`;
}

export interface Sized {
  name: string;
  size: number;
}

/** Throws a plain ToolboxError when a set of files breaks the caps for `tool`. */
export function checkFiles(files: Sized[], tool: 'pdf' | 'image', minFiles = 1): void {
  const cap = LIMITS[tool];
  if (files.length < minFiles) {
    throw new ToolboxError(files.length === 0 ? 'empty' : 'too-few', minFiles > 1 ? `Add at least ${minFiles} files.` : 'Add a file first.');
  }
  if (files.length > cap.maxFiles) throw new ToolboxError('too-many', `Use at most ${cap.maxFiles} files at a time.`);
  for (const f of files) {
    if (f.size === 0) throw new ToolboxError('empty', `"${f.name}" is empty.`);
    if (f.size > cap.maxFileBytes) {
      // Rounded, a file just over the limit would read "30 MB. The limit is 30 MB".
      const size = formatBytes(f.size) === formatBytes(cap.maxFileBytes) ? `just over ${formatBytes(cap.maxFileBytes)}` : formatBytes(f.size);
      throw new ToolboxError('too-large', `"${f.name}" is ${size}. The limit is ${formatBytes(cap.maxFileBytes)} per file.`);
    }
  }
  if (tool === 'pdf') {
    const total = files.reduce((s, f) => s + f.size, 0);
    if (total > LIMITS.pdf.maxTotalBytes) {
      throw new ToolboxError('too-large', `These files add up to ${formatBytes(total)}. The limit is ${formatBytes(LIMITS.pdf.maxTotalBytes)} in total.`);
    }
  }
}
