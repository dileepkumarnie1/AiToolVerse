// Content negotiation for pages that exist as HTML and as Markdown (RFC 9110 §12.5.1, https://acceptmarkdown.com).
// Pure functions, so scripts/agent-check-test.mjs can test them without a Worker.

export type Variant = 'markdown' | 'html';

interface MediaRange {
  type: string;
  subtype: string;
  /** Number of parameters other than q: a range with parameters is more specific. */
  params: number;
  q: number;
}

// Long or crowded headers are cut, so a hostile header cannot cost much CPU. Real ones are far shorter.
const MAX_LENGTH = 1024;
const MAX_RANGES = 32;
const TOKEN = /^[!#$%&'*+.^_`|~0-9a-z-]+$/i;
const QVALUE = /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/;

// Splits on a separator outside double-quoted strings (parameter values may be quoted).
const split = (text: string, separator: string) => {
  const parts: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\' && quoted) current += c + (text[++i] ?? '');
    else if (c === '"') (quoted = !quoted), (current += c);
    else if (c === separator && !quoted) parts.push(current), (current = '');
    else current += c;
  }
  parts.push(current);
  return parts;
};

/** The valid media ranges of an Accept header. Malformed ranges are skipped, as RFC 9110 allows. */
export function parseAccept(header: string): MediaRange[] {
  const ranges: MediaRange[] = [];
  for (const part of split(header.slice(0, MAX_LENGTH), ',').slice(0, MAX_RANGES)) {
    const [range, ...rawParams] = split(part, ';').map((p) => p.trim());
    const [type, subtype, extra] = range.toLowerCase().split('/');
    if (extra !== undefined || !type || !subtype || !TOKEN.test(type) || !TOKEN.test(subtype) || (type === '*' && subtype !== '*')) continue;
    let q = 1;
    let params = 0;
    let valid = true;
    for (const param of rawParams) {
      const eq = param.indexOf('=');
      const name = (eq === -1 ? param : param.slice(0, eq)).trim().toLowerCase();
      if (!name || !TOKEN.test(name)) {
        valid = false;
        break;
      }
      if (name === 'q') {
        const value = param.slice(eq + 1).trim();
        if (eq === -1 || !QVALUE.test(value)) valid = false;
        else q = Number(value);
        break; // parameters after q are accept extensions, which do not affect matching
      }
      params++;
    }
    if (valid) ranges.push({ type, subtype, params, q });
  }
  return ranges;
}

// The quality of one media type: the q of the most specific range that matches it (0 when none does),
// and whether that range named the type exactly.
function quality(ranges: MediaRange[], type: string, subtype: string) {
  let best = { specificity: -1, q: 0 };
  for (const r of ranges) {
    const specificity =
      r.type === type && r.subtype === subtype ? 2 + Math.min(r.params, 1) : r.type === type && r.subtype === '*' ? 1 : r.type === '*' ? 0 : -1;
    if (specificity > best.specificity || (specificity === best.specificity && specificity >= 0 && r.q > best.q)) best = { specificity, q: r.q };
  }
  return { q: best.specificity >= 0 ? best.q : 0, explicit: best.specificity >= 2 };
}

/**
 * Which variant to send for an Accept header, or null when neither is acceptable (answer 406).
 * No header, or one with no valid ranges, gets HTML. Markdown wins only when it scores higher, or ties
 * after being named exactly: `text/markdown, text/html, *\/*` (sent by Claude Code, Copilot CLI and
 * Microsoft Copilot) gets Markdown, while a browser's `*\/*` or `text/*` gets HTML.
 */
export function chooseVariant(accept: string | null): Variant | null {
  const ranges = accept === null ? [] : parseAccept(accept);
  if (ranges.length === 0) return 'html';
  const markdown = quality(ranges, 'text', 'markdown');
  const html = quality(ranges, 'text', 'html');
  if (markdown.q === 0 && html.q === 0) return null;
  if (markdown.q > html.q) return 'markdown';
  if (markdown.q === html.q && markdown.explicit) return 'markdown';
  return 'html';
}
