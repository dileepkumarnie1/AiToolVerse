// D22 batch 7: everyday utilities. Pure (scripts/toolbox-test.mjs runs it); the pages' islands only draw and read
// pixels. Randomness always comes from the browser's secure generator (crypto.getRandomValues), drawn without bias,
// and tests pass their own. Nothing is sent or kept.
import { ToolboxError } from './errors.ts';

/** n random 32-bit values. Pages use the browser's secure generator; tests pass a fixed one. */
export type Random32 = (n: number) => Uint32Array;
export const secureRandom: Random32 = (n) => crypto.getRandomValues(new Uint32Array(n));

/** A whole number in [0, max), with no bias toward small numbers (values past the last full block are drawn again). */
export function randomBelow(max: number, rand: Random32 = secureRandom): number {
  if (!Number.isInteger(max) || max < 1 || max > 2 ** 32) throw new ToolboxError('bad-range', 'The range is too large.');
  const limit = Math.floor(2 ** 32 / max) * max;
  for (;;) {
    const v = rand(1)[0];
    if (v < limit) return v % max;
  }
}

/** Fisher–Yates on a copy. */
export function shuffle<T>(list: readonly T[], rand: Random32 = secureRandom): T[] {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomBelow(i + 1, rand);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---- Passwords ----

export const PASSWORD_SETS = {
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?/~',
} as const;
export type PasswordSet = keyof typeof PASSWORD_SETS;
/** Characters that are easy to misread: capital i, small L, one, capital o, zero, and a few marks. */
export const AMBIGUOUS = 'Il1O0o|`\'";:,.';
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const PASSWORD_COUNT_MAX = 20;

export interface PasswordOptions {
  length: number;
  sets: PasswordSet[];
  avoidAmbiguous?: boolean;
}

const poolsOf = (o: PasswordOptions) =>
  [...new Set(o.sets)].map((s) => [...PASSWORD_SETS[s]].filter((c) => !o.avoidAmbiguous || !AMBIGUOUS.includes(c))).filter((p) => p.length > 0);

function checkPassword(o: PasswordOptions) {
  if (!Number.isInteger(o.length) || o.length < PASSWORD_MIN || o.length > PASSWORD_MAX) {
    throw new ToolboxError('bad-range', `Choose a length from ${PASSWORD_MIN} to ${PASSWORD_MAX}.`);
  }
  const pools = poolsOf(o);
  if (!pools.length) throw new ToolboxError('empty', 'Choose at least one kind of character.');
  return pools;
}

/** One password with at least one character from each chosen kind, the rest from all of them, then shuffled. */
export function makePassword(o: PasswordOptions, rand: Random32 = secureRandom): string {
  const pools = checkPassword(o);
  const all = pools.flat();
  const chars = pools.map((p) => p[randomBelow(p.length, rand)]);
  while (chars.length < o.length) chars.push(all[randomBelow(all.length, rand)]);
  return shuffle(chars, rand).join('');
}

export function makePasswords(o: PasswordOptions, count: number, rand: Random32 = secureRandom): string[] {
  if (!Number.isInteger(count) || count < 1 || count > PASSWORD_COUNT_MAX) throw new ToolboxError('bad-range', `Make from 1 to ${PASSWORD_COUNT_MAX} at a time.`);
  return Array.from({ length: count }, () => makePassword(o, rand));
}

export type Strength = 'weak' | 'fair' | 'strong' | 'very-strong';
export const STRENGTH_LABEL: Record<Strength, string> = { weak: 'Weak', fair: 'Fair', strong: 'Strong', 'very-strong': 'Very strong' };

/**
 * How hard a password made with these settings is to guess: about length × log2(characters to choose from) bits.
 * This measures the generator, not a password someone typed. Bands follow common guidance: under 50 bits weak,
 * 50–69 fair, 70–99 strong, 100 and up very strong.
 */
export function passwordStrength(o: PasswordOptions): { bits: number; strength: Strength; pool: number } {
  const pool = checkPassword(o).flat().length;
  const bits = Math.round(o.length * Math.log2(pool));
  const strength: Strength = bits < 50 ? 'weak' : bits < 70 ? 'fair' : bits < 100 ? 'strong' : 'very-strong';
  return { bits, strength, pool };
}

// ---- Colors ----

export interface Rgb {
  r: number;
  g: number;
  b: number;
  /** 0 to 1. */
  a: number;
}
export interface Hsl {
  h: number;
  s: number;
  l: number;
  a: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const bad = (input: string) => new ToolboxError('unreadable', `"${input.slice(0, 40)}" is not a color this tool reads. Try #1e90ff, rgb(30 144 255) or hsl(210 100% 56%).`);

function channel(token: string, max: number): number {
  const pct = token.endsWith('%');
  const n = Number(pct ? token.slice(0, -1) : token);
  if (!Number.isFinite(n)) throw new Error('nan');
  return pct ? (n / 100) * max : n;
}

/** Reads #rgb, #rgba, #rrggbb, #rrggbbaa (with or without #), rgb()/rgba() and hsl()/hsla(), with commas or spaces. */
export function parseColor(input: string): Rgb {
  const raw = input.trim().toLowerCase();
  if (!raw) throw new ToolboxError('empty', 'Type a color first.');
  if (raw.length > 64) throw bad(raw);
  const hex = raw.replace(/^#/, '');
  if (/^[0-9a-f]+$/.test(hex) && [3, 4, 6, 8].includes(hex.length)) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
    const n = (i: number) => parseInt(full.slice(i, i + 2), 16);
    return { r: n(0), g: n(2), b: n(4), a: full.length === 8 ? Math.round((n(6) / 255) * 1000) / 1000 : 1 };
  }
  const m = /^(rgba?|hsla?)\(\s*([^)]*)\)$/.exec(raw);
  if (!m) throw bad(input);
  const parts = m[2].replace(/\s*\/\s*/, ' / ').split(/[\s,]+/).filter((p) => p && p !== '/');
  if (parts.length < 3 || parts.length > 4) throw bad(input);
  try {
    const a = parts[3] === undefined ? 1 : clamp(channel(parts[3], 1), 0, 1);
    if (m[1].startsWith('rgb')) {
      const [r, g, b] = parts.slice(0, 3).map((p) => Math.round(clamp(channel(p, 255), 0, 255)));
      return { r, g, b, a };
    }
    const h = Number(parts[0].replace(/deg$/, ''));
    if (!Number.isFinite(h)) throw new Error('nan');
    const s = clamp(channel(parts[1].endsWith('%') ? parts[1] : `${parts[1]}%`, 100), 0, 100);
    const l = clamp(channel(parts[2].endsWith('%') ? parts[2] : `${parts[2]}%`, 100), 0, 100);
    return hslToRgb({ h, s, l, a });
  } catch (e) {
    if (e instanceof ToolboxError) throw e;
    throw bad(input);
  }
}

export function hslToRgb({ h, s, l, a }: Hsl): Rgb {
  const hh = (((h % 360) + 360) % 360) / 60;
  const ss = s / 100;
  const ll = l / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs((hh % 2) - 1));
  const [r1, g1, b1] = hh < 1 ? [c, x, 0] : hh < 2 ? [x, c, 0] : hh < 3 ? [0, c, x] : hh < 4 ? [0, x, c] : hh < 5 ? [x, 0, c] : [c, 0, x];
  const m = ll - c / 2;
  const to = (v: number) => Math.round((v + m) * 255);
  return { r: to(r1), g: to(g1), b: to(b1), a };
}

