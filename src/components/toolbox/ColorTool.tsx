import { useMemo, useState } from 'react';
import { contrast, parseColor, readableOn, toHex, toHslString, toRgbString, type Rgb } from '../../lib/toolbox/utility';
import { messageOf } from './shared';

/** Color converter and contrast check (D22 batch 7). Swatches are SVG fills, so no inline styles are needed. */
function useColor(initial: string) {
  const [text, setText] = useState(initial);
  const result = useMemo(() => {
    try {
      return { color: parseColor(text), error: '' };
    } catch (e) {
      return { color: null as Rgb | null, error: messageOf(e) };
    }
  }, [text]);
  return { text, setText, ...result };
}

function Swatch({ color, label }: { color: Rgb; label: string }) {
  return (
    <svg className="tb-swatch" viewBox="0 0 40 40" role="img" aria-label={label}>
      <rect width="40" height="40" rx="8" fill={toHex({ ...color, a: 1 })} fillOpacity={color.a} />
    </svg>
  );
}

function Copy({ value }: { value: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn-secondary"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {
          setDone(false);
        }
      }}
    >
      {done ? 'Copied' : 'Copy'}
    </button>
  );
}

function ColorInput({ id, label, state }: { id: string; label: string; state: ReturnType<typeof useColor> }) {
  return (
    <div className="tb-field">
      <label htmlFor={id} className="text-sm font-semibold text-(--text-strong)">
        {label}
      </label>
      <div className="tb-actions">
        <input id={id} className="input tb-code tb-grow" value={state.text} onChange={(e) => state.setText(e.target.value)} spellCheck={false} autoComplete="off" />
        <input type="color" className="tb-color-input" aria-label={`${label}: pick on a color wheel`} value={state.color ? toHex({ ...state.color, a: 1 }) : '#000000'} onChange={(e) => state.setText(e.target.value)} />
      </div>
      {state.error && (
        <p className="tb-error" role="alert">
          {state.error}
        </p>
      )}
    </div>
  );
}

export default function ColorTool() {
  const fg = useColor('#1e90ff');
  const bg = useColor('#ffffff');
  const c = fg.color;
  const rows: [string, string][] = c
    ? [
        ['HEX', toHex(c)],
        ['RGB', toRgbString(c)],
        ['HSL', toHslString(c)],
      ]
    : [];
  const check = fg.color && bg.color ? contrast(fg.color, bg.color) : null;
  const pass = (ok: boolean) => (ok ? 'Pass' : 'Fail');

  return (
    <div className="tb-tool">
      <ColorInput id="color-in" label="Color (HEX, RGB or HSL)" state={fg} />
      {c && (
        <div className="tb-color-out" aria-live="polite">
          <Swatch color={c} label={`Color ${toHex(c)}`} />
          <dl className="tb-color-list">
            {rows.map(([name, value]) => (
              <div key={name} className="tb-color-row">
                <dt className="text-xs muted">{name}</dt>
                <dd className="tb-code">{value}</dd>
                <dd>
                  <Copy value={value} />
                </dd>
              </div>
            ))}
            <div className="tb-color-row">
              <dt className="text-xs muted">Text on it</dt>
              <dd>{readableOn(c) === '#000000' ? 'Black reads better' : 'White reads better'}</dd>
            </div>
          </dl>
        </div>
      )}

      <fieldset className="tb-options">
        <legend className="tb-legend">Contrast check (WCAG 2)</legend>
        <ColorInput id="color-bg" label="Background" state={bg} />
        {check && fg.color && bg.color && (
          <div aria-live="polite">
            <svg className="tb-contrast-sample" viewBox="0 0 320 64" role="img" aria-label={`Sample text in ${toHex(fg.color)} on ${toHex(bg.color)}`}>
              <rect width="320" height="64" rx="10" fill={toHex(bg.color)} />
              <text x="20" y="40" fontSize="22" fontWeight="600" fill={toHex({ ...fg.color, a: 1 })} fillOpacity={fg.color.a}>
                Sample text Aa
              </text>
            </svg>
            <p className="mt-3">
              Contrast <strong className="tb-stat-value">{check.ratio}:1</strong>
            </p>
            <ul className="tb-limits mt-2">
              <li>Normal text, AA (4.5:1): {pass(check.aa)}</li>
              <li>Large text, AA (3:1): {pass(check.aaLarge)}</li>
              <li>Normal text, AAA (7:1): {pass(check.aaa)}</li>
              <li>Large text, AAA (4.5:1): {pass(check.aaaLarge)}</li>
            </ul>
            <p className="text-xs muted mt-2">Large text is 24 px, or 19 px bold. The ratio is rounded down, so a pass is never overstated.</p>
          </div>
        )}
      </fieldset>
    </div>
  );
}
