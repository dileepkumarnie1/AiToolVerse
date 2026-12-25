import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * .env and INI files to JSON (D22 batch 9). Pure and line by line, so a secrets file is read in this tab only.
 * Values stay strings unless `typed` is set, because that is what programs reading .env files get. Nothing is
 * expanded: ${OTHER} is kept as written.
 */

export type ConfigFormat = 'env' | 'ini';

export interface ConfigResult {
  format: ConfigFormat;
  json: string;
  keys: number;
  /** Lines that could not be read, and keys given twice, with their line numbers. */
  warnings: string[];
}

type Value = string | number | boolean | null;
type Tree = { [key: string]: Value | Value[] | Tree };

const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_.\-]*$/;
const SECTION = /^\s*\[([^\]]+)\]\s*$/;

/** A guess: a [section] line means INI, otherwise .env. */
export function guessConfigFormat(text: string): ConfigFormat {
  return text.split(/\r?\n/).some((l) => SECTION.test(l)) ? 'ini' : 'env';
}

function typedValue(v: string, typed: boolean, quoted: boolean): Value {
  if (!typed || quoted) return v;
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null') return null;
  if (/^-?(0|[1-9][0-9]{0,14})(\.[0-9]+)?$/.test(v)) return Number(v);
  return v;
}

function parseEnv(lines: string[], typed: boolean, warnings: string[]): Tree {
  const out: Tree = {};
  const seen = new Map<string, number>();
  for (let i = 0; i < lines.length; i++) {
    const n = i + 1;
    let line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    line = line.replace(/^\s*export\s+/, '');
    const eq = line.indexOf('=');
    if (eq === -1) {
      warnings.push(`Line ${n}: no "=" here, so it was skipped.`);
      continue;
    }
    const key = line.slice(0, eq).trim();
    if (!ENV_KEY.test(key)) {
      warnings.push(`Line ${n}: "${key.slice(0, 40)}" is not a usable name, so it was skipped.`);
      continue;
    }
    let rest = line.slice(eq + 1).replace(/^[ \t]+/, '');
    let value: string;
    let quoted = false;
    const q = rest[0];
    if (q === '"' || q === "'" || q === '`') {
      quoted = true;
      // A quoted value may run over several lines, up to its closing quote.
      let body = rest.slice(1);
      let close = body.indexOf(q);
      let j = i;
      while (close === -1 && j + 1 < lines.length) {
        j++;
        body += '\n' + lines[j];
        close = body.indexOf(q);
      }
      if (close === -1) {
        warnings.push(`Line ${n}: the ${q} quote is never closed, so ${key} was skipped.`);
        continue;
      }
      i = j;
      value = body.slice(0, close);
      if (q === '"') value = value.replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t').replace(/\\"/g, '"');
    } else {
      const hash = rest.search(/\s#/);
      if (hash !== -1) rest = rest.slice(0, hash);
      value = rest.trim();
    }
    if (seen.has(key)) warnings.push(`Line ${n}: ${key} was already set on line ${seen.get(key)}. The later value is kept, as most programs do.`);
    seen.set(key, n);
    out[key] = typedValue(value, typed, quoted);
  }
  return out;
}

function parseIni(lines: string[], typed: boolean, warnings: string[]): Tree {
  const out: Tree = {};
  let section: Tree = out;
  let sectionName = '';
  const seen = new Map<string, number>();
  for (let i = 0; i < lines.length; i++) {
    const n = i + 1;
    const line = lines[i].trim();
    if (!line || line.startsWith(';') || line.startsWith('#')) continue;
    const s = SECTION.exec(line);
    if (s) {
      sectionName = s[1].trim();
      const existing = out[sectionName];
      if (existing && typeof existing === 'object' && !Array.isArray(existing)) section = existing as Tree;
      else {
        if (existing !== undefined) warnings.push(`Line ${n}: [${sectionName}] has the same name as a key above; the section replaces it.`);
        section = out[sectionName] = {};
      }
      continue;
    }
    let eq = line.indexOf('=');
    if (eq === -1) eq = line.indexOf(':');
    if (eq === -1) {
      warnings.push(`Line ${n}: no "=" here, so it was skipped.`);
      continue;
    }
    let key = line.slice(0, eq).trim();
    if (!key) {
      warnings.push(`Line ${n}: no name before "=", so it was skipped.`);
      continue;
    }
    let raw = line.slice(eq + 1).trim();
    let quoted = false;
    if (raw.length >= 2 && (raw[0] === '"' || raw[0] === "'") && raw.endsWith(raw[0])) {
      raw = raw.slice(1, -1);
      quoted = true;
    }
    const value = typedValue(raw, typed, quoted);
    const list = key.endsWith('[]');
    if (list) key = key.slice(0, -2);
    const where = `${sectionName}\u0000${key}`;
    if (list) {
      const cur = section[key];
      if (Array.isArray(cur)) cur.push(value);
      else section[key] = [value];
      continue;
    }
    if (seen.has(where)) warnings.push(`Line ${n}: ${key} was already set on line ${seen.get(where)}${sectionName ? ` in [${sectionName}]` : ''}. The later value is kept.`);
    seen.set(where, n);
    section[key] = value;
  }
  return out;
}

/** Reads a .env or INI file and writes it as JSON. */
export function configToJson(text: string, format: ConfigFormat | 'auto', o: { typed: boolean }): ConfigResult {
  if (text.length > LIMITS.data.maxChars) throw new ToolboxError('too-large', `That is more than ${LIMITS.data.maxChars.toLocaleString('en')} characters.`);
  if (!text.trim()) throw new ToolboxError('empty', 'Paste a .env or INI file first.');
  const fmt = format === 'auto' ? guessConfigFormat(text) : format;
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const warnings: string[] = [];
  const tree = fmt === 'env' ? parseEnv(lines, o.typed, warnings) : parseIni(lines, o.typed, warnings);
  const count = (t: Tree): number => Object.values(t).reduce<number>((s, v) => s + (v && typeof v === 'object' && !Array.isArray(v) ? count(v as Tree) : 1), 0);
  const keys = count(tree);
  if (!keys) throw new ToolboxError('empty', `No settings found. Each line should look like ${fmt === 'env' ? 'NAME=value' : 'name = value'}.`);
  return { format: fmt, json: JSON.stringify(tree, null, 2) + '\n', keys, warnings };
}
