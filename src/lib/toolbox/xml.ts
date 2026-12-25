import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * XML formatter and minifier (D22 batch 9). One linear pass over the text builds a small tree, checking that the
 * document is well formed (tags match, one root element, quoted attributes, no duplicate attribute, & starts an
 * entity), and a second pass writes it out. No DTD is read and no entity is expanded, so nothing outside the text is
 * ever fetched. Text is written exactly as it came: only whitespace between tags is changed, never inside an element
 * that mixes text with tags or sets xml:space="preserve".
 */

export interface XmlProblem {
  ok: false;
  message: string;
  line: number;
  column: number;
}

export interface XmlOptions {
  /** Spaces per level, or 'tab'. Ignored when minifying. */
  indent: 2 | 4 | 'tab';
  minify: boolean;
  /** Drop <!-- comments -->. */
  removeComments: boolean;
}

interface Element {
  kind: 'element';
  name: string;
  /** Attributes as written: name, quote and raw value. */
  attrs: { name: string; quote: string; value: string }[];
  children: Node[];
  preserve: boolean;
}
type Node = Element | { kind: 'text'; raw: string } | { kind: 'other'; raw: string; comment: boolean };

const NAME_START = /[A-Za-z_:\u00C0-\uFFFF]/;
const NAME_CHAR = /[A-Za-z0-9_:.\-\u00B7\u00C0-\uFFFF]/;
const SPACE = /[ \t\r\n]/;

function lineColumn(text: string, at: number) {
  let line = 1;
  let last = -1;
  for (let i = 0; i < at && i < text.length; i++) if (text.charCodeAt(i) === 10) (line++, (last = i));
  return { line, column: at - last };
}

