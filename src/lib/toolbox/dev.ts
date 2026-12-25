import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * Developer tools (D22 batch 5): Base64 and URL encoding, UUIDs, hashes,
 * a JWT decoder and Unix time. Pure, apart from the browser's own crypto
 * (random numbers and SHA digests). Nothing is fetched, sent or stored.
 */

function checkInput(text: string, what = 'text'): string {
  if (text.length > LIMITS.dev.maxChars) {
    throw new ToolboxError('too-long', `The ${what} is too long. The limit is ${LIMITS.dev.maxChars.toLocaleString('en')} characters.`);
  }
  if (text === '') throw new ToolboxError('empty', `Paste some ${what} first.`);
  return text;
}

// --- Base64 ---

function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Text to Base64, as UTF-8. URL-safe uses - and _ and drops the = padding. */
export function encodeBase64(text: string, opts: { urlSafe?: boolean } = {}): string {
  checkInput(text);
  const b64 = bytesToBase64(new TextEncoder().encode(text));
  return opts.urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

/** Base64 bytes; standard or URL-safe, with or without padding; spaces and line breaks ignored. */
export function base64ToBytes(input: string): Uint8Array {
  const clean = input.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.replace(/=+$/, '').length % 4 === 1) {
    throw new ToolboxError('unreadable', 'This is not valid Base64. It may only hold letters, digits, + / (or - _) and = at the end.');
  }
  const padded = clean.replace(/=+$/, '');
  const bin = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Base64 to text. Says so when the bytes are not UTF-8 text (an image or other file). */
export function decodeBase64(input: string): { text: string; bytes: number } {
  checkInput(input.trim(), 'Base64');
  const bytes = base64ToBytes(input);
  try {
    return { text: new TextDecoder('utf-8', { fatal: true }).decode(bytes), bytes: bytes.length };
  } catch {
    throw new ToolboxError('unsupported', `This decodes to ${bytes.length.toLocaleString('en')} bytes that are not text (perhaps an image or a file).`);
  }
}

// --- URL ---

/** Encode for a URL: "component" for one query value or path part, "full" to keep : / ? & = and #. */
export function encodeUrl(text: string, mode: 'component' | 'full' = 'component'): string {
  checkInput(text);
  try {
    return mode === 'full' ? encodeURI(text) : encodeURIComponent(text);
  } catch {
    throw new ToolboxError('unreadable', 'The text holds a broken character (an unpaired surrogate) that cannot be encoded.');
  }
}

/** Decode %xx sequences; "+" can be read as a space, as HTML forms send it. */
export function decodeUrl(text: string, opts: { plusAsSpace?: boolean } = {}): string {
  checkInput(text);
  const src = opts.plusAsSpace ? text.replace(/\+/g, ' ') : text;
  try {
    return decodeURIComponent(src);
  } catch {
    const at = src.search(/%(?![0-9a-f]{2})/i);
    const near = at >= 0 ? ` near "${src.slice(at, at + 6)}"` : '';
    throw new ToolboxError('unreadable', `This holds a % sequence that is not valid UTF-8${near}.`);
  }
}

// --- UUID ---

export type UuidVersion = 'v4' | 'v7';

/** Random UUIDs: v4 (fully random) or v7 (starts with the time, so they sort by creation). */
export function makeUuids(count: number, version: UuidVersion = 'v4', opts: { upper?: boolean; noHyphens?: boolean } = {}, now = Date.now(), random = (n: number) => crypto.getRandomValues(new Uint8Array(n))): string[] {
  if (!Number.isInteger(count) || count < 1 || count > LIMITS.dev.maxUuids) {
    throw new ToolboxError('bad-range', `Choose between 1 and ${LIMITS.dev.maxUuids.toLocaleString('en')} UUIDs.`);
  }
  const out: string[] = [];
  for (let n = 0; n < count; n++) {
    const b = random(16);
    if (version === 'v7') {
      const ms = BigInt(now);
      for (let i = 0; i < 6; i++) b[i] = Number((ms >> BigInt(8 * (5 - i))) & 0xffn);
      b[6] = 0x70 | (b[6] & 0x0f);
    } else {
      b[6] = 0x40 | (b[6] & 0x0f);
    }
    b[8] = 0x80 | (b[8] & 0x3f);
    const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    let id = opts.noHyphens ? hex : `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    if (opts.upper) id = id.toUpperCase();
    out.push(id);
  }
  return out;
}

// --- Hashes ---

export const HASHES = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
export type HashName = (typeof HASHES)[number];

/** Hex and Base64 digests of some bytes, with the browser's Web Crypto. */
export async function hashBytes(bytes: Uint8Array, names: readonly HashName[] = HASHES): Promise<{ name: HashName; hex: string; base64: string }[]> {
  if (bytes.length > LIMITS.dev.maxHashBytes) {
    throw new ToolboxError('too-large', `The file is too large. The limit is ${LIMITS.dev.maxHashBytes / (1024 * 1024)} MB.`);
  }
  return Promise.all(
    names.map(async (name) => {
      const d = new Uint8Array(await crypto.subtle.digest(name, bytes as BufferSource));
      return { name, hex: Array.from(d, (x) => x.toString(16).padStart(2, '0')).join(''), base64: bytesToBase64(d) };
    }),
  );
}
export const hashText = (text: string, names?: readonly HashName[]) => hashBytes(new TextEncoder().encode(checkInput(text)), names);

// --- JWT ---

export interface JwtTime {
  claim: 'exp' | 'iat' | 'nbf';
  label: string;
  iso: string;
  /** "expired", "not yet valid" or "" */
  state: string;
}
export interface DecodedJwt {
  header: string;
  payload: string;
  algorithm: string;
  times: JwtTime[];
  /** true when the token has a third part (a signature). It is never checked here. */
  signed: boolean;
}

const TIME_LABEL = { exp: 'Expires', iat: 'Issued', nbf: 'Not valid before' } as const;

/** Decode a JWT's header and payload. The signature is NOT verified: this only reads what the token says. */
export function decodeJwt(token: string, now = Date.now()): DecodedJwt {
  const t = checkInput(token.trim().replace(/^Bearer\s+/i, ''), 'token');
  const parts = t.split('.');
  if (parts.length === 5) throw new ToolboxError('unsupported', 'This is an encrypted token (JWE, five parts). Its contents cannot be read without the key.');
  if (parts.length !== 3) throw new ToolboxError('unreadable', 'A JWT has three parts separated by dots: header.payload.signature.');
  const part = (s: string, which: string) => {
    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(base64ToBytes(s));
    } catch {
      throw new ToolboxError('unreadable', `The ${which} is not valid Base64URL.`);
    }
    try {
      return { obj: JSON.parse(text) as Record<string, unknown>, pretty: JSON.stringify(JSON.parse(text), null, 2) };
    } catch {
      throw new ToolboxError('unreadable', `The ${which} is not JSON.`);
    }
  };
  const header = part(parts[0], 'header');
  const payload = part(parts[1], 'payload');
  const times: JwtTime[] = [];
  for (const claim of ['iat', 'nbf', 'exp'] as const) {
    const v = payload.obj[claim];
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    const ms = v * 1000;
    if (Math.abs(ms) > 8.64e15) continue;
    const state = claim === 'exp' && ms < now ? 'expired' : claim === 'nbf' && ms > now ? 'not yet valid' : '';
    times.push({ claim, label: TIME_LABEL[claim], iso: new Date(ms).toISOString(), state });
  }
  return { header: header.pretty, payload: payload.pretty, algorithm: String(header.obj.alg ?? 'unknown'), times, signed: parts[2] !== '' };
}

// --- Unix time ---

export interface TimeReading {
  seconds: number;
  milliseconds: number;
  iso: string;
  /** How the number was read: as seconds or milliseconds. */
  unit: 'seconds' | 'milliseconds' | 'date';
}

/**
 * A Unix time (seconds, or milliseconds when it has 13 or more digits) or a
 * date written as ISO 8601, read as one moment.
 */
export function readTime(input: string): TimeReading {
  const s = input.trim();
  if (s === '') throw new ToolboxError('empty', 'Type a Unix time or a date.');
  let ms: number;
  let unit: TimeReading['unit'];
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    const digits = s.replace(/^-/, '').split('.')[0].length;
    unit = digits >= 13 ? 'milliseconds' : 'seconds';
    ms = unit === 'milliseconds' ? n : n * 1000;
  } else if (/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d{1,9})?)?(Z|[+-]\d{2}:?\d{2})?)?$/.test(s)) {
    const iso = s.replace(' ', 'T').replace(/(\.\d{3})\d+/, '$1');
    ms = Date.parse(/T/.test(iso) && !/(Z|[+-]\d{2}:?\d{2})$/.test(iso) ? iso + 'Z' : iso.length === 10 ? iso + 'T00:00:00Z' : iso);
    unit = 'date';
  } else {
    throw new ToolboxError('unreadable', 'Type a Unix time such as 1766000000, or a date such as 2026-12-17T10:30:00Z.');
  }
  if (!Number.isFinite(ms) || Math.abs(ms) > 8.64e15) throw new ToolboxError('bad-range', 'That time is outside the range a date can show.');
  return { seconds: Math.floor(ms / 1000), milliseconds: Math.round(ms), iso: new Date(ms).toISOString(), unit };
}

/** "in 3 days" or "2 hours ago", in plain English. */
export function relativeTime(ms: number, now = Date.now()): string {
  const diff = ms - now;
  const abs = Math.abs(diff);
  const steps: [number, Intl.RelativeTimeFormatUnit][] = [
    [60_000, 'second'],
    [3_600_000, 'minute'],
    [86_400_000, 'hour'],
    [2_592_000_000, 'day'],
    [31_536_000_000, 'month'],
    [Infinity, 'year'],
  ];
  const size: Record<string, number> = { second: 1000, minute: 60_000, hour: 3_600_000, day: 86_400_000, month: 2_592_000_000, year: 31_536_000_000 };
  const unit = steps.find(([limit]) => abs < limit)![1];
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(Math.round(diff / size[unit]), unit);
}

// ---- Number bases (D22 batch 9) ----

/** Longest number read, in characters: BigInt work on longer text gets slow, and nobody converts more by hand. */
export const BASE_MAX_CHARS = 4096;
const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyz';
const PREFIX: Record<string, number> = { '0x': 16, '0b': 2, '0o': 8 };

export interface BaseReading {
  /** The base the input was read in. */
  from: number;
  value: bigint;
  /** The number written in each base asked for. */
  out: { base: number; text: string }[];
}

/** Puts a separator every `size` digits, counting from the right, keeping a minus sign in front. */
export function groupDigits(text: string, size: number, sep = ' '): string {
  const neg = text.startsWith('-');
  const digits = neg ? text.slice(1) : text;
  const parts: string[] = [];
  for (let end = digits.length; end > 0; end -= size) parts.unshift(digits.slice(Math.max(0, end - size), end));
  return (neg ? '-' : '') + parts.join(sep);
}

/**
 * Reads a whole number in base 2 to 36 ('auto' reads 0x, 0b and 0o prefixes, else decimal) and writes it in each
 * of `to`. Spaces and underscores between digits are ignored. Fractions are refused rather than rounded.
 */
export function convertBase(input: string, from: number | 'auto', to: readonly number[]): BaseReading {
  let s = input.trim().replace(/[\s_]/g, '');
  if (!s) throw new ToolboxError('empty', 'Type a number first.');
  if (s.length > BASE_MAX_CHARS) throw new ToolboxError('too-long', `That is more than ${BASE_MAX_CHARS.toLocaleString('en')} characters.`);
  let neg = false;
  if (s[0] === '-' || s[0] === '+') {
    neg = s[0] === '-';
    s = s.slice(1);
  }
  let base = from === 'auto' ? 10 : from;
  const prefix = PREFIX[s.slice(0, 2).toLowerCase()];
  if (prefix && (from === 'auto' || from === prefix)) {
    base = prefix;
    s = s.slice(2);
  }
  if (!Number.isInteger(base) || base < 2 || base > 36) throw new ToolboxError('unsupported', 'Choose a base from 2 to 36.');
  if (/[.,]/.test(s)) throw new ToolboxError('unsupported', 'Whole numbers only: this converter does not read fractions.');
  if (!s) throw new ToolboxError('empty', 'Type some digits after the prefix.');
  const allowed = DIGITS.slice(0, base);
  let value = 0n;
  const big = BigInt(base);
  for (const ch of s.toLowerCase()) {
    const d = allowed.indexOf(ch);
    if (d === -1) {
      const what = base <= 10 ? `0 to ${base - 1}` : `0 to 9 and a to ${DIGITS[base - 1]}`;
      throw new ToolboxError('unsupported', `"${ch}" is not a digit in base ${base}, which uses ${what}.`);
    }
    value = value * big + BigInt(d);
  }
  if (neg) value = -value;
  return { from: base, value, out: to.map((b) => ({ base: b, text: value.toString(b) })) };
}
