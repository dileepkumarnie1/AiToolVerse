import { ToolboxError } from './errors.ts';
import { parseJsonTree, pathText, stringValue, type JsonError, type JsonNode } from './json.ts';
import { LIMITS } from './limits.ts';

/**
 * Data tools (D22 batch 3): CSV and JSON both ways, a CSV cleaner, every path
 * in a JSON document, a JSON diff, and YAML to JSON and back. Pure: text in,
 * text out, nothing fetched, uploaded, stored or run.
 */

export type Delimiter = ',' | ';' | '\t' | '|';
export const DELIMITERS: Delimiter[] = [',', ';', '\t', '|'];
export const MAX_ROWS = 200_000;

export function checkLength(text: string, what: string): string {
  if (text.length > LIMITS.data.maxChars) {
    throw new ToolboxError('too-long', `The ${what} is too long. The limit is ${LIMITS.data.maxChars.toLocaleString('en')} characters.`);
  }
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  if (src.trim() === '') throw new ToolboxError('empty', `Paste some ${what} first, or open a file.`);
  return src;
}

/** The separator that splits the first lines into the same number of columns, most often a comma. */
export function detectDelimiter(text: string): Delimiter {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '').slice(0, 20);
  let best: Delimiter = ',';
  let bestScore = 0;
  for (const d of DELIMITERS) {
    const counts = lines.map((l) => {
      let n = 0;
      let quoted = false;
      for (const c of l) {
        if (c === '"') quoted = !quoted;
        else if (c === d && !quoted) n++;
      }
      return n;
    });
    if (counts.length === 0 || counts[0] === 0) continue;
    const same = counts.filter((n) => n === counts[0]).length;
    const score = same * 100 + counts[0];
    if (score > bestScore) {
      best = d;
      bestScore = score;
    }
  }
  return best;
}

/**
 * Rows and cells from CSV text (RFC 4180): quoted fields may hold the
 * separator, line breaks and "" for a quote. Line endings may be \n or \r\n.
 */
export function parseCsv(text: string, delimiter?: Delimiter): { rows: string[][]; delimiter: Delimiter } {
  const src = checkLength(text, 'CSV');
  const d = delimiter ?? detectDelimiter(src);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  let line = 1;
  let quoteLine = 1;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else {
        if (c === '\n') line++;
        cell += c;
      }
      continue;
    }
    if (c === '"') {
      if (cell.trim() !== '') throw new ToolboxError('unreadable', `Line ${line}: a quote in the middle of a cell. Put the whole cell in quotes and write "" for each quote inside it.`);
      cell = '';
      quoted = true;
      quoteLine = line;
    } else if (c === d) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      if (rows.length > MAX_ROWS) throw new ToolboxError('too-long', `More than ${MAX_ROWS.toLocaleString('en')} rows. Split the file first.`);
      row = [];
      cell = '';
      line++;
    } else {
      cell += c;
    }
  }
  if (quoted) throw new ToolboxError('unreadable', `The quote opened on line ${quoteLine} is never closed.`);
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return { rows, delimiter: d };
}

/** Header names that are never empty and never repeated: "", "name", "name" → "column 1", "name", "name 2". */
export function headerNames(cells: string[]): string[] {
  const seen = new Map<string, number>();
  return cells.map((raw, i) => {
    let name = raw.trim() || `column ${i + 1}`;
    const n = (seen.get(name) ?? 0) + 1;
    seen.set(name, n);
    if (n > 1) name = `${name} ${n}`;
    return name;
  });
}

const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;

/** A cell as JSON: always a string, or (with `detect`) a number or true/false when it is plainly one. */
function cellJson(cell: string, detect: boolean): string {
  if (detect) {
    if (NUMBER.test(cell) && cell.length <= 15) return cell;
    if (cell === 'true' || cell === 'false') return cell;
  }
  return JSON.stringify(cell);
}

