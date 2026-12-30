// House rules for tool copy, shared by the discovery bot (scripts/discover.mjs), the validator
// (scripts/validate-catalog.mjs) and the add-a-tool guide (.claude/skills/add-tool/SKILL.md).
// Change a rule here and all three follow.

/** Marketing words that say nothing about what a tool does. A tagline should describe the job instead. */
export const BUZZWORDS =
  /\b(ai[- ]powered|powered by ai|ai[- ]driven|leverag\w*|revolutioni[sz]\w*|cutting[- ]edge|seamless\w*|unlock\w*|harness\w*|empower\w*|supercharg\w*|game[- ]chang\w*|next[- ]gen\w*|state[- ]of[- ]the[- ]art|effortless\w*|streamlin\w*|unleash\w*|world[- ]class|best[- ]in[- ]class|industry[- ]leading|10x|magic(al)?ly)\b/i;

/**
 * Pros and cons that were once copied across dozens of tools. They tell a reader nothing about this
 * tool; write what is specific to it, or leave the line out.
 */
export const GENERIC_LINES = new Set(
  [
    'Learning curve', 'Generates visuals quickly.', 'Quality varies by prompt.', 'Enterprise pricing', 'Boosts developer productivity.',
    'Suggestions may need review.', 'Subscription pricing', 'Good for drafting and Q&A.', 'Open source and extensible.',
    'Requires setup and maintenance.', 'May require fact‑checking.', 'May require fact-checking.', 'Easy to use',
    'Great for research and discovery.', 'Coverage and speed can vary.', 'Free to use', 'Quality varies', 'Subscription required',
    'Limited customization', 'Newer platform', 'Premium pricing', 'Enterprise focus', 'Expensive', 'Limited advanced features',
    'Enterprise only', 'Complex setup', 'Easy to get started.', 'May require an account or credits.', 'Free tier available',
    'Free tier available.', 'Premium features require subscription', 'Advanced features require payment.',
    'Subscription required for full access.', 'Free tier available.', 'Accuracy varies', 'Quick generation', 'Multiple formats',
  ].map((s) => s.toLowerCase().replace(/\.$/, '')),
);
export const isGenericLine = (line) => GENERIC_LINES.has(String(line).toLowerCase().trim().replace(/\.$/, ''));

/** Calls to action and boilerplate that sites append to their descriptions. */
const TRAILING_CTA = /(\s*(start|try|get started|sign up|join|book a demo|request a demo|download)( it| now| today| for free| free)*[.!]?)+$/i;

/**
 * Mechanical tidy of a scraped description into a tagline candidate: drops "Name: " / "Name - "
 * prefixes, page-title fragments after "|", emoji and trailing calls to action. It cannot make
 * marketing copy plain; the review flags below catch what still needs a human rewrite.
 */
export const tidyTagline = (text, name = '') => {
  let t = String(text || '')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (name) t = t.replace(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*(:|-|–|—|\\|)\\s*`, 'i'), '');
  t = t.split(/\s\|\s/)[0];
  t = t.replace(TRAILING_CTA, '').trim();
  if (t && !/[.!?…]$/.test(t)) t += '.';
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Repo-style names ("llama_index", "agent-zero", "nocobase") become words with capitals. */
export const tidyName = (name) => {
  const n = String(name || '').trim();
  if (!/^[a-z0-9][a-z0-9_.-]*$/.test(n)) return n;
  return n
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
};

/** Products whose makers write the name in lower case on purpose, so the repo-name check skips them. */
export const NAMES_WRITTEN_LOWERCASE = new Set(['elizaOS', 'fal', 'folk', 'hireEZ', 'iLovePDF', 'iplan.ai', 'joinly', 'mParticle', 'modl.ai', 'n8n', 'o9 Solutions', 'tl;dv', 'v0', 'vidIQ']);

/** What a reviewer should fix before a tool is published. Empty when the entry meets the house rules. */
export const reviewFlags = (tool) => {
  const flags = [];
  if (!tool.reviewedAt) flags.push('not checked against its own site yet: check every field there, then set "reviewedAt" to that date');
  if (BUZZWORDS.test(tool.tagline)) flags.push(`tagline uses marketing words ("${tool.tagline.match(BUZZWORDS)[0]}"): say what the tool does`);
  if (/…$/.test(tool.tagline)) flags.push('tagline was cut off: rewrite it as one complete sentence');
  if (tool.tagline.length > 140) flags.push('tagline is long: aim for one sentence under 140 characters');
  if (!/\.$/.test(tool.tagline.trim())) flags.push('tagline should be one sentence ending with a full stop');
  if (/!/.test(tool.tagline)) flags.push('tagline has an exclamation mark: keep it plain');
  if (tool.tagline.toLowerCase().startsWith(tool.name.toLowerCase())) flags.push('tagline starts with the product name: start with what the tool is');
  if (((/^[a-z]/.test(tool.name) && !NAMES_WRITTEN_LOWERCASE.has(tool.name)) || /[_]/.test(tool.name))) flags.push('name looks like a repo name: use the product name as the maker writes it');
  if (/\((?:by |from )?[A-Z][\w.]*(?: AI| Inc\.?| Labs)?\)$/.test(tool.name)) flags.push('name ends with a company in brackets: drop it unless it disambiguates');
  if (tool.pros.length < 2 || tool.cons.length < 1) flags.push('add 2 to 4 specific pros and at least one specific con');
  for (const line of [...tool.pros, ...tool.cons]) if (isGenericLine(line)) flags.push(`generic pro/con "${line}": replace with something specific or remove`);
  if (!tool.about) flags.push('add an "about" of one to three plain sentences');
  else if (tool.about.trim() === tool.tagline.trim()) flags.push('"about" repeats the tagline: describe how it works and who it is for');
  return flags;
};
