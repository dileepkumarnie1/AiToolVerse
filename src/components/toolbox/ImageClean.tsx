import { useState } from 'react';
import { stripImageMetadata } from '../../lib/toolbox/imageFiles';
import { checkFiles, formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { sniff } from '../../lib/toolbox/sniff';
import { DropZone, messageOf, outName, readBytes, Status, useSaved, type Phase } from './shared';

/**
 * Removes camera, location and editing data from images without redrawing
 * them (D22): the picture stays exactly the same. Nothing is uploaded.
 */
interface Done {
  name: string;
  url: string;
  before: number;
  after: number;
  removed: string[];
}

const EXT: Record<string, string> = { jpeg: 'jpg', png: 'png', webp: 'webp' };

export default function ImageClean() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState<Done[]>([]);
  const { add, clear } = useSaved();
  const busy = phase === 'working';

  const run = async (files: File[]) => {
    clear();
    setDone([]);
    const list = files.slice(0, LIMITS.image.maxFiles);
    try {
      checkFiles(list.map((f) => ({ name: f.name, size: f.size })), 'image');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
      return;
    }
    setPhase('working');
    setMessage('Working…');
    const results: Done[] = [];
    const problems: string[] = [];
    for (const f of list) {
      try {
        const { bytes, removed } = stripImageMetadata({ name: f.name, bytes: await readBytes(f) });
        const kind = sniff(bytes);
        const name = outName(f.name, '-clean', EXT[kind]);
        const url = add(new Blob([bytes as BlobPart], { type: `image/${kind}` }), name);
        results.push({ name, url, before: f.size, after: bytes.length, removed });
      } catch (e) {
        problems.push(messageOf(e));
      }
    }
    setDone(results);
    const found = results.filter((r) => r.removed.length).length;
    setPhase(problems.length ? 'error' : 'done');
    setMessage(
      [
        results.length ? `${results.length} ${results.length === 1 ? 'image is' : 'images are'} ready. ${found ? `Hidden data was found in ${found}.` : 'No hidden data was found.'}` : '',
        files.length > LIMITS.image.maxFiles ? `Only the first ${LIMITS.image.maxFiles} images were cleaned.` : '',
        ...problems,
      ]
        .filter(Boolean)
        .join(' '),
    );
  };

  return (
    <div className="tb-tool">
      <DropZone accept="image/jpeg,image/png,image/webp" multiple disabled={busy} label="Choose images" hint="JPEG, PNG or WebP, or drop them here" onFiles={run} />
      <Status phase={phase} message={message} />
      {done.length > 0 && (
        <ul className="tb-list">
          {done.map((d) => (
            <li key={d.url} className="tb-row">
              <span className="tb-row-main">
                <span className="tb-row-name">{d.name}</span>
                <span className="text-xs muted">
                  {formatBytes(d.before)} → {formatBytes(d.after)}
                </span>
                {d.removed.length > 0 ? (
                  <ul className="tb-removed muted" aria-label={`Removed from ${d.name}`}>
                    {d.removed.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs muted">Nothing hidden was found.</span>
                )}
              </span>
              <a className="btn-secondary" href={d.url} download={d.name}>
                Download
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
