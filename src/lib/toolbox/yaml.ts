import { parse as parseYaml, stringify as stringifyYaml, YAMLParseError, type DocumentOptions, type ParseOptions, type SchemaOptions, type ToJSOptions } from 'yaml';
import { checkLength } from './data.ts';
import { ToolboxError } from './errors.ts';
import { parseJsonTree, type JsonError } from './json.ts';

/** YAML to JSON and back (D22 batch 3). Its own module, so only the YAML page loads the YAML library. */

/** Safe settings: the core schema only, no custom tags or merge keys, few aliases (stops "billion laughs"), repeated keys refused. */
const YAML_OPTIONS: ParseOptions & DocumentOptions & SchemaOptions & ToJSOptions = {
  schema: 'core',
  customTags: [],
  merge: false,
  maxAliasCount: 100,
  uniqueKeys: true,
  prettyErrors: true,
  logLevel: 'error',
};

/** YAML to JSON. Comments are dropped; numbers follow JavaScript, so very long ones may round. */
export function yamlToJson(text: string, indent = 2): { text: string } {
  const src = checkLength(text, 'YAML');
  let value: unknown;
  try {
    value = parseYaml(src, YAML_OPTIONS);
  } catch (e) {
    if (e instanceof Error && /multiple documents/i.test(e.message)) {
      throw new ToolboxError('unsupported', 'This YAML holds more than one document (split by ---). Convert one at a time.');
    }
    if (e instanceof YAMLParseError) {
      const at = e.linePos?.[0];
      throw new ToolboxError('unreadable', `${at ? `Line ${at.line}, column ${at.col}: ` : ''}${e.message.split('\n')[0].replace(/ at line \d+, column \d+:?$/, '')}`);
    }
    if (e instanceof ReferenceError || (e instanceof Error && /alias/i.test(e.message))) {
      throw new ToolboxError('unsupported', 'The YAML uses too many aliases (*name). The limit is 100.');
    }
    throw new ToolboxError('unreadable', 'The YAML could not be read.');
  }
  const out = JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? v.toString() : v instanceof Date ? v.toISOString() : v), indent);
  return { text: (out ?? 'null') + '\n' };
}

/** JSON to YAML, keys in their order. */
export function jsonToYaml(text: string): { text: string } | JsonError {
  checkLength(text, 'JSON');
  const parsed = parseJsonTree(text);
  if (!parsed.ok) return parsed;
  return { text: stringifyYaml(JSON.parse(text.charCodeAt(0) === 0xfeff ? text.slice(1) : text), { lineWidth: 0 }) };
}
