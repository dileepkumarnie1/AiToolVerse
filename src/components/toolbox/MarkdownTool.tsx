import { useState, type ReactNode } from 'react';
import type { Token, Tokens } from 'marked';
import { decodeEntities, markdownToHtml, safeHref } from '../../lib/toolbox/markdown';
import { CodeBlock, messageOf, Status, TextInput, type Phase } from './shared';

/**
 * Markdown to HTML with a preview (D22 batch 4). The preview is built from
 * the Markdown's tokens as React elements, never set as HTML, so nothing
 * typed can run. Images show as their description, because this page loads
 * nothing from other sites.
 */
const ALIGN = { left: 'is-left', center: 'is-center', right: 'is-right' } as const;

export function Inline({ tokens }: { tokens?: Token[] }): ReactNode {
  if (!tokens) return null;
  return tokens.map((t, i) => {
    switch (t.type) {
      case 'text':
        return 'tokens' in t && t.tokens ? <Inline key={i} tokens={t.tokens} /> : decodeEntities(t.text);
      case 'escape':
        return t.text;
      case 'strong':
        return (
          <strong key={i}>
            <Inline tokens={t.tokens} />
          </strong>
        );
      case 'em':
        return (
          <em key={i}>
            <Inline tokens={t.tokens} />
          </em>
        );
      case 'del':
        return (
          <del key={i}>
            <Inline tokens={t.tokens} />
          </del>
        );
      case 'codespan':
        return <code key={i}>{decodeEntities(t.text)}</code>;
      case 'br':
        return <br key={i} />;
      case 'link': {
        const href = safeHref((t as Tokens.Link).href);
        return href ? (
          <a key={i} href={href} title={(t as Tokens.Link).title ?? undefined} rel="nofollow noopener noreferrer" target="_blank">
            <Inline tokens={t.tokens} />
          </a>
        ) : (
          <Inline key={i} tokens={t.tokens} />
        );
      }
      case 'image':
        return (
          <span key={i} className="tb-md-image">
            [image: {decodeEntities(t.text) || 'no description'}]
          </span>
        );
      case 'checkbox':
        return <input key={i} type="checkbox" disabled checked={(t as Tokens.Checkbox).checked} aria-label={(t as Tokens.Checkbox).checked ? 'Done' : 'Not done'} />;
      case 'html':
        return t.text;
      default:
        return 'text' in t && typeof t.text === 'string' ? decodeEntities(t.text) : null;
    }
  });
}

export function Blocks({ tokens }: { tokens: Token[] }): ReactNode {
  return tokens.map((t, i) => {
    switch (t.type) {
      case 'space':
      case 'def':
        return null;
      case 'heading': {
        const H = `h${Math.min(6, Math.max(1, t.depth))}` as 'h1';
        return (
          <H key={i}>
            <Inline tokens={t.tokens} />
          </H>
        );
      }
      case 'paragraph':
        return (
          <p key={i}>
            <Inline tokens={t.tokens} />
          </p>
        );
      case 'text':
        return <Inline key={i} tokens={'tokens' in t && t.tokens ? t.tokens : [t]} />;
      case 'checkbox':
        return <Inline key={i} tokens={[t]} />;
      case 'blockquote':
        return (
          <blockquote key={i}>
            <Blocks tokens={t.tokens ?? []} />
          </blockquote>
        );
      case 'code':
        return (
          <pre key={i}>
            <code>{t.text}</code>
          </pre>
        );
      case 'hr':
        return <hr key={i} />;
      case 'list': {
        const l = t as Tokens.List;
        const items = l.items.map((it, j) => (
          <li key={j}>
            <Blocks tokens={it.tokens} />
          </li>
        ));
        return l.ordered ? (
          <ol key={i} start={typeof l.start === 'number' ? l.start : undefined}>
            {items}
          </ol>
        ) : (
          <ul key={i}>{items}</ul>
        );
      }
      case 'table': {
        const tb = t as Tokens.Table;
        const cls = (j: number) => (tb.align[j] ? ALIGN[tb.align[j] as keyof typeof ALIGN] : undefined);
        return (
          <table key={i}>
            <thead>
              <tr>
                {tb.header.map((c, j) => (
                  <th key={j} className={cls(j)}>
                    <Inline tokens={c.tokens} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tb.rows.map((r, k) => (
                <tr key={k}>
                  {r.map((c, j) => (
                    <td key={j} className={cls(j)}>
                      <Inline tokens={c.tokens} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        );
      }
      case 'html':
        return <p key={i}>{t.text.trim()}</p>;
      default:
        return 'text' in t && typeof t.text === 'string' ? <p key={i}>{decodeEntities(t.text)}</p> : null;
    }
  });
}

export default function MarkdownTool() {
  const [text, setText] = useState('');
  const [html, setHtml] = useState('');
  const [tokens, setTokens] = useState<Token[] | null>(null);
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');

  const run = () => {
    setTokens(null);
    setHtml('');
    try {
      const r = markdownToHtml(text);
      setTokens(r.tokens);
      setHtml(r.html);
      setPhase('done');
      setMessage('Converted. Raw HTML in the Markdown is kept as text.');
    } catch (e) {
      setPhase('error');
      setMessage(messageOf(e));
    }
  };

  return (
    <div className="tb-tool">
      <TextInput id="md-in" label="Markdown" value={text} onChange={setText} accept=".md,.markdown,.txt,text/markdown,text/plain" placeholder={'# Title\n\nSome **bold** text and a [link](#notes).'} />
      <div className="tb-actions">
        <button type="button" className="btn-primary" onClick={run} disabled={!text.trim()}>
          Convert to HTML
        </button>
      </div>
      <Status phase={phase} message={message} />
      {tokens && (
        <div className="tb-field">
          <span className="text-sm font-semibold text-(--text-strong)">Preview</span>
          <div className="tb-md" role="region" aria-label="Preview">
            <Blocks tokens={tokens} />
          </div>
        </div>
      )}
      {html && <CodeBlock label="HTML" text={html} file="page.html" type="text/html" />}
    </div>
  );
}
