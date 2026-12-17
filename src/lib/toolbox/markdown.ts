import { Lexer, type Token, type Tokens } from 'marked';
import { ToolboxError } from './errors.ts';

/**
 * Markdown to HTML (D22 batch 4). The marked library only reads the Markdown
 * into tokens; this file writes the HTML itself, escaping every piece of
 * text, so nothing typed can become a script, a style or an event handler.
 * Raw HTML in the Markdown is shown as text. Links keep only http, https,
 * mailto and #anchors; anything else (javascript:, data:) becomes plain text.
 * The page draws the preview from the same tokens with React, never as HTML.
 */
export const MARKDOWN_MAX_CHARS = 500_000;

export function readMarkdown(src: string): Token[] {
  if (src.length > MARKDOWN_MAX_CHARS) {
    throw new ToolboxError('too-long', `The Markdown is too long. The limit is ${MARKDOWN_MAX_CHARS.toLocaleString('en')} characters.`);
  }
  if (src.trim() === '') throw new ToolboxError('empty', 'Paste or type some Markdown first.');
  return new Lexer({ gfm: true, breaks: false }).lex(src);
}

const ENTITY: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', reg: '®', mdash: '—', ndash: '–', hellip: '…' };
/** Turn the common character references in Markdown text into the characters. */
export function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (m, code: string) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : '\ufffd';
    }
    return ENTITY[code.toLowerCase()] ?? m;
  });
}

/** A link target that is safe to keep, or null. */
export function safeHref(href: string): string | null {
  const h = decodeEntities(href).trim();
  if (/^#[^\s]*$/.test(h)) return h;
  if (/^mailto:[^\s<>"]+$/i.test(h)) return h;
  if (/^https?:\/\/[^\s<>"]+$/i.test(h)) return h;
  return null;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const text = (s: string) => esc(decodeEntities(s));

function inline(tokens: Token[] | undefined): string {
  if (!tokens) return '';
  return tokens
    .map((t): string => {
      switch (t.type) {
        case 'text':
          return 'tokens' in t && t.tokens ? inline(t.tokens) : text(t.text);
        case 'escape':
          return esc(t.text);
        case 'strong':
          return `<strong>${inline(t.tokens)}</strong>`;
        case 'em':
          return `<em>${inline(t.tokens)}</em>`;
        case 'del':
          return `<del>${inline(t.tokens)}</del>`;
        case 'codespan':
          return `<code>${text(t.text)}</code>`;
        case 'br':
          return '<br>';
        case 'link': {
          const href = safeHref((t as Tokens.Link).href);
          const title = (t as Tokens.Link).title;
          return href ? `<a href="${esc(href)}"${title ? ` title="${text(title)}"` : ''}>${inline(t.tokens)}</a>` : inline(t.tokens);
        }
        case 'image': {
          const href = safeHref((t as Tokens.Image).href);
          return href ? `<img src="${esc(href)}" alt="${text(t.text)}">` : text(t.text);
        }
        case 'checkbox':
          return `<input type="checkbox" disabled${(t as Tokens.Checkbox).checked ? ' checked' : ''}> `;
        case 'html':
          return esc(t.text);
        default:
          return 'text' in t && typeof t.text === 'string' ? text(t.text) : '';
      }
    })
    .join('');
}

function block(tokens: Token[]): string {
  const out: string[] = [];
  for (const t of tokens) {
    switch (t.type) {
      case 'space':
      case 'def':
        break;
      case 'heading':
        out.push(`<h${t.depth}>${inline(t.tokens)}</h${t.depth}>`);
        break;
      case 'paragraph':
        out.push(`<p>${inline(t.tokens)}</p>`);
        break;
      case 'text':
        out.push(inline('tokens' in t && t.tokens ? t.tokens : [t]));
        break;
      case 'blockquote':
        out.push(`<blockquote>\n${block(t.tokens ?? [])}\n</blockquote>`);
        break;
      case 'code': {
        const lang = typeof t.lang === 'string' && /^[\w+#.-]{1,30}$/.test(t.lang) ? ` class="language-${esc(t.lang)}"` : '';
        out.push(`<pre><code${lang}>${esc(t.text)}</code></pre>`);
        break;
      }
      case 'hr':
        out.push('<hr>');
        break;
      case 'checkbox':
        out.push(inline([t]));
        break;
      case 'list': {
        const l = t as Tokens.List;
        const tag = l.ordered ? 'ol' : 'ul';
        const start = l.ordered && typeof l.start === 'number' && l.start !== 1 ? ` start="${l.start}"` : '';
        const items = l.items.map((i) => `<li>${l.loose ? block(i.tokens) : block(i.tokens).replace(/\n/g, '')}</li>`);
        out.push(`<${tag}${start}>\n${items.join('\n')}\n</${tag}>`);
        break;
      }
      case 'table': {
        const tb = t as Tokens.Table;
        const align = (i: number) => (tb.align[i] ? ` style="text-align:${tb.align[i]}"` : '');
        const head = tb.header.map((c, i) => `<th${align(i)}>${inline(c.tokens)}</th>`).join('');
        const rows = tb.rows.map((r) => `<tr>${r.map((c, i) => `<td${align(i)}>${inline(c.tokens)}</td>`).join('')}</tr>`);
        out.push(`<table>\n<thead><tr>${head}</tr></thead>\n<tbody>\n${rows.join('\n')}\n</tbody>\n</table>`);
        break;
      }
      case 'html':
        out.push(`<p>${esc(t.text.trim())}</p>`);
        break;
      default:
        if ('text' in t && typeof t.text === 'string') out.push(`<p>${text(t.text)}</p>`);
    }
  }
  return out.join('\n');
}

/** Markdown to HTML you can paste into a page. Every piece of text is escaped. */
export function markdownToHtml(src: string): { html: string; tokens: Token[] } {
  const tokens = readMarkdown(src);
  return { html: block(tokens) + '\n', tokens };
}
