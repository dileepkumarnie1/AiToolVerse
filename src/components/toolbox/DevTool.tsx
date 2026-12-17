import { useState } from 'react';
import {
  decodeBase64,
  decodeJwt,
  decodeUrl,
  encodeBase64,
  encodeUrl,
  HASHES,
  hashBytes,
  hashText,
  makeUuids,
  readTime,
  relativeTime,
  type DecodedJwt,
  type HashName,
  type TimeReading,
  type UuidVersion,
} from '../../lib/toolbox/dev';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { CodeBlock, DropZone, messageOf, readBytes, Status, TextInput, type Phase } from './shared';

/**
 * Base64, URL encoding, UUIDs, hashes, a JWT decoder and Unix time
 * (D22 batch 5). Everything runs in this tab with the browser's own crypto.
 */
type Mode = 'base64-encode-decode' | 'url-encode-decode' | 'uuid-generator' | 'hash-generator' | 'jwt-decoder' | 'timestamp-converter';
const ACCEPT = '.txt,.json,.csv,.md,text/plain';

function Direction({ value, onChange, a, b }: { value: boolean; onChange: (v: boolean) => void; a: string; b: string }) {
  return (
    <>
      <label className="tb-choice">
        <input type="radio" name="direction" checked={value} onChange={() => onChange(true)} />
        {a}
      </label>
      <label className="tb-choice">
        <input type="radio" name="direction" checked={!value} onChange={() => onChange(false)} />
        {b}
      </label>
    </>
  );
}

