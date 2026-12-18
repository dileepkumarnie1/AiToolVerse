// Page titles and descriptions that fit in search results.
// Google cuts titles at about 60–70 characters and descriptions at about 155–160, so pages offer
// several wordings, longest first, and the first that fits is used. Only if none fits is the
// shortest cut at a word boundary.

export const BRAND_SUFFIX = ' · AIToolVerse';
export const TITLE_MAX = 70;
export const DESCRIPTION_MAX = 160;

/** Cuts text at the last whole word that fits, ending with an ellipsis. */
export const clip = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const atWord = cut.slice(0, cut.lastIndexOf(' ')) || cut;
  return `${atWord.replace(/[\s,;:.\-—]+$/, '')}…`;
};

/** The longest title wording that fits together with the brand suffix (or, failing that, alone). */
export const pickTitle = (...wordings: string[]) =>
  wordings.find((t) => t.length + BRAND_SUFFIX.length <= TITLE_MAX) ??
  wordings.find((t) => t.length <= TITLE_MAX) ??
  clip(wordings[wordings.length - 1], TITLE_MAX);

/** The title as shown: the brand is added when it fits. */
export const fullTitle = (title: string) =>
  title.includes('AIToolVerse') || title.length + BRAND_SUFFIX.length > TITLE_MAX ? title : `${title}${BRAND_SUFFIX}`;

/** The longest description wording that fits; the last one is cut to fit if none does. */
export const pickDescription = (...wordings: string[]) =>
  wordings.find((d) => d.length <= DESCRIPTION_MAX) ?? clip(wordings[wordings.length - 1], DESCRIPTION_MAX);

/**
 * U17: a specific title for a tool page, from its name and main job (capability label), longest wording that
 * fits first. Names are unique in the catalog, so titles are too (`npm run test:answer` checks every tool).
 */
export const toolTitle = (name: string, job: string) =>
  pickTitle(`${name}: ${job}, pricing, pros and cons`, `${name}: ${job}, pricing and alternatives`, `${name}: ${job}`, `${name}: pricing, pros and cons`, name);
