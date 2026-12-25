import { minify as minifyCss } from 'csso';
import { minify as minifyJs } from 'terser';
import { checkCode, type CodeLanguage } from './code.ts';
import { ToolboxError } from './errors.ts';

/**
 * Code minifier for HTML, CSS and JavaScript (D22 batch 9). JavaScript goes through terser (BSD-2-Clause): spaces,
 * comments and long local names go; global names stay unless the code is a module. CSS goes through csso (MIT)
 * without reordering rules. HTML is minified here, carefully: comments go (old IE conditional comments stay), runs
 * of spaces become one space so the page looks the same, <pre> and <textarea> are kept exactly, and inline scripts
 * and styles are minified with the same tools, or kept as written if they do not parse. Nothing is run.
 */

export interface MinifyResult {
  text: string;
  before: number;
  after: number;
  /** Things left as written, such as an inline script that did not parse. */
  notes: string[];
}

const bytes = (s: string) => new TextEncoder().encode(s).length;
const isModule = (code: string) => /^\s*(import|export)\b/m.test(code);

async function js(code: string, module: boolean): Promise<string> {
  try {
    const r = await minifyJs(code, { module, compress: { passes: 1 }, mangle: true, format: { comments: false } });
    return r.code ?? '';
  } catch (e) {
    const err = e as { message?: string; line?: number; col?: number };
    const where = err.line ? `Line ${err.line}, column ${(err.col ?? 0) + 1}: ` : '';
    throw new ToolboxError('unreadable', `${where}${err.message ?? 'This JavaScript could not be read.'}`);
  }
}

function css(code: string): string {
  try {
    return minifyCss(code, { restructure: false, comments: false }).css;
  } catch (e) {
    throw new ToolboxError('unreadable', `This CSS could not be read: ${e instanceof Error ? e.message : String(e)}`);
  }
}

const JS_TYPES = new Set(['', 'text/javascript', 'application/javascript', 'module', 'text/ecmascript', 'application/ecmascript']);
const JSON_TYPES = new Set(['application/ld+json', 'application/json', 'importmap', 'speculationrules']);

/** Reads the type="…" of a script tag, lower case, without parameters. */
function scriptType(tag: string): string {
  const m = /\btype\s*=\s*(["']?)([^"'\s>]*)\1/i.exec(tag);
  return (m?.[2] ?? '').toLowerCase().split(';')[0].trim();
}

/** HTML's own spaces: never the non-breaking space, which shows on the page. */
const HTML_SPACE = /[ \t\n\r\f]/;

/** Collapses spaces inside a tag, outside quoted values, and drops the one before > or />. */
function tidyTag(tag: string): string {
  let out = '';
  let quote = '';
  let space = false;
  for (const c of tag) {
    if (quote) {
      out += c;
      if (c === quote) quote = '';
      continue;
    }
    if (HTML_SPACE.test(c)) {
      space = true;
      continue;
    }
    if (space) out += ' ';
    space = false;
    if (c === '"' || c === "'") quote = c;
    out += c;
  }
  return out.replace(/ (\/?>)$/, '$1');
}

async function html(text: string, notes: string[]): Promise<string> {
  const out: string[] = [];
  let pre = 0;
  let i = 0;
  const lower = text.toLowerCase();
  // True when the last thing written ends in a space, so the next run of spaces (after a removed comment) adds none.
  const endsInSpace = () => out.length > 0 && out[out.length - 1].endsWith(' ');
  while (i < text.length) {
    const lt = text.indexOf('<', i);
    const end = lt === -1 ? text.length : lt;
    if (end > i) {
      const t = text.slice(i, end);
      if (pre) out.push(t);
      else {
        const collapsed = t.replace(/[ \t\n\r\f]+/g, ' ');
        out.push(collapsed.startsWith(' ') && endsInSpace() ? collapsed.slice(1) : collapsed);
      }
    }
    if (lt === -1) break;
    i = lt;
    if (text.startsWith('<!--', i)) {
      const close = text.indexOf('-->', i + 4);
      const stop = close === -1 ? text.length : close + 3;
      const comment = text.slice(i, stop);
      if (/^<!--\[if\b/i.test(comment) || /<!\[endif\]-->$/i.test(comment)) out.push(comment);
      i = stop;
      continue;
    }
    if (text[i + 1] === '!' || text[i + 1] === '?') {
      const close = text.indexOf('>', i);
      const stop = close === -1 ? text.length : close + 1;
      out.push(tidyTag(text.slice(i, stop)));
      i = stop;
      continue;
    }
    if (!/[a-zA-Z\/]/.test(text[i + 1] ?? '')) {
      out.push('<');
      i++;
      continue;
    }
    // A tag: find its end, outside quoted values.
    let j = i + 1;
    let quote = '';
    for (; j < text.length; j++) {
      const c = text[j];
      if (quote) (c === quote) && (quote = '');
      else if (c === '"' || c === "'") quote = c;
      else if (c === '>') break;
    }
    const tag = text.slice(i, Math.min(j + 1, text.length));
    i = j + 1;
    const closing = tag[1] === '/';
    const name = /^<\/?([a-zA-Z][\w:-]*)/.exec(tag)?.[1].toLowerCase() ?? '';
    out.push(tidyTag(tag));
    if (name === 'pre') pre = Math.max(0, pre + (closing ? -1 : tag.endsWith('/>') ? 0 : 1));
    if (closing || tag.endsWith('/>') || !['script', 'style', 'textarea'].includes(name)) continue;
    // Raw text: up to the matching close tag.
    const close = lower.indexOf(`</${name}`, i);
    const stop = close === -1 ? text.length : close;
    const body = text.slice(i, stop);
    i = stop;
    if (name === 'textarea' || !body.trim()) {
      out.push(body);
      continue;
    }
    try {
      if (name === 'style') out.push(css(body));
      else {
        const type = scriptType(tag);
        if (JS_TYPES.has(type)) out.push(await js(body, type === 'module'));
        else if (JSON_TYPES.has(type)) out.push(JSON.stringify(JSON.parse(body)));
        else out.push(body);
      }
    } catch {
      notes.push(`An inline ${name === 'style' ? 'style' : 'script'} could not be read, so it was kept as written.`);
      out.push(body);
    }
  }
  return out.join('').trim() + '\n';
}

/** Minifies HTML, CSS or JavaScript, and says how much smaller it got. */
export async function minifyCode(text: string, language: CodeLanguage): Promise<MinifyResult> {
  checkCode(text);
  const notes: string[] = [];
  const result = language === 'js' ? await js(text, isModule(text)) : language === 'css' ? css(text) : await html(text, notes);
  return { text: result, before: bytes(text), after: bytes(result), notes };
}
