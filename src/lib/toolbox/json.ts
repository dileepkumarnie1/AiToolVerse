import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * JSON check, format and minify (D15). A small strict parser of our own, not
 * JSON.parse, so that:
 * - every browser reports the same line and column for a mistake;
 * - numbers are copied exactly as typed (JSON.parse would round 12345678901234567890);
 * - key order and repeated keys are kept, and nothing is executed.
 */
export type JsonNode = { k: 'raw'; s: string } | { k: 'arr'; items: JsonNode[] } | { k: 'obj'; entries: [string, JsonNode][] };
type Node = JsonNode;
type Step = string | number;

/** A path people can read and paste: $.users[2].name, $["first name"]. */
export function pathText(steps: Step[]): string {
  return '$' + steps.map((s) => (typeof s === 'number' ? `[${s}]` : /^[A-Za-z_$][\w$]*$/.test(s) ? `.${s}` : `[${JSON.stringify(s)}]`)).join('');
}

export interface JsonError {
  ok: false;
  message: string;
  line: number;
  column: number;
  offset: number;
  /** Where in the data the mistake is, for example $.users[2]. */
  path?: string;
}
export interface JsonOk {
  ok: true;
  /** Top-level kind, for a short summary. */
  kind: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
}
export type JsonCheck = JsonOk | JsonError;

class Fail {
  readonly offset: number;
  readonly message: string;
  readonly path: string;
  constructor(offset: number, message: string, path: string) {
    this.offset = offset;
    this.message = message;
    this.path = path;
  }
}

/** The text inside a JSON string literal, escapes resolved. Only ever called on literals the parser accepted. */
export const stringValue = (literal: string): string => JSON.parse(literal) as string;

function parse(src: string): Node {
  let i = 0;
  const steps: Step[] = [];
  const ws = () => {
    while (i < src.length && (src[i] === ' ' || src[i] === '\t' || src[i] === '\n' || src[i] === '\r')) i++;
  };
  const fail = (msg: string, at = i): never => {
    throw new Fail(at, msg, pathText(steps));
  };
  const str = (): string => {
    const start = i++;
    while (i < src.length) {
      const c = src.charCodeAt(i);
      if (c === 0x22) return src.slice(start, ++i);
      if (c < 0x20) fail(c === 0x0a ? 'The text ends without a closing ".' : 'Control characters must be escaped, for example \\n or \\t.');
      if (c === 0x5c) {
        const e = src[i + 1];
        if (e === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) fail('\\u needs four hex digits, for example \\u00e9.');
          i += 6;
        } else if (e !== undefined && '"\\/bfnrt'.includes(e)) i += 2;
        else fail(`"\\${e ?? ''}" is not a valid escape. Use \\\\ for a backslash.`);
      } else i++;
    }
    return fail('The text ends without a closing ".', start);
  };
  const num = (): string => {
    const m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(src.slice(i, i + 400));
    if (!m) fail('This is not a valid number.');
    const after = src[i + m![0].length];
    if (after !== undefined && /[0-9.eE+\-a-zA-Z]/.test(after)) fail('This is not a valid number. Numbers have no leading zeros, + signs or letters.');
    i += m![0].length;
    return m![0];
  };
  const value = (depth: number): Node => {
    if (depth > LIMITS.json.maxDepth) fail(`Nested more than ${LIMITS.json.maxDepth} levels deep.`);
    ws();
    const c = src[i];
    if (c === '{') {
      i++;
      const entries: [string, Node][] = [];
      ws();
      if (src[i] === '}') {
        i++;
        return { k: 'obj', entries };
      }
      for (;;) {
        ws();
        if (src[i] === '}') fail('Remove the comma before }.', i);
        if (src[i] !== '"') fail(src[i] === "'" ? 'Keys need double quotes, not single quotes.' : 'Keys must be text in double quotes.');
        const key = str();
        steps.push(stringValue(key));
        ws();
        if (src[i] !== ':') fail('Expected : after the key.');
        i++;
        entries.push([key, value(depth + 1)]);
        steps.pop();
        ws();
        if (src[i] === ',') {
          i++;
          continue;
        }
        if (src[i] === '}') {
          i++;
          return { k: 'obj', entries };
        }
        fail(i >= src.length ? 'The object is not closed. Add }.' : 'Expected , or } here.');
      }
    }
    if (c === '[') {
      i++;
      const items: Node[] = [];
      ws();
      if (src[i] === ']') {
        i++;
        return { k: 'arr', items };
      }
      for (;;) {
        ws();
        if (src[i] === ']') fail('Remove the comma before ].', i);
        steps.push(items.length);
        items.push(value(depth + 1));
        steps.pop();
        ws();
        if (src[i] === ',') {
          i++;
          continue;
        }
        if (src[i] === ']') {
          i++;
          return { k: 'arr', items };
        }
        fail(i >= src.length ? 'The list is not closed. Add ].' : 'Expected , or ] here.');
      }
    }
    if (c === '"') return { k: 'raw', s: str() };
    if (c === '-' || (c >= '0' && c <= '9')) return { k: 'raw', s: num() };
    for (const lit of ['true', 'false', 'null']) {
      if (src.startsWith(lit, i)) {
        i += lit.length;
        return { k: 'raw', s: lit };
      }
    }
    if (c === "'") fail('Text needs double quotes, not single quotes.');
    if (c === undefined) fail('Expected a value, but the text ends here.');
    return fail('Expected a value: text in double quotes, a number, true, false, null, { or [.');
  };
  const root = value(0);
  ws();
  if (i < src.length) fail('Unexpected text after the end of the JSON.');
  return root;
}

