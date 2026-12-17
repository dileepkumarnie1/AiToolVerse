import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * Tools for AI text (D22 batch 6): a token estimate with its method stated,
 * and a cleaner for text copied out of a chat. Pure: text in, text out.
 * The estimate is not a tokenizer: real counts differ by model (D21 is the
 * real counter, deferred).
 */

function checkText(text: string): string {
  if (text.length > LIMITS.text.maxChars) {
    throw new ToolboxError('too-long', `The text is too long. The limit is ${LIMITS.text.maxChars.toLocaleString('en')} characters.`);
  }
  if (text.trim() === '') throw new ToolboxError('empty', 'Paste or type some text first.');
  return text;
}

// --- Token estimate ---

/** Chinese, Japanese and Korean characters: roughly one token each. */
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
export const CHARS_PER_TOKEN = 4;
export const TOKENS_PER_WORD = 4 / 3;
/** Context sizes to compare against, in tokens. Common sizes, not tied to any one model. */
export const WINDOWS = [8_000, 32_000, 128_000, 200_000, 1_000_000] as const;

export interface TokenEstimate {
  characters: number;
  words: number;
  cjk: number;
  /** characters ÷ 4 (CJK characters count 1 each) */
  byCharacters: number;
  /** words × 4/3 (CJK characters count 1 each) */
  byWords: number;
  low: number;
  high: number;
}

/**
 * A rough token count by two published rules of thumb for English: about
 * 4 characters, or 3/4 of a word, per token. Code, other languages and
 * emoji usually take more tokens than this suggests.
 */
export function estimateTokens(text: string): TokenEstimate {
  checkText(text);
  const cjk = (text.match(CJK) ?? []).length;
  const rest = text.replace(CJK, ' ');
  const characters = Array.from(text).length;
  const restChars = Array.from(rest).length - cjk;
  const words = (rest.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? []).length;
  const byCharacters = Math.ceil(restChars / CHARS_PER_TOKEN + cjk);
  const byWords = Math.ceil(words * TOKENS_PER_WORD + cjk);
  return { characters, words, cjk, byCharacters, byWords, low: Math.min(byCharacters, byWords), high: Math.max(byCharacters, byWords) };
}

// --- Clean AI text ---

export interface CleanAiOptions {
  /** Zero-width spaces, word joiners, soft hyphens, direction marks, byte-order marks. Default true. */
  invisible?: boolean;
  /** No-break, thin and other odd spaces become plain spaces. Default true. */
  oddSpaces?: boolean;
  /** ‘ ’ “ ” become ' and ". Default true. */
  quotes?: boolean;
  /** — and – become " - " (a range such as 1–5 becomes 1-5). Default false. */
  dashes?: boolean;
  /** … becomes three dots. Default false. */
  ellipsis?: boolean;
  /** Repeated spaces become one, spaces at line ends go, at most one empty line in a row. Default true. */
  spacing?: boolean;
  /** Remove Markdown marks: # headings, **bold**, _italic_, `code`, > quotes, links kept as their text. Default false. */
  markdown?: boolean;
}

export interface CleanAiResult {
  text: string;
  /** How many of each change were made. */
  changes: { invisible: number; oddSpaces: number; quotes: number; dashes: number; ellipsis: number; spacing: number; markdown: number };
}

// Zero-width space, non-joiner, word joiner, invisible operators, BOM, soft hyphen, LRM/RLM/ALM, bidi embeddings and isolates.
const INVISIBLE = /[\u200B\u200C\u2060-\u2064\uFEFF\u00AD\u200E\u200F\u061C\u202A-\u202E\u2066-\u2069]/g;
// A zero-width joiner outside an emoji sequence.
const LONE_ZWJ = /(?<!\p{Extended_Pictographic}\uFE0F?)\u200D|\u200D(?!\p{Extended_Pictographic})/gu;
const ODD_SPACE = /[\u00A0\u2000-\u200A\u202F\u205F\u3000]/g;

function count(text: string, re: RegExp, to: string | ((m: string, ...a: string[]) => string)): [string, number] {
  let n = 0;
  const out = text.replace(re, (...args) => {
    n++;
    return typeof to === 'string' ? to : to(...(args as [string, ...string[]]));
  });
  return [out, n];
}

/** Tidy text copied from an AI chat. Each kind of change can be turned off, and is counted. */
export function cleanAiText(text: string, opts: CleanAiOptions = {}): CleanAiResult {
  checkText(text);
  const o = { invisible: true, oddSpaces: true, quotes: true, dashes: false, ellipsis: false, spacing: true, markdown: false, ...opts };
  const changes = { invisible: 0, oddSpaces: 0, quotes: 0, dashes: 0, ellipsis: 0, spacing: 0, markdown: 0 };
  let t = text.replace(/\r\n?/g, '\n');
  let n: number;
  if (o.invisible) {
    [t, n] = count(t, INVISIBLE, '');
    changes.invisible += n;
    [t, n] = count(t, LONE_ZWJ, '');
    changes.invisible += n;
  }
  if (o.oddSpaces) [t, changes.oddSpaces] = count(t, ODD_SPACE, ' ');
  if (o.quotes) {
    [t, n] = count(t, /[\u2018\u2019\u201A\u201B\u2032]/g, "'");
    changes.quotes += n;
    [t, n] = count(t, /[\u201C\u201D\u201E\u201F\u2033]/g, '"');
    changes.quotes += n;
  }
  if (o.dashes) {
    [t, n] = count(t, /(?<=\d)\u2013(?=\d)/g, '-');
    changes.dashes += n;
    [t, n] = count(t, /[ \t]*[\u2014\u2013][ \t]*/g, ' - ');
    changes.dashes += n;
  }
  if (o.ellipsis) [t, changes.ellipsis] = count(t, /\u2026/g, '...');
  if (o.markdown) {
    const steps: [RegExp, string | ((m: string, ...a: string[]) => string)][] = [
      [/^```[^\n]*\n?|^```\s*$/gm, ''],
      [/^#{1,6}[ \t]+/gm, ''],
      [/^>[ \t]?/gm, ''],
      [/!\[([^\]]*)\]\([^)]*\)/g, '$1'],
      [/\[([^\]]+)\]\([^)]*\)/g, '$1'],
      [/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, '$2'],
      [/(?<![\w*])\*(?=\S)([^*\n]*?\S)\*(?![\w*])/g, '$1'],
      [/(?<![\w_])_(?=\S)([^_\n]*?\S)_(?![\w_])/g, '$1'],
      [/`([^`\n]+)`/g, '$1'],
      [/^[ \t]*[-*+][ \t]+\[[ xX]\][ \t]+/gm, '- '],
      [/^[ \t]*(?:---+|\*\*\*+|___+)[ \t]*$/gm, ''],
    ];
    for (const [re, to] of steps) {
      [t, n] = count(t, re, (m: string, ...a: string[]) => (typeof to === 'string' ? to.replace(/\$(\d)/g, (_x, d: string) => a[Number(d) - 1] ?? '') : to(m, ...a)));
      changes.markdown += n;
    }
  }
  if (o.spacing) {
    [t, n] = count(t, /[ \t]+$/gm, '');
    changes.spacing += n;
    [t, n] = count(t, /(?<=\S)[ \t]{2,}(?=\S)/g, ' ');
    changes.spacing += n;
    [t, n] = count(t, /\n{3,}/g, '\n\n');
    changes.spacing += n;
    const trimmed = t.replace(/^\n+|\n+$/g, '');
    if (trimmed !== t) changes.spacing++;
    t = trimmed;
  }
  return { text: t, changes };
}
