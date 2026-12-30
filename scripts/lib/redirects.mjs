// public/_redirects runs before static files, so a rule whose source is a page the build creates hides
// that page on the live site (site-diff.mjs compares built pages only and can't see it). These helpers
// list the pages the build will make for the catalog and find rules that would shadow them.

const siteKey = (url) => {
  const u = new URL(url);
  return `${u.hostname.replace(/^www\./, '')}${u.pathname.replace(/\/+$/, '')}`.toLowerCase();
};

/** "/x" and "/x/" are the same page to Cloudflare's matching here. */
export const pagePath = (path) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/**
 * Paths the build creates for the catalog: /tools/<slug>/, /tools/<slug>.md and /alternatives/<slug>/ for
 * every tool, and /compare/<a>-vs-<b>/ for the curated pairs (as in src/lib/catalog.ts: each rivals group,
 * one entry per website, its first comparedPerGroup tools paired). Returns a Map of path to a short label.
 */
export const catalogPages = (tools, rivals) => {
  const pages = new Map();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  for (const { slug } of tools) {
    pages.set(pagePath(`/tools/${slug}/`), `the page of tool "${slug}"`);
    pages.set(`/tools/${slug}.md`, `the Markdown page of tool "${slug}"`);
    pages.set(pagePath(`/alternatives/${slug}/`), `the alternatives page of tool "${slug}"`);
  }
  for (const group of rivals?.groups ?? []) {
    const seen = new Set();
    const compared = group.tools
      .map((s) => bySlug.get(s))
      .filter((t) => t && !seen.has(siteKey(t.url)) && seen.add(siteKey(t.url)))
      .slice(0, rivals.comparedPerGroup);
    compared.forEach((a, i) =>
      compared.slice(i + 1).forEach((b) => {
        const slug = [a.slug, b.slug].sort().join('-vs-');
        pages.set(pagePath(`/compare/${slug}/`), `the comparison page "${slug}"`);
      }),
    );
  }
  return pages;
};

/** Errors for each rule in the _redirects text whose source is one of the pages. */
export const shadowedPages = (text, pages) => {
  const errors = [];
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const from = line.split(/\s+/)[0];
    const page = pages.get(pagePath(from));
    if (page) errors.push(`_redirects line ${i + 1}: "${from}" redirects ${page}, which the build now creates. Remove this rule now that the page exists`);
  });
  return errors;
};
