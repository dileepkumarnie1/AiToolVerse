import { useState } from 'react';
import {
  cleanCsv,
  csvToJson,
  jsonDiff,
  jsonPaths,
  jsonToCsv,
  MAX_DIFFERENCES,
  MAX_PATHS,
  type Delimiter,
  type Difference,
  type PathRow,
} from '../../lib/toolbox/data';
import type { JsonError } from '../../lib/toolbox/json';
import { formatBytes, LIMITS } from '../../lib/toolbox/limits';
import { CodeBlock, messageOf, Status, type Phase } from './shared';

/**
 * CSV, JSON and YAML tools (D22 batch 3). Text is read and written in this
 * tab: nothing is uploaded, and a formula in the data is never run.
 */
type Mode = 'csv-to-json' | 'json-to-csv' | 'csv-cleaner' | 'json-validator' | 'json-diff';

const SEPARATORS: [Delimiter | 'auto', string][] = [
  ['auto', 'Find it for me'],
  [',', 'Comma ,'],
  [';', 'Semicolon ;'],
  ['\t', 'Tab'],
  ['|', 'Bar |'],
];
const NAME: Record<string, string> = { ',': 'commas', ';': 'semicolons', '\t': 'tabs', '|': 'bars' };
const INPUT: Record<Mode, { label: string; accept: string; placeholder: string }> = {
  'csv-to-json': { label: 'CSV', accept: '.csv,.tsv,.txt,text/csv,text/plain', placeholder: 'name,city\nAnn,Paris' },
  'json-to-csv': { label: 'JSON', accept: '.json,application/json,text/plain', placeholder: '[{"name":"Ann","city":"Paris"}]' },
  'csv-cleaner': { label: 'CSV', accept: '.csv,.tsv,.txt,text/csv,text/plain', placeholder: 'name,city\n Ann ,Paris\nAnn,Paris' },
  'json-validator': { label: 'JSON', accept: '.json,application/json,text/plain', placeholder: '{"users":[{"name":"Ann"}]}' },
  'json-diff': { label: 'First JSON (before)', accept: '.json,application/json,text/plain', placeholder: '{"a":1}' },
};

export function TextInput({ id, label, value, onChange, accept, placeholder }: { id: string; label: string; value: string; onChange: (v: string) => void; accept: string; placeholder: string }) {
  const [note, setNote] = useState('');
  return (
    <div className="tb-field">
      <div className="tb-actions">
        <label htmlFor={id} className="text-sm font-semibold text-(--text-strong)">
          {label}
        </label>
        <label className="btn-secondary ml-auto">
          Open a file
          <input
            type="file"
            className="sr-only"
            accept={accept}
            onChange={async (e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (!f) return;
              if (f.size > LIMITS.data.maxChars * 2) {
                setNote(`"${f.name}" is ${formatBytes(f.size)}. That is too large to open here.`);
                return;
              }
              setNote(`Opened ${f.name}.`);
              onChange(await f.text());
            }}
          />
        </label>
      </div>
      <textarea id={id} className="input tb-textarea tb-code" spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      {note && <span className="text-xs muted">{note}</span>}
    </div>
  );
}

export const where = (e: JsonError) => `Line ${e.line}, column ${e.column}${e.path ? ` (at ${e.path})` : ''}: ${e.message}`;

