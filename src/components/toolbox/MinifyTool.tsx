import { useState } from 'react';
import { CODE_LANGUAGES, guessLanguage, type CodeLanguage } from '../../lib/toolbox/code';
import { minifyCode, type MinifyResult } from '../../lib/toolbox/codeMinify';
import { formatBytes } from '../../lib/toolbox/limits';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

const EXT: Record<CodeLanguage, [string, string]> = { html: ['html', 'text/html'], css: ['css', 'text/css'], js: ['js', 'text/javascript'] };

/** HTML, CSS and JavaScript minifier (D22 batch 9). Its own island, so only this page loads terser and csso. */
export default function MinifyTool() {
  const [text, setText] = useState('');
  const [lang, setLang] = useState<CodeLanguage | 'auto'>('auto');
  const [result, setResult] = useState<(MinifyResult & { lang: CodeLanguage }) | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = async () => {
    setResult(null);
    const l = lang === 'auto' ? guessLanguage(text) : lang;
    setPhase('working');
    setMessage(`Minifying ${CODE_LANGUAGES.find((x) => x.id === l)!.label}…`);
    try {
      const r = await minifyCode(text, l);
      setResult({ ...r, lang: l });
      const saved = r.before ? Math.round((1 - r.after / r.before) * 100) : 0;
      setPhase('done');
      setMessage(`${formatBytes(r.before)} to ${formatBytes(r.after)}: ${saved > 0 ? `${saved}% smaller` : 'no smaller'}.${lang === 'auto' ? ` Read as ${CODE_LANGUAGES.find((x) => x.id === l)!.label}.` : ''}`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="min-in" label="Code" value={text} onChange={setText} accept=".html,.htm,.css,.js,.mjs,.cjs,text/plain" placeholder={'body {\n  margin: 0;\n}'} />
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
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim() || phase === 'working'}>
          Minify
        </button>
      </div>
      <Status phase={phase} message={message} />
      {result && result.notes.length > 0 && (
        <ul className="tb-list">
          {result.notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
      {result && <CodeBlock label="Result" text={result.text} file={`code.min.${EXT[result.lang][0]}`} type={EXT[result.lang][1]} wrap />}
    </div>
  );
}
