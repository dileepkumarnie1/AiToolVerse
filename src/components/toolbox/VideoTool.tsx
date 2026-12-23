import { useRef, useState } from 'react';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import {
  canEncodeHere,
  checkDuration,
  checkVideo,
  clock,
  estimateBytes,
  NO_ENCODER,
  planGif,
  scaledSize,
  trimRange,
  VIDEO_PRESETS,
  type VideoQuality,
} from '../../lib/toolbox/video';
import { DropZone, Downloads, messageOf, outName, Status, useSaved, type Phase } from './shared';
import * as videoJob from './videoJob';
import type { VideoFormat, VideoInfo } from './videoJob';

/**
 * Video tools (D24): compress, convert, trim, video to GIF and extract audio. The browser's own encoders
 * (WebCodecs) do the work through Mediabunny, which only the video pages load. Nothing is uploaded.
 */
export type VideoMode = 'compress-video' | 'convert-video' | 'trim-video' | 'video-to-gif' | 'extract-audio';


const ACTION: Record<VideoMode, string> = {
  'compress-video': 'Compress video',
  'convert-video': 'Convert video',
  'trim-video': 'Trim video',
  'video-to-gif': 'Make GIF',
  'extract-audio': 'Extract sound',
};

export default function VideoTool({ mode }: { mode: VideoMode }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [quality, setQuality] = useState<VideoQuality>('balanced');
  const [format, setFormat] = useState<VideoFormat>(mode === 'convert-video' ? 'webm' : 'mp4');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [fps, setFps] = useState(10);
  const [gifWidth, setGifWidth] = useState(360);
  const [gifUrl, setGifUrl] = useState('');
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';
  const job = useRef(0);
  const abort = useRef<AbortController | null>(null);

  const reset = () => {
    job.current++;
    clear();
    setFile(null);
    setInfo(null);
    setGifUrl('');
    setPhase('idle');
    setMessage('');
  };

  const choose = async ([f]: File[]) => {
    reset();
    const id = job.current;
    try {
      checkVideo(f.name, f.size, new Uint8Array(await f.slice(0, 64).arrayBuffer()));
      if (mode === 'video-to-gif' ? typeof globalThis.VideoDecoder !== 'function' : !canEncodeHere()) throw new Error(NO_ENCODER);
      setPhase('working');
      setMessage('Reading the video…');
      const found = await videoJob.probe(f);
      if (id !== job.current) return;
      setFile(f);
      setInfo(found);
      setPhase('idle');
      setMessage(`${clock(found.duration)} long${found.width ? `, ${found.width} × ${found.height}` : ''}, ${formatBytes(f.size)}${found.hasAudio ? '' : ', no sound'}.`);
    } catch (e) {
      if (id !== job.current) return;
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const run = async () => {
    if (!file || !info) return;
    const id = job.current;
    clear();
    setGifUrl('');
    setProgress(0);
    setPhase('working');
    setMessage('Working… Keep this tab open.');
    const onProgress = (share: number) => id === job.current && setProgress(Math.round(share * 100));
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    const signal = controller.signal;
    try {
      const v = videoJob;
      if (mode === 'extract-audio') {
        checkDuration(info.duration);
        const { blob, ext } = await v.extractAudio(file, onProgress, signal);
        if (id !== job.current) return;
        add(blob, outName(file.name, '', ext), ext === 'wav' ? 'WAV: this browser cannot write M4A' : undefined);
      } else if (mode === 'video-to-gif') {
        const range = trimRange(start, end || clock(Math.min(info.duration, 5)), info.duration);
        const plan = planGif(range.start, range.end, info.width, info.height, fps, gifWidth);
        const blob = await v.videoToGif(file, plan, onProgress, signal);
        if (id !== job.current) return;
        setGifUrl(add(blob, outName(file.name, '', 'gif'), `${plan.times.length} frames, ${plan.width} × ${plan.height}`));
      } else {
        const range = mode === 'trim-video' ? trimRange(start, end, info.duration) : undefined;
        checkDuration(range ? range.end - range.start : info.duration);
        const preset = mode === 'compress-video' ? VIDEO_PRESETS[quality] : undefined;
        const size = preset && info.width ? scaledSize(info.width, info.height, preset.maxHeight) : undefined;
        const blob = await v.convertVideo(file, {
          format,
          ...(size ?? {}),
          ...(preset ? { bitrate: preset.bitrate, audioBitrate: preset.audioBitrate } : {}),
          ...(range ? { trim: range } : {}),
          onProgress,
          signal,
        });
        if (id !== job.current) return;
        const suffix = mode === 'compress-video' ? '-small' : mode === 'trim-video' ? '-trimmed' : '';
        add(blob, outName(file.name, suffix, format), mode === 'compress-video' ? `was ${formatBytes(file.size)}` : undefined);
        if (mode === 'compress-video' && blob.size >= file.size) {
          setPhase('done');
          setMessage('The new copy is not smaller: this video is already well compressed. Try "Smallest file", or keep the original.');
          return;
        }
      }
      setPhase('done');
      setMessage('Done. Save the file below.');
    } catch (e) {
      if (id !== job.current) return;
      if (signal.aborted) {
        setPhase('idle');
        setMessage('Stopped. Nothing was saved.');
        return;
      }
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const estimate =
    mode === 'compress-video' && info ? estimateBytes(info.duration, VIDEO_PRESETS[quality].bitrate, info.hasAudio ? VIDEO_PRESETS[quality].audioBitrate : 0) : 0;

  return (
    <div className="tb-tool">
      <DropZone
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.mkv,.m4v"
        disabled={busy}
        label="Choose a video"
        hint={`MP4, MOV or WebM, up to ${formatBytes(LIMITS.video.maxFileBytes)}, or drop it here`}
        onFiles={choose}
      />
      {info && file && (
        <>
          {mode === 'compress-video' && (
            <fieldset className="tb-options">
              <legend className="tb-legend">Size</legend>
              {(Object.keys(VIDEO_PRESETS) as VideoQuality[]).map((q) => (
                <label key={q} className="tb-choice">
                  <input type="radio" name="quality" checked={quality === q} onChange={() => setQuality(q)} disabled={busy} />
                  {VIDEO_PRESETS[q].label}
                </label>
              ))}
              {estimate > 0 && <p className="text-xs muted">About {formatBytes(estimate)}, depending on the video.</p>}
            </fieldset>
          )}
          {(mode === 'convert-video' || mode === 'compress-video' || mode === 'trim-video') && (
            <fieldset className="tb-options">
              <legend className="tb-legend">Save as</legend>
              {(['mp4', 'webm'] as VideoFormat[]).map((f) => (
                <label key={f} className="tb-choice">
                  <input type="radio" name="format" checked={format === f} onChange={() => setFormat(f)} disabled={busy} />
                  {f === 'mp4' ? 'MP4 (plays almost everywhere)' : 'WebM (for the web)'}
                </label>
              ))}
            </fieldset>
          )}
          {(mode === 'trim-video' || mode === 'video-to-gif') && (
            <fieldset className="tb-options">
              <legend className="tb-legend">{mode === 'trim-video' ? 'Keep this part' : `Part to use (up to ${LIMITS.video.gifMaxSeconds} seconds)`}</legend>
              <div className="tb-grid">
                <label className="tb-field">
                  <span className="text-sm">Start</span>
                  <input className="input" inputMode="decimal" placeholder="0:00" value={start} onChange={(e) => setStart(e.target.value)} disabled={busy} />
                </label>
                <label className="tb-field">
                  <span className="text-sm">End</span>
                  <input
                    className="input"
                    inputMode="decimal"
                    placeholder={mode === 'trim-video' ? clock(info.duration) : clock(Math.min(info.duration, 5))}
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    disabled={busy}
                  />
                </label>
              </div>
              <p className="text-xs muted">Minutes and seconds, like 1:05. The video is {clock(info.duration)} long.</p>
            </fieldset>
          )}
          {mode === 'video-to-gif' && (
            <fieldset className="tb-options">
              <legend className="tb-legend">GIF size</legend>
              <div className="tb-grid">
                <label className="tb-field">
                  <span className="text-sm">Width</span>
                  <select className="input" value={gifWidth} onChange={(e) => setGifWidth(Number(e.target.value))} disabled={busy}>
                    {[240, 360, 480].map((w) => (
                      <option key={w} value={w}>
                        {w} px
                      </option>
                    ))}
                  </select>
                </label>
                <label className="tb-field">
                  <span className="text-sm">Frames per second</span>
                  <select className="input" value={fps} onChange={(e) => setFps(Number(e.target.value))} disabled={busy}>
                    {[5, 8, 10, 12, 15].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>
          )}
          <div className="tb-actions">
            <button type="button" className="btn-primary" onClick={run} disabled={busy}>
              {ACTION[mode]}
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
      {gifUrl && (
        <div className="tb-preview">
          <img src={gifUrl} alt="The GIF you made" />
        </div>
      )}
      <Downloads saved={saved} />
    </div>
  );
}
