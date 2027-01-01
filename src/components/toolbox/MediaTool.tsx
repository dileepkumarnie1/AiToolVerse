import { useRef, useState } from 'react';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { AUDIO_FORMATS, checkAudio, checkAudioDuration, checkMerge, mergeSize, type AudioFormat, type SoundMode } from '../../lib/toolbox/media';
import { canEncodeHere, checkDuration, checkVideo, clock, NO_ENCODER, trimRange } from '../../lib/toolbox/video';
import { DropZone, Downloads, messageOf, move, moveTo, outName, RowControls, Status, useDragSort, useSaved, type Phase } from './shared';
import * as mediaJob from './mediaJob';
import * as videoJob from './videoJob';
import type { VideoFormat, VideoInfo } from './videoJob';

/**
 * D22 batch 8: trim sound, convert sound, merge videos and add sound to a video. The browser's own encoders
 * (WebCodecs) and Web Audio do the work through Mediabunny, which only these pages and the video pages load.
 * Nothing is uploaded.
 */
export type MediaMode = 'trim-audio' | 'convert-audio' | 'merge-videos' | 'add-audio-to-video';

const ACTION: Record<MediaMode, string> = {
  'trim-audio': 'Trim sound',
  'convert-audio': 'Convert sound',
  'merge-videos': 'Merge videos',
  'add-audio-to-video': 'Add sound',
};

const SOUND_ACCEPT = 'audio/*,.mp3,.m4a,.wav,.ogg,.oga,.opus,.flac,.aac,.mp4,.webm';
const VIDEO_ACCEPT = 'video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm,.mkv,.m4v';

interface Picked {
  file: File;
  info: VideoInfo;
}

const head = async (f: File) => new Uint8Array(await f.slice(0, 64).arrayBuffer());

