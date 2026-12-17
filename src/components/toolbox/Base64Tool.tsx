import { useState } from 'react';
import { BASE64_MAX_BYTES, toDataUri } from '../../lib/toolbox/imageFiles';
import { formatBytes } from '../../lib/toolbox/limits';
import { CodeBlock, DropZone, messageOf, readBytes, Status, type Phase } from './shared';

/** An image as a Base64 data URI, with ready HTML and CSS (D22). Nothing is uploaded. */
export default function Base64Tool() {
  const [uri, setUri] = useState('');
  const [name, setName] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = async (files: File[]) => {
    const f = files[0];
    setUri('');
    if (f.size > BASE64_MAX_BYTES) {
      setPhase('error');
      setMessage(`"${f.name}" is ${formatBytes(f.size)}. The limit is ${formatBytes(BASE64_MAX_BYTES)}: larger images load faster as normal files.`);
      return;
    }
    try {
      const out = toDataUri({ name: f.name, bytes: await readBytes(f) });
      setUri(out.uri);
      setName(f.name);
      setPhase('done');
      setMessage(`${f.name}: ${formatBytes(f.size)} becomes ${formatBytes(out.uri.length)} of text, about a third larger.`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const alt = name.replace(/\.[^.]+$/, '').replace(/["<>&]/g, '');
  return (
    <div className="tb-tool">
      <DropZone accept="image/jpeg,image/png,image/webp,image/gif" label={uri ? 'Choose another image' : 'Choose an image'} hint="JPEG, PNG, WebP or GIF, or drop it here" onFiles={run} />
      <Status phase={phase} message={message} />
      {uri && (
        <>
          <CodeBlock label="Data URI" text={uri} file={`${alt || 'image'}-base64.txt`} wrap />
          <CodeBlock label="HTML" text={`<img src="${uri}" alt="${alt}">`} wrap />
          <CodeBlock label="CSS" text={`background-image: url("${uri}");`} wrap />
        </>
      )}
    </div>
  );
}