export interface CsvToJsonOptions {
  delimiter?: Delimiter;
  /** First row names the columns: a list of objects. Otherwise a list of lists. */
  header?: boolean;
  /** Turn plain numbers and true/false into JSON numbers and booleans. */
  detectTypes?: boolean;
}

export function csvToJson(text: string, opts: CsvToJsonOptions = {}): { text: string; rows: number; columns: number; delimiter: Delimiter } {
  const { rows, delimiter } = parseCsv(text, opts.delimiter);
  const header = opts.header ?? true;
  const detect = !!opts.detectTypes;
  const body = rows.filter((r) => !(r.length === 1 && r[0] === ''));
  let out: string;
  let columns: number;
  if (header && body.length > 0) {
    const names = headerNames(body[0]);
    columns = names.length;
    const items = body.slice(1).map((r) => '  {' + names.map((n, i) => `${JSON.stringify(n)}: ${cellJson(r[i] ?? '', detect)}`).join(', ') + '}');
    out = items.length ? `[\n${items.join(',\n')}\n]\n` : '[]\n';
    return { text: out, rows: items.length, columns, delimiter };
  }
  columns = Math.max(0, ...body.map((r) => r.length));
  out = body.length ? `[\n${body.map((r) => '  [' + r.map((c) => cellJson(c, detect)).join(', ') + ']').join(',\n')}\n]\n` : '[]\n';
  return { text: out, rows: body.length, columns, delimiter };
}

// --- JSON to CSV ---

/** A JSON value as one CSV cell: strings unquoted, numbers as typed, null empty, lists and objects as compact JSON. */
function cellText(node: JsonNode): { text: string; isString: boolean } {
  if (node.k === 'raw') {
    if (node.s[0] === '"') return { text: stringValue(node.s), isString: true };
    return { text: node.s === 'null' ? '' : node.s, isString: false };
  }
  return { text: compact(node), isString: true };
}
const compact = (n: JsonNode): string =>
  n.k === 'raw' ? n.s : n.k === 'arr' ? `[${n.items.map(compact).join(',')}]` : `{${n.entries.map(([k, v]) => `${k}:${compact(v)}`).join(',')}}`;

/**
 * A cell a spreadsheet would run as a formula (=, +, -, @, tab or return
 * first) gets a leading apostrophe, so opening the file runs nothing.
 */
export const RISKY_CELL = /^[=+\-@\t\r]/;

