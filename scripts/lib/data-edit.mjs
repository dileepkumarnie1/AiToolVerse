// Small, format-keeping edits to the hand-formatted data files (rivals.json: one group per line; pipelines.json:
// one step per line). Rewriting them with JSON.stringify would reflow the whole file and bury the real change
// in a huge diff, so these helpers change only the line concerned and then check the result still parses to
// exactly the intended data.
import { readFileSync, writeFileSync } from 'node:fs';
import { PIPELINES_FILE, RIVALS_FILE } from './catalog.mjs';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const save = (file, text, expected) => {
  if (!same(JSON.parse(text), expected)) throw new Error(`edit to ${file} did not produce the intended data`);
  writeFileSync(file, text);
};

/** Adds a slug to the end of a comparison group (listed as a rival, no new head-to-head pages). */
export function addToRivalGroup(label, slug) {
  const text = readFileSync(RIVALS_FILE, 'utf8');
  const data = JSON.parse(text);
  const group = data.groups.find((g) => g.label === label);
  if (!group || group.tools.includes(slug)) return false;
  group.tools.push(slug);
  const lines = text.split('\n');
  const i = lines.findIndex((l) => l.includes(`"label":${JSON.stringify(label)}`));
  if (i < 0) throw new Error(`group line not found: ${label}`);
  lines[i] = lines[i].replace(/\]\}(,?)\s*$/, `,${JSON.stringify(slug)}]}$1`);
  save(RIVALS_FILE, lines.join('\n'), data);
  return true;
}

/** Removes a slug from every comparison group and drops headline pairs that used it. */
export function removeFromRivals(slug) {
  const text = readFileSync(RIVALS_FILE, 'utf8');
  const data = JSON.parse(text);
  data.groups.forEach((g) => (g.tools = g.tools.filter((s) => s !== slug)));
  data.headline = data.headline.filter((pair) => !pair.includes(slug));
  const q = JSON.stringify(slug);
  const lines = text
    .split('\n')
    .filter((l) => !(/^\s*\[".*"\],?\s*$/.test(l) && l.includes(q)))
    .map((l) => (l.includes('"label":') ? l.replace(`,${q}`, '').replace(`${q},`, '') : l));
  // A dropped last headline pair can leave a trailing comma before "]".
  const out = lines.join('\n').replace(/,(\s*\n\s*\])/g, '$1');
  save(RIVALS_FILE, out, data);
}

/** Adds a slug to one pipeline step's picks. stepIndex is 0-based. */
export function addToPipelineStep(pipelineSlug, stepIndex, slug) {
  const text = readFileSync(PIPELINES_FILE, 'utf8');
  const data = JSON.parse(text);
  const step = data.find((p) => p.slug === pipelineSlug)?.steps[stepIndex];
  if (!step || step.tools.includes(slug)) return false;
  step.tools.push(slug);
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.includes(`"slug": ${JSON.stringify(pipelineSlug)}`));
  const stepLines = lines.map((l, i) => [l, i]).filter(([l, i]) => i > start && /^\s*\{ "title"/.test(l));
  const i = stepLines[stepIndex]?.[1];
  if (start < 0 || i === undefined) throw new Error(`step not found: ${pipelineSlug} #${stepIndex + 1}`);
  lines[i] = lines[i].replace(/"tools": \[([^\]]*)\]/, (_, inner) => `"tools": [${inner}${inner.trim() ? ', ' : ''}${JSON.stringify(slug)}]`);
  save(PIPELINES_FILE, lines.join('\n'), data);
  return true;
}

/** Removes a slug from every pipeline step's picks. */
export function removeFromPipelines(slug) {
  const text = readFileSync(PIPELINES_FILE, 'utf8');
  const data = JSON.parse(text);
  data.forEach((p) => p.steps.forEach((s) => (s.tools = s.tools.filter((x) => x !== slug))));
  const q = JSON.stringify(slug);
  const out = text.replace(/"tools": \[([^\]]*)\]/g, (_, inner) => {
    const items = inner.split(',').map((x) => x.trim()).filter((x) => x && x !== q);
    return `"tools": [${items.join(', ')}]`;
  });
  save(PIPELINES_FILE, out, data);
}

/**
 * Rival-group edit for a removed tool: the replacement takes the removed tool's position (moving up if it was
 * further down the same group, so it inherits a head-to-head slot); without a replacement, or where the
 * replacement already ranks higher, the removed tool is just dropped.
 */
export const swapInGroup = (tools, slug, replacement) => {
  const i = tools.indexOf(slug);
  if (i < 0) return tools;
  const j = replacement ? tools.indexOf(replacement) : -1;
  if (!replacement || (j >= 0 && j < i)) return tools.filter((s) => s !== slug);
  return tools.filter((s) => s !== replacement).map((s) => (s === slug ? replacement : s));
};

/** Applies swapInGroup to every comparison group; headline pairs that used `slug` are dropped. */
export function replaceInRivals(slug, replacement) {
  const text = readFileSync(RIVALS_FILE, 'utf8');
  const data = JSON.parse(text);
  const swap = (tools) => swapInGroup(tools, slug, replacement);
  data.groups.forEach((g) => (g.tools = swap(g.tools)));
  data.headline = data.headline.filter((pair) => !pair.includes(slug));
  const q = JSON.stringify(slug);
  const lines = text
    .split('\n')
    .filter((l) => !(/^\s*\[".*"\],?\s*$/.test(l) && l.includes(q)))
    .map((l) => {
      if (!l.includes('"label":') || !l.includes(q)) return l;
      const [, indent, body, comma] = /^(\s*)(\{.*\})(,?)\s*$/.exec(l);
      const group = JSON.parse(body);
      return `${indent}${JSON.stringify({ ...group, tools: swap(group.tools) })}${comma}`;
    });
  save(RIVALS_FILE, lines.join('\n').replace(/,(\s*\n\s*\])/g, '$1'), data);
}

/**
 * Puts `replacement` in place of `slug` in every pipeline step whose capability it has (`fits(step)`), and drops
 * `slug` from the other steps or where the replacement is already a pick.
 */
export function replaceInPipelines(slug, replacement, fits) {
  const text = readFileSync(PIPELINES_FILE, 'utf8');
  const data = JSON.parse(text);
  const swap = (step) =>
    replacement && fits(step) && !step.tools.includes(replacement) ? step.tools.map((s) => (s === slug ? replacement : s)) : step.tools.filter((s) => s !== slug);
  data.forEach((p) => p.steps.forEach((s) => (s.tools = swap(s))));
  const q = JSON.stringify(slug);
  const lines = text.split('\n').map((l) => {
    if (!/^\s*\{ "title"/.test(l) || !l.includes(q)) return l;
    const step = JSON.parse(l.trim().replace(/,$/, ''));
    return l.replace(/"tools": \[[^\]]*\]/, `"tools": [${swap(step).map((s) => JSON.stringify(s)).join(', ')}]`);
  });
  save(PIPELINES_FILE, lines.join('\n'), data);
}
