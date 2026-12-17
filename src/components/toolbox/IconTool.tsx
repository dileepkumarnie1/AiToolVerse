import { useState } from 'react';
import { ICON_SIZES, makeIcons } from '../../lib/toolbox/image';
import { ICON_HTML, packIco, webManifest } from '../../lib/toolbox/imageFiles';
import { CodeBlock, Downloads, DropZone, messageOf, Status, useSaved, type Phase } from './shared';

/**
 * Favicons and app icons from one image (D22): six PNG sizes, a favicon.ico
 * and a web app manifest, made in the browser. Nothing is uploaded.
 */
export default function IconTool() {
  const [file, setFile] = useState<File | null>(null);
  const [site, setSite] = useState('');
  const [manifest, setManifest] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const { saved, add, clear } = useSaved();
  const busy = phase === 'working';

  const run = async () => {
    if (!file) return;
    clear();
    setManifest('');
    setPhase('working');
    setMessage('Working…');
    try {
      const icons = await makeIcons(file);
      const small = await Promise.all(icons.filter((i) => i.size <= 48).map(async (i) => ({ size: i.size, png: new Uint8Array(await i.blob.arrayBuffer()) })));
      add(new Blob([packIco(small) as BlobPart], { type: 'image/x-icon' }), 'favicon.ico', '16, 32 and 48 pixels');
      for (const i of icons) add(i.blob, i.file, `${i.size} × ${i.size}`);
      const text = webManifest(site);
      add(new Blob([text], { type: 'application/manifest+json' }), 'site.webmanifest');
      setManifest(text);
      setPhase('done');
      setMessage(`${icons.length + 2} files are ready. Put them in the top folder of your site, then add the HTML below.`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const reset = () => {
    clear();
    setFile(null);
    setManifest('');
    setPhase('idle');
    setMessage('');
  };

  return (
    <div className="tb-tool">
      {!file && (
        <DropZone
          accept="image/jpeg,image/png,image/webp"
          disabled={busy}
          label="Choose a square logo"
          hint="PNG works best, at least 512 pixels wide"
          onFiles={(files) => {
            clear();
            setFile(files[0]);
            setPhase('idle');
            setMessage(`${files[0].name} is ready. A non-square image is cropped to its middle.`);
          }}
        />
      )}
      {file && (
        <label className="tb-field">
          <span className="text-sm">Site name, for the app manifest (optional)</span>
          <input className="input" maxLength={45} value={site} onChange={(e) => setSite(e.target.value)} placeholder="My site" />
        </label>
      )}
      <Status phase={phase} message={message} />
      {(file || saved.length > 0) && (
        <div className="tb-actions">
          <button type="button" className="btn-primary" onClick={run} disabled={busy || !file}>
            Make {ICON_SIZES.length + 2} icon files
          </button>
          <button type="button" className="btn-secondary" onClick={reset} disabled={busy}>
            Start over
          </button>
        </div>
      )}
      <Downloads saved={saved} />
      {manifest && <CodeBlock label="HTML for your page's head" text={ICON_HTML} />}
    </div>
  );
}
