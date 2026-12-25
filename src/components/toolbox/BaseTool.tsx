import { useState } from 'react';
import { BASE_MAX_CHARS, convertBase, groupDigits, type BaseReading } from '../../lib/toolbox/dev';
import { messageOf, Status, type Phase } from './shared';

const NAMED: [number, string][] = [
  [2, 'Binary (base 2)'],
  [8, 'Octal (base 8)'],
  [10, 'Decimal (base 10)'],
  [16, 'Hexadecimal (base 16)'],
];

/** Number base converter (D22 batch 9): whole numbers of any length, exactly, with BigInt. */
export default function BaseTool() {
  const [text, setText] = useState('');
  const [from, setFrom] = useState<string>('auto');
  const [custom, setCustom] = useState(36);
  const [group, setGroup] = useState(true);
  const [upper, setUpper] = useState(true);
  const [result, setResult] = useState<BaseReading | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const bases = () => [...NAMED.map(([b]) => b), ...(NAMED.some(([b]) => b === custom) ? [] : [custom])];
  const run = () => {
    setResult(null);
    try {
      const r = convertBase(text, from === 'auto' ? 'auto' : from === 'custom' ? custom : Number(from), bases());
      setResult(r);
      setPhase('done');
      setMessage(`Read as base ${r.from}.`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };
  const show = (base: number, t: string) => {
    const cased = upper ? t.toUpperCase() : t;
    if (!group) return cased;
    return base === 2 ? groupDigits(cased, 4) : base === 16 ? groupDigits(cased, 4) : base === 10 ? groupDigits(cased, 3, ',') : cased;
  };
  const label = (b: number) => NAMED.find(([x]) => x === b)?.[1] ?? `Base ${b}`;

  return (
    <div className="tb-tool">
      <div className="tb-actions">
        <label className="tb-field tb-grow">
          <span className="text-sm font-semibold text-(--text-strong)">Number</span>
          <input
            className="input tb-code"
            value={text}
            maxLength={BASE_MAX_CHARS + 100}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && text.trim() && run()}
            placeholder="255, 0xFF or 0b1111_1111"
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          Convert
        </button>
      </div>
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-field">
          <span className="text-sm">Read it as</span>
          <select className="input" value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="auto">Find out (0x hex, 0b binary, 0o octal, else decimal)</option>
            {NAMED.map(([b, l]) => (
              <option key={b} value={b}>
                {l}
              </option>
            ))}
            <option value="custom">Another base…</option>
          </select>
        </label>
        <label className="tb-field">
          <span className="text-sm">Other base (2 to 36)</span>
          <input className="input" type="number" min={2} max={36} value={custom} onChange={(e) => setCustom(Math.min(36, Math.max(2, Math.round(Number(e.target.value) || 2))))} />
        </label>
        <label className="tb-choice">
          <input type="checkbox" checked={group} onChange={(e) => setGroup(e.target.checked)} />
          Group digits
        </label>
        <label className="tb-choice">
          <input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />
          Capital letters (FF, not ff)
        </label>
      </fieldset>
      <Status phase={phase} message={message} />
      {result && (
        <div className="tb-table-wrap">
          <table className="tb-table">
            <tbody>
              {result.out.map((o) => (
                <tr key={o.base}>
                  <th scope="row">{label(o.base)}</th>
                  <td className="tb-code">{show(o.base, o.text)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
