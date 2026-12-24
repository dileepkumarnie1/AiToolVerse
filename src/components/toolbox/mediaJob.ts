/**
 * D22 batch 8: trim and convert sound, merge videos, add sound to a video. Only the pages that use it load it
 * (MediaTool.tsx). Mediabunny (MPL-2.0) reads and writes the files, the browser's own WebCodecs encoders
 * encode, and the Web Audio API resamples and mixes sound. Input is a local File, output a Blob: nothing is
 * uploaded.
 */
import {
  AudioBufferSink,
  AudioBufferSource,
  BufferTarget,
  CanvasSink,
  CanvasSource,
  Conversion,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
  Mp4OutputFormat,
  OggOutputFormat,
  Output,
  QUALITY_HIGH,
  WavOutputFormat,
  WebMOutputFormat,
  type InputAudioTrack,
  type OutputFormat,
} from 'mediabunny';
import { ToolboxError } from '../../lib/toolbox/errors';
import { AUDIO_FORMATS, clampVolume, soundStarts, type AudioFormat, type SoundOptions } from '../../lib/toolbox/media';
import { open, run, stopped, type VideoFormat } from './videoJob';

const RATE = 48_000;
const CHANNELS = 2;
const SOUND_BITRATE = 128_000;

function formatFor(ext: AudioFormat | VideoFormat): OutputFormat {
  if (ext === 'wav') return new WavOutputFormat();
  if (ext === 'ogg') return new OggOutputFormat();
  if (ext === 'webm') return new WebMOutputFormat();
  return new Mp4OutputFormat({ fastStart: 'in-memory' });
}

const NO_SOUND_ENCODER = 'This browser cannot write sound in that format. Try WAV, or a recent Chrome, Edge or Safari.';
const NO_VIDEO_ENCODER = 'This browser cannot encode video in that format. Try the other format, or a recent Chrome, Edge or Safari.';

/** Trim and/or convert a sound file (or the sound of a video). */
export async function convertAudio(
  file: File,
  o: { format: AudioFormat; trim?: { start: number; end: number }; onProgress?: (share: number) => void; signal?: AbortSignal },
): Promise<Blob> {
  const input = open(file);
  const output = new Output({ format: formatFor(o.format), target: new BufferTarget() });
  try {
    if (!(await input.getPrimaryAudioTrack())) throw new ToolboxError('unsupported', `"${file.name}" has no sound this browser can read.`);
    const conversion = await Conversion.init({
      input,
      output,
      tracks: 'primary',
      showWarnings: false,
      video: { discard: true },
      // M4A means AAC to the people who ask for it (Opus in an M4A plays in far fewer places), so AAC is required;
      // a browser without an AAC encoder gets a plain message instead of a file that may not play.
      audio: o.format === 'wav' ? {} : o.format === 'm4a' ? { codec: 'aac', bitrate: SOUND_BITRATE } : { bitrate: SOUND_BITRATE },
      ...(o.trim ? { trim: o.trim } : {}),
    });
    if (!conversion.isValid) {
      throw new ToolboxError('unsupported', o.format === 'm4a' ? 'This browser cannot write AAC sound for an M4A file. Choose Ogg or WAV, or use Chrome, Edge or Safari.' : NO_SOUND_ENCODER);
    }
    await run(conversion, o.onProgress, o.signal);
    const buffer = output.target.buffer;
    if (!buffer) throw new ToolboxError('unreadable', 'The sound could not be written.');
    return new Blob([buffer], { type: AUDIO_FORMATS[o.format].mime });
  } finally {
    input.dispose();
  }
}

/** A track's sound from 0 to `until` seconds as one AudioBuffer, at its own rate (Web Audio resamples later). */
async function decodeSound(track: InputAudioTrack, until: number, signal?: AbortSignal): Promise<AudioBuffer | null> {
  if (!(await track.canDecode())) throw new ToolboxError('unsupported', 'This browser cannot decode this sound. Try a recent Chrome, Edge or Safari.');
  const rate = track.sampleRate;
  const channels = Math.max(1, Math.min(track.numberOfChannels, 8));
  const length = Math.ceil(until * rate);
  if (length <= 0) return null;
  const out = new AudioBuffer({ length, numberOfChannels: channels, sampleRate: rate });
  for await (const { buffer, timestamp } of new AudioBufferSink(track).buffers(0, until)) {
    if (signal?.aborted) throw stopped();
    const at = Math.max(0, Math.round(timestamp * rate));
    if (at >= length) break;
    const fit = Math.min(buffer.length, length - at);
    for (let ch = 0; ch < channels; ch++) {
      out.getChannelData(ch).set(buffer.getChannelData(Math.min(ch, buffer.numberOfChannels - 1)).subarray(0, fit), at);
    }
  }
  return out;
}

