import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * Text tools (D22 batch 4): change case, remove repeated lines, sort lines,
 * find and replace. Pure: text in, text out, nothing fetched or stored.
 * A regular expression is run in a worker by the page, so a slow pattern can
 * be stopped (see regexWorker.ts); these functions never time out by themselves.
 */

export function checkText(text: string): string {
  if (text.length > LIMITS.text.maxChars) {
    throw new ToolboxError('too-long', `The text is too long. The limit is ${LIMITS.text.maxChars.toLocaleString('en')} characters.`);
  }
  if (text === '') throw new ToolboxError('empty', 'Paste or type some text first.');
  return text;
}

const NEWLINE = /\r\n|\r|\n/;
/** The line break the text already uses, so the result keeps it. */
const newlineOf = (text: string) => (text.includes('\r\n') ? '\r\n' : text.includes('\r') ? '\r' : '\n');
const linesOf = (text: string) => text.split(NEWLINE);

// --- Case ---

export type CaseMode = 'upper' | 'lower' | 'title' | 'sentence' | 'camel' | 'pascal' | 'snake' | 'kebab' | 'constant';
export const CASE_LABEL: Record<CaseMode, string> = {
  upper: 'UPPER CASE',
  lower: 'lower case',
  title: 'Title Case',
  sentence: 'Sentence case',
  camel: 'camelCase',
  pascal: 'PascalCase',
  snake: 'snake_case',
  kebab: 'kebab-case',
  constant: 'CONSTANT_CASE',
};

const cap = (w: string) => {
  const [first = '', ...rest] = Array.from(w);
  return first.toUpperCase() + rest.join('').toLowerCase();
};
/** Words for code names: split at spaces, symbols and a small letter followed by a capital ("myHTTPServer" → my, HTTP, Server). */
function codeWords(line: string): string[] {
  return line
    .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** Change the case. Code styles (camelCase and the rest) work line by line, so a list of names stays a list. */
export function convertCase(text: string, mode: CaseMode): string {
  checkText(text);
  switch (mode) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return text.replace(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu, cap);
    case 'sentence': {
      let start = true;
      return Array.from(text.toLowerCase())
        .map((ch) => {
          if (start && /[\p{L}\p{N}]/u.test(ch)) {
            start = false;
            return ch.toUpperCase();
          }
          if (/[.!?\n\r]/.test(ch)) start = true;
          return ch;
        })
        .join('');
    }
    default: {
      const nl = newlineOf(text);
      return linesOf(text)
        .map((line) => {
          const words = codeWords(line);
          if (words.length === 0) return line.trim() === '' ? '' : line;
          const lower = words.map((w) => w.toLowerCase());
          switch (mode) {
            case 'camel':
              return lower[0] + words.slice(1).map(cap).join('');
            case 'pascal':
              return words.map(cap).join('');
            case 'snake':
              return lower.join('_');
            case 'kebab':
              return lower.join('-');
            case 'constant':
              return words.map((w) => w.toUpperCase()).join('_');
          }
          return line;
        })
        .join(nl);
    }
  }
}

// --- Lines ---

export interface DedupeOptions {
  /** Ignore spaces at the start and end when comparing (the kept line is unchanged). Default true. */
  trim?: boolean;
  ignoreCase?: boolean;
  /** Remove empty lines too. Default false. */
  dropEmpty?: boolean;
}

/** Keep the first of each repeated line, in the order they came. */
export function dedupeLines(text: string, opts: DedupeOptions = {}): { text: string; kept: number; removed: number; emptyRemoved: number } {
  checkText(text);
  const { trim = true, ignoreCase = false, dropEmpty = false } = opts;
  const seen = new Set<string>();
  const out: string[] = [];
  let removed = 0;
  let emptyRemoved = 0;
  for (const line of linesOf(text)) {
    if (line.trim() === '') {
      if (dropEmpty) {
        emptyRemoved++;
        continue;
      }
    }
    let key = trim ? line.trim() : line;
    if (ignoreCase) key = key.toLowerCase();
    if (seen.has(key)) {
      removed++;
      continue;
    }
    seen.add(key);
    out.push(line);
  }
  return { text: out.join(newlineOf(text)), kept: out.length, removed, emptyRemoved };
}

export type SortOrder = 'az' | 'za' | 'natural' | 'length' | 'reverse' | 'shuffle';
export const SORT_LABEL: Record<SortOrder, string> = {
  az: 'A to Z',
  za: 'Z to A',
  natural: 'Numbers in order (2 before 10)',
  length: 'Shortest first',
  reverse: 'Reverse the order',
  shuffle: 'Shuffle',
};
export interface SortOptions {
  order?: SortOrder;
  ignoreCase?: boolean;
  dropEmpty?: boolean;
  /** For shuffle: a source of 32-bit random numbers. The page passes crypto.getRandomValues. */
  random?: (n: number) => Uint32Array;
}

