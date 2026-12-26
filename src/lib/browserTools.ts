// U19: free browser tools (the toolbox) in search. The search box (src/scripts/palette.ts) and the tools page
// (ToolExplorer) list them in their own "Browser tools" group, never mixed into or ranked with the AI tools.
// Pure: `npm run test:toolbox`.

/** One toolbox page as search sees it. Built from src/lib/toolboxPages.ts. */
export interface BrowserTool {
  slug: string;
  name: string;
  /** The group's label, e.g. "PDF". */
  group: string;
  /** One short line, e.g. "Join PDFs into one file, in the order you choose." */
  intro: string;
  /** Extra words people search with (the page heading). */
  words: string;
}

/** Words that say nothing about which tool is wanted; they never have to match. */
const FILLER = new Set(['a', 'an', 'and', 'the', 'to', 'for', 'of', 'in', 'on', 'my', 'me', 'with', 'online', 'free', 'tool', 'tools', 'app', 'ai', 'best', 'how', 'can', 'i', 'browser', 'file', 'files', 'many', 'am', 'is', 'it', 'what']);

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const wordsOf = (s: string) => norm(s).split(' ').filter(Boolean);

/** Everyday words for what the toolbox calls something else. Kept short: each must be what people really type. */
const ALSO: Record<string, string[]> = {
  combine: ['merge', 'join'],
  join: ['merge'],
  photo: ['image', 'photo'],
  photos: ['image', 'photo'],
  picture: ['image'],
  pictures: ['image'],
  pic: ['image'],
  shrink: ['compress'],
  reduce: ['compress'],
  count: ['count', 'estimate'],
  counter: ['count', 'estimate'],
  colour: ['color'],
  checker: ['check'],
  reader: ['read', 'scan'],
  cut: ['cut', 'trim'],
  cutter: ['trim'],
  mp3: ['audio', 'mp3'],
  wav: ['audio', 'wav'],
  m4a: ['audio', 'm4a'],
  music: ['music', 'audio'],
  prettify: ['beautify', 'format'],
  pretty: ['beautify', 'format'],
  formatter: ['format', 'beautify'],
  uglify: ['minify'],
  compressor: ['minify', 'compress'],
  crontab: ['cron'],
  schedule: ['cron'],
  hex: ['hexadecimal'],
  binary: ['binary'],
  dotenv: ['env'],
  config: ['env', 'ini'],
  md: ['markdown'],
  js: ['javascript', 'js'],
  beautifier: ['beautify'],
  minifier: ['minify'],
  validator: ['check'],
  validate: ['check'],
  timezone: ['time', 'zone'],
  timezones: ['time', 'zone'],
  kg: ['weight'],
  lb: ['weight'],
  lbs: ['weight'],
  pounds: ['weight'],
  grams: ['weight'],
  ounces: ['weight'],
  cm: ['length'],
  mm: ['length'],
  inch: ['length'],
  inches: ['length'],
  feet: ['length'],
  ft: ['length'],
  km: ['length'],
  miles: ['length'],
  metres: ['length'],
  meters: ['length'],
  celsius: ['temperature'],
  fahrenheit: ['temperature'],
  litres: ['volume'],
  liters: ['volume'],
  gallons: ['volume'],
  calculate: ['calculator', 'work'],
  old: ['age'],
  birthday: ['age', 'birthday'],
};

/**
 * A query word matches a text word when it starts it ("comp" matches "compress"), or equals it once a plural s is
 * dropped. A word of one or two letters must match a whole word, so "js" never finds "json".
 */
const hitsOne = (q: string, text: string[]) => text.some((w) => (q.length <= 2 ? w === q : w.startsWith(q)) || (q.length > 3 && q.endsWith('s') && w === q.slice(0, -1)));
const hits = (q: string, text: string[]) => hitsOne(q, text) || (ALSO[q] ?? []).some((a) => hitsOne(a, text));

/**
 * Browser tools that match every meaningful word of a query, best first: words in the name count most.
 * A query of only filler words ("free tools") matches nothing, so the group never crowds a broad search.
 */
export function matchBrowserTools(query: string, tools: BrowserTool[], limit = 3): BrowserTool[] {
  const words = wordsOf(query).filter((w) => !FILLER.has(w));
  if (!words.length) return [];
  return tools
    .map((t, i) => {
      const name = wordsOf(t.name);
      // The group label is not searched: "image" alone should not bring up every tool in Images.
      const all = [...name, ...wordsOf(`${t.intro} ${t.words}`)];
      if (!words.every((w) => hits(w, all))) return null;
      // Name words count most. Words the tool's own text uses count a little more than synonyms ("mp3" beats a
      // tool that only says "audio"), and name words in the query's order break ties ("pdf to image" is not
      // "images to pdf"), as does a name that starts with the query's first word.
      const direct = words.filter((w) => hitsOne(w, all)).length;
      const at = words.map((w) => name.findIndex((n) => hitsOne(w, [n]))).filter((x) => x >= 0);
      const inOrder = at.length > 1 && at.every((x, k) => k === 0 || x > at[k - 1]);
      const leads = name.length > 0 && hitsOne(words[0], [name[0]]); // "pdf to png" suits "PDF to image"
      const score = words.filter((w) => hits(w, name)).length * 2 + words.length + direct * 0.5 + (inOrder ? 1 : 0) + (leads ? 0.5 : 0);
      return { t, score, i };
    })
    .filter((x): x is { t: BrowserTool; score: number; i: number } => x !== null)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.t);
}