export function rgbToHsl({ r, g, b, a }: Rgb): Hsl {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  if (d) h = max === rr ? ((gg - bb) / d) % 6 : max === gg ? (bb - rr) / d + 2 : (rr - gg) / d + 4;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  return { h: Math.round(((h * 60) + 360) % 360), s: Math.round(s * 100), l: Math.round(l * 100), a };
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');
export const toHex = (c: Rgb) => `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}${c.a < 1 ? hex2(Math.round(c.a * 255)) : ''}`;
const alpha = (a: number) => (a < 1 ? ` / ${Math.round(a * 100) / 100}` : '');
export const toRgbString = (c: Rgb) => `rgb(${c.r} ${c.g} ${c.b}${alpha(c.a)})`;
export const toHslString = (c: Rgb) => {
  const h = rgbToHsl(c);
  return `hsl(${h.h} ${h.s}% ${h.l}%${alpha(c.a)})`;
};

/** WCAG 2 relative luminance. */
export function luminance({ r, g, b }: Rgb): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** A see-through color laid over an opaque one, as the screen shows it. */
export function over(top: Rgb, under: Rgb): Rgb {
  const mix = (t: number, u: number) => Math.round(t * top.a + u * (1 - top.a));
  return { r: mix(top.r, under.r), g: mix(top.g, under.g), b: mix(top.b, under.b), a: 1 };
}

/**
 * WCAG 2 contrast between text and its background, rounded down to two places so a pass is never overstated.
 * See-through text is laid over the background first; the background is read as opaque.
 */
export function contrast(text: Rgb, background: Rgb) {
  const bg = { ...background, a: 1 };
  const [l1, l2] = [luminance(over(text, bg)), luminance(bg)].sort((x, y) => y - x);
  const ratio = Math.floor(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
  return { ratio, aa: ratio >= 4.5, aaLarge: ratio >= 3, aaa: ratio >= 7, aaaLarge: ratio >= 4.5 };
}

/** Black or white, whichever reads better on this color. */
export const readableOn = (c: Rgb): '#000000' | '#ffffff' => (contrast({ r: 0, g: 0, b: 0, a: 1 }, c).ratio >= contrast({ r: 255, g: 255, b: 255, a: 1 }, c).ratio ? '#000000' : '#ffffff');

// ---- Picking colors from an image ----

/** The color of one pixel of RGBA data. */
export function pixelAt(data: ArrayLike<number>, width: number, x: number, y: number): Rgb {
  const i = (Math.floor(y) * width + Math.floor(x)) * 4;
  if (i < 0 || i + 3 >= data.length) throw new ToolboxError('bad-range', 'That point is outside the image.');
  return { r: data[i], g: data[i + 1], b: data[i + 2], a: Math.round((data[i + 3] / 255) * 100) / 100 };
}

export const PALETTE_SAMPLES = 250_000;

/**
 * The main colors of an image: pixels grouped by color (4 bits a channel), largest groups first, each shown as the
 * average of its pixels. Mostly see-through pixels are skipped. At most PALETTE_SAMPLES pixels are read, evenly spread.
 */
export function paletteOf(data: ArrayLike<number>, max = 6): { color: Rgb; share: number }[] {
  const pixels = Math.floor(data.length / 4);
  const step = Math.max(1, Math.ceil(pixels / PALETTE_SAMPLES));
  const groups = new Map<number, { n: number; r: number; g: number; b: number }>();
  let counted = 0;
  for (let p = 0; p < pixels; p += step) {
    const i = p * 4;
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const g = groups.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    g.n += 1;
    g.r += data[i];
    g.g += data[i + 1];
    g.b += data[i + 2];
    groups.set(key, g);
    counted += 1;
  }
  if (!counted) return [];
  const sorted = [...groups.values()].sort((x, y) => y.n - x.n);
  const out: { color: Rgb; share: number; n: number }[] = [];
  for (const g of sorted) {
    const color = { r: Math.round(g.r / g.n), g: Math.round(g.g / g.n), b: Math.round(g.b / g.n), a: 1 };
    // Groups next to each other in color read as one: fold them into the bigger one already chosen.
    const near = out.find((o) => Math.abs(o.color.r - color.r) + Math.abs(o.color.g - color.g) + Math.abs(o.color.b - color.b) < 48);
    if (near) {
      near.n += g.n;
      continue;
    }
    out.push({ color, share: 0, n: g.n });
  }
  return out
    .sort((x, y) => y.n - x.n)
    .slice(0, max)
    .map((o) => ({ color: o.color, share: Math.round((o.n / counted) * 100) }));
}

// ---- What a QR code holds ----

export type QrKind = 'link' | 'wifi' | 'email' | 'phone' | 'sms' | 'contact' | 'text';
export interface QrPayload {
  kind: QrKind;
  text: string;
  /** For a link: the address, only when it is http or https. */
  url?: string;
  /** For a link: the site's name, shown large so a look-alike address stands out. */
  host?: string;
  wifi?: { ssid: string; security: string; password: string; hidden: boolean };
}

/** Splits WIFI:S:name;T:WPA;P:secret;; with its backslash escapes. */
function readWifi(text: string): QrPayload['wifi'] {
  const body = text.slice(5);
  const fields: Record<string, string> = {};
  let key = '';
  let value = '';
  let inValue = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '\\' && i + 1 < body.length) {
      value += body[++i];
    } else if (!inValue && c === ':') {
      key = value.toUpperCase();
      value = '';
      inValue = true;
    } else if (c === ';') {
      if (key) fields[key] = value;
      key = '';
      value = '';
      inValue = false;
    } else {
      value += c;
    }
  }
  if (key) fields[key] = value;
  return { ssid: fields.S ?? '', security: fields.T || 'none', password: fields.P ?? '', hidden: fields.H === 'true' };
}

