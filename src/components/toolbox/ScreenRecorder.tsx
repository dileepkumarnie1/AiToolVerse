import { useEffect, useRef, useState } from 'react';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { pickRecorderType } from '../../lib/toolbox/media';
import { clock } from '../../lib/toolbox/video';
import { Downloads, messageOf, Status, useSaved, type Phase } from './shared';
import * as mediaJob from './mediaJob';

/**
 * Screen recorder (D22 batch 8). The browser asks which screen, window or tab to share; MediaRecorder writes
 * the video in this tab and the file is saved to the device. Nothing is uploaded or streamed anywhere. The
 * microphone is never used (the site's Permissions-Policy turns it off); a tab's or the system's sound can be
 * included where the browser offers it.
 */
const canRecord = () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getDisplayMedia) && typeof MediaRecorder === 'function';

const NO_RECORDER = 'This browser cannot record the screen. Use Chrome, Edge, Firefox or Safari on a computer: phones and tablets do not allow it.';

export default function ScreenRecorder() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [withSound, setWithSound] = useState(true);
  const { saved, add, clear } = useSaved();
  const preview = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const release = () => {
    window.clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (preview.current) preview.current.srcObject = null;
    setRecording(false);
  };

  useEffect(() => release, []);

  const stop = () => {
    if (recorder.current && recorder.current.state !== 'inactive') recorder.current.stop();
    else release();
  };

  const start = async () => {
    clear();
    setMessage('');
    try {
      if (!canRecord()) throw new Error(NO_RECORDER);
      const type = pickRecorderType((m) => MediaRecorder.isTypeSupported(m));
      if (!type) throw new Error(NO_RECORDER);
      const media = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: withSound });
      stream.current = media;
      if (preview.current) {
        preview.current.srcObject = media;
        void preview.current.play().catch(() => undefined);
      }
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(media, { mimeType: type.mime, videoBitsPerSecond: 5_000_000 });
      recorder.current = rec;
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = async () => {
        release();
        const raw = new Blob(chunks, { type: type.mime.split(';')[0] });
        if (!raw.size) {
          setPhase('error');
          setMessage('Nothing was recorded.');
          return;
        }
        setPhase('working');
        setMessage('Finishing the file…');
        const tidy = await mediaJob.tidyRecording(raw, type.ext);
        const blob = tidy ?? raw;
        const d = new Date();
        const two = (n: number) => String(n).padStart(2, '0');
        const stamp = `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}`;
        add(blob, `screen-recording-${stamp}.${type.ext}`, `${type.ext.toUpperCase()}, ${formatBytes(blob.size)}`);
        setPhase('done');
        setMessage('Done. Save the recording below. It stays on this device until you save it.');
      };
      // Sharing can also be ended from the browser's own "Stop sharing" bar.
      media.getVideoTracks()[0]?.addEventListener('ended', stop, { once: true });
      rec.start(1000);
      setRecording(true);
      setPhase('working');
      const began = Date.now();
      setSeconds(0);
      timer.current = window.setInterval(() => {
        const s = Math.floor((Date.now() - began) / 1000);
        setSeconds(s);
        if (s >= LIMITS.media.recordMaxSeconds) stop();
      }, 500);
      setMessage(`Recording. It stops by itself after ${clock(LIMITS.media.recordMaxSeconds)}.`);
    } catch (e) {
      release();
      const name = e instanceof DOMException ? e.name : '';
      const denied = name === 'NotAllowedError' || name === 'AbortError';
      setPhase(denied ? 'idle' : 'error');
      setMessage(
        denied
          ? 'Sharing was cancelled, or the browser is not allowed to record the screen. Nothing was recorded.'
          : name === 'NotReadableError'
            ? 'The screen could not be captured. Close other apps that are recording or sharing the screen, then try again.'
            : name === 'NotSupportedError' || name === 'NotFoundError'
              ? NO_RECORDER
              : messageOf(e),
      );
    }
  };

  return (
    <div className="tb-tool">
      {!recording && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Before you start</legend>
          <label className="tb-choice">
            <input type="checkbox" checked={withSound} onChange={(e) => setWithSound(e.target.checked)} />
            Include the tab’s or computer’s sound, where the browser offers it
          </label>
          <p className="text-xs muted">Your browser then asks which screen, window or tab to share. The microphone is not recorded.</p>
        </fieldset>
      )}
      <div className="tb-actions">
        {recording ? (
          <button type="button" className="btn-primary" onClick={stop}>
            Stop recording ({clock(seconds)})
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={start} disabled={phase === 'working'}>
            Start recording
          </button>
        )}
      </div>
      <div className={recording ? 'tb-preview' : 'hidden'}>
        <video ref={preview} muted playsInline aria-label="What is being recorded" />
      </div>
      <Status phase={phase} message={message} />
      <Downloads saved={saved} />
    </div>
  );
}
