import { useState } from 'react';
import { CRON_FIELDS, describeCron, nextCronRuns, parseCron } from '../../lib/toolbox/cron';
import { messageOf, Status, type Phase } from './shared';

const EXAMPLES = ['*/15 * * * *', '0 9 * * MON-FRI', '30 2 1 * *', '0 0 * * 0', '@daily'];
const RUNS = 5;

/** Cron expression explainer (D22 batch 9): plain English, the five fields, and the next run times. */
export default function CronTool() {
  const [text, setText] = useState('');
  const [utc, setUtc] = useState(false);
  const [result, setResult] = useState<{ sentence: string; fields: string[]; runs: Date[]; utc: boolean } | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = (input = text, inUtc = utc) => {
    setResult(null);
    try {
      const s = parseCron(input);
      const runs = nextCronRuns(s, new Date(), RUNS, inUtc ? 'utc' : 'local');
      setResult({ sentence: describeCron(input), fields: s.fields, runs, utc: inUtc });
      setPhase('done');
      setMessage(runs.length ? 'Explained.' : 'This schedule never comes round in the next 5 years, so cron would never run it.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };
  const zone = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
  const when = (d: Date, inUtc: boolean) =>
    d.toLocaleString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', ...(inUtc ? { timeZone: 'UTC' } : {}) });

  return (
    <div className="tb-tool">
      <div className="tb-actions">
        <label className="tb-field tb-grow">
          <span className="text-sm font-semibold text-(--text-strong)">Cron expression</span>
          <input
            className="input tb-code"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && text.trim() && run()}
            placeholder="*/15 * * * *"
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <button type="button" className="btn-primary" onClick={() => run()} disabled={!text.trim()}>
          Explain
        </button>
      </div>
      <div className="tb-actions" role="group" aria-label="Examples">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            className="btn-secondary tb-code"
            onClick={() => {
              setText(ex);
              run(ex);
            }}
          >
            {ex}
          </button>
        ))}
      </div>
      <fieldset className="tb-options">
        <legend className="tb-legend">Show run times in</legend>
        <label className="tb-choice">
          <input type="radio" name="zone" checked={!utc} onChange={() => (setUtc(false), result && run(text, false))} />
          Your time{zone ? ` (${zone})` : ''}
        </label>
        <label className="tb-choice">
          <input type="radio" name="zone" checked={utc} onChange={() => (setUtc(true), result && run(text, true))} />
          UTC
        </label>
      </fieldset>
      <Status phase={phase} message={message} />
      {result && (
        <>
          <p className="tb-answer">{result.sentence}</p>
          <div className="tb-table-wrap">
            <table className="tb-table">
              <tbody>
                {result.fields.map((f, i) => (
                  <tr key={i}>
                    <th scope="row">{CRON_FIELDS[i].name[0].toUpperCase() + CRON_FIELDS[i].name.slice(1)}</th>
                    <td className="tb-code">{f}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {result.runs.length > 0 && (
            <>
              <h2 className="tb-legend">Next {result.runs.length} runs</h2>
              <ol className="tb-times">
                {result.runs.map((d) => (
                  <li key={d.getTime()}>
                    {when(d, result.utc)}
                    {result.utc ? ' UTC' : ''}
                  </li>
                ))}
              </ol>
            </>
          )}
        </>
      )}
    </div>
  );
}
