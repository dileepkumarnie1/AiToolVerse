import jsQR from 'jsqr';
import { useState } from 'react';
import { checkImage } from '../../lib/toolbox/image';
import { readQrPayload, type QrPayload } from '../../lib/toolbox/utility';
import { CodeBlock, DropZone, messageOf, Status, type Phase } from './shared';

/**
 * Reads a QR code from a picture (D22 batch 7) with jsQR (Apache-2.0), in this tab. Nothing is opened for you:
 * a link is shown with its site name first, so a look-alike address stands out before anyone taps it.
 */
const SIDES = [1200, 2400];

async function scan(file: File): Promise<string | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new Error(`"${file.name}" could not be opened. It may be damaged.`);
  }
  try {
    const longest = Math.max(bitmap.width, bitmap.height);
    for (const side of SIDES) {
      const scale = Math.min(1, side / longest);
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('This browser cannot read images.');
      ctx.drawImage(bitmap, 0, 0, w, h);
      const found = jsQR(ctx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'attemptBoth' });
      if (found) return found.data;
      if (scale === 1) break;
    }
    return null;
  } finally {
    bitmap.close();
  }
}

const KIND: Record<QrPayload['kind'], string> = {
  link: 'A web link',
  wifi: 'Wi-Fi details',
  email: 'An email address',
  phone: 'A phone number',
  sms: 'A text message',
  contact: 'A contact card',
  text: 'Text',
};

export default function QrScan() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [payload, setPayload] = useState<QrPayload | null>(null);

  const run = async (files: File[]) => {
    setPayload(null);
    try {
      await checkImage(files[0]);
      setPhase('working');
      setMessage('Looking for a QR code…');
      const text = await scan(files[0]);
      if (text === null) {
        setPhase('error');
        setMessage('No QR code was found. Use a sharp picture with the whole code in view, or crop the picture to the code.');
        return;
      }
      setPayload(readQrPayload(text));
      setPhase('done');
      setMessage('');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <DropZone accept="image/jpeg,image/png,image/webp" label="Choose a picture of a QR code" hint="A photo or a screenshot: JPEG, PNG or WebP. It stays on your device." onFiles={run} />
      <Status phase={phase} message={message} />

      {payload && (
        <div className="tb-options" aria-live="polite">
          <p className="tb-legend">{KIND[payload.kind]}</p>
          {payload.kind === 'link' && payload.url && (
            <>
              <p>
                Goes to <strong className="tb-host">{payload.host}</strong>
              </p>
              <p className="note" role="note">
                Check the site name before you open it. A code can point to a fake site that looks like a real one.
              </p>
              <CodeBlock label="Full address" text={payload.url} wrap />
              <div className="tb-actions">
                <a className="btn-secondary" href={payload.url} target="_blank" rel="noopener noreferrer nofollow">
                  Open {payload.host}
                </a>
              </div>
            </>
          )}
          {payload.kind === 'wifi' && payload.wifi && (
            <>
              <dl className="tb-color-list">
                <div className="tb-color-row">
                  <dt className="text-xs muted">Network</dt>
                  <dd className="tb-code">{payload.wifi.ssid || '(no name)'}</dd>
                </div>
                <div className="tb-color-row">
                  <dt className="text-xs muted">Security</dt>
                  <dd>{payload.wifi.security === 'nopass' || payload.wifi.security === 'none' ? 'None (open network)' : payload.wifi.security}</dd>
                </div>
                {payload.wifi.hidden && (
                  <div className="tb-color-row">
                    <dt className="text-xs muted">Hidden</dt>
                    <dd>Yes: type the name to join</dd>
                  </div>
                )}
              </dl>
              {payload.wifi.password && <CodeBlock label="Password" text={payload.wifi.password} wrap />}
            </>
          )}
          {payload.kind !== 'link' && payload.kind !== 'wifi' && <CodeBlock label="What the code holds" text={payload.text} wrap />}
          {payload.kind === 'link' && <p className="text-xs muted">Nothing was opened: you decide.</p>}
        </div>
      )}
    </div>
  );
}