/** Reads what a scanned code holds. Nothing is opened: the page shows it and the person decides. */
export function readQrPayload(raw: string): QrPayload {
  const text = raw.trim();
  if (/^wifi:/i.test(text)) return { kind: 'wifi', text, wifi: readWifi(text) };
  if (/^begin:vcard/i.test(text) || /^mecard:/i.test(text)) return { kind: 'contact', text };
  if (/^mailto:/i.test(text)) return { kind: 'email', text };
  if (/^tel:/i.test(text)) return { kind: 'phone', text };
  if (/^(sms|smsto):/i.test(text)) return { kind: 'sms', text };
  if (!/\s/.test(text)) {
    try {
      const u = new URL(text);
      if (u.protocol === 'https:' || u.protocol === 'http:') return { kind: 'link', text, url: u.href, host: u.hostname };
    } catch {
      // Not an address.
    }
  }
  return { kind: 'text', text };
}

// ---- Placeholder text ----

const LOREM_START = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
const LOREM_WORDS = (
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ' +
  'enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in ' +
  'reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa ' +
  'qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nunc pulvinar sapien ligula porta vitae ' +
  'mauris integer felis viverra morbi risus faucibus tellus semper'
).split(' ');

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';
export const LOREM_MAX: Record<LoremUnit, number> = { paragraphs: 50, sentences: 500, words: 5000 };