export default function DataTool({ mode }: { mode: Mode }) {
  const [text, setText] = useState('');
  const [other, setOther] = useState('');
  const [sep, setSep] = useState<Delimiter | 'auto'>('auto');
  const [header, setHeader] = useState(true);
  const [types, setTypes] = useState(false);
  const [protect, setProtect] = useState(true);
  const [trim, setTrim] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(true);
  const [dedupe, setDedupe] = useState(true);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [output, setOutput] = useState('');
  const [paths, setPaths] = useState<PathRow[] | null>(null);
  const [diffs, setDiffs] = useState<Difference[] | null>(null);
  const [filter, setFilter] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const delimiter = sep === 'auto' ? undefined : sep;
  const done = (msg: string) => {
    setPhase('done');
    setMessage(msg);
  };
  const failed = (msg: string) => {
    setPhase('error');
    setMessage(msg);
  };

  const run = () => {
    setOutput('');
    setPaths(null);
    setDiffs(null);
    try {
      if (mode === 'csv-to-json') {
        const r = csvToJson(text, { delimiter, header, detectTypes: types });
        setOutput(r.text);
        done(`${r.rows} ${r.rows === 1 ? 'row' : 'rows'} and ${r.columns} columns, split by ${NAME[r.delimiter]}.`);
      } else if (mode === 'json-to-csv') {
        const r = jsonToCsv(text, { delimiter: delimiter ?? ',', protectFormulas: protect });
        if ('ok' in r) return failed(where(r));
        setOutput(r.text);
        done(`${r.rows} ${r.rows === 1 ? 'row' : 'rows'} and ${r.columns} columns.${r.protectedCells ? ` ${r.protectedCells} ${r.protectedCells === 1 ? 'cell starts' : 'cells start'} like a formula and now begin with ' so a spreadsheet shows ${r.protectedCells === 1 ? 'it' : 'them'} as text.` : ''}`);
      } else if (mode === 'csv-cleaner') {
        const r = cleanCsv(text, { delimiter, trim, dropEmptyRows: dropEmpty, dedupe, ignoreCase, header });
        setOutput(r.text);
        done(`${r.rows} rows kept. Removed ${r.duplicates} repeated and ${r.emptyRows} empty ${r.duplicates + r.emptyRows === 1 ? 'row' : 'rows'}; trimmed ${r.trimmed} ${r.trimmed === 1 ? 'cell' : 'cells'}.`);
      } else if (mode === 'json-validator') {
        const r = jsonPaths(text);
        if (!r.ok) return failed(where(r));
        setPaths(r.rows);
        done(`Valid JSON with ${r.total.toLocaleString('en')} values.${r.total > MAX_PATHS ? ` The first ${MAX_PATHS.toLocaleString('en')} paths are listed.` : ''}`);
      } else if (mode === 'json-diff') {
        const r = jsonDiff(text, other);
        if (!r.ok) return failed(`${r.side === 'before' ? 'First' : 'Second'} JSON. ${where(r)}`);
        setDiffs(r.differences);
        done(r.total === 0 ? 'No differences: the two hold the same data.' : `${r.total} ${r.total === 1 ? 'difference' : 'differences'}.${r.total > MAX_DIFFERENCES ? ` The first ${MAX_DIFFERENCES} are listed.` : ''}`);
      }
    } catch (e) {
      failed(messageOf(e));
    }
  };

  const outFile = { 'csv-to-json': ['data.json', 'application/json'], 'json-to-csv': ['data.csv', 'text/csv'], 'csv-cleaner': ['clean.csv', 'text/csv'] } as Record<string, [string, string]>;
  const action = { 'csv-to-json': 'Convert to JSON', 'json-to-csv': 'Convert to CSV', 'csv-cleaner': 'Clean CSV', 'json-validator': 'Check JSON', 'json-diff': 'Compare JSON' }[mode];
  const isCsvIn = mode === 'csv-to-json' || mode === 'csv-cleaner';
  const shown = paths && filter.trim() ? paths.filter((p) => p.path.toLowerCase().includes(filter.trim().toLowerCase())) : paths;

  return (
    <div className="tb-tool">
      <TextInput id="data-in" label={INPUT[mode].label} value={text} onChange={setText} accept={INPUT[mode].accept} placeholder={INPUT[mode].placeholder} />
      {mode === 'json-diff' && <TextInput id="data-other" label="Second JSON (after)" value={other} onChange={setOther} accept={INPUT[mode].accept} placeholder='{"a":2}' />}

      {(isCsvIn || mode === 'json-to-csv') && (
        <fieldset className="tb-options">
          <legend className="tb-legend">Settings</legend>
          <label className="tb-field">
            <span className="text-sm">{isCsvIn ? 'Columns are split by' : 'Split columns by'}</span>
            <select className="input" value={sep} onChange={(e) => setSep(e.target.value as Delimiter | 'auto')}>
              {SEPARATORS.filter(([v]) => isCsvIn || v !== 'auto').map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {isCsvIn && (
            <label className="tb-choice">
              <input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} />
              The first row names the columns
            </label>
          )}
          {mode === 'csv-to-json' && (
            <label className="tb-choice">
              <input type="checkbox" checked={types} onChange={(e) => setTypes(e.target.checked)} />
              Turn plain numbers and true/false into JSON numbers and booleans
            </label>
          )}
          {mode === 'json-to-csv' && (
            <label className="tb-choice">
              <input type="checkbox" checked={protect} onChange={(e) => setProtect(e.target.checked)} />
              Stop spreadsheets running formulas from the data
            </label>
          )}
          {mode === 'csv-cleaner' && (
            <>
              <label className="tb-choice">
                <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} />
                Remove spaces at the start and end of cells
              </label>
              <label className="tb-choice">
                <input type="checkbox" checked={dropEmpty} onChange={(e) => setDropEmpty(e.target.checked)} />
                Remove empty rows
              </label>
              <label className="tb-choice">
                <input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} />
                Remove repeated rows
              </label>
              <label className="tb-choice">
                <input type="checkbox" checked={ignoreCase} disabled={!dedupe} onChange={(e) => setIgnoreCase(e.target.checked)} />
                Treat capitals and small letters as the same
              </label>
            </>
          )}
        </fieldset>
      )}

      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim() || (mode === 'json-diff' && !other.trim())}>
          {action}
        </button>
      </div>

      <Status phase={phase} message={message} />

      {output && outFile[mode] && <CodeBlock label="Result" text={output} file={outFile[mode][0]} type={outFile[mode][1]} />}

      {shown && (
        <div className="tb-field">
          <label className="tb-field">
            <span className="text-sm">Find a path</span>
            <input className="input" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="users" />
          </label>
          <div className="tb-table-wrap">
            <table className="tb-table">
              <thead>
                <tr>
                  <th scope="col">Path</th>
                  <th scope="col">Type</th>
                  <th scope="col">Value</th>
                </tr>
              </thead>
              <tbody>
                {shown.slice(0, 1000).map((p) => (
                  <tr key={p.path}>
                    <td className="tb-code">{p.path}</td>
                    <td>{p.type}</td>
                    <td className="tb-code">{p.preview}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length > 1000 && <span className="text-xs muted">Showing 1,000 of {shown.length.toLocaleString('en')}. Type to narrow the list.</span>}
        </div>
      )}

      {diffs && diffs.length > 0 && (
        <div className="tb-table-wrap">
          <table className="tb-table">
            <thead>
              <tr>
                <th scope="col">Path</th>
                <th scope="col">Change</th>
                <th scope="col">Before</th>
                <th scope="col">After</th>
              </tr>
            </thead>
            <tbody>
              {diffs.map((d) => (
                <tr key={d.path} className={`is-${d.change}`}>
                  <td className="tb-code">{d.path}</td>
                  <td>{d.change}</td>
                  <td className="tb-code">{d.before ?? ''}</td>
                  <td className="tb-code">{d.after ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
