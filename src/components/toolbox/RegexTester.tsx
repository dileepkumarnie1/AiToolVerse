import { useState } from 'react';
import { MAX_MATCHES, type RegexMatch } from '../../lib/toolbox/textTools';
import { runRegexJob } from './regexJob';
import { messageOf, Status, TextInput, type Phase } from './shared';

/** Test a regular expression against some text (D22 batch 5). It runs in a worker and is stopped after 3 seconds. */
const FLAGS: [string, string][] = [
  ['i', 'Ignore capitals (i)'],
  ['m', '^ and $ at every line (m)'],
  ['s', '. matches line breaks (s)'],
];

export default function RegexTester() {
  const [pattern, setPattern] = useState('');
  const [text, setText] = useState('');
  const [flags, setFlags] = useState('');
  const [matches, setMatches] = useState<RegexMatch[] | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = async () => {
    setMatches(null);
    setPhase('working');
    setMessage('Testing…');
    try {
      const r = await runRegexJob<{ matches: RegexMatch[]; total: number }>({ kind: 'test', text, pattern, flags });
      setMatches(r.matches);
      setPhase('done');
      setMessage(r.total === 0 ? 'No matches.' : `${r.total.toLocaleString('en')} ${r.total === 1 ? 'match' : 'matches'}.${r.total > MAX_MATCHES ? ` The first ${MAX_MATCHES.toLocaleString('en')} are listed.` : ''}`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const groupCount = matches ? Math.max(0, ...matches.map((m) => m.groups.length)) : 0;

  return (
    <div className="tb-tool">
      <label className="tb-field">
        <span className="text-sm font-semibold text-(--text-strong)">Regular expression</span>
        <input className="input tb-code" value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="(\d{4})-(\d{2})-(\d{2})" spellCheck={false} />
      </label>
      <fieldset className="tb-options">
        <legend className="tb-legend">Flags (g is always on)</legend>
        {FLAGS.map(([f, label]) => (
          <label key={f} className="tb-choice">
            <input type="checkbox" checked={flags.includes(f)} onChange={(e) => setFlags(e.target.checked ? FLAGS.map(([x]) => x).filter((x) => x === f || flags.includes(x)).join('') : flags.replace(f, ''))} />
            {label}
          </label>
        ))}
      </fieldset>
      <TextInput id="regex-text" label="Test text" value={text} onChange={setText} accept=".txt,.log,.csv,.md,text/plain" placeholder="Paste the text to search" />
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!pattern || phase === 'working'}>
          Test pattern
        </button>
      </div>
      <Status phase={phase} message={message} />
      {matches && matches.length > 0 && (
        <div className="tb-table-wrap">
          <table className="tb-table">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">At</th>
                <th scope="col">Match</th>
                {Array.from({ length: groupCount }, (_, i) => (
                  <th key={i} scope="col">
                    ${i + 1}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matches.map((m, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{m.index}</td>
                  <td className="tb-code">{m.text === '' ? '(empty)' : m.text}</td>
                  {Array.from({ length: groupCount }, (_, g) => (
                    <td key={g} className="tb-code">
                      {m.groups[g] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
