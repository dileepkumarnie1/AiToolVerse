import { useState } from 'react';
import { CODE_LANGUAGES, guessLanguage, type CodeLanguage } from '../../lib/toolbox/code';
import { beautifyCode } from '../../lib/toolbox/codeFormat';
import { CodeBlock, IndentSelect, messageOf, Status, TextInput, type Indent, type Phase } from './shared';

const EXT: Record<CodeLanguage, [string, string]> = { html: ['html', 'text/html'], css: ['css', 'text/css'], js: ['js', 'text/javascript'] };

/** HTML, CSS and JavaScript beautifier (D22 batch 9). Its own island, so only this page loads js-beautify. */
export default function CodeTool() {
  const [text, setText] = useState('');
  const [lang, setLang] = useState<CodeLanguage | 'auto'>('auto');
  const [indent, setIndent] = useState<Indent>(2);
  const [output, setOutput] = useState('');
  const [used, setUsed] = useState<CodeLanguage>('js');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setOutput('');
    try {
      const l = lang === 'auto' ? guessLanguage(text) : lang;
      setOutput(beautifyCode(text, l, indent));
      setUsed(l);
      setPhase('done');
      setMessage(`Beautified as ${CODE_LANGUAGES.find((x) => x.id === l)!.label}.${lang === 'auto' ? ' Wrong language? Pick it below and try again.' : ''}`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="code-in" label="Code" value={text} onChange={setText} accept=".html,.htm,.css,.js,.mjs,.cjs,.jsx,.ts,text/plain" placeholder={'function hello(name){return "Hi "+name}'} />
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-field">
          <span className="text-sm">Language</span>
          <select className="input" value={lang} onChange={(e) => setLang(e.target.value as CodeLanguage | 'auto')}>
            <option value="auto">Find out from the code</option>
            {CODE_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
        <IndentSelect value={indent} onChange={setIndent} />
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          Beautify
        </button>
      </div>
      <Status phase={phase} message={message} />
      {output && <CodeBlock label="Result" text={output} file={`code.${EXT[used][0]}`} type={EXT[used][1]} />}
    </div>
  );
}
