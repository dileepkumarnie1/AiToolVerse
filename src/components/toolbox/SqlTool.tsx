import { useState } from 'react';
import { formatSql, SQL_DIALECTS, type SqlDialect, type SqlOptions } from '../../lib/toolbox/sql';
import { CodeBlock, IndentSelect, messageOf, Status, TextInput, type Indent, type Phase } from './shared';

/** SQL formatter (D22 batch 9). Its own island, so only this page loads sql-formatter. */
export default function SqlTool() {
  const [text, setText] = useState('');
  const [dialect, setDialect] = useState<SqlDialect>('sql');
  const [indent, setIndent] = useState<Indent>(2);
  const [keywordCase, setCase] = useState<SqlOptions['keywordCase']>('upper');
  const [output, setOutput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setOutput('');
    try {
      setOutput(formatSql(text, { dialect, indent, keywordCase }));
      setPhase('done');
      setMessage('Formatted. The query was not run.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="sql-in" label="SQL" value={text} onChange={setText} accept=".sql,text/plain" placeholder="select id, name from users where active = 1 order by name" />
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-field">
          <span className="text-sm">Dialect</span>
          <select className="input" value={dialect} onChange={(e) => setDialect(e.target.value as SqlDialect)}>
            {SQL_DIALECTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
        <IndentSelect value={indent} onChange={setIndent} />
        <label className="tb-field">
          <span className="text-sm">Keywords</span>
          <select className="input" value={keywordCase} onChange={(e) => setCase(e.target.value as SqlOptions['keywordCase'])}>
            <option value="upper">UPPER CASE</option>
            <option value="lower">lower case</option>
            <option value="preserve">As written</option>
          </select>
        </label>
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          Format SQL
        </button>
      </div>
      <Status phase={phase} message={message} />
      {output && <CodeBlock label="Result" text={output} file="query.sql" type="application/sql" />}
    </div>
  );
}
