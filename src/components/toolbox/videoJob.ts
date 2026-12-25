/**
 * The video work for D24, in its own module so only the video pages load it (VideoTool.tsx). Mediabunny (MPL-2.0) reads and writes the files; the browser's own WebCodecs encoders do the
 * encoding. gifenc (MIT) writes GIFs. The file never leaves the device: input is a local File, output a Blob.
 */
import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  CanvasSink,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  WavOutputFormat,
  WebMOutputFormat,
} from 'mediabunny';
import * as gifencModule from 'gifenc';
// Mediabunny starts small helper workers (for example to split or merge a video's transparency). By default it
// builds them from blob: addresses, which the site's CSP refuses; its standalone worker file, served from this
// site, runs the same helpers within the CSP. The package does not export the file, hence the path.
import mediabunnyWorkerUrl from '../../../node_modules/mediabunny/dist/bundles/mediabunny.worker.js?url';
import { ToolboxError } from '../../lib/toolbox/errors';
import type { GifPlan } from '../../lib/toolbox/video';

export interface VideoInfo {
  duration: number;
  width: number;
  height: number;
  hasAudio: boolean;
  videoCodec: string | null;
  audioCodec: string | null;
}

(globalThis as Record<symbol, unknown>)[Symbol.for('mediabunny:workerUrl')] = mediabunnyWorkerUrl;

export const open = (file: File) => new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });

export async function probe(file: File): Promise<VideoInfo> {
  const input = open(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    const audio = await input.getPrimaryAudioTrack();
    if (!video && !audio) throw new ToolboxError('unreadable', `"${file.name}" has no video or sound this browser can read.`);
    return {
      duration: await input.computeDuration(),
      width: video?.displayWidth ?? 0,
      height: video?.displayHeight ?? 0,
      hasAudio: Boolean(audio),
      videoCodec: video?.codec ?? null,
      audioCodec: audio?.codec ?? null,
    };
  } catch (e) {
    if (e instanceof ToolboxError) throw e;
    throw new ToolboxError('unreadable', `"${file.name}" could not be read. It may be damaged, or use a format this browser cannot open.`);
  } finally {
    input.dispose();
  }
}

export type VideoFormat = 'mp4' | 'webm';

export interface ConvertOptions {
  format: VideoFormat;
  width?: number;
  height?: number;
  bitrate?: number;
  audioBitrate?: number;
  trim?: { start: number; end: number };
  onProgress?: (share: number) => void;
  /** Stops the job: the conversion is cancelled and the call throws a ToolboxError with code 'cancelled'. */
  signal?: AbortSignal;
}

export const stopped = () => new ToolboxError('cancelled', 'Stopped. Nothing was saved.');

/** Why a conversion cannot run, in plain words, from Mediabunny's discarded tracks. */
function cannot(conversion: Conversion): string {
  const reasons = conversion.discardedTracks.map((d) => d.reason);
  if (reasons.some((r) => /encod/i.test(r))) return 'This browser cannot encode that format. Try the other output format, or a recent Chrome, Edge or Safari.';
  if (reasons.some((r) => /decod/i.test(r))) return 'This browser cannot decode this video. Try a recent Chrome, Edge or Safari.';
  return 'This video could not be converted in this browser.';
}

export async function run(conversion: Conversion, onProgress?: (share: number) => void, signal?: AbortSignal) {
  if (!conversion.isValid) throw new ToolboxError('unsupported', cannot(conversion));
  if (signal?.aborted) throw stopped();
  if (onProgress) conversion.onProgress = (p) => onProgress(p);
  const stop = () => void conversion.cancel();
  signal?.addEventListener('abort', stop, { once: true });
  try {
    await conversion.execute();
  } catch (e) {
    if (signal?.aborted) throw stopped();
    throw e;
  } finally {
    signal?.removeEventListener('abort', stop);
  }
}

