// Tool search shared by the search box (src/scripts/palette.ts) and the Tools page (ToolExplorer).
//
// Plain MiniSearch matched every word on its own, so "make a logo" matched almost every tool through "a",
// and "transcribe interviews" found nothing because no tagline says "transcribe". This adds:
//   - filler words ("make", "a", "for", "tool"…) are ignored, unless the query is nothing but filler;
//   - words are reduced to a simple stem, so "transcribing", "transcribes" and "transcribe" match each other;
//   - every remaining word must match, and only if that finds little are tools matching any word added;
//   - the taxonomy's capability keywords turn a task ("transcribe", "logo", "slides") into the tools for it;
//   - a tool whose name is exactly the query comes first ("claude" finds Claude before Claude Code);
//   - near-spellings (fuzzy matches) rank below real word matches, and part of a name counts ("gpt" finds ChatGPT).
import MiniSearch, { type SearchResult } from 'minisearch';

const STOP_WORDS = new Set(
  (
    'a an the and or of to for in on at by with from into my me i we our your you it its this that these those is are be ' +
    'want need help how do does can could should would will what which who best top good great new some any ' +
    'make making create creating generate get use using tool tools app apps software ai'
  ).split(' '),
);

const SUFFIXES = ['ations', 'ation', 'ings', 'ing', 'ions', 'ion', 'ers', 'er', 'ies', 'es', 'ed', 'ly', 's', 'e'];

/** A light stemmer: enough to match common word forms, never shortens a word below four letters. */
export const stem = (word: string) => {
  for (const suffix of SUFFIXES) {
    if (word.length - suffix.length >= 4 && word.endsWith(suffix)) return word.slice(0, -suffix.length);
  }
  return word;
};

const tokens = (text: string) => text.toLowerCase().match(/[a-z0-9]+(?:[.+#][a-z0-9]+)*/g) ?? [];
/** Lower-case words, without a bracketed note such as "Claude (Anthropic)". */
const normalize = (text: string) => tokens(text.replace(/\s*\(.*?\)/g, '')).join(' ');

/** The query words that carry meaning: filler removed, unless that would leave nothing. */
const queryWords = (query: string) => {
  const words = tokens(query);
  const meaningful = words.filter((w) => !STOP_WORDS.has(w));
  return meaningful.length ? meaningful : words;
};

export interface Doc {
  id: string;
  name: string;
  text: string;
  caps: string;
}

export const createIndex = (docs: Doc[]) => {
  const mini = new MiniSearch<Doc>({
    fields: ['name', 'text', 'caps'],
    processTerm: (term) => stem(term.toLowerCase()),
    searchOptions: {
      boost: { name: 3, caps: 2 },
      prefix: (term) => term.length >= 3,
      fuzzy: (term) => (term.length >= 5 ? 0.2 : false),
    },
  });
  mini.addAll(docs);
  return mini;
};

export interface CapabilityKeywords {
  id: string;
  keywords: string[];
}

/** Capabilities the query asks for, e.g. "transcribe interviews" -> transcription. */
export const capabilitiesInQuery = (query: string, capabilities: CapabilityKeywords[]) => {
  const text = ` ${queryWords(query).join(' ')}`;
  return new Set(capabilities.filter((c) => c.keywords.some((k) => text.includes(` ${k.toLowerCase()}`))).map((c) => c.id));
};

export interface Candidate {
  id: string;
  name: string;
  capabilities: string[];
  /** Multiplies the text score, e.g. for popularity. */
  weight: number;
}

/**
 * Ranked ids for a query. `candidates` lists every searchable item; items with no capabilities
 * (pipelines, comparisons) are found by their text only.
 */
export const rank = (mini: MiniSearch<Doc>, query: string, candidates: Map<string, Candidate>, capabilities: CapabilityKeywords[]) => {
  const words = queryWords(query);
  if (words.length === 0) return [];
  const q = words.join(' ');
  const scores = new Map<string, number>();
  const add = (hits: SearchResult[], factor: number) => {
    for (const hit of hits) if (!scores.has(hit.id)) scores.set(hit.id, hit.score * factor);
  };
  // Exact word matches first; near-spellings only count for a fraction, so "resume" does not rank
  // Relume as if it were the word asked for.
  add(mini.search(q, { combineWith: 'AND', fuzzy: false }), 1);
  add(mini.search(q, { combineWith: 'AND' }), 0.35);
  if (scores.size < 12 && words.length > 1) {
    add(mini.search(q, { combineWith: 'OR', fuzzy: false }), 0.4);
    add(mini.search(q, { combineWith: 'OR' }), 0.15);
  }

  const wanted = capabilitiesInQuery(query, capabilities);
  const top = Math.max(1, ...scores.values());
  const exact = normalize(query);
  // The meaningful words run together: "chat with pdf" -> "chatpdf", to match names written as one word.
  const joined = words.join('');
  return [...candidates.values()]
    .map((c) => {
      const name = normalize(c.name);
      const compact = name.replaceAll(' ', '');
      // "gpt" finds ChatGPT: a short query (3-4 letters) that is part of a name written as one word.
      // Longer words are left to the text search, so "plant" does not favour Plantix.
      const inName = joined.length >= 3 && joined.length <= 4 && compact.includes(joined);
      const text = scores.get(c.id) ?? (inName ? 0.5 * top : 0);
      const capIndex = wanted.size ? c.capabilities.findIndex((id) => wanted.has(id)) : -1;
      // A tool for the task asked about counts even if its description words it differently.
      const task = capIndex === 0 ? 0.6 * top : capIndex > 0 ? 0.3 * top : 0;
      if (!text && !task) return null;
      // "chat gpt" is the name ChatGPT typed with a space; "chat with pdf" is ChatPDF.
      const nameBonus =
        name === exact || compact === exact.replaceAll(' ', '') || compact === joined ? 4 : name.startsWith(`${exact} `) ? 1.5 : inName ? 1.5 : 1;
      return { id: c.id, score: (text + task) * c.weight * nameBonus };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.id);
};
