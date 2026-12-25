import { useState } from 'react';
import { htmlToMarkdown } from '../../lib/toolbox/htmlMarkdown';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

/** HTML to Markdown (D22 batch 9). Its own island, so only this page loads turndown. */
export default function HtmlMarkdownTool() {
  const [text, setText] = useState('');
  const [headings, setHeadings] = useState<'atx' | 'setext'>('atx');
  const [bullet, setBullet] = useState<'-' | '*'>('-');
  const [output, setOutput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setOutput('');
    try {
      setOutput(htmlToMarkdown(text, { headings, bullet }));
      setPhase('done');
      setMessage('Converted. Scripts, styles and forms were left out.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="html-in" label="HTML" value={text} onChange={setText} accept=".html,.htm,text/html,text/plain" placeholder={'<h2>Hello</h2>\n<p>Some <strong>bold</strong> text and <a href="/about/">a link</a>.</p>'} />
      <fieldset className="tb-options">
        <legend className="tb-legend">Settings</legend>
        <label className="tb-field">
          <span className="text-sm">Headings</span>
          <select className="input" value={headings} onChange={(e) => setHeadings(e.target.value as 'atx' | 'setext')}>
            <option value="atx"># Heading</option>
            <option value="setext">Heading, underlined with ===</option>
          </select>
        </label>
        <label className="tb-field">
          <span className="text-sm">List items start with</span>
          <select className="input" value={bullet} onChange={(e) => setBullet(e.target.value as '-' | '*')}>
            <option value="-">- (dash)</option>
            <option value="*">* (star)</option>
          </select>
        </label>
      </fieldset>
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          Convert to Markdown
        </button>
      </div>
      <Status phase={phase} message={message} />
      {output && <CodeBlock label="Markdown" text={output} file="page.md" type="text/markdown" />}
    </div>
  );
}