const between = (lo: number, hi: number, rand: Random32) => lo + randomBelow(hi - lo + 1, rand);
const word = (rand: Random32) => LOREM_WORDS[randomBelow(LOREM_WORDS.length, rand)];

function sentence(rand: Random32): string {
  const n = between(6, 14, rand);
  const words = Array.from({ length: n }, () => word(rand));
  if (n > 8) words[between(3, n - 4, rand)] += ',';
  const s = words.join(' ');
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
}

/** Classic placeholder text. Starting with "Lorem ipsum…" is optional; paragraphs have 4 to 7 sentences. */
export function makeLorem(unit: LoremUnit, count: number, startWithLorem = true, rand: Random32 = secureRandom): string {
  if (!Number.isInteger(count) || count < 1 || count > LOREM_MAX[unit]) throw new ToolboxError('bad-range', `Choose from 1 to ${LOREM_MAX[unit].toLocaleString('en')} ${unit}.`);
  if (unit === 'words') {
    const words = Array.from({ length: count }, () => word(rand));
    if (startWithLorem) LOREM_START.replace(/[,.]/g, '').toLowerCase().split(' ').slice(0, count).forEach((w, i) => (words[i] = w));
    const s = words.join(' ');
    return `${s[0].toUpperCase()}${s.slice(1)}.`;
  }
  const sentences = (n: number, first: boolean) => Array.from({ length: n }, (_, i) => (first && i === 0 && startWithLorem ? LOREM_START : sentence(rand))).join(' ');
  if (unit === 'sentences') return sentences(count, true);
  return Array.from({ length: count }, (_, i) => sentences(between(4, 7, rand), i === 0)).join('\n\n');
}

// ---- Random numbers and picks ----

export const RANDOM_COUNT_MAX = 1000;
export const LIST_MAX = 10_000;
const SPAN_MAX = 2 ** 32;

