import { useState } from 'react';
import { jsonToYaml, yamlToJson } from '../../lib/toolbox/yaml';
import { TextInput, where } from './DataTool';
import { CodeBlock, messageOf, Status, type Phase } from './shared';

/** YAML to JSON and back (D22 batch 3). Its own island, so only this page loads the YAML library. */
export default function YamlTool() {
  const [text, setText] = useState('');
  const [toJson, setToJson] = useState(true);
  const [output, setOutput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setOutput('');
    try {
      if (toJson) {
        setOutput(yamlToJson(text).text);
      } else {
        const r = jsonToYaml(text);
        if ('ok' in r) {
          setPhase('error');
          setMessage(where(r));
          return;
        }
        setOutput(r.text);
      }
      setPhase('done');
      setMessage(toJson ? 'Converted to JSON.' : 'Converted to YAML.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <fieldset className="tb-options">
        <legend className="tb-legend">Direction</legend>
        <label className="tb-choice">
          <input type="radio" name="direction" checked={toJson} onChange={() => setToJson(true)} />
          YAML to JSON
        </label>
        <label className="tb-choice">
          <input type="radio" name="direction" checked={!toJson} onChange={() => setToJson(false)} />
          JSON to YAML
        </label>
      </fieldset>
      <TextInput
        id="data-in"
        label={toJson ? 'YAML' : 'JSON'}
        value={text}
        onChange={setText}
        accept={toJson ? '.yaml,.yml,text/plain' : '.json,application/json,text/plain'}
        placeholder={toJson ? 'name: Ann\ntags: [a, b]' : '{"name":"Ann","tags":["a","b"]}'}
      />
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          {toJson ? 'Convert to JSON' : 'Convert to YAML'}
        </button>
      </div>
      <Status phase={phase} message={message} />
      {output && <CodeBlock label="Result" text={output} file={toJson ? 'data.json' : 'data.yaml'} type={toJson ? 'application/json' : 'application/yaml'} />}
    </div>
  );
}
