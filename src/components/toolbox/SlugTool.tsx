import { useDeferredValue, useMemo, useState } from 'react';
import { slugifyLines } from '../../lib/toolbox/utility';
import { CodeBlock, messageOf } from './shared';

/** URL slugs from titles (D22 batch 7), one per line. */
export default function SlugTool() {
  const [text, setText] = useState('');
  const [sep, setSep] = useState<'-' | '_'>('-');
  const [lower, setLower] = useState(true);
  const [unicode, setUnicode] = useState(false);
  const [max, setMax] = useState(0);
  const deferred = useDeferredValue(text);
  const result = useMemo(() => {
    if (!deferred.trim()) return { out: '', error: '' };
    try {
      return { out: slugifyLines(deferred, { separator: sep, lowercase: lower, keepUnicode: unicode, maxLength: max }).join('\n'), error: '' };
    } catch (e) {
      return { out: '', error: messageOf(e) };
    }
  }, [deferred, sep, lower, unicode, max]);

  return (
    <div className="tb-tool">
      <label className="tb-field">
        <span className="text-sm">Titles, one per line</span>
        <textarea className="input tb-textarea is-short" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder={'Best AI Tools for Writers in 2026\nCafé & Bar: Our Story'} />
      </label>
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-choice">
          <input type="radio" name="slug-sep" checked={sep === '-'} onChange={() => setSep('-')} />
          Hyphens (best-ai-tools): what search engines read as spaces
        </label>
        <label className="tb-choice">
          <input type="radio" name="slug-sep" checked={sep === '_'} onChange={() => setSep('_')} />
          Underscores (best_ai_tools)
        </label>
        <label className="tb-choice">
          <input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} />
          Small letters
        </label>
        <label className="tb-choice">
          <input type="checkbox" checked={unicode} onChange={(e) => setUnicode(e.target.checked)} />
          Keep letters of other scripts (हिन्दी, 日本語…)
        </label>
        <label className="tb-field">
          <span className="text-sm">Longest length (0 for no limit)</span>
          <input className="input" type="number" min={0} max={200} value={max} onChange={(e) => setMax(Math.max(0, Math.min(200, Math.trunc(Number(e.target.value)) || 0)))} />
        </label>
      </fieldset>
      {result.error && (
        <p className="tb-error" role="alert">
          {result.error}
        </p>
      )}
      {result.out && <CodeBlock label="Slugs" text={result.out} file="slugs.txt" />}
    </div>
  );
}
