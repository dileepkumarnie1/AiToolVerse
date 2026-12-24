import { useEffect, useState } from 'react';
import { LOREM_MAX, makeLorem, type LoremUnit } from '../../lib/toolbox/utility';
import { CodeBlock, messageOf } from './shared';

/** Placeholder text (D22 batch 7) for layouts and mock-ups. */
const UNITS: [LoremUnit, string][] = [
  ['paragraphs', 'Paragraphs'],
  ['sentences', 'Sentences'],
  ['words', 'Words'],
];

export default function LoremTool() {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState(3);
  const [start, setStart] = useState(true);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const make = () => {
    try {
      setText(makeLorem(unit, count, start));
      setError('');
    } catch (e) {
      setText('');
      setError(messageOf(e));
    }
  };
  useEffect(make, [unit, count, start]);

  return (
    <div className="tb-tool">
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <div className="tb-grid">
          <label className="tb-field">
            <span className="text-sm">Make</span>
            <select className="input" value={unit} onChange={(e) => setUnit(e.target.value as LoremUnit)}>
              {UNITS.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="tb-field">
            <span className="text-sm">How many (1 to {LOREM_MAX[unit].toLocaleString('en')})</span>
            <input className="input" type="number" min={1} max={LOREM_MAX[unit]} value={count} onChange={(e) => setCount(Math.max(1, Math.min(LOREM_MAX[unit], Math.round(Number(e.target.value)) || 1)))} />
          </label>
        </div>
        <label className="tb-choice">
          <input type="checkbox" checked={start} onChange={(e) => setStart(e.target.checked)} />
          Start with "Lorem ipsum dolor sit amet…"
        </label>
      </fieldset>
      {error && (
        <p className="tb-error" role="alert">
          {error}
        </p>
      )}
      {text && <CodeBlock label={`${count.toLocaleString('en')} ${unit === 'paragraphs' && count === 1 ? 'paragraph' : unit === 'sentences' && count === 1 ? 'sentence' : unit === 'words' && count === 1 ? 'word' : unit}`} text={text} file="lorem-ipsum.txt" wrap />}
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={make}>
          Make new text
        </button>
      </div>
    </div>
  );
}
