// Tests for U17: answers on best, compare and alternatives pages (src/lib/answer.ts) and tool titles
// (src/lib/seo.ts), with fixtures and the real catalog.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { alternativesAnswer, bestAnswer, fitAnswer, wordCount } from '../src/lib/answer.ts';
import { BRAND_SUFFIX, TITLE_MAX, toolTitle } from '../src/lib/seo.ts';

let passed = 0;
const test = (name, fn) => {
  try {
    fn();
    passed++;
  } catch (e) {
    process.exitCode = 1;
    console.error(`✗ ${name}\n  ${e.message}`);
  }
};
const inRange = (text) => {
  const n = wordCount(text);
  assert.ok(n >= 40 && n <= 60, `${n} words: ${text}`);
};

test('fitAnswer: adds facts while they fit, filler only to reach the minimum', () => {
  const ten = 'one two three four five six seven eight nine ten.';
  assert.equal(wordCount(fitAnswer({ lead: [ten], extra: [ten, ten, ten, ten, ten, ten], filler: [ten] })), 60);
  assert.equal(wordCount(fitAnswer({ lead: [ten], extra: [], filler: [ten, ten, ten, ten, ten] })), 40);
  assert.equal(wordCount(fitAnswer({ lead: [ten], extra: [ten] }, 45)), 10, 'base words count toward the maximum');
});

test('bestAnswer: 40 to 60 words with and without checked prices', () => {
  for (const names of [['A', 'B', 'C', 'D'], ['Adobe Firefly Image Model', 'Microsoft Designer Studio', 'Leonardo AI Canvas Pro'], ['Solo']]) {
    for (const [checked, free] of [[0, 0], [1, 1], [12, 7]]) {
      const text = bestAnswer('image generation and editing', { names, checked, free });
      inRange(text);
      assert.ok(text.startsWith(`${names.length} AI tool`));
      if (!checked) assert.match(text, /makes no price claims/);
    }
  }
});

test('alternativesAnswer: 40 to 60 words and keeps the cheaper claim when it fits', () => {
  const text = alternativesAnswer('ChatGPT', 'chat assistants', { names: ['Claude', 'Gemini', 'Copilot'], checked: 3, free: 2, cheaper: '1 starts cheaper than ChatGPT, by checked prices.' });
  inRange(text);
  assert.match(text, /starts cheaper than ChatGPT/);
});

// The real catalog: every tool title is unique and fits.
const dir = new URL('../src/data/tools/', import.meta.url);
const real = readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')));
const taxonomy = JSON.parse(readFileSync(new URL('../src/data/taxonomy.json', import.meta.url), 'utf8'));
const label = new Map(taxonomy.capabilities.map((c) => [c.id, c.label]));
test('tool titles: unique across the catalog and within the length limit', () => {
  const seen = new Map();
  for (const t of real) {
    const title = toolTitle(t.name, label.get(t.capabilities[0]));
    assert.ok(title.length <= TITLE_MAX, `${t.slug}: ${title}`);
    assert.ok(!seen.has(title), `${t.slug} and ${seen.get(title)} share the title "${title}"`);
    seen.set(title, t.slug);
  }
  const withBrand = [...seen.keys()].filter((t) => t.length + BRAND_SUFFIX.length <= TITLE_MAX).length;
  console.log(`  ${seen.size} unique tool titles, ${withBrand} with the brand`);
});

console.log(`${passed} answer tests passed${process.exitCode ? ' (with failures)' : ''}`);