function csvCell(text: string, d: Delimiter): string {
  return /["\r\n]|^\s|\s$/.test(text) || text.includes(d) ? `"${text.replaceAll('"', '""')}"` : text;
}

export interface JsonToCsvOptions {
  delimiter?: Delimiter;
  /** On by default: protect spreadsheet users from formulas in the data. */
  protectFormulas?: boolean;
}

export function jsonToCsv(text: string, opts: JsonToCsvOptions = {}): { text: string; rows: number; columns: number; protectedCells: number } | JsonError {
  checkLength(text, 'JSON');
  const parsed = parseJsonTree(text);
  if (!parsed.ok) return parsed;
  const d = opts.delimiter ?? ',';
  const protect = opts.protectFormulas ?? true;
  const root = parsed.tree;
  const records: JsonNode[] = root.k === 'arr' ? root.items : [root];
  if (records.length === 0) throw new ToolboxError('empty', 'The list is empty: there are no rows to write.');
  let protectedCells = 0;
  const cell = (n: JsonNode | undefined) => {
    if (!n) return '';
    const c = cellText(n);
    let t = c.text;
    if (protect && c.isString && RISKY_CELL.test(t)) {
      t = `'${t}`;
      protectedCells++;
    }
    return csvCell(t, d);
  };
  let header: string[] | null = null;
  let lines: string[];
  if (records.every((r) => r.k === 'obj')) {
    const names: string[] = [];
    const seen = new Set<string>();
    for (const r of records as Extract<JsonNode, { k: 'obj' }>[]) {
      for (const [k] of r.entries) {
        const key = stringValue(k);
        if (!seen.has(key)) {
          seen.add(key);
          names.push(key);
        }
      }
    }
    header = names;
    lines = (records as Extract<JsonNode, { k: 'obj' }>[]).map((r) => {
      const byKey = new Map(r.entries.map(([k, v]) => [stringValue(k), v]));
      return names.map((n) => cell(byKey.get(n))).join(d);
    });
  } else if (records.every((r) => r.k === 'arr')) {
    lines = (records as Extract<JsonNode, { k: 'arr' }>[]).map((r) => r.items.map((v) => cell(v)).join(d));
  } else if (records.every((r) => r.k === 'raw')) {
    lines = records.map((r) => cell(r));
  } else {
    throw new ToolboxError('unsupported', 'Use a list of objects (one per row), a list of lists, or a list of values. This list mixes them.');
  }
  if (lines.length > MAX_ROWS) throw new ToolboxError('too-long', `More than ${MAX_ROWS.toLocaleString('en')} rows.`);
  const headerLine = header ? header.map((h) => csvCell(protect && RISKY_CELL.test(h) ? `'${h}` : h, d)).join(d) : null;
  const all = headerLine !== null ? [headerLine, ...lines] : lines;
  const columns = header ? header.length : Math.max(1, ...records.map((r) => (r.k === 'arr' ? r.items.length : 1)));
  return { text: all.join('\r\n') + '\r\n', rows: lines.length, columns, protectedCells };
}

// --- CSV cleaner ---

export interface CleanOptions {
  delimiter?: Delimiter;
  trim?: boolean;
  dropEmptyRows?: boolean;
  dedupe?: boolean;
  /** Treat "A" and "a" as the same when removing duplicates. */
  ignoreCase?: boolean;
  /** The first row is a header: never dropped as a duplicate. */
  header?: boolean;
}

export function cleanCsv(text: string, opts: CleanOptions = {}): { text: string; rows: number; trimmed: number; emptyRows: number; duplicates: number; delimiter: Delimiter } {
  const { rows, delimiter } = parseCsv(text, opts.delimiter);
  const trim = opts.trim ?? true;
  const header = opts.header ?? true;
  let trimmed = 0;
  let emptyRows = 0;
  let duplicates = 0;
  let headerSeen = false;
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const r of rows) {
    const cells = trim
      ? r.map((c) => {
          const t = c.replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, '');
          if (t !== c) trimmed++;
          return t;
        })
      : r;
    if (cells.every((c) => c.trim() === '')) {
      if (opts.dropEmptyRows ?? true) {
        emptyRows++;
        continue;
      }
      out.push(cells);
      continue;
    }
    const key = JSON.stringify(opts.ignoreCase ? cells.map((c) => c.toLowerCase()) : cells);
    if (header && !headerSeen) {
      // The header is always kept; a copy of it further down (two files joined) is a duplicate.
      headerSeen = true;
      seen.add(key);
      out.push(cells);
      continue;
    }
    if ((opts.dedupe ?? true) && seen.has(key)) {
      duplicates++;
      continue;
    }
    seen.add(key);
    out.push(cells);
  }
  const textOut = out.map((r) => r.map((c) => csvCell(c, delimiter)).join(delimiter)).join('\r\n') + (out.length ? '\r\n' : '');
  return { text: textOut, rows: out.length, trimmed, emptyRows, duplicates, delimiter };
}

// --- JSON paths ---

export interface PathRow {
  path: string;
  type: 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
  /** The value (short), or how many items or keys it holds. */
  preview: string;
}
export const MAX_PATHS = 5000;

const kindOf = (n: JsonNode): PathRow['type'] =>
  n.k === 'obj' ? 'object' : n.k === 'arr' ? 'array' : n.s[0] === '"' ? 'string' : n.s === 'null' ? 'null' : n.s === 'true' || n.s === 'false' ? 'boolean' : 'number';