export default function MediaTool({ mode }: { mode: MediaMode }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [items, setItems] = useState<Picked[]>([]);
  const [sound, setSound] = useState<Picked | null>(null);
  const [format, setFormat] = useState<AudioFormat>('m4a');
  const [videoFormat, setVideoFormat] = useState<VideoFormat>('mp4');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [soundMode, setSoundMode] = useState<SoundMode>('replace');
  const [loop, setLoop] = useState(true);
  const [volume, setVolume] = useState(100);
  const [original, setOriginal] = useState(60);
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';
  const job = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const isSound = mode === 'trim-audio' || mode === 'convert-audio';
  const sort = useDragSort((from, to) => setItems((list) => moveTo(list, from, to)));

  const fail = (id: number, e: unknown) => {
    if (id !== job.current) return;
    setPhase('error');
    setMessage(messageOf(e));
  };

  const reset = () => {
    job.current++;
    abort.current?.abort();
    clear();
    setItems([]);
    setSound(null);
    setPhase('idle');
    setMessage('');
  };

  const describe = (p: Picked) =>
    `${clock(p.info.duration)} long${p.info.width ? `, ${p.info.width} × ${p.info.height}` : ''}, ${formatBytes(p.file.size)}${p.info.hasAudio ? '' : ', no sound'}`;

  /** Reads and checks one file; `kind` says whether it must be a video or a sound. */
  const read = async (f: File, kind: 'video' | 'sound'): Promise<Picked> => {
    if (kind === 'video') checkVideo(f.name, f.size, await head(f));
    else checkAudio(f.name, f.size, await head(f));
    const info = await videoJob.probe(f);
    if (kind === 'sound' && !info.hasAudio) throw new Error(`"${f.name}" has no sound.`);
    if (kind === 'video' && !info.width) throw new Error(`"${f.name}" has no picture.`);
    return { file: f, info };
  };

  const chooseMain = async (files: File[]) => {
    const id = ++job.current;
    clear();
    try {
      if (typeof globalThis.AudioDecoder !== 'function' || !canEncodeHere()) throw new Error(NO_ENCODER);
      setPhase('working');
      setMessage('Reading…');
      if (mode === 'merge-videos') {
        const room = LIMITS.media.mergeMaxFiles - items.length;
        if (files.length > room) throw new Error(`Use at most ${LIMITS.media.mergeMaxFiles} videos at a time.`);
        const added: Picked[] = [];
        for (const f of files) added.push(await read(f, 'video'));
        if (id !== job.current) return;
        setItems((list) => [...list, ...added]);
        setPhase('idle');
        setMessage('');
        return;
      }
      const picked = await read(files[0], isSound ? 'sound' : 'video');
      if (id !== job.current) return;
      setItems([picked]);
      setPhase('idle');
      setMessage(`${describe(picked)}.`);
    } catch (e) {
      fail(id, e);
    }
  };

  const chooseSound = async ([f]: File[]) => {
    const id = ++job.current;
    clear();
    try {
      setPhase('working');
      setMessage('Reading the sound…');
      const picked = await read(f, 'sound');
      if (id !== job.current) return;
      setSound(picked);
      setPhase('idle');
      setMessage(`Sound: ${clock(picked.info.duration)} long, ${formatBytes(f.size)}.`);
    } catch (e) {
      fail(id, e);
    }
  };

  const run = async () => {
    const main = items[0];
    if (!main) return;
    const id = job.current;
    clear();
    setProgress(0);
    setPhase('working');
    setMessage('Working… Keep this tab open.');
    const onProgress = (share: number) => id === job.current && setProgress(Math.round(share * 100));
    abort.current?.abort();
    const controller = new AbortController();
    abort.current = controller;
    const signal = controller.signal;
    try {
      if (isSound) {
        const range = mode === 'trim-audio' ? trimRange(start, end, main.info.duration) : undefined;
        checkAudioDuration(range ? range.end - range.start : main.info.duration);
        const blob = await mediaJob.convertAudio(main.file, { format, ...(range ? { trim: range } : {}), onProgress, signal });
        if (id !== job.current) return;
        add(blob, outName(main.file.name, mode === 'trim-audio' ? '-trimmed' : '', format));
      } else if (mode === 'merge-videos') {
        checkMerge(items.map((p) => ({ name: p.file.name, duration: p.info.duration, width: p.info.width, height: p.info.height })));
        const size = mergeSize(main.info);
        const blob = await mediaJob.mergeVideos(
          items.map((p) => p.file),
          { format: videoFormat, ...size, durations: items.map((p) => p.info.duration), onProgress, signal },
        );
        if (id !== job.current) return;
        add(blob, outName(main.file.name, '-merged', videoFormat), `${items.length} videos, ${clock(items.reduce((t, p) => t + p.info.duration, 0))}, ${size.width} × ${size.height}`);
      } else {
        if (!sound) throw new Error('Choose a sound file too.');
        checkDuration(main.info.duration, LIMITS.media.mixMaxSeconds);
        const { blob, ext } = await mediaJob.addSoundToVideo(main.file, sound.file, {
          mode: soundMode,
          loop,
          volume: volume / 100,
          original: original / 100,
          duration: main.info.duration,
          onProgress,
          signal,
        });
        if (id !== job.current) return;
        add(blob, outName(main.file.name, '-with-sound', ext), ext === 'webm' ? 'WebM, like the video’s own picture' : undefined);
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
      fail(id, e);
    }
  };

  const main = items[0];
  const ready = mode === 'merge-videos' ? items.length >= 2 : mode === 'add-audio-to-video' ? Boolean(main && sound) : Boolean(main);
  const total = items.reduce((t, p) => t + p.info.duration, 0);

  return (
    <div className="tb-tool">
      {(mode !== 'merge-videos' || items.length < LIMITS.media.mergeMaxFiles) && (mode === 'merge-videos' || !main) && (
        <DropZone
          accept={isSound ? SOUND_ACCEPT : VIDEO_ACCEPT}
          multiple={mode === 'merge-videos'}
          disabled={busy}
          label={isSound ? 'Choose a sound file' : mode === 'merge-videos' ? (items.length ? 'Add more videos' : 'Choose videos') : 'Choose a video'}
          hint={
            isSound
              ? `MP3, M4A, WAV, Ogg, FLAC or AAC, up to ${formatBytes(LIMITS.media.audioMaxBytes)}, or drop it here`
              : mode === 'merge-videos'
                ? `MP4, MOV or WebM, up to ${LIMITS.media.mergeMaxFiles} videos and ${clock(LIMITS.media.mergeMaxSeconds)} in all, or drop them here`
                : `MP4, MOV or WebM, up to ${clock(LIMITS.media.mixMaxSeconds)} long, or drop it here`
          }
          onFiles={chooseMain}
        />
      )}

      {mode === 'merge-videos' && items.length > 0 && (
        <>
          <ol className="tb-list" aria-label="Videos, in merge order">
            {items.map((p, i) => (
              <li key={`${p.file.name}-${p.file.lastModified}-${i}`} className={`tb-row tb-sortable${sort.over === i ? ' is-over' : ''}`} {...sort.rowProps(i)}>
                <span className="tb-row-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="tb-row-main">
                  <span className="tb-row-name">{p.file.name}</span>
                  <span className="text-xs muted">{describe(p)}</span>
                </span>
                <RowControls
                  index={i}
                  count={items.length}
                  name={p.file.name}
                  onMove={(by) => setItems((list) => move(list, i, by))}
                  onRemove={() => setItems((list) => list.filter((_, j) => j !== i))}
                />
              </li>
            ))}
          </ol>
          <p className="text-xs muted">
            {clock(total)} in all. The result is {mergeSize(items[0].info).width} × {mergeSize(items[0].info).height}, the size of the first video: others are fitted with black bars.
          </p>
        </>
      )}

      {mode === 'add-audio-to-video' && main && (
        <>
          <p className="text-sm">
            Video: <strong>{main.file.name}</strong> <span className="muted">· {describe(main)}</span>
          </p>
          {sound ? (
            <p className="text-sm">
              Sound: <strong>{sound.file.name}</strong> <span className="muted">· {clock(sound.info.duration)} long</span>
            </p>
          ) : (
            <DropZone
              accept={SOUND_ACCEPT}
              disabled={busy}
              label="Choose the sound to add"
              hint="Music or a voice-over: MP3, M4A, WAV, Ogg, FLAC or AAC, or drop it here"
              onFiles={chooseSound}
            />
          )}
        </>
      )}

      {main && (
        <>
          {mode === 'trim-audio' && (
            <fieldset className="tb-options">
              <legend className="tb-legend">Keep this part</legend>
              <div className="tb-grid">
                <label className="tb-field">
                  <span className="text-sm">Start</span>
                  <input className="input" inputMode="decimal" placeholder="0:00" value={start} onChange={(e) => setStart(e.target.value)} disabled={busy} />
                </label>
                <label className="tb-field">
                  <span className="text-sm">End</span>
                  <input className="input" inputMode="decimal" placeholder={clock(main.info.duration)} value={end} onChange={(e) => setEnd(e.target.value)} disabled={busy} />
                </label>
              </div>
              <p className="text-xs muted">Minutes and seconds, like 1:05. The sound is {clock(main.info.duration)} long.</p>
            </fieldset>
          )}
          {isSound && (
            <fieldset className="tb-options">
              <legend className="tb-legend">Save as</legend>
              {(Object.keys(AUDIO_FORMATS) as AudioFormat[]).map((f) => (
                <label key={f} className="tb-choice">
                  <input type="radio" name="audio-format" checked={format === f} onChange={() => setFormat(f)} disabled={busy} />
                  {AUDIO_FORMATS[f].label}
                </label>
              ))}
            </fieldset>
          )}
          {mode === 'merge-videos' && (
            <fieldset className="tb-options">
              <legend className="tb-legend">Save as</legend>
              {(['mp4', 'webm'] as VideoFormat[]).map((f) => (
                <label key={f} className="tb-choice">
                  <input type="radio" name="video-format" checked={videoFormat === f} onChange={() => setVideoFormat(f)} disabled={busy} />
                  {f === 'mp4' ? 'MP4 (plays almost everywhere)' : 'WebM (for the web)'}
                </label>
              ))}
            </fieldset>
          )}
          {mode === 'add-audio-to-video' && sound && (
            <fieldset className="tb-options">
              <legend className="tb-legend">How to add it</legend>
              <label className="tb-choice">
                <input type="radio" name="sound-mode" checked={soundMode === 'replace'} onChange={() => setSoundMode('replace')} disabled={busy} />
                Replace the video’s sound
              </label>
              <label className="tb-choice">
                <input type="radio" name="sound-mode" checked={soundMode === 'mix'} onChange={() => setSoundMode('mix')} disabled={busy || !main.info.hasAudio} />
                Mix with the video’s sound{main.info.hasAudio ? '' : ' (this video has none)'}
              </label>
              <label className="tb-choice">
                <input type="checkbox" checked={loop} onChange={(e) => setLoop(e.target.checked)} disabled={busy} />
                Repeat the sound until the video ends
              </label>
              <div className="tb-grid">
                <label className="tb-field">
                  <span className="text-sm">Added sound volume: {volume}%</span>
                  <input type="range" className="tb-range" min={0} max={100} step={5} value={volume} onChange={(e) => setVolume(Number(e.target.value))} disabled={busy} />
                </label>
                {soundMode === 'mix' && (
                  <label className="tb-field">
                    <span className="text-sm">Video’s own sound: {original}%</span>
                    <input type="range" className="tb-range" min={0} max={100} step={5} value={original} onChange={(e) => setOriginal(Number(e.target.value))} disabled={busy} />
                  </label>
                )}
              </div>
              <p className="text-xs muted">The picture is copied as it is, so it keeps its quality. Longer sound is cut at the end of the video.</p>
            </fieldset>
          )}
          <div className="tb-actions">
            <button type="button" className="btn-primary" onClick={run} disabled={busy || !ready}>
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
          {mode === 'merge-videos' && items.length < 2 && <p className="text-xs muted">Add at least one more video.</p>}
        </>
      )}
      <Status phase={phase} message={message} value={busy && progress ? progress : undefined} max={100} />
      <Downloads saved={saved} />
    </div>
  );
}