/** Sort lines. Sorting is stable, so equal lines keep their order. */
export function sortLines(text: string, opts: SortOptions = {}): { text: string; lines: number } {
  checkText(text);
  const { order = 'az', ignoreCase = true, dropEmpty = false } = opts;
  let lines = linesOf(text);
  if (dropEmpty) lines = lines.filter((l) => l.trim() !== '');
  const collator = new Intl.Collator(undefined, { sensitivity: ignoreCase ? 'base' : 'variant', numeric: order === 'natural' });
  if (order === 'az' || order === 'natural') lines.sort(collator.compare);
  else if (order === 'za') lines.sort((a, b) => collator.compare(b, a));
  else if (order === 'length') lines.sort((a, b) => Array.from(a).length - Array.from(b).length);
  else if (order === 'reverse') lines.reverse();
  else if (order === 'shuffle') {
    const r = (opts.random ?? ((n) => crypto.getRandomValues(new Uint32Array(n))))(lines.length);
    for (let i = lines.length - 1; i > 0; i--) {
      const j = r[i] % (i + 1);
      [lines[i], lines[j]] = [lines[j], lines[i]];
    }
  }
  return { text: lines.join(newlineOf(text)), lines: lines.length };
}

// --- Find and replace ---

export const MAX_PATTERN = 1000;
export interface ReplaceOptions {
  /** Treat the search as a regular expression. */
  regex?: boolean;
  matchCase?: boolean;
  /** Plain search only: match whole words. */
  wholeWord?: boolean;
  /** Regex only: ^ and $ match at each line. */
  multiline?: boolean;
  /** Regex only: . also matches a line break. */
  dotAll?: boolean;
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The pattern to search with, or a plain message saying what is wrong with it. */
export function searchPattern(find: string, opts: ReplaceOptions = {}): RegExp {
  if (find === '') throw new ToolboxError('empty', 'Type what to find.');
  if (find.length > MAX_PATTERN) throw new ToolboxError('too-long', `The search is too long. The limit is ${MAX_PATTERN} characters.`);
  const flags = 'gu' + (opts.matchCase ? '' : 'i') + (opts.regex && opts.multiline ? 'm' : '') + (opts.regex && opts.dotAll ? 's' : '');
  let source = opts.regex ? find : escapeRegex(find);
  if (!opts.regex && opts.wholeWord) source = `(?<![\\p{L}\\p{N}_])${source}(?![\\p{L}\\p{N}_])`;
  try {
    return new RegExp(source, flags);
  } catch (e) {
    const why = e instanceof Error ? e.message.replace(/^Invalid regular expression: /, '').replace(/^\/.*\/[a-z]*: /, '') : '';
    throw new ToolboxError('bad-pattern', `That regular expression is not valid${why ? `: ${why}` : ''}.`);
  }
}

/**
 * Replace every match. In plain mode the replacement is used exactly as typed;
 * in regex mode $1, $2, $<name> and $& work as in JavaScript.
 */
export function findReplace(text: string, find: string, replace: string, opts: ReplaceOptions = {}): { text: string; count: number } {
  checkText(text);
  const re = searchPattern(find, opts);
  if (!opts.regex) {
    let count = 0;
    const out = text.replace(re, () => {
      count++;
      return replace;
    });
    return { text: out, count };
  }
  let count = 0;
  for (const _ of text.matchAll(re)) count++;
  return { text: count ? text.replace(re, replace) : text, count };
}

// --- Regex tester ---

export const MAX_MATCHES = 1000;
export interface RegexMatch {
  index: number;
  text: string;
  /** Numbered groups; undefined when a group did not take part. */
  groups: (string | undefined)[];
  named: Record<string, string | undefined>;
}

/** Every match of a regular expression, with its groups, as a page would show them. Flags: g is always on. */
export function testRegex(text: string, pattern: string, flags = ''): { matches: RegexMatch[]; total: number } {
  if (text.length > LIMITS.text.maxChars) {
    throw new ToolboxError('too-long', `The text is too long. The limit is ${LIMITS.text.maxChars.toLocaleString('en')} characters.`);
  }
  if (!/^[imsuy]*$/.test(flags) || new Set(flags).size !== flags.length) throw new ToolboxError('bad-pattern', 'Flags may be i, m, s, u and y, each once.');
  const re = searchPattern(pattern, { regex: true, matchCase: !flags.includes('i'), multiline: flags.includes('m'), dotAll: flags.includes('s') });
  const sticky = flags.includes('y') ? new RegExp(re.source, re.flags + 'y') : re;
  const matches: RegexMatch[] = [];
  let total = 0;
  for (const m of text.matchAll(sticky)) {
    total++;
    if (matches.length < MAX_MATCHES) matches.push({ index: m.index ?? 0, text: m[0], groups: m.slice(1), named: { ...(m.groups ?? {}) } });
  }
  return { matches, total };
}