/** Places sounds in a stereo 48 kHz buffer exactly `seconds` long: silence where nothing plays. */
async function mixdown(seconds: number, layers: Array<{ buffer: AudioBuffer; starts: number[]; volume: number }>): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(CHANNELS, Math.max(1, Math.ceil(seconds * RATE)), RATE);
  for (const layer of layers) {
    const gain = ctx.createGain();
    gain.gain.value = clampVolume(layer.volume);
    gain.connect(ctx.destination);
    for (const at of layer.starts) {
      const node = ctx.createBufferSource();
      node.buffer = layer.buffer;
      node.connect(gain);
      node.start(at);
    }
  }
  return ctx.startRendering();
}

async function soundCodec(format: OutputFormat) {
  const codec = await getFirstEncodableAudioCodec(format.getSupportedAudioCodecs(), { numberOfChannels: CHANNELS, sampleRate: RATE, bitrate: SOUND_BITRATE });
  if (!codec) throw new ToolboxError('unsupported', NO_SOUND_ENCODER);
  return codec;
}

function watch(output: Output, signal?: AbortSignal) {
  if (signal?.aborted) throw stopped();
  const stop = () => void output.cancel();
  signal?.addEventListener('abort', stop, { once: true });
  return () => signal?.removeEventListener('abort', stop);
}

export interface MergeOptions {
  format: VideoFormat;
  width: number;
  height: number;
  /** Each file's length, as probed, so the parts line up end to end. */
  durations: number[];
  onProgress?: (share: number) => void;
  signal?: AbortSignal;
}

/**
 * Joins videos end to end. Every picture is redrawn at one size (fitted with black bars, never stretched) and
 * re-encoded, so videos of different sizes and formats can be joined. Sound is resampled to 48 kHz stereo; a
 * video without sound gets silence for its length, so later parts stay in sync.
 */
export async function mergeVideos(files: File[], o: MergeOptions): Promise<Blob> {
  const format = formatFor(o.format);
  const videoCodec = await getFirstEncodableVideoCodec(format.getSupportedVideoCodecs(), { width: o.width, height: o.height, bitrate: QUALITY_HIGH });
  if (!videoCodec) throw new ToolboxError('unsupported', NO_VIDEO_ENCODER);
  const inputs = files.map(open);
  try {
    const anySound = (await Promise.all(inputs.map((i) => i.getPrimaryAudioTrack()))).some(Boolean);
    const output = new Output({ format, target: new BufferTarget() });
    const canvas = document.createElement('canvas');
    canvas.width = o.width;
    canvas.height = o.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new ToolboxError('unsupported', 'This browser cannot draw video frames.');
    const picture = new CanvasSource(canvas, { codec: videoCodec, bitrate: QUALITY_HIGH, keyFrameInterval: 2 });
    output.addVideoTrack(picture);
    const sound = anySound ? new AudioBufferSource({ codec: await soundCodec(format), bitrate: SOUND_BITRATE }) : null;
    if (sound) output.addAudioTrack(sound);
    const unwatch = watch(output, o.signal);
    const total = o.durations.reduce((t, d) => t + d, 0) || 1;
    try {
      await output.start();
      let offset = 0;
      for (let n = 0; n < inputs.length; n++) {
        const duration = o.durations[n];
        const track = await inputs[n].getPrimaryVideoTrack();
        if (!track) throw new ToolboxError('unsupported', `"${files[n].name}" has no picture.`);
        if (!(await track.canDecode())) throw new ToolboxError('unsupported', `This browser cannot decode "${files[n].name}". Try a recent Chrome, Edge or Safari.`);
        const audioTrack = sound ? await inputs[n].getPrimaryAudioTrack() : null;
        const own = audioTrack ? await decodeSound(audioTrack, duration, o.signal) : null;
        const mixed = sound ? await mixdown(duration, own ? [{ buffer: own, starts: [0], volume: 1 }] : []) : null;
        const frames = async () => {
          const sink = new CanvasSink(track, { width: o.width, height: o.height, fit: 'contain', poolSize: 2 });
          for await (const f of sink.canvases()) {
            if (o.signal?.aborted) throw stopped();
            if (f.timestamp >= duration) break;
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, o.width, o.height);
            ctx.drawImage(f.canvas, 0, 0);
            const at = Math.max(0, f.timestamp);
            await picture.add(offset + at, Math.min(f.duration, duration - at));
            o.onProgress?.((offset + at) / total);
          }
        };
        await Promise.all([frames(), mixed && sound ? sound.add(mixed) : Promise.resolve()]);
        offset += duration;
      }
      await output.finalize();
    } catch (e) {
      if (o.signal?.aborted) throw stopped();
      throw e;
    } finally {
      unwatch();
    }
    const buffer = output.target.buffer;
    if (!buffer) throw new ToolboxError('unreadable', 'The video could not be written.');
    return new Blob([buffer], { type: o.format === 'webm' ? 'video/webm' : 'video/mp4' });
  } finally {
    for (const i of inputs) i.dispose();
  }
}

