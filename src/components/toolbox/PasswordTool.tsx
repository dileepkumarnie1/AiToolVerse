import { useEffect, useMemo, useState } from 'react';
import { makePasswords, PASSWORD_COUNT_MAX, PASSWORD_MAX, PASSWORD_MIN, passwordStrength, STRENGTH_LABEL, type PasswordSet } from '../../lib/toolbox/utility';
import { CodeBlock, messageOf } from './shared';

/**
 * Passwords (D22 batch 7), made with the browser's secure random numbers. They are shown once, never stored or
 * sent: leaving the page forgets them.
 */
const SETS: [PasswordSet, string][] = [
  ['lower', 'Small letters (a–z)'],
  ['upper', 'Capital letters (A–Z)'],
  ['digits', 'Numbers (0–9)'],
  ['symbols', 'Symbols (!@#$…)'],
];

export default function PasswordTool() {
  const [length, setLength] = useState(16);
  const [sets, setSets] = useState<PasswordSet[]>(['lower', 'upper', 'digits', 'symbols']);
  const [avoid, setAvoid] = useState(false);
  const [count, setCount] = useState(1);
  const [list, setList] = useState<string[]>([]);
  const [error, setError] = useState('');
  const options = useMemo(() => ({ length, sets, avoidAmbiguous: avoid }), [length, sets, avoid]);

  const make = () => {
    try {
      setList(makePasswords(options, count));
      setError('');
    } catch (e) {
      setList([]);
      setError(messageOf(e));
    }
  };
  // A fresh password whenever a setting changes, so what is shown always matches the settings.
  useEffect(make, [options, count]);

  let strength: ReturnType<typeof passwordStrength> | null = null;
  try {
    strength = passwordStrength(options);
  } catch {
    strength = null;
  }

  return (
    <div className="tb-tool">
      {list.length > 0 && <CodeBlock label={list.length === 1 ? 'Your password' : `${list.length} passwords`} text={list.join('\n')} />}

      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={make} disabled={!strength}>
          Make a new one
        </button>
      </div>
      {strength && (
        <p className={`tb-strength is-${strength.strength}`} aria-live="polite">
          <span className="tb-strength-bar" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>
            <strong>{STRENGTH_LABEL[strength.strength]}</strong>: about {strength.bits} bits, from {strength.pool} possible characters.
          </span>
        </p>
      )}
      {error && (
        <p className="tb-error" role="alert">
          {error}
        </p>
      )}

      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-field">
          <span className="text-sm">
            Length: <strong>{length}</strong> characters
          </span>
          <input type="range" className="tb-range" min={PASSWORD_MIN} max={64} value={Math.min(length, 64)} onChange={(e) => setLength(Number(e.target.value))} />
        </label>
        <label className="tb-field">
          <span className="text-sm">Or type a length ({PASSWORD_MIN} to {PASSWORD_MAX})</span>
          <input className="input" type="number" min={PASSWORD_MIN} max={PASSWORD_MAX} value={length} onChange={(e) => setLength(Math.round(Number(e.target.value)) || PASSWORD_MIN)} />
        </label>
        {SETS.map(([id, label]) => (
          <label key={id} className="tb-choice">
            <input type="checkbox" checked={sets.includes(id)} onChange={(e) => setSets((s) => (e.target.checked ? [...s, id] : s.filter((x) => x !== id)))} />
            {label}
          </label>
        ))}
        <label className="tb-choice">
          <input type="checkbox" checked={avoid} onChange={(e) => setAvoid(e.target.checked)} />
          Leave out look-alikes (I l 1 O 0) and marks that are hard to type
        </label>
        <label className="tb-field">
          <span className="text-sm">How many</span>
          <input className="input" type="number" min={1} max={PASSWORD_COUNT_MAX} value={count} onChange={(e) => setCount(Math.max(1, Math.min(PASSWORD_COUNT_MAX, Math.round(Number(e.target.value)) || 1)))} />
        </label>
      </fieldset>
      <p className="text-xs muted">Made in this tab with your browser's secure random numbers. Nothing is saved or sent: leave the page and it is gone. Keep it in a password manager.</p>
    </div>
  );
}
