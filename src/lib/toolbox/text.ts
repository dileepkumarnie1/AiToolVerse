import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * Word and character count (D15). Uses the browser's own language rules
 * (Intl.Segmenter), so emoji count as one character and Chinese or Japanese
 * text is split into words properly.
 */
export interface TextCount {
  words: number;
  /** What a person sees as characters: "é" and "👍🏽" are one each. */
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  /** At 200 words a minute, rounded up; 0 for no words. */
  readingMinutes: number;
}

export const WORDS_PER_MINUTE = 200;

const seg = (granularity: 'grapheme' | 'word' | 'sentence') =>
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity }) : null;

export function countText(text: string): TextCount {
  if (text.length > LIMITS.text.maxChars) {
    throw new ToolboxError('too-long', `The text is too long. The limit is ${LIMITS.text.maxChars.toLocaleString('en')} characters.`);
  }
  const g = seg('grapheme');
  const graphemes = g ? Array.from(g.segment(text), (s) => s.segment) : Array.from(text);
  const characters = graphemes.length;
  const charactersNoSpaces = graphemes.filter((c) => !/^\s+$/u.test(c)).length;

  const w = seg('word');
  const words = w ? Array.from(w.segment(text)).filter((s) => s.isWordLike).length : (text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) ?? []).length;

  const s = seg('sentence');
  const hasWord = /[\p{L}\p{N}]/u;
  const sentences = s
    ? Array.from(s.segment(text)).filter((x) => hasWord.test(x.segment)).length
    : text.split(/[.!?]+(?:\s+|$)/).filter((x) => hasWord.test(x)).length;

  const paragraphs = text.split(/(?:\r\n|\r|\n)\s*(?:\r\n|\r|\n)/).filter((p) => p.trim()).length;
  const lines = text === '' ? 0 : text.split(/\r\n|\r|\n/).length;
  const readingMinutes = words === 0 ? 0 : Math.ceil(words / WORDS_PER_MINUTE);
  return { words, characters, charactersNoSpaces, sentences, paragraphs, lines, readingMinutes };
}
