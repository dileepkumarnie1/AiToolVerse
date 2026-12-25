import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/** What the code beautifier and the code minifier share (D22 batch 9), kept apart so neither loads the other's library. */

export type CodeLanguage = 'html' | 'css' | 'js';
export const CODE_LANGUAGES: readonly { id: CodeLanguage; label: string }[] = [
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'js', label: 'JavaScript' },
];

/** A guess from the first characters: < means HTML; selectors with { and : and no JavaScript words mean CSS. */
export function guessLanguage(text: string): CodeLanguage {
  const t = text.trim();
  if (t.startsWith('<')) return 'html';
  if (/^(@(media|import|font-face|keyframes|charset|layer|supports)\b|[.#:]?[a-zA-Z*][\w\-]*(\s*[,>+~ ]\s*[.#:]?[\w\-*]+)*\s*\{)/.test(t) && !/\b(function|const|let|var|return|=>|import|export)\b/.test(t)) return 'css';
  return 'js';
}

export function checkCode(text: string) {
  if (!text.trim()) throw new ToolboxError('empty', 'Paste some code first.');
  if (text.length > LIMITS.dev.maxChars) throw new ToolboxError('too-large', `That is more than ${LIMITS.dev.maxChars.toLocaleString('en')} characters.`);
}
