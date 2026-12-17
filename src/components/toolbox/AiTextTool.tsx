import { useState } from 'react';
import { CHARS_PER_TOKEN, cleanAiText, estimateTokens, WINDOWS, type CleanAiOptions, type CleanAiResult, type TokenEstimate } from '../../lib/toolbox/aiText';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

/** A token estimate and a cleaner for AI text (D22 batch 6). Text stays in this tab. */
type Mode = 'token-estimator' | 'clean-ai-text';

const OPTIONS: [keyof CleanAiOptions, string, boolean][] = [
  ['invisible', 'Remove invisible characters (zero-width spaces, soft hyphens, direction marks)', true],
  ['oddSpaces', 'Turn no-break and other odd spaces into plain spaces', true],
  ['quotes', 'Straight quotes instead of curly ones', true],
  ['spacing', 'Tidy spacing: one space between words, no spaces at line ends, at most one empty line', true],
  ['dashes', 'Long dashes (— and –) to a plain hyphen', false],
  ['ellipsis', 'The … character to three dots', false],
  ['markdown', 'Remove Markdown marks (#, **bold**, `code`, links kept as text)', false],
];
const CHANGE_LABEL: Record<keyof CleanAiResult['changes'], string> = {
  invisible: 'invisible characters',
  oddSpaces: 'odd spaces',
  quotes: 'curly quotes',
  dashes: 'long dashes',
  ellipsis: 'ellipses',
  spacing: 'spacing fixes',
  markdown: 'Markdown marks',
};
const fmt = (n: number) => n.toLocaleString('en');
const windowLabel = (w: number) => (w >= 1_000_000 ? `${w / 1_000_000} million` : `${w / 1000}K`);

export default function AiTextTool({ mode }: { mode: Mode }) {
  const [text, setText] = useState('');
  const [opts, setOpts] = useState<CleanAiOptions>(Object.fromEntries(OPTIONS.map(([k, , on]) => [k, on])));
  const [estimate, setEstimate] = useState<TokenEstimate | null>(null);
  const [output, setOutput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setEstimate(null);
    setOutput('');
    try {
      if (mode === 'token-estimator') {
        const e = estimateTokens(text);
        setEstimate(e);
        setPhase('done');
        setMessage(e.low === e.high ? `About ${fmt(e.low)} tokens.` : `About ${fmt(e.low)} to ${fmt(e.high)} tokens.`);
      } else {
        const r = cleanAiText(text, opts);
        setOutput(r.text);
        const made = (Object.keys(r.changes) as (keyof CleanAiResult['changes'])[]).filter((k) => r.changes[k] > 0).map((k) => `${fmt(r.changes[k])} ${CHANGE_LABEL[k]}`);
        setPhase('done');
        setMessage(made.length ? `Fixed ${made.join(', ')}.` : 'Nothing to fix: the text was already clean.');
      }
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="ai-in" label={mode === 'token-estimator' ? 'Prompt or text' : 'Text from an AI chat'} value={text} onChange={setText} accept=".txt,.md,text/plain" placeholder="Paste the text" />

      {mode === 'clean-ai-text' && (
        <fieldset className="tb-options">
          <legend className="tb-legend">What to fix</legend>
          {OPTIONS.map(([k, label]) => (
            <label key={k} className="tb-choice">
              <input type="checkbox" checked={!!opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />
              {label}
            </label>
          ))}
        </fieldset>
      )}

      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          {mode === 'token-estimator' ? 'Estimate tokens' : 'Clean text'}
        </button>
      </div>

      <Status phase={phase} message={message} />

      {estimate && (
        <>
          <div className="tb-table-wrap">
            <table className="tb-table">
              <tbody>
                <tr>
                  <th scope="row">Characters ÷ {CHARS_PER_TOKEN}</th>
                  <td className="tb-code">{fmt(estimate.byCharacters)} tokens</td>
                </tr>
                <tr>
                  <th scope="row">Words × 4/3</th>
                  <td className="tb-code">{fmt(estimate.byWords)} tokens</td>
                </tr>
                <tr>
                  <th scope="row">Characters</th>
                  <td className="tb-code">{fmt(estimate.characters)}</td>
                </tr>
                <tr>
                  <th scope="row">Words</th>
                  <td className="tb-code">{fmt(estimate.words)}</td>
                </tr>
                {estimate.cjk > 0 && (
                  <tr>
                    <th scope="row">Chinese, Japanese or Korean characters (about 1 token each)</th>
                    <td className="tb-code">{fmt(estimate.cjk)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="tb-table-wrap">
            <table className="tb-table">
              <thead>
                <tr>
                  <th scope="col">Context window</th>
                  <th scope="col">This text uses</th>
                </tr>
              </thead>
              <tbody>
                {WINDOWS.map((w) => (
                  <tr key={w}>
                    <td>{windowLabel(w)} tokens</td>
                    <td className="tb-code">{estimate.high > w ? 'does not fit' : `${Math.max(1, Math.round((estimate.high / w) * 100))}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs muted">An estimate, not a count. Each model splits text its own way; code, numbers, other languages and emoji usually take more tokens.</p>
        </>
      )}

      {output !== '' && <CodeBlock label="Clean text" text={output} file="clean.txt" wrap />}
    </div>
  );
}
