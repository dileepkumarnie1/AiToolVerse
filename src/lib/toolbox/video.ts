import { ToolboxError } from './errors.ts';
import { formatBytes, LIMITS } from './limits.ts';
import { notA, sniff, type FileKind } from './sniff.ts';

/**
 * Video tools (D24): the plain rules the pages share. The work itself is done by the browser's own video
 * encoders (WebCodecs) through Mediabunny, which only the video pages load (components/toolbox/videoJob.ts).
 * Nothing is uploaded: the file is read from the visitor's device and the result is saved back to it.
 */
export const VIDEO_KINDS: FileKind[] = ['mp4', 'mov', 'webm'];

/** Checks size and type before anything is decoded. `head` is the first bytes of the file. */
export function checkVideo(name: string, size: number, head: Uint8Array): FileKind {
  if (size === 0) throw new ToolboxError('empty', `"${name}" is empty.`);
  if (size > LIMITS.video.maxFileBytes) {
    throw new ToolboxError('too-large', `"${name}" is ${formatBytes(size)}. The limit is ${formatBytes(LIMITS.video.maxFileBytes)}.`);
  }
  const kind = sniff(head);
  if (!VIDEO_KINDS.includes(kind)) throw new ToolboxError('wrong-type', notA(name, kind, 'an MP4, MOV or WebM video'));
  return kind;
}

export function checkDuration(seconds: number, max = LIMITS.video.maxSeconds): void {
  if (!Number.isFinite(seconds) || seconds <= 0) throw new ToolboxError('unreadable', 'This video has no length that can be read.');
  if (seconds > max) throw new ToolboxError('too-long', `This part is ${clock(seconds)} long. The limit is ${clock(max)}.`);
}

export type VideoQuality = 'small' | 'balanced' | 'sharp';

/** Compress presets: the tallest frame kept (never enlarged) and a target bitrate in bits per second. */
export const VIDEO_PRESETS: Record<VideoQuality, { label: string; maxHeight: number; bitrate: number; audioBitrate: number }> = {
  small: { label: 'Smallest file (480p)', maxHeight: 480, bitrate: 900_000, audioBitrate: 64_000 },
  balanced: { label: 'Balanced (720p)', maxHeight: 720, bitrate: 2_200_000, audioBitrate: 96_000 },
  sharp: { label: 'Sharp (1080p)', maxHeight: 1080, bitrate: 4_500_000, audioBitrate: 128_000 },
};

/** Output frame size for a preset: height capped, width kept in proportion and even (encoders need it). */
export function scaledSize(width: number, height: number, maxHeight: number): { width: number; height: number } {
  const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  if (height <= maxHeight) return { width: even(width), height: even(height) };
  return { width: even((width * maxHeight) / height), height: even(maxHeight) };
}

/** A rough size for a bitrate and length, to set expectations before encoding. */
export const estimateBytes = (seconds: number, videoBps: number, audioBps: number) => Math.round(((videoBps + audioBps) * seconds) / 8);

/** "1:05", "65", "1:02:03.5" or "0:07.25" to seconds. Throws a plain error for anything else. */
export function parseTime(text: string): number {
  const t = text.trim();
  if (!/^\d{1,3}(:\d{1,2}){0,2}(\.\d{1,3})?$/.test(t)) throw new ToolboxError('bad-range', `"${text}" is not a time. Use minutes and seconds, like 1:05.`);
  const parts = t.split(':').map(Number);
  if (parts.slice(1).some((n) => n >= 60)) throw new ToolboxError('bad-range', `"${text}" is not a time. Seconds and minutes go up to 59.`);
  return parts.reduce((acc, n) => acc * 60 + n, 0);
}

/** 65.5 to "1:05.5"; 3725 to "1:02:05". */
export function clock(seconds: number): string {
  const s = Math.max(0, seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = Math.round((s % 60) * 10) / 10;
  const sec = `${rest < 10 ? '0' : ''}${rest}`;
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}

/** Start and end of a trim, checked against the video's length. An empty end means "to the end". */
export function trimRange(startText: string, endText: string, duration: number): { start: number; end: number } {
  const start = startText.trim() ? parseTime(startText) : 0;
  const end = endText.trim() ? parseTime(endText) : duration;
  if (start >= duration) throw new ToolboxError('bad-range', `The start (${clock(start)}) is after the end of the video (${clock(duration)}).`);
  if (end <= start) throw new ToolboxError('bad-range', 'The end must come after the start.');
  return { start, end: Math.min(end, duration) };
}

export interface GifPlan {
  width: number;
  height: number;
  fps: number;
  /** Frame times in seconds, from the start of the source video. */
  times: number[];
  /** Delay per frame in milliseconds, as GIF stores it. */
  delay: number;
}

/** Frames to take for a GIF: a capped length, width and frame rate, so the file stays usable. */
export function planGif(start: number, end: number, width: number, height: number, fps: number, maxWidth: number): GifPlan {
  const length = end - start;
  if (length > LIMITS.video.gifMaxSeconds) throw new ToolboxError('too-long', `A GIF can be up to ${LIMITS.video.gifMaxSeconds} seconds. Pick a shorter part.`);
  const rate = Math.min(Math.max(1, Math.round(fps)), LIMITS.video.gifMaxFps);
  const w = Math.min(width, maxWidth, LIMITS.video.gifMaxWidth);
  const h = Math.max(1, Math.round((height * w) / width));
  const count = Math.max(1, Math.floor(length * rate));
  const times = Array.from({ length: count }, (_, i) => Math.round((start + i / rate) * 1000) / 1000);
  return { width: Math.round(w), height: h, fps: rate, times, delay: Math.round(1000 / rate) };
}

/** True when this browser can encode video itself (WebCodecs). Older browsers get a plain message. */
export const canEncodeHere = () => typeof globalThis.VideoEncoder === 'function' && typeof globalThis.VideoDecoder === 'function';
export const NO_ENCODER =
  'This browser cannot encode video itself. Use a recent Chrome, Edge, Safari or Firefox, on a computer or phone.';
