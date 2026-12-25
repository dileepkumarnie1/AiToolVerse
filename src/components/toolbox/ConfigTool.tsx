import { useState } from 'react';
import { configToJson, type ConfigFormat, type ConfigResult } from '../../lib/toolbox/config';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

/** .env and INI to JSON (D22 batch 9). The file is read in this tab only. */
export default function ConfigTool() {
  const [text, setText] = useState('');
  const [format, setFormat] = useState<ConfigFormat | 'auto'>('auto');
  const [typed, setTyped] = useState(false);
  const [result, setResult] = useState<ConfigResult | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setResult(null);
    try {
      const r = configToJson(text, format, { typed });
      setResult(r);
      setPhase('done');
      setMessage(`Read ${r.keys} ${r.keys === 1 ? 'setting' : 'settings'} as ${r.format === 'env' ? 'a .env file' : 'an INI file'}.${r.warnings.length ? ` ${r.warnings.length} ${r.warnings.length === 1 ? 'note' : 'notes'} below.` : ''}`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <p className="note" role="note">
        The file stays in this tab and is never uploaded. Still, think twice before pasting live passwords or keys on a computer others use.
      </p>
      <TextInput id="cfg-in" label=".env or INI file" value={text} onChange={setText} accept=".env,.ini,.cfg,.conf,.properties,text/plain" placeholder={'# .env\nAPP_NAME="My app"\nPORT=8080\n\n; or INI\n[database]\nhost = localhost'} />
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-field">
          <span className="text-sm">Read it as</span>
          <select className="input" value={format} onChange={(e) => setFormat(e.target.value as ConfigFormat | 'auto')}>
            <option value="auto">Find out ([sections] mean INI)</option>
            <option value="env">.env</option>
            <option value="ini">INI</option>
          </select>
        </label>
        <label className="tb-choice">
          <input type="checkbox" checked={typed} onChange={(e) => setTyped(e.target.checked)} />
          Turn true, false, null and numbers into JSON values (quoted values stay text)
        </label>
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          Convert to JSON
        </button>
      </div>
      <Status phase={phase} message={message} />
      {result && result.warnings.length > 0 && (
        <ul className="tb-list">
          {result.warnings.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      )}
      {result && <CodeBlock label="JSON" text={result.json} file="config.json" type="application/json" />}
    </div>
  );
}
