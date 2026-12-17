import { useRef, useState } from 'react';
import { CASE_LABEL, convertCase, dedupeLines, findReplace, SORT_LABEL, sortLines, type CaseMode, type ReplaceOptions, type SortOrder } from '../../lib/toolbox/textTools';
import { ToolboxError, type ToolboxErrorCode } from '../../lib/toolbox/errors';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

/**
 * Case converter, remove duplicate lines, sort lines and find and replace
 * (D22 batch 4). Text stays in this tab. A regular expression runs in a
 * worker that is stopped after a few seconds, so a slow pattern cannot
 * freeze the page.
 */
type Mode = 'case-converter' | 'remove-duplicate-lines' | 'sort-lines' | 'find-and-replace';

export const REGEX_TIMEOUT_MS = 3000;
const ACCEPT = '.txt,.csv,.md,.log,.json,text/plain';
const lines = (n: number) => `${n.toLocaleString('en')} ${n === 1 ? 'line' : 'lines'}`;

function runInWorker(text: string, find: string, replace: string, opts: ReplaceOptions): Promise<{ text: string; count: number }> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../../lib/toolbox/replaceWorker.ts', import.meta.url), { type: 'module' });
    const timer = setTimeout(() => {
      worker.terminate();
      reject(new ToolboxError('timeout', `The pattern took more than ${REGEX_TIMEOUT_MS / 1000} seconds, so it was stopped. Patterns such as (a+)+ can run for a very long time; try a simpler one.`));
    }, REGEX_TIMEOUT_MS);
    worker.onmessage = (e: MessageEvent<{ ok: boolean; text?: string; count?: number; code?: ToolboxErrorCode; message?: string }>) => {
      clearTimeout(timer);
      worker.terminate();
      if (e.data.ok) resolve({ text: e.data.text ?? '', count: e.data.count ?? 0 });
      else reject(e.data.code ? new ToolboxError(e.data.code, e.data.message ?? '') : new Error('replace failed'));
    };
    worker.onerror = () => {
      clearTimeout(timer);
      worker.terminate();
      reject(new ToolboxError('unsupported', 'The replace could not run in this browser.'));
    };
    worker.postMessage({ text, find, replace, opts });
  });
}

