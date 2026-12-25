import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * HTML to Markdown (D22 batch 9), on turndown (MIT) with its GitHub plugin for tables, strikethrough and task
 * lists. In the browser turndown reads the HTML with DOMParser, which runs no scripts and loads no pictures or
 * links. Scripts, styles, forms and embedded frames are dropped rather than turned into text.
 */

const DROP = ['script', 'style', 'noscript', 'template', 'iframe', 'object', 'embed', 'form', 'button', 'select', 'input', 'textarea', 'head', 'title', 'meta', 'link', 'svg', 'canvas'] as const;

export function htmlToMarkdown(html: string, o: { headings: 'atx' | 'setext'; bullet: '-' | '*' }): string {
  if (!html.trim()) throw new ToolboxError('empty', 'Paste some HTML first.');
  if (html.length > LIMITS.text.maxChars) throw new ToolboxError('too-large', `That is more than ${LIMITS.text.maxChars.toLocaleString('en')} characters.`);
  const service = new TurndownService({ headingStyle: o.headings, bulletListMarker: o.bullet, codeBlockStyle: 'fenced', emDelimiter: '_', strongDelimiter: '**', hr: '---' });
  service.use(gfm);
  service.remove(DROP as unknown as TurndownService.Filter);
  // "- item" and "1. item" with one space, as most Markdown is written (turndown's own rule puts three).
  service.addRule('listItem', {
    filter: 'li',
    replacement(content, node, options) {
      const parent = node.parentNode as HTMLElement | null;
      let prefix = `${options.bulletListMarker} `;
      if (parent?.nodeName === 'OL') {
        const start = Number(parent.getAttribute('start') ?? '1');
        prefix = `${(Number.isFinite(start) ? start : 1) + Array.prototype.indexOf.call(parent.children, node)}. `;
      }
      const body = content.replace(/^\n+/, '').replace(/\n+$/, '\n').replace(/\n/gm, `\n${' '.repeat(prefix.length)}`);
      return prefix + body + (node.nextSibling && !/\n$/.test(body) ? '\n' : '');
    },
  });
  // ~~two tildes~~, which more Markdown readers understand than one.
  service.addRule('strikethrough', { filter: ['del', 's', 'strike'] as TurndownService.Filter, replacement: (content) => `~~${content}~~` });
  const md = service.turndown(html).replace(/\n{3,}/g, '\n\n').trim();
  if (!md) throw new ToolboxError('empty', 'There is no text in that HTML to turn into Markdown.');
  return md + '\n';
}
