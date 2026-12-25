import { useState } from 'react';
import { formatXml } from '../../lib/toolbox/xml';
import { CodeBlock, IndentSelect, messageOf, Status, TextInput, type Indent, type Phase } from './shared';

/** XML formatter, checker and minifier (D22 batch 9). */
export default function XmlTool() {
  const [text, setText] = useState('');
  const [minify, setMinify] = useState(false);
  const [indent, setIndent] = useState<Indent>(2);
  const [removeComments, setRemoveComments] = useState(false);
  const [output, setOutput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setOutput('');
    try {
      const r = formatXml(text, { indent, minify, removeComments });
      if (!r.ok) {
        setPhase('error');
        setMessage(`Line ${r.line}, column ${r.column}: ${r.message}`);
        return;
      }
      setOutput(r.text);
      setPhase('done');
      setMessage(minify ? 'Well formed. Minified.' : 'Well formed. Formatted.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="xml-in" label="XML" value={text} onChange={setText} accept=".xml,.svg,.rss,.atom,.xsd,.xsl,.plist,.config,text/xml,application/xml,text/plain" placeholder={'<note><to>Ann</to><body>Hello</body></note>'} />
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-choice">
          <input type="radio" name="xml-mode" checked={!minify} onChange={() => setMinify(false)} />
          Format (one tag a line)
        </label>
        <label className="tb-choice">
          <input type="radio" name="xml-mode" checked={minify} onChange={() => setMinify(true)} />
          Minify (remove the space between tags)
        </label>
        {!minify && <IndentSelect value={indent} onChange={setIndent} />}
        <label className="tb-choice">
          <input type="checkbox" checked={removeComments} onChange={(e) => setRemoveComments(e.target.checked)} />
          Remove comments
        </label>
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          {minify ? 'Check and minify' : 'Check and format'}
        </button>
      </div>
      <Status phase={phase} message={message} />
      {output && <CodeBlock label="Result" text={output} file={minify ? 'data.min.xml' : 'data.xml'} type="application/xml" wrap={minify} />}
    </div>
  );
}