/** Checks the &… references in a stretch of text or an attribute value; returns the offset of a bad one, or -1. */
function badAmp(s: string): number {
  let i = s.indexOf('&');
  while (i !== -1) {
    const semi = s.indexOf(';', i + 1);
    if (semi === -1 || semi - i > 40) return i;
    const ref = s.slice(i + 1, semi);
    if (!/^(#[0-9]+|#x[0-9A-Fa-f]+|[A-Za-z_:][A-Za-z0-9_:.\-]*)$/.test(ref)) return i;
    i = s.indexOf('&', semi + 1);
  }
  return -1;
}

/** Parses XML into a tree, or explains the first mistake with its line and column. */
export function parseXml(text: string): { ok: true; nodes: Node[] } | XmlProblem {
  if (text.length > LIMITS.data.maxChars) throw new ToolboxError('too-large', `That is more than ${LIMITS.data.maxChars.toLocaleString('en')} characters.`);
  const fail = (at: number, message: string): XmlProblem => ({ ok: false, message, ...lineColumn(text, at) });
  const top: Node[] = [];
  const stack: { el: Element; at: number }[] = [];
  const add = (n: Node) => (stack.length ? stack[stack.length - 1].el.children : top).push(n);
  let roots = 0;
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0;

  while (i < text.length) {
    const lt = text.indexOf('<', i);
    const end = lt === -1 ? text.length : lt;
    if (end > i) {
      const raw = text.slice(i, end);
      if (!stack.length && raw.trim()) return fail(i, 'Text outside the root element. An XML document has one element that holds everything else.');
      const bad = badAmp(raw);
      if (bad !== -1) return fail(i + bad, '"&" must start an entity such as &amp; or &#38;.');
      if (raw.includes(']]>')) return fail(i + raw.indexOf(']]>'), '"]]>" is not allowed in text.');
      add({ kind: 'text', raw });
    }
    if (lt === -1) break;
    i = lt;

    if (text.startsWith('<!--', i)) {
      const close = text.indexOf('-->', i + 4);
      if (close === -1) return fail(i, 'This comment is never closed with -->.');
      if (text.slice(i + 4, close).includes('--')) return fail(i, '"--" is not allowed inside a comment.');
      add({ kind: 'other', raw: text.slice(i, close + 3), comment: true });
      i = close + 3;
    } else if (text.startsWith('<![CDATA[', i)) {
      if (!stack.length) return fail(i, 'A CDATA section must be inside the root element.');
      const close = text.indexOf(']]>', i + 9);
      if (close === -1) return fail(i, 'This CDATA section is never closed with ]]>.');
      add({ kind: 'text', raw: text.slice(i, close + 3) });
      i = close + 3;
    } else if (text.startsWith('<?', i)) {
      const close = text.indexOf('?>', i + 2);
      if (close === -1) return fail(i, 'This processing instruction is never closed with ?>.');
      const target = /^<\?([^\s?]+)/.exec(text.slice(i, Math.min(close + 2, i + 64)))?.[1] ?? '';
      if (!target) return fail(i, 'A processing instruction needs a name, as in <?xml … ?>.');
      if (target.toLowerCase() === 'xml' && (i > (text.charCodeAt(0) === 0xfeff ? 1 : 0))) return fail(i, 'The <?xml … ?> declaration must come first, before anything else.');
      add({ kind: 'other', raw: text.slice(i, close + 2), comment: false });
      i = close + 2;
    } else if (text.startsWith('<!DOCTYPE', i)) {
      if (stack.length || roots) return fail(i, 'The DOCTYPE must come before the root element.');
      // Skip to the matching '>', past an internal subset in [ … ] and quoted strings.
      let j = i + 9;
      let depth = 0;
      let quote = '';
      for (; j < text.length; j++) {
        const c = text[j];
        if (quote) (c === quote) && (quote = '');
        else if (c === '"' || c === "'") quote = c;
        else if (c === '[') depth++;
        else if (c === ']') depth--;
        else if (c === '>' && depth <= 0) break;
      }
      if (j >= text.length) return fail(i, 'This DOCTYPE is never closed with >.');
      add({ kind: 'other', raw: text.slice(i, j + 1), comment: false });
      i = j + 1;
    } else if (text[i + 1] === '/') {
      let j = i + 2;
      while (j < text.length && NAME_CHAR.test(text[j])) j++;
      const name = text.slice(i + 2, j);
      while (j < text.length && SPACE.test(text[j])) j++;
      if (text[j] !== '>') return fail(i, `The closing tag </${name}> is not finished with >.`);
      const open = stack.pop();
      if (!open) return fail(i, `</${name}> closes a tag that was never opened.`);
      if (open.el.name !== name) {
        const at = lineColumn(text, open.at);
        return fail(i, `</${name}> does not match <${open.el.name}>, opened on line ${at.line}.`);
      }
      i = j + 1;
    } else {
      if (!NAME_START.test(text[i + 1] ?? '')) return fail(i, '"<" must start a tag. Write &lt; for a less-than sign in text.');
      let j = i + 1;
      while (j < text.length && NAME_CHAR.test(text[j])) j++;
      const name = text.slice(i + 1, j);
      if (!stack.length && roots) return fail(i, `<${name}> is a second root element. An XML document has one element that holds everything else.`);
      const el: Element = { kind: 'element', name, attrs: [], children: [], preserve: stack.length ? stack[stack.length - 1].el.preserve : false };
      const seen = new Set<string>();
      let selfClosing = false;
      for (;;) {
        const before = j;
        while (j < text.length && SPACE.test(text[j])) j++;
        if (j >= text.length) return fail(i, `The tag <${name}> is never closed with >.`);
        if (text[j] === '>') break;
        if (text.startsWith('/>', j)) {
          selfClosing = true;
          j++;
          break;
        }
        if (j === before) return fail(j, `Put a space before each attribute in <${name}>.`);
        const a = j;
        if (!NAME_START.test(text[j])) return fail(j, `Unexpected "${text[j]}" in the tag <${name}>.`);
        while (j < text.length && NAME_CHAR.test(text[j])) j++;
        const attr = text.slice(a, j);
        while (j < text.length && SPACE.test(text[j])) j++;
        if (text[j] !== '=') return fail(j, `The attribute ${attr} needs a value, as in ${attr}="…".`);
        j++;
        while (j < text.length && SPACE.test(text[j])) j++;
        const quote = text[j];
        if (quote !== '"' && quote !== "'") return fail(j, `The value of ${attr} must be in quotes.`);
        const close = text.indexOf(quote, j + 1);
        if (close === -1) return fail(j, `The value of ${attr} is never closed with ${quote}.`);
        const value = text.slice(j + 1, close);
        if (value.includes('<')) return fail(j + 1 + value.indexOf('<'), `"<" is not allowed in the value of ${attr}. Write &lt;.`);
        const bad = badAmp(value);
        if (bad !== -1) return fail(j + 1 + bad, `"&" in the value of ${attr} must start an entity such as &amp;.`);
        if (seen.has(attr)) return fail(a, `<${name}> has the attribute ${attr} twice.`);
        seen.add(attr);
        el.attrs.push({ name: attr, quote, value });
        if (attr === 'xml:space') el.preserve = value === 'preserve';
        j = close + 1;
      }
      add(el);
      if (!stack.length) roots++;
      if (!selfClosing) {
        if (stack.length >= LIMITS.json.maxDepth) return fail(i, `The elements are nested more than ${LIMITS.json.maxDepth} deep.`);
        stack.push({ el, at: i });
      } else el.children = [];
      (el as Element & { empty?: boolean }).empty = selfClosing;
      i = j + 1;
    }
  }
  if (stack.length) {
    const open = stack[stack.length - 1];
    return fail(open.at, `<${open.el.name}> is never closed.`);
  }
  if (!roots) return fail(0, 'There is no root element.');
  return { ok: true, nodes: top };
}

const startTag = (el: Element) => `<${el.name}${el.attrs.map((a) => ` ${a.name}=${a.quote}${a.value}${a.quote}`).join('')}`;
const isBlank = (n: Node) => n.kind === 'text' && !n.raw.trim();

/** Formats or minifies XML. Returns the text, or the first mistake with its line and column. */
export function formatXml(text: string, o: XmlOptions): { ok: true; text: string } | XmlProblem {
  const parsed = parseXml(text);
  if (!parsed.ok) return parsed;
  const unit = o.indent === 'tab' ? '\t' : ' '.repeat(o.indent);
  const out: string[] = [];
  const nl = o.minify ? '' : '\n';
  const pad = (depth: number) => (o.minify ? '' : unit.repeat(depth));

  // Writes one node inline: exactly as written, children too (used for mixed content and xml:space="preserve").
  const inline = (n: Node): string => {
    if (n.kind !== 'element') return n.kind === 'other' && n.comment && o.removeComments ? '' : n.raw;
    if ((n as Element & { empty?: boolean }).empty) return `${startTag(n)}/>`;
    return `${startTag(n)}>${n.children.map(inline).join('')}</${n.name}>`;
  };

  // Block layout with an explicit stack, so deep files cannot overflow the call stack.
  type Job = { node: Node; depth: number } | { close: Element; depth: number };
  const jobs: Job[] = parsed.nodes
    .filter((n) => !isBlank(n))
    .map((node) => ({ node, depth: 0 }))
    .reverse();
  while (jobs.length) {
    const job = jobs.pop()!;
    if ('close' in job) {
      out.push(`${pad(job.depth)}</${job.close.name}>${nl}`);
      continue;
    }
    const { node, depth } = job;
    if (node.kind === 'other') {
      if (!(node.comment && o.removeComments)) out.push(`${pad(depth)}${node.raw}${nl}`);
      continue;
    }
    if (node.kind === 'text') {
      out.push(`${pad(depth)}${node.raw.trim()}${nl}`);
      continue;
    }
    if ((node as Element & { empty?: boolean }).empty) {
      out.push(`${pad(depth)}${startTag(node)}/>${nl}`);
      continue;
    }
    const kids = node.children;
    const hasElement = kids.some((k) => k.kind === 'element' || (k.kind === 'other' && !(k.comment && o.removeComments)));
    const mixed = kids.some((k) => k.kind === 'text' && k.raw.trim());
    if (node.preserve || mixed || !hasElement) {
      // Text only, mixed content or preserved space: written exactly as it came.
      out.push(`${pad(depth)}${inline(node)}${nl}`);
      continue;
    }
    out.push(`${pad(depth)}${startTag(node)}>${nl}`);
    jobs.push({ close: node, depth });
    for (let k = kids.length - 1; k >= 0; k--) if (!isBlank(kids[k])) jobs.push({ node: kids[k], depth: depth + 1 });
  }
  return { ok: true, text: out.join('') };
}
