import { useDeferredValue, useMemo, useState } from 'react';
import { LIMITS } from '../../lib/toolbox/limits';
import { countText } from '../../lib/toolbox/text';
import { messageOf } from './shared';

/** Word and character count (U14 over D15). The text stays in this tab. */
export default function WordCount() {
  const [text, setText] = useState('');
  const deferred = useDeferredValue(text);
  const result = useMemo(() => {
    try {
      return { count: countText(deferred), error: '' };
    } catch (e) {
      return { count: null, error: messageOf(e) };
    }
  }, [deferred]);
  const c = result.count;
  const stats: [string, number | string][] = c
    ? [
        ['Words', c.words],
        ['Characters', c.characters],
        ['Without spaces', c.charactersNoSpaces],
        ['Sentences', c.sentences],
        ['Paragraphs', c.paragraphs],
        ['Reading time', c.readingMinutes === 0 ? '0 min' : `${c.readingMinutes} min`],
      ]
    : [];

  return (
    <div className="tb-tool">
      <dl className="tb-stats" aria-live="polite">
        {stats.map(([label, value]) => (
          <div key={label} className="tb-stat">
            <dt className="text-xs muted">{label}</dt>
            <dd className="tb-stat-value">{typeof value === 'number' ? value.toLocaleString('en') : value}</dd>
          </div>
        ))}
      </dl>
      {result.error && (
        <p className="tb-error" role="alert">
          {result.error}
        </p>
      )}
      <label className="tb-field">
        <span className="text-sm">Your text</span>
        <textarea className="input tb-textarea" value={text} maxLength={LIMITS.text.maxChars} onChange={(e) => setText(e.target.value)} placeholder="Paste or type here" rows={12} />
      </label>
      <div className="tb-actions">
        <button type="button" className="btn-secondary" disabled={text === ''} onClick={() => setText('')}>
          Start over
        </button>
      </div>
    </div>
  );
}