/** Whole numbers from min to max, both included. Unique numbers never repeat. */
export function randomIntegers(min: number, max: number, count: number, unique = false, rand: Random32 = secureRandom): number[] {
  if (![min, max, count].every(Number.isSafeInteger)) throw new ToolboxError('bad-range', 'Use whole numbers.');
  if (min > max) throw new ToolboxError('bad-range', 'The lowest number must not be above the highest.');
  const span = max - min + 1;
  if (span > SPAN_MAX) throw new ToolboxError('bad-range', 'The range is too large: keep it within about 4 billion numbers.');
  if (count < 1 || count > RANDOM_COUNT_MAX) throw new ToolboxError('bad-range', `Make from 1 to ${RANDOM_COUNT_MAX.toLocaleString('en')} numbers at a time.`);
  if (unique && count > span) throw new ToolboxError('bad-range', `There are only ${span.toLocaleString('en')} different numbers in that range.`);
  if (!unique) return Array.from({ length: count }, () => min + randomBelow(span, rand));
  const seen = new Set<number>();
  const out: number[] = [];
  while (out.length < count) {
    const n = min + randomBelow(span, rand);
    if (!seen.has(n)) {
      seen.add(n);
      out.push(n);
    }
  }
  return out;
}

/** Lines of a list, trimmed, empty ones dropped. */
export function listItems(text: string): string[] {
  const items = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!items.length) throw new ToolboxError('empty', 'Add at least one item, one per line.');
  if (items.length > LIST_MAX) throw new ToolboxError('too-many', `Use up to ${LIST_MAX.toLocaleString('en')} items.`);
  return items;
}

/** Picks from a list. Without repeats, each item can be picked once (a name drawn from a hat). */
export function pickFromList(text: string, count: number, unique = true, rand: Random32 = secureRandom): string[] {
  const items = listItems(text);
  if (!Number.isInteger(count) || count < 1 || count > RANDOM_COUNT_MAX) throw new ToolboxError('bad-range', `Pick from 1 to ${RANDOM_COUNT_MAX.toLocaleString('en')} at a time.`);
  if (unique && count > items.length) throw new ToolboxError('bad-range', `The list has only ${items.length.toLocaleString('en')} items.`);
  if (unique) return shuffle(items, rand).slice(0, count);
  return Array.from({ length: count }, () => items[randomBelow(items.length, rand)]);
}

// ---- Slugs ----

export interface SlugOptions {
  separator?: '-' | '_';
  lowercase?: boolean;
  /** 0 for no limit. Cut at a word, never mid-word when it can be avoided. */
  maxLength?: number;
  /** Keep letters of every script (Hindi, Japanese…) instead of only a to z. */
  keepUnicode?: boolean;
}
export const SLUG_MAX_LINES = 10_000;

/** A clean URL slug: accents dropped, & read as "and", apostrophes removed, anything else between words a separator. */
export function slugify(text: string, o: SlugOptions = {}): string {
  const sep = o.separator ?? '-';
  let s = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/&/g, ' and ').replace(/['’]/g, '');
  if (o.lowercase ?? true) s = s.toLowerCase();
  s = s.replace(o.keepUnicode ? /[^\p{L}\p{N}]+/gu : /[^A-Za-z0-9]+/g, sep).replace(new RegExp(`^\\${sep}+|\\${sep}+$`, 'g'), '');
  const max = o.maxLength ?? 0;
  if (max > 0 && s.length > max) {
    const cut = s.slice(0, max + 1);
    const at = cut.lastIndexOf(sep);
    s = (at > 0 ? cut.slice(0, at) : s.slice(0, max)).replace(new RegExp(`\\${sep}+$`), '');
  }
  return s;
}

/** One slug per line. */
export function slugifyLines(text: string, o: SlugOptions = {}): string[] {
  const lines = text.split(/\r?\n/);
  if (lines.length > SLUG_MAX_LINES) throw new ToolboxError('too-many', `Use up to ${SLUG_MAX_LINES.toLocaleString('en')} lines.`);
  return lines.map((l) => slugify(l, o));
}
