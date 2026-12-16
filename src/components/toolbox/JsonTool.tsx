import { useRef, useState } from 'react';
import { checkJson, formatJson, minifyJson, type JsonError } from '../../lib/toolbox/json';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';

/**
 * JSON check, format and minify (U14 over D15). A strict parser of our own:
 * numbers and key order stay exactly as typed, and nothing is run.
 */
type Indent = 2 | 4 | 'tab';

const KIND: Record<string, string> = { object: 'an object', array: 'a list (array)', string: 'a string', number: 'a number', boolean: 'true or false', null: 'null' };

export default function JsonTool() {
  const [text, setText] = useState('');
  const [indent, setIndent] = useState<Indent>(2);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<JsonError | null>(null);
  const [note, setNote] = useState('');
  const input = useRef<HTMLTextAreaElement>(null);
  const outUrl = useRef<string | null>(null);

  const show = (r: { ok: true; text: string } | JsonError, done: string) => {
    if (r.ok) {
      setError(null);
      setOutput(r.text);
      setNote(`${done} ${formatBytes(new Blob([r.text]).size)}.`);
    } else {
      setError(r);
      setOutput('');
      setNote('');
    }
  };

  const check = () => {
    const r = checkJson(text);
    if (r.ok) {
      setError(null);
      setNote(`Valid JSON: the top level is ${KIND[r.kind]}.`);
    } else {
      setError(r);
      setNote('');
    }
  };

  const goToMistake = () => {
    const el = input.current;
    if (!el || !error) return;
    el.focus();
    el.setSelectionRange(error.offset, Math.min(error.offset + 1, text.length));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setNote('Copied.');
    } catch {
      setNote('Copying is blocked in this browser. Select the result and copy it.');
    }
  };

  const download = () => {
    if (outUrl.current) URL.revokeObjectURL(outUrl.current);
    outUrl.current = URL.createObjectURL(new Blob([output], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = outUrl.current;
    a.download = 'data.json';
    a.click();
  };

  const reset = () => {
    setText('');
    setOutput('');
    setError(null);
    setNote('');
  };

  return (
    <div className="tb-tool">
      <label className="tb-field">
        <span className="text-sm">Your JSON</span>
        <textarea
          ref={input}
          className="input tb-textarea tb-code"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={text}
          maxLength={LIMITS.json.maxChars}
          onChange={(e) => setText(e.target.value)}
          placeholder='{"name": "AIToolVerse", "tools": 600}'
          rows={10}
          aria-invalid={error ? true : undefined}
        />
      </label>

      <div className="tb-actions">
        <button type="button" className="btn-primary" disabled={!text.trim()} onClick={() => show(formatJson(text, indent), 'Formatted:')}>
          Format
        </button>
        <label className="tb-inline">
          <span className="sr-only">Indent with</span>
          <select className="input tb-select" value={String(indent)} onChange={(e) => setIndent(e.target.value === 'tab' ? 'tab' : (Number(e.target.value) as 2 | 4))}>
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tabs</option>
          </select>
        </label>
        <button type="button" className="btn-secondary" disabled={!text.trim()} onClick={check}>
          Check only
        </button>
        <button type="button" className="btn-secondary" disabled={!text.trim()} onClick={() => show(minifyJson(text), 'Minified:')}>
          Minify
        </button>
        <button type="button" className="btn-secondary" disabled={text === ''} onClick={reset}>
          Start over
        </button>
      </div>

      <div aria-live="polite">
        {error && (
          <div className="tb-error-box" role="alert">
            <p className="tb-error">
              Line {error.line}, column {error.column}: {error.message}
            </p>
            <button type="button" className="btn-secondary mt-2" onClick={goToMistake}>
              Go to the mistake
            </button>
          </div>
        )}
        {note && <p className="text-sm muted">{note}</p>}
      </div>

      {output && (
        <div className="ar-file">
          <div className="ar-file-head">
            <span className="ar-file-name">Result</span>
            <span className="tb-actions ml-auto">
              <button type="button" className="btn-secondary" onClick={copy}>
                Copy
              </button>
              <button type="button" className="btn-secondary" onClick={download}>
                Download
              </button>
            </span>
          </div>
          <pre className="ar-file-body tb-code tb-output">{output}</pre>
        </div>
      )}
    </div>
  );
}