export default function TextTools({ mode }: { mode: Mode }) {
  const [text, setText] = useState('');
  const [caseMode, setCaseMode] = useState<CaseMode>('title');
  const [order, setOrder] = useState<SortOrder>('az');
  const [ignoreCase, setIgnoreCase] = useState(mode === 'sort-lines');
  const [trim, setTrim] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(false);
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');
  const [regex, setRegex] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [multiline, setMultiline] = useState(false);
  const [output, setOutput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const busy = useRef(false);

  const done = (out: string, msg: string) => {
    setOutput(out);
    setPhase('done');
    setMessage(msg);
  };

  const run = async () => {
    if (busy.current) return;
    setOutput('');
    try {
      if (mode === 'case-converter') {
        done(convertCase(text, caseMode), `Changed to ${CASE_LABEL[caseMode]}.`);
      } else if (mode === 'remove-duplicate-lines') {
        const r = dedupeLines(text, { trim, ignoreCase, dropEmpty });
        done(r.text, `Kept ${lines(r.kept)}. Removed ${lines(r.removed)} that repeated${dropEmpty ? ` and ${lines(r.emptyRemoved)} that were empty` : ''}.`);
      } else if (mode === 'sort-lines') {
        const r = sortLines(text, { order, ignoreCase, dropEmpty });
        done(r.text, `Sorted ${lines(r.lines)}: ${SORT_LABEL[order]}.`);
      } else {
        const opts: ReplaceOptions = { regex, matchCase, wholeWord: !regex && wholeWord, multiline: regex && multiline };
        let r: { text: string; count: number };
        if (regex) {
          busy.current = true;
          setPhase('working');
          setMessage('Searching…');
          r = await runInWorker(text, find, replace, opts);
        } else {
          r = findReplace(text, find, replace, opts);
        }
        done(r.text, r.count === 0 ? 'No matches. The text is unchanged.' : `Replaced ${r.count.toLocaleString('en')} ${r.count === 1 ? 'match' : 'matches'}.`);
      }
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    } finally {
      busy.current = false;
    }
  };

  const action = { 'case-converter': 'Change case', 'remove-duplicate-lines': 'Remove duplicates', 'sort-lines': 'Sort lines', 'find-and-replace': 'Replace all' }[mode];

  return (
    <div className="tb-tool">
      <TextInput id="text-in" label="Text" value={text} onChange={setText} accept={ACCEPT} placeholder={mode === 'case-converter' ? 'Type or paste text' : 'One item\nper line'} />

      {mode === 'find-and-replace' && (
        <div className="tb-pair">
          <label className="tb-field">
            <span className="text-sm font-semibold text-(--text-strong)">Find</span>
            <input className="input tb-code" value={find} onChange={(e) => setFind(e.target.value)} spellCheck={false} />
          </label>
          <label className="tb-field">
            <span className="text-sm font-semibold text-(--text-strong)">Replace with</span>
            <input className="input tb-code" value={replace} onChange={(e) => setReplace(e.target.value)} spellCheck={false} placeholder="Leave empty to delete" />
          </label>
        </div>
      )}

      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        {mode === 'case-converter' && (
          <label className="tb-field">
            <span className="text-sm">Change to</span>
            <select className="input" value={caseMode} onChange={(e) => setCaseMode(e.target.value as CaseMode)}>
              {(Object.keys(CASE_LABEL) as CaseMode[]).map((c) => (
                <option key={c} value={c}>
                  {CASE_LABEL[c]}
                </option>
              ))}
            </select>
          </label>
        )}
        {mode === 'sort-lines' && (
          <label className="tb-field">
            <span className="text-sm">Order</span>
            <select className="input" value={order} onChange={(e) => setOrder(e.target.value as SortOrder)}>
              {(Object.keys(SORT_LABEL) as SortOrder[]).map((o) => (
                <option key={o} value={o}>
                  {SORT_LABEL[o]}
                </option>
              ))}
            </select>
          </label>
        )}
        {mode === 'remove-duplicate-lines' && (
          <label className="tb-choice">
            <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} />
            Ignore spaces at the start and end of lines
          </label>
        )}
        {(mode === 'remove-duplicate-lines' || mode === 'sort-lines') && (
          <>
            <label className="tb-choice">
              <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
              Treat capitals and small letters as the same
            </label>
            <label className="tb-choice">
              <input type="checkbox" checked={dropEmpty} onChange={(e) => setDropEmpty(e.target.checked)} />
              Remove empty lines
            </label>
          </>
        )}
        {mode === 'case-converter' && <p className="text-xs muted">camelCase, snake_case and the other code styles change each line on its own.</p>}
        {mode === 'find-and-replace' && (
          <>
            <label className="tb-choice">
              <input type="checkbox" checked={matchCase} onChange={(e) => setMatchCase(e.target.checked)} />
              Match capitals and small letters exactly
            </label>
            <label className="tb-choice">
              <input type="checkbox" checked={regex} onChange={(e) => setRegex(e.target.checked)} />
              Regular expression ($1 in the replacement inserts group 1)
            </label>
            {regex ? (
              <label className="tb-choice">
                <input type="checkbox" checked={multiline} onChange={(e) => setMultiline(e.target.checked)} />
                ^ and $ match at every line
              </label>
            ) : (
              <label className="tb-choice">
                <input type="checkbox" checked={wholeWord} onChange={(e) => setWholeWord(e.target.checked)} />
                Whole words only
              </label>
            )}
          </>
        )}
      </fieldset>

      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text || (mode === 'find-and-replace' && !find) || phase === 'working'}>
          {action}
        </button>
      </div>

      <Status phase={phase} message={message} />
      {output !== '' && <CodeBlock label="Result" text={output} file="text.txt" wrap />}
    </div>
  );
}