export async function convertVideo(file: File, o: ConvertOptions): Promise<Blob> {
  const input = open(file);
  const output = new Output({ format: o.format === 'webm' ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  try {
    const conversion = await Conversion.init({
      input,
      output,
      tracks: 'primary',
      showWarnings: false,
      video: {
        ...(o.width && o.height ? { width: o.width, height: o.height, fit: 'contain' as const } : {}),
        ...(o.bitrate ? { bitrate: o.bitrate } : {}),
      },
      audio: o.audioBitrate ? { bitrate: o.audioBitrate } : {},
      ...(o.trim ? { trim: o.trim } : {}),
    });
    await run(conversion, o.onProgress, o.signal);
    const buffer = output.target.buffer;
    if (!buffer) throw new ToolboxError('unreadable', 'The video could not be written.');
    return new Blob([buffer], { type: o.format === 'webm' ? 'video/webm' : 'video/mp4' });
  } finally {
    input.dispose();
  }
}

/**
 * The sound track on its own: an .m4a when the browser can write AAC (or the video's sound already is AAC), else a
 * .wav (no encoder needed). M4A always means AAC: without `codec: 'aac'` a browser with only an Opus encoder would put
 * Opus in an .m4a, which many players refuse.
 */
export async function extractAudio(file: File, onProgress?: (share: number) => void, signal?: AbortSignal): Promise<{ blob: Blob; ext: 'm4a' | 'wav' }> {
  for (const ext of ['m4a', 'wav'] as const) {
    const input = open(file);
    const output = new Output({ format: ext === 'm4a' ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WavOutputFormat(), target: new BufferTarget() });
    try {
      if (!(await input.getPrimaryAudioTrack())) throw new ToolboxError('unsupported', `"${file.name}" has no sound to extract.`);
      const conversion = await Conversion.init({ input, output, tracks: 'primary', showWarnings: false, video: { discard: true }, ...(ext === 'm4a' ? { audio: { codec: 'aac' } } : {}) });
      if (!conversion.isValid && ext === 'm4a') continue;
      await run(conversion, onProgress, signal);
      const buffer = output.target.buffer;
      if (!buffer) break;
      return { blob: new Blob([buffer], { type: ext === 'm4a' ? 'audio/mp4' : 'audio/wav' }), ext };
    } finally {
      input.dispose();
    }
  }
  throw new ToolboxError('unsupported', 'This browser cannot write the sound from this video.');
}

// gifenc ships CommonJS as its main entry and ES modules for bundlers: the static build (Node) sees its exports
// under `default`, the browser bundle sees them directly.
const gifenc = (('GIFEncoder' in gifencModule ? gifencModule : (gifencModule as unknown as { default: typeof gifencModule }).default) as typeof gifencModule);

export async function videoToGif(file: File, plan: GifPlan, onProgress?: (share: number) => void, signal?: AbortSignal): Promise<Blob> {
  const input = open(file);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new ToolboxError('unsupported', `"${file.name}" has no picture to turn into a GIF.`);
    if (!(await track.canDecode())) throw new ToolboxError('unsupported', 'This browser cannot decode this video. Try a recent Chrome, Edge or Safari.');
    const sink = new CanvasSink(track, { width: plan.width, height: plan.height, fit: 'fill' });
    const { applyPalette, GIFEncoder, quantize } = gifenc;
    const gif = GIFEncoder();
    let i = 0;
    for await (const frame of sink.canvasesAtTimestamps(plan.times)) {
      if (signal?.aborted) throw stopped();
      i++;
      if (!frame) continue;
      const ctx = frame.canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
      if (!ctx) throw new ToolboxError('unsupported', 'This browser cannot draw video frames.');
      const { data } = ctx.getImageData(0, 0, plan.width, plan.height);
      const palette = quantize(data, 256);
      gif.writeFrame(applyPalette(data, palette), plan.width, plan.height, { palette, delay: plan.delay, ...(i === 1 ? { repeat: 0 } : {}) });
      onProgress?.(i / plan.times.length);
    }
    gif.finish();
    return new Blob([gif.bytes() as BlobPart], { type: 'image/gif' });
  } finally {
    input.dispose();
  }
}
