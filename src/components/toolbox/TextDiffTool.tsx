import { useState } from 'react';
import { diffAsText, textDiff, type DiffResult } from '../../lib/toolbox/textDiff';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

/** Compare two texts (D22 batch 4). Its own island, so only this page loads the diff library. */
const ACCEPT = '.txt,.md,.csv,.json,.log,text/plain';

export default function TextDiffTool() {
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');
  const [by, setBy] = useState<'lines' | 'words'>('lines');
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [result, setResult] = useState<DiffResult | null>(null);
  const [shownBy, setShownBy] = useState<'lines' | 'words'>('lines');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setResult(null);
    try {
      const r = textDiff(before, after, { by, ignoreCase, ignoreWhitespace });
      const unit = by === 'lines' ? 'line' : 'word';
      const n = (k: number) => `${k.toLocaleString('en')} ${unit}${k === 1 ? '' : 's'}`;
      setResult(r);
      setShownBy(by);
      setPhase('done');
      setMessage(r.added === 0 && r.removed === 0 ? 'No differences.' : `${n(r.added)} added, ${n(r.removed)} removed.`);
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <div className="tb-pair">
        <TextInput id="diff-before" label="First text (before)" value={before} onChange={setBefore} accept={ACCEPT} placeholder="The old version" />
        <TextInput id="diff-after" label="Second text (after)" value={after} onChange={setAfter} accept={ACCEPT} placeholder="The new version" />
      </div>
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-choice">
          <input type="radio" name="by" checked={by === 'lines'} onChange={() => setBy('lines')} />
          Compare lines
        </label>
        <label className="tb-choice">
          <input type="radio" name="by" checked={by === 'words'} onChange={() => setBy('words')} />
          Compare words
        </label>
        <label className="tb-choice">
          <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
          Treat capitals and small letters as the same
        </label>
        {by === 'lines' && (
          <label className="tb-choice">
            <input type="checkbox" checked={ignoreWhitespace} onChange={(e) => setIgnoreWhitespace(e.target.checked)} />
            Ignore spaces
          </label>
        )}
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!before && !after}>
          Compare texts
        </button>
      </div>
      <Status phase={phase} message={message} />
      {result && (result.added > 0 || result.removed > 0) && (
        <>
          <div className="tb-diff" role="region" aria-label="Differences">
            {shownBy === 'lines' ? (
              result.parts.flatMap((p, i) =>
                p.value
                  .replace(/\r?\n$/, '')
                  .split(/\r?\n/)
                  .map((line, j) => {
                    const Tag = p.kind === 'added' ? 'ins' : p.kind === 'removed' ? 'del' : 'span';
                    const mark = p.kind === 'added' ? '+ ' : p.kind === 'removed' ? '- ' : '  ';
                    return (
                      <Tag key={`${i}-${j}`} className={`tb-diff-line is-${p.kind}`}>
                        {mark}
                        {line}
                      </Tag>
                    );
                  }),
              )
            ) : (
              <p className="tb-diff-words">
                {result.parts.map((p, i) =>
                  p.kind === 'added' ? (
                    <ins key={i} className="is-added">
                      {p.value}
                    </ins>
                  ) : p.kind === 'removed' ? (
                    <del key={i} className="is-removed">
                      {p.value}
                    </del>
                  ) : (
                    <span key={i}>{p.value}</span>
                  ),
                )}
              </p>
            )}
          </div>
          {shownBy === 'lines' && <CodeBlock label="As text (+ added, - removed)" text={diffAsText(result)} file="diff.txt" />}
        </>
      )}
    </div>
  );
}