export default function DevTool({ mode }: { mode: Mode }) {
  const [text, setText] = useState('');
  const [encode, setEncode] = useState(true);
  const [urlSafe, setUrlSafe] = useState(false);
  const [full, setFull] = useState(false);
  const [plus, setPlus] = useState(false);
  const [count, setCount] = useState(5);
  const [version, setVersion] = useState<UuidVersion>('v4');
  const [upper, setUpper] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [algos, setAlgos] = useState<HashName[]>(['SHA-256']);
  const [output, setOutput] = useState('');
  const [hashes, setHashes] = useState<{ name: HashName; hex: string; base64: string }[] | null>(null);
  const [jwt, setJwt] = useState<DecodedJwt | null>(null);
  const [time, setTime] = useState<TimeReading | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const reset = () => {
    setOutput('');
    setHashes(null);
    setJwt(null);
    setTime(null);
  };
  const ok = (msg: string) => {
    setPhase('done');
    setMessage(msg);
  };
  const fail = (e: unknown) => {
    setPhase('error');
    setMessage(messageOf(e));
  };

  const run = async (input = text) => {
    reset();
    try {
      if (mode === 'base64-encode-decode') {
        if (encode) {
          setOutput(encodeBase64(input, { urlSafe }));
          ok('Encoded as UTF-8 text.');
        } else {
          const r = decodeBase64(input);
          setOutput(r.text);
          ok(`Decoded ${r.bytes.toLocaleString('en')} bytes.`);
        }
      } else if (mode === 'url-encode-decode') {
        setOutput(encode ? encodeUrl(input, full ? 'full' : 'component') : decodeUrl(input, { plusAsSpace: plus }));
        ok(encode ? 'Encoded.' : 'Decoded.');
      } else if (mode === 'uuid-generator') {
        setOutput(makeUuids(count, version, { upper, noHyphens }).join('\n') + '\n');
        ok(`Made ${count} ${version} ${count === 1 ? 'UUID' : 'UUIDs'}.`);
      } else if (mode === 'hash-generator') {
        if (algos.length === 0) throw new Error('none');
        setPhase('working');
        setMessage('Hashing…');
        setHashes(await hashText(input, algos));
        ok('Hashed the text as UTF-8.');
      } else if (mode === 'jwt-decoder') {
        const d = decodeJwt(input);
        setJwt(d);
        ok(`Decoded. The ${d.algorithm} signature was not checked.`);
      } else {
        setTime(readTime(input));
        ok('Converted.');
      }
    } catch (e) {
      if (mode === 'hash-generator' && algos.length === 0) {
        setPhase('error');
        setMessage('Pick at least one hash.');
      } else fail(e);
    }
  };

  const hashFile = async (f: File) => {
    reset();
    if (f.size > LIMITS.dev.maxHashBytes) {
      setPhase('error');
      setMessage(`"${f.name}" is ${formatBytes(f.size)}. The limit is ${formatBytes(LIMITS.dev.maxHashBytes)}.`);
      return;
    }
    try {
      setPhase('working');
      setMessage(`Hashing ${f.name}…`);
      setHashes(await hashBytes(await readBytes(f), algos.length ? algos : ['SHA-256']));
      ok(`Hashed ${f.name} (${formatBytes(f.size)}).`);
    } catch (e) {
      fail(e);
    }
  };

  const label = {
    'base64-encode-decode': encode ? 'Text' : 'Base64',
    'url-encode-decode': encode ? 'Text or URL' : 'Encoded URL',
    'uuid-generator': '',
    'hash-generator': 'Text',
    'jwt-decoder': 'JWT',
    'timestamp-converter': '',
  }[mode];
  const action = {
    'base64-encode-decode': encode ? 'Encode' : 'Decode',
    'url-encode-decode': encode ? 'Encode' : 'Decode',
    'uuid-generator': 'Make UUIDs',
    'hash-generator': 'Hash text',
    'jwt-decoder': 'Decode JWT',
    'timestamp-converter': 'Convert',
  }[mode];
  const needsText = mode !== 'uuid-generator';
  const local = (ms: number) => new Date(ms).toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'long' });

  return (
    <div className="tb-tool">
      {(mode === 'base64-encode-decode' || mode === 'url-encode-decode') && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Direction</legend>
          <Direction value={encode} onChange={setEncode} a="Encode" b="Decode" />
        </fieldset>
      )}

      {mode === 'jwt-decoder' && (
        <p className="note" role="note">
          This only reads the token. It does not check the signature, so it cannot tell you the token is genuine. Paste test tokens, not live ones you would not share.
        </p>
      )}

      {mode === 'timestamp-converter' ? (
        <div className="tb-actions">
          <label className="tb-field tb-grow">
            <span className="text-sm font-semibold text-(--text-strong)">Unix time or date</span>
            <input className="input tb-code" value={text} onChange={(e) => setText(e.target.value)} placeholder="1766000000 or 2026-12-17T10:30:00Z" spellCheck={false} />
          </label>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              const now = String(Math.floor(Date.now() / 1000));
              setText(now);
              run(now);
            }}
          >
            Now
          </button>
        </div>
      ) : (
        needsText && <TextInput id="dev-in" label={label} value={text} onChange={setText} accept={ACCEPT} placeholder={mode === 'jwt-decoder' ? 'eyJhbGciOi…' : ''} short={mode !== 'base64-encode-decode'} />
      )}

      {mode === 'hash-generator' && <DropZone accept="" label="Or hash a file" hint={`Any file up to ${formatBytes(LIMITS.dev.maxHashBytes)}. It is read here, never uploaded.`} onFiles={(f) => hashFile(f[0])} />}

      {(mode === 'base64-encode-decode' || mode === 'url-encode-decode' || mode === 'uuid-generator' || mode === 'hash-generator') && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Settings</legend>
          {mode === 'base64-encode-decode' && encode && (
            <label className="tb-choice">
              <input type="checkbox" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />
              URL-safe (- and _ instead of + and /, no = at the end)
            </label>
          )}
          {mode === 'base64-encode-decode' && !encode && <p className="text-xs muted">Standard and URL-safe Base64 both work, with or without = at the end.</p>}
          {mode === 'url-encode-decode' &&
            (encode ? (
              <label className="tb-choice">
                <input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} />
                A whole URL (keep : / ? &amp; = and #)
              </label>
            ) : (
              <label className="tb-choice">
                <input type="checkbox" checked={plus} onChange={(e) => setPlus(e.target.checked)} />
                Read + as a space (as web forms send it)
              </label>
            ))}
          {mode === 'uuid-generator' && (
            <>
              <label className="tb-field">
                <span className="text-sm">How many</span>
                <input className="input" type="number" min={1} max={LIMITS.dev.maxUuids} value={count} onChange={(e) => setCount(Math.max(1, Math.min(LIMITS.dev.maxUuids, Number(e.target.value) || 1)))} />
              </label>
              <label className="tb-choice">
                <input type="radio" name="version" checked={version === 'v4'} onChange={() => setVersion('v4')} />
                Version 4 (random)
              </label>
              <label className="tb-choice">
                <input type="radio" name="version" checked={version === 'v7'} onChange={() => setVersion('v7')} />
                Version 7 (starts with the time, so they sort by creation)
              </label>
              <label className="tb-choice">
                <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
                Capital letters
              </label>
              <label className="tb-choice">
                <input type="checkbox" checked={noHyphens} onChange={(e) => setNoHyphens(e.target.checked)} />
                No hyphens
              </label>
            </>
          )}
          {mode === 'hash-generator' &&
            HASHES.map((h) => (
              <label key={h} className="tb-choice">
                <input type="checkbox" checked={algos.includes(h)} onChange={(e) => setAlgos(e.target.checked ? HASHES.filter((x) => x === h || algos.includes(x)) : algos.filter((x) => x !== h))} />
                {h}
                {h === 'SHA-1' ? ' (old; only to match an existing checksum)' : ''}
              </label>
            ))}
        </fieldset>
      )}

      <div className="tb-actions">
        {mode !== 'timestamp-converter' && (
          <button type="button" className="btn-primary" onClick={() => run()} disabled={needsText && !text}>
            {action}
          </button>
        )}
        {mode === 'timestamp-converter' && (
          <button type="button" className="btn-primary" onClick={() => run()} disabled={!text.trim()}>
            {action}
          </button>
        )}
      </div>

      <Status phase={phase} message={message} />

      {output !== '' && <CodeBlock label="Result" text={output} file={mode === 'uuid-generator' ? 'uuids.txt' : 'result.txt'} wrap />}

      {hashes && (
        <div className="tb-table-wrap">
          <table className="tb-table">
            <thead>
              <tr>
                <th scope="col">Hash</th>
                <th scope="col">Hex</th>
              </tr>
            </thead>
            <tbody>
              {hashes.map((h) => (
                <tr key={h.name}>
                  <th scope="row">{h.name}</th>
                  <td className="tb-code">{h.hex}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {jwt && (
        <>
          {jwt.times.length > 0 && (
            <ul className="tb-times">
              {jwt.times.map((t) => (
                <li key={t.claim}>
                  <strong>{t.label}:</strong> {local(Date.parse(t.iso))} ({relativeTime(Date.parse(t.iso))}){t.state ? <strong className="tb-flag"> {t.state}</strong> : null}
                </li>
              ))}
            </ul>
          )}
          <CodeBlock label="Header" text={jwt.header} file="header.json" type="application/json" />
          <CodeBlock label="Payload" text={jwt.payload} file="payload.json" type="application/json" />
        </>
      )}

      {time && (
        <div className="tb-table-wrap">
          <table className="tb-table">
            <tbody>
              <tr>
                <th scope="row">Read as</th>
                <td>{time.unit === 'date' ? 'a date' : `Unix ${time.unit}`}</td>
              </tr>
              <tr>
                <th scope="row">Unix seconds</th>
                <td className="tb-code">{time.seconds}</td>
              </tr>
              <tr>
                <th scope="row">Unix milliseconds</th>
                <td className="tb-code">{time.milliseconds}</td>
              </tr>
              <tr>
                <th scope="row">ISO 8601 (UTC)</th>
                <td className="tb-code">{time.iso}</td>
              </tr>
              <tr>
                <th scope="row">Your time</th>
                <td>{local(time.milliseconds)}</td>
              </tr>
              <tr>
                <th scope="row">From now</th>
                <td>{relativeTime(time.milliseconds)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