/** Every path in a JSON document, in order, with its type: or the mistake and where it is. */
export function jsonPaths(text: string): { ok: true; rows: PathRow[]; total: number } | JsonError {
  checkLength(text, 'JSON');
  const parsed = parseJsonTree(text);
  if (!parsed.ok) return parsed;
  const rows: PathRow[] = [];
  let total = 0;
  const walk = (n: JsonNode, steps: (string | number)[]) => {
    total++;
    if (rows.length < MAX_PATHS) {
      const type = kindOf(n);
      const preview =
        n.k === 'obj'
          ? `${n.entries.length} ${n.entries.length === 1 ? 'key' : 'keys'}`
          : n.k === 'arr'
            ? `${n.items.length} ${n.items.length === 1 ? 'item' : 'items'}`
            : n.s.length > 60
              ? n.s.slice(0, 57) + '…'
              : n.s;
      rows.push({ path: pathText(steps), type, preview });
    }
    if (n.k === 'obj') for (const [k, v] of n.entries) walk(v, [...steps, stringValue(k)]);
    else if (n.k === 'arr') n.items.forEach((v, i) => walk(v, [...steps, i]));
  };
  walk(parsed.tree, []);
  return { ok: true, rows, total };
}

// --- JSON diff ---

export interface Difference {
  path: string;
  change: 'added' | 'removed' | 'changed';
  before?: string;
  after?: string;
}
export const MAX_DIFFERENCES = 2000;

const same = (a: JsonNode, b: JsonNode): boolean => {
  if (a.k !== b.k) return false;
  if (a.k === 'raw' && b.k === 'raw') {
    if (a.s === b.s) return true;
    // 1, 1.0 and 1e0 are the same number; strings compare by their text.
    if (a.s[0] === '"' && b.s[0] === '"') return stringValue(a.s) === stringValue(b.s);
    return NUMBER.test(a.s) && NUMBER.test(b.s) && Number(a.s) === Number(b.s);
  }
  return false;
};
const show = (n: JsonNode) => {
  const t = compact(n);
  return t.length > 80 ? t.slice(0, 77) + '…' : t;
};

/** What changed from `before` to `after`, by path. Key order does not count; list items compare by position. */
export function jsonDiff(beforeText: string, afterText: string): { ok: true; differences: Difference[]; total: number } | (JsonError & { side: 'before' | 'after' }) {
  checkLength(beforeText, 'first JSON');
  checkLength(afterText, 'second JSON');
  const a = parseJsonTree(beforeText);
  if (!a.ok) return { ...a, side: 'before' };
  const b = parseJsonTree(afterText);
  if (!b.ok) return { ...b, side: 'after' };
  const out: Difference[] = [];
  let total = 0;
  const note = (d: Difference) => {
    total++;
    if (out.length < MAX_DIFFERENCES) out.push(d);
  };
  const walk = (x: JsonNode, y: JsonNode, steps: (string | number)[]) => {
    if (x.k === 'obj' && y.k === 'obj') {
      const xs = new Map(x.entries.map(([k, v]) => [stringValue(k), v]));
      const ys = new Map(y.entries.map(([k, v]) => [stringValue(k), v]));
      for (const [k, v] of xs) {
        const w = ys.get(k);
        if (w === undefined) note({ path: pathText([...steps, k]), change: 'removed', before: show(v) });
        else walk(v, w, [...steps, k]);
      }
      for (const [k, w] of ys) if (!xs.has(k)) note({ path: pathText([...steps, k]), change: 'added', after: show(w) });
      return;
    }
    if (x.k === 'arr' && y.k === 'arr') {
      const n = Math.max(x.items.length, y.items.length);
      for (let i = 0; i < n; i++) {
        const v = x.items[i];
        const w = y.items[i];
        if (w === undefined) note({ path: pathText([...steps, i]), change: 'removed', before: show(v) });
        else if (v === undefined) note({ path: pathText([...steps, i]), change: 'added', after: show(w) });
        else walk(v, w, [...steps, i]);
      }
      return;
    }
    if (!same(x, y)) note({ path: pathText(steps), change: 'changed', before: show(x), after: show(y) });
  };
  walk(a.tree, b.tree, []);
  return { ok: true, differences: out, total };
}
