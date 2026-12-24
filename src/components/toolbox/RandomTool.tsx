import { useState } from 'react';
import { LIST_MAX, pickFromList, RANDOM_COUNT_MAX, randomIntegers, shuffle, listItems } from '../../lib/toolbox/utility';
import { CodeBlock, messageOf } from './shared';

/**
 * Random numbers and picks from a list (D22 batch 7), drawn with the browser's secure random numbers and no bias,
 * so every number and every name has the same chance.
 */
type Mode = 'numbers' | 'list';
const whole = (v: string, fallback: number) => {
  const n = Math.trunc(Number(v));
  return Number.isFinite(n) ? n : fallback;
};

export default function RandomTool() {
  const [mode, setMode] = useState<Mode>('numbers');
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [unique, setUnique] = useState(true);
  const [list, setList] = useState('');
  const [out, setOut] = useState<string[]>([]);
  const [error, setError] = useState('');

  const go = (fn: () => string[]) => {
    try {
      setOut(fn());
      setError('');
    } catch (e) {
      setOut([]);
      setError(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <fieldset className="tb-options">
        <legend className="tb-legend">Pick</legend>
        <label className="tb-choice">
          <input type="radio" name="random-mode" checked={mode === 'numbers'} onChange={() => (setMode('numbers'), setOut([]), setError(''))} />
          Random numbers
        </label>
        <label className="tb-choice">
          <input type="radio" name="random-mode" checked={mode === 'list'} onChange={() => (setMode('list'), setOut([]), setError(''))} />
          From my list (names, prizes, choices)
        </label>
      </fieldset>

      {mode === 'numbers' ? (
        <div className="tb-grid">
          <label className="tb-field">
            <span className="text-sm">Lowest</span>
            <input className="input" type="number" value={min} onChange={(e) => setMin(whole(e.target.value, 0))} />
          </label>
          <label className="tb-field">
            <span className="text-sm">Highest</span>
            <input className="input" type="number" value={max} onChange={(e) => setMax(whole(e.target.value, 0))} />
          </label>
        </div>
      ) : (
        <label className="tb-field">
          <span className="text-sm">Your list, one item per line (up to {LIST_MAX.toLocaleString('en')})</span>
          <textarea className="input tb-textarea" rows={8} value={list} onChange={(e) => setList(e.target.value)} placeholder={'Asha\nBen\nChen\nDev'} />
        </label>
      )}

      <div className="tb-grid">
        <label className="tb-field">
          <span className="text-sm">How many</span>
          <input className="input" type="number" min={1} max={RANDOM_COUNT_MAX} value={count} onChange={(e) => setCount(Math.max(1, Math.min(RANDOM_COUNT_MAX, whole(e.target.value, 1))))} />
        </label>
        <label className="tb-choice self-end">
          <input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} />
          No repeats
        </label>
      </div>

      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={() => go(() => (mode === 'numbers' ? randomIntegers(min, max, count, unique).map(String) : pickFromList(list, count, unique)))}>
          {mode === 'numbers' ? 'Pick numbers' : 'Pick from the list'}
        </button>
        {mode === 'list' && (
          <button type="button" className="btn-secondary" onClick={() => go(() => shuffle(listItems(list)))}>
            Shuffle the whole list
          </button>
        )}
      </div>

      {error && (
        <p className="tb-error" role="alert">
          {error}
        </p>
      )}
      {out.length === 1 && (
        <p className="tb-big-result" aria-live="polite">
          {out[0]}
        </p>
      )}
      {out.length > 0 && <CodeBlock label={out.length === 1 ? 'Result' : `${out.length.toLocaleString('en')} results`} text={out.join('\n')} />}
      <p className="text-xs muted">Every number and item has the same chance. Results are not saved.</p>
    </div>
  );
}