/**
 * Adds a sound file to a video: replaces its sound or mixes with it. The picture is copied as it is (no
 * re-encoding, so no quality loss and it is quick); only the sound is encoded. VP8 and VP9 pictures are saved
 * as WebM, others as MP4.
 */
export async function addSoundToVideo(
  videoFile: File,
  soundFile: File,
  opts: SoundOptions & { duration: number; onProgress?: (share: number) => void; signal?: AbortSignal },
): Promise<{ blob: Blob; ext: VideoFormat }> {
  const video = open(videoFile);
  const audio = open(soundFile);
  try {
    const picture = await video.getPrimaryVideoTrack();
    if (!picture) throw new ToolboxError('unsupported', `"${videoFile.name}" has no picture.`);
    const added = await audio.getPrimaryAudioTrack();
    if (!added) throw new ToolboxError('unsupported', `"${soundFile.name}" has no sound this browser can read.`);
    const codec = picture.codec;
    if (!codec) throw new ToolboxError('unsupported', 'This video uses a format this browser cannot copy.');
    // VP8 and VP9 pictures stay in WebM, where every player expects them; others go in MP4 where it can hold them.
    let ext: VideoFormat = codec === 'vp8' || codec === 'vp9' ? 'webm' : 'mp4';
    let format = formatFor(ext);
    if (!format.getSupportedVideoCodecs().includes(codec)) {
      ext = ext === 'mp4' ? 'webm' : 'mp4';
      format = formatFor(ext);
      if (!format.getSupportedVideoCodecs().includes(codec)) throw new ToolboxError('unsupported', 'This video uses a format that cannot be copied. Convert it to MP4 first.');
    }
    const seconds = opts.duration;
    const soundLength = Math.min(await audio.computeDuration(), seconds);
    const layers: Array<{ buffer: AudioBuffer; starts: number[]; volume: number }> = [];
    const addedBuffer = await decodeSound(added, soundLength, opts.signal);
    if (addedBuffer) layers.push({ buffer: addedBuffer, starts: soundStarts(seconds, addedBuffer.duration, opts.loop), volume: opts.volume });
    if (opts.mode === 'mix') {
      const own = await video.getPrimaryAudioTrack();
      const ownBuffer = own ? await decodeSound(own, seconds, opts.signal) : null;
      if (ownBuffer) layers.push({ buffer: ownBuffer, starts: [0], volume: opts.original });
    }
    opts.onProgress?.(0.2);
    const mixed = await mixdown(seconds, layers);
    const output = new Output({ format, target: new BufferTarget() });
    const pictureOut = new EncodedVideoPacketSource(codec);
    output.addVideoTrack(pictureOut, { rotation: picture.rotation });
    const soundOut = new AudioBufferSource({ codec: await soundCodec(format), bitrate: SOUND_BITRATE });
    output.addAudioTrack(soundOut);
    const unwatch = watch(output, opts.signal);
    try {
      await output.start();
      const decoderConfig = await picture.getDecoderConfig();
      const copy = async () => {
        let first = true;
        for await (const packet of new EncodedPacketSink(picture).packets()) {
          if (opts.signal?.aborted) throw stopped();
          await pictureOut.add(packet, first && decoderConfig ? { decoderConfig } : undefined);
          first = false;
          opts.onProgress?.(0.2 + 0.8 * Math.min(1, packet.timestamp / (seconds || 1)));
        }
      };
      await Promise.all([copy(), soundOut.add(mixed)]);
      await output.finalize();
    } catch (e) {
      if (opts.signal?.aborted) throw stopped();
      throw e;
    } finally {
      unwatch();
    }
    const buffer = output.target.buffer;
    if (!buffer) throw new ToolboxError('unreadable', 'The video could not be written.');
    return { blob: new Blob([buffer], { type: ext === 'webm' ? 'video/webm' : 'video/mp4' }), ext };
  } finally {
    video.dispose();
    audio.dispose();
  }
}

/**
 * Rewrites a screen recording without re-encoding. MediaRecorder's WebM files have no length or seek index,
 * so players cannot skip through them; copying the packets into a new file adds both. Returns null when the
 * copy is not possible, and the original recording is kept.
 */
export async function tidyRecording(blob: Blob, ext: VideoFormat): Promise<Blob | null> {
  if (ext !== 'webm') return null;
  const input = open(new File([blob], 'recording.webm', { type: blob.type }));
  const output = new Output({ format: formatFor('webm'), target: new BufferTarget() });
  try {
    const conversion = await Conversion.init({ input, output, tracks: 'primary', showWarnings: false });
    if (!conversion.isValid) return null;
    await conversion.execute();
    const buffer = output.target.buffer;
    return buffer ? new Blob([buffer], { type: 'video/webm' }) : null;
  } catch {
    return null;
  } finally {
    input.dispose();
  }
}
