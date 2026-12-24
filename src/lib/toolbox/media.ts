import { ToolboxError } from './errors.ts';
import { formatBytes, LIMITS } from './limits.ts';
import { notA, sniff, type FileKind } from './sniff.ts';
import { clock } from './video.ts';

/**
 * D22 batch 8: the pure rules behind the sound tools (trim, convert), merging videos, adding sound to a
 * video, the screen recorder and PDF to image. The work itself is in components/toolbox/mediaJob.ts and
 * pdfImageJob.ts, which only those pages load. Nothing here touches the network.
 */

/** Sound files, plus the video containers, which often hold only sound (a phone's voice memo is an M4A or MP4). */
export const AUDIO_KINDS: FileKind[] = ['mp3', 'm4a', 'wav', 'ogg', 'flac', 'aac', 'mp4', 'mov', 'webm'];

export function checkAudio(name: string, size: number, head: Uint8Array): FileKind {
  if (size === 0) throw new ToolboxError('empty', `"${name}" is empty.`);
  if (size > LIMITS.media.audioMaxBytes) throw new ToolboxError('too-large', `"${name}" is ${formatBytes(size)}. The limit is ${formatBytes(LIMITS.media.audioMaxBytes)}.`);
  const kind = sniff(head);
  if (!AUDIO_KINDS.includes(kind)) throw new ToolboxError('wrong-type', notA(name, kind, 'a sound file (MP3, M4A, WAV, Ogg, FLAC or AAC)'));
  return kind;
}

export function checkAudioDuration(seconds: number, max: number = LIMITS.media.audioMaxSeconds): void {
  if (seconds > max) throw new ToolboxError('too-long', `This is ${clock(seconds)} long. The limit is ${clock(max)}.`);
}

/** What the sound tools can write. MP3 needs an encoder no browser has, so it is not offered. */
export type AudioFormat = 'm4a' | 'ogg' | 'wav';

export const AUDIO_FORMATS: Record<AudioFormat, { label: string; mime: string }> = {
  m4a: { label: 'M4A (AAC): small, plays almost everywhere', mime: 'audio/mp4' },
  ogg: { label: 'Ogg (Opus): smallest, for the web and Android', mime: 'audio/ogg' },
  wav: { label: 'WAV: uncompressed, large, for editing', mime: 'audio/wav' },
};

export interface MergeItem {
  name: string;
  duration: number;
  width: number;
  height: number;
}

/** Two to ten videos, all with a picture, and not longer than the cap together. */
export function checkMerge(items: MergeItem[]): void {
  if (items.length < 2) throw new ToolboxError('too-few', 'Add at least 2 videos.');
  if (items.length > LIMITS.media.mergeMaxFiles) throw new ToolboxError('too-many', `Use at most ${LIMITS.media.mergeMaxFiles} videos at a time.`);
  for (const v of items) if (!v.width || !v.height) throw new ToolboxError('unsupported', `"${v.name}" has no picture. Add only videos.`);
  const total = items.reduce((t, v) => t + v.duration, 0);
  if (total > LIMITS.media.mergeMaxSeconds) {
    throw new ToolboxError('too-long', `Together these are ${clock(total)} long. The limit is ${clock(LIMITS.media.mergeMaxSeconds)}.`);
  }
}

/**
 * The merged video's size: the first video's, at most `maxHeight` tall and 1920 wide, in even numbers (encoders
 * need them). Every other video is fitted inside it with black bars, never stretched.
 */
export function mergeSize(first: { width: number; height: number }, maxHeight = 1080): { width: number; height: number } {
  const scale = Math.min(1, maxHeight / first.height, 1920 / first.width);
  const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
  return { width: even(first.width), height: even(first.height) };
}

export type SoundMode = 'replace' | 'mix';

export interface SoundOptions {
  mode: SoundMode;
  /** Repeat a short sound until the video ends. */
  loop: boolean;
  /** Volume of the added sound, 0 to 1. */
  volume: number;
  /** Volume of the video's own sound when mixing, 0 to 1. */
  original: number;
}

/** Start times (seconds) at which the added sound is placed so it covers the video: once, or repeated. */
export function soundStarts(videoSeconds: number, soundSeconds: number, loop: boolean): number[] {
  if (soundSeconds <= 0 || videoSeconds <= 0) return [];
  if (!loop) return [0];
  const starts: number[] = [];
  for (let t = 0; t < videoSeconds && starts.length < 10_000; t += soundSeconds) starts.push(t);
  return starts;
}

export const clampVolume = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1);

/** The recorder's file type: MP4 where the browser can write it (Safari, newer Chrome), else WebM. */
export function pickRecorderType(isSupported: (mime: string) => boolean): { mime: string; ext: 'mp4' | 'webm' } | null {
  const order: Array<{ mime: string; ext: 'mp4' | 'webm' }> = [
    { mime: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mime: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  return order.find((o) => isSupported(o.mime)) ?? null;
}

/** Image resolutions offered for PDF pages, in dots per inch (a PDF page is measured in 1/72 inch points). */
export const PDF_IMAGE_DPI = [72, 150, 300] as const;
export type PdfImageDpi = (typeof PDF_IMAGE_DPI)[number];
export type PdfImageFormat = 'png' | 'jpeg';

/**
 * The pixel size of one page at a resolution, scaled down if it would pass the pixel cap (a huge poster page at
 * 300 dpi would freeze a phone). `scale` is what to pass to the renderer.
 */
export function pageRenderSize(widthPt: number, heightPt: number, dpi: number, maxPixels: number = LIMITS.pdfImage.maxPixels): { width: number; height: number; scale: number; reduced: boolean } {
  let scale = dpi / 72;
  const pixels = widthPt * scale * heightPt * scale;
  const reduced = pixels > maxPixels;
  if (reduced) scale *= Math.sqrt(maxPixels / pixels);
  return { width: Math.max(1, Math.floor(widthPt * scale)), height: Math.max(1, Math.floor(heightPt * scale)), scale, reduced };
}

/** Pages to turn into images: every page, or a choice like "1-3, 5", capped. Returns 0-based indexes. */
export function checkPageCount(indexes: number[]): void {
  if (indexes.length > LIMITS.pdfImage.maxPages) {
    throw new ToolboxError('too-many', `That is ${indexes.length} pages. Turn at most ${LIMITS.pdfImage.maxPages} into images at a time: choose pages, like 1-50.`);
  }
}

/** "report.pdf", page 3 of 120 → "report-page-003.png": numbers padded so the files sort in page order. */
export function pageFileName(pdfName: string, page: number, total: number, ext: string): string {
  const base = pdfName.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]+/g, '-') || 'page';
  return `${base}-page-${String(page).padStart(String(total).length, '0')}.${ext}`;
}