function where(src: string, offset: number) {
  let line = 1;
  let last = -1;
  for (let j = 0; j < offset && j < src.length; j++) {
    if (src[j] === '\n') {
      line++;
      last = j;
    }
  }
  return { line, column: offset - last };
}

function run(text: string): Node | JsonError {
  if (text.length > LIMITS.json.maxChars) {
    throw new ToolboxError('too-long', `The JSON is too long. The limit is ${LIMITS.json.maxChars.toLocaleString('en')} characters.`);
  }
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text; // A leading byte-order mark is harmless; drop it.
  if (src.trim() === '') return { ok: false, message: 'Paste some JSON first.', line: 1, column: 1, offset: 0 };
  try {
    return parse(src);
  } catch (e) {
    if (!(e instanceof Fail)) throw e;
    const offset = Math.min(e.offset, src.length);
    return { ok: false, message: e.message, offset, ...where(src, offset), path: e.path };
  }
}

const isError = (r: Node | JsonError): r is JsonError => 'ok' in r;

/** The parsed tree (numbers kept as typed), or the first mistake. For the data tools (D22). */
export function parseJsonTree(text: string): { ok: true; tree: JsonNode } | JsonError {
  const r = run(text);
  return isError(r) ? r : { ok: true, tree: r };
}

export function checkJson(text: string): JsonCheck {
  const r = run(text);
  if (isError(r)) return r;
  const kind =
    r.k === 'obj' ? 'object' : r.k === 'arr' ? 'array' : r.s[0] === '"' ? 'string' : r.s === 'null' ? 'null' : r.s === 'true' || r.s === 'false' ? 'boolean' : 'number';
  return { ok: true, kind };
}

function write(node: Node, indent: string, level: number): string {
  if (node.k === 'raw') return node.s;
  const open = node.k === 'obj' ? '{' : '[';
  const close = node.k === 'obj' ? '}' : ']';
  const parts = node.k === 'obj' ? node.entries.map(([k, v]) => `${k}:${indent ? ' ' : ''}${write(v, indent, level + 1)}`) : node.items.map((v) => write(v, indent, level + 1));
  if (parts.length === 0) return open + close;
  if (!indent) return open + parts.join(',') + close;
  const pad = '\n' + indent.repeat(level + 1);
  return open + pad + parts.join(',' + pad) + '\n' + indent.repeat(level) + close;
}

/** Pretty JSON with 2 or 4 spaces or a tab; a mistake comes back as a JsonError. */
export function formatJson(text: string, indent: 2 | 4 | 'tab' = 2): { ok: true; text: string } | JsonError {
  const r = run(text);
  if (isError(r)) return r;
  return { ok: true, text: write(r, indent === 'tab' ? '\t' : ' '.repeat(indent), 0) + '\n' };
}

/** The same JSON on one line, with no spaces outside strings. */
export function minifyJson(text: string): { ok: true; text: string } | JsonError {
  const r = run(text);
  if (isError(r)) return r;
  return { ok: true, text: write(r, '', 0) };
}
