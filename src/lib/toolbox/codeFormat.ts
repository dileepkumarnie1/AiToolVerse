import beautify from 'js-beautify';
import { checkCode, type CodeLanguage } from './code.ts';

/**
 * Code beautifier for HTML, CSS and JavaScript (D22 batch 9), on js-beautify (MIT). It only changes spaces and line
 * breaks; it never runs the code.
 */

/** Re-indents HTML, CSS or JavaScript, keeping up to two blank lines where the writer left them. */
export function beautifyCode(text: string, language: CodeLanguage, indent: 2 | 4 | 'tab'): string {
  checkCode(text);
  const common = {
    indent_size: indent === 'tab' ? 1 : indent,
    indent_with_tabs: indent === 'tab',
    end_with_newline: true,
    preserve_newlines: true,
    max_preserve_newlines: 2,
    wrap_line_length: 0,
  };
  if (language === 'css') return beautify.css(text, common);
  if (language === 'html') return beautify.html(text, { ...common, indent_inner_html: false, extra_liners: [] });
  return beautify.js(text, { ...common, space_in_empty_paren: false, unescape_strings: false });
}
