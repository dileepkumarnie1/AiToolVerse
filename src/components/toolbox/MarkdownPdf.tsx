import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Token } from 'marked';
import { readMarkdown } from '../../lib/toolbox/markdown';
import { Blocks } from './MarkdownTool';
import { messageOf, Status, TextInput, type Phase } from './shared';

/**
 * Markdown to PDF (D22 batch 6). The Markdown is drawn as a clean page and the
 * browser's own print dialog saves it as a PDF, so every language and emoji
 * prints with the fonts on this device. Nothing is uploaded.
 */
export default function MarkdownPdf() {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [tokens, setTokens] = useState<Token[] | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const done = () => document.body.classList.remove('is-printing-md');
    window.addEventListener('afterprint', done);
    return () => window.removeEventListener('afterprint', done);
  }, []);

  const preview = () => {
    try {
      setTokens(readMarkdown(text));
      setPhase('done');
      setMessage('Ready. Check the page, then save it as a PDF.');
    } catch (e) {
      setTokens(null);
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  const print = () => {
    const before = document.title;
    if (title.trim()) document.title = title.trim();
    document.body.classList.add('is-printing-md');
    window.print();
    document.title = before;
  };

  return (
    <div className="tb-tool">
      <TextInput id="mdpdf-in" label="Markdown" value={text} onChange={setText} accept=".md,.markdown,.txt,text/markdown,text/plain" placeholder={'# Title\n\nPaste the answer from your AI chat.'} />
      <label className="tb-field">
        <span className="text-sm font-semibold text-(--text-strong)">File name (optional)</span>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="My notes" maxLength={120} />
      </label>
      <div className="tb-actions">
        <button type="button" className="btn-secondary" onClick={preview} disabled={!text.trim()}>
          Show the page
        </button>
        <button type="button" className="btn-primary" onClick={print} disabled={!tokens}>
          Save as PDF
        </button>
      </div>
      <Status phase={phase} message={message} />
      {tokens && (
        <>
          <p className="text-xs muted">In the print window, choose "Save as PDF" as the printer.</p>
          <div className="tb-md" role="region" aria-label="Page preview">
            <Blocks tokens={tokens} />
          </div>
          {createPortal(
            <div className="tb-print-root">
              <div className="tb-md">
                <Blocks tokens={tokens} />
              </div>
            </div>,
            document.body,
          )}
        </>
      )}
    </div>
  );
}
