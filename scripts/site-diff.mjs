// Full-site regression check: compares every page of main's build with this PR's build, without a browser.
// Usage: node scripts/site-diff.mjs <base-dist> <pr-dist>   (writes site-diff.json)
//
// Fails (exit 1) when, compared with main:
//   - a page is gone and no redirect sends its visitors anywhere;
//   - a link, image or file referenced from any page leads nowhere;
//   - a page lost its heading, most of its text, or most of its links;
//   - a data file the site's search and explorers load is missing or much smaller.
// Pages whose content changed in other ways are listed, not failed: that is usually the change itself.
// ALLOW_CONTENT_LOSS=1 (the PR label "content-removal-ok") turns intended removals into warnings; broken links always fail.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const [baseDir, prDir] = process.argv.slice(2);
if (!baseDir || !prDir) {
  console.error('Usage: node scripts/site-diff.mjs <base-dist> <pr-dist>');
  process.exit(2);
}
const allowLoss = process.env.ALLOW_CONTENT_LOSS === '1';

const walk = (dir, root = dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full, root) : [relative(root, full).split(sep).join('/')];
  });

// ---------- What the PR build can serve: files, folders with index.html, and _redirects rules ----------
const prFiles = new Set(walk(prDir));
const rules = existsSync(join(prDir, '_redirects'))
  ? readFileSync(join(prDir, '_redirects'), 'utf8')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'))
      .map((l) => l.split(/\s+/))
      .map(([from, to]) => ({ from, to }))
  : [];
const redirectFor = (path) => rules.find((r) => (r.from.endsWith('*') ? path.startsWith(r.from.slice(0, -1)) : r.from === path));

const serves = (path, depth = 0) => {
  const p = path.replace(/^\/+/, '');
  if (p === '' || prFiles.has(p) || prFiles.has(p.replace(/\/?$/, '/index.html')) || prFiles.has(p.replace(/\/$/, '') + '.html')) return true;
  const rule = redirectFor(path);
  if (rule && depth < 3) return /^https?:/.test(rule.to) || serves(rule.to.split(/[?#]/)[0], depth + 1);
  return false;
};

// ---------- Reading a page ----------
const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
const textOf = (html) =>
  decode(
    html
      .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();

// Cloudflare serves a/index.html at /a/ and a/b.html at /a/b.
const pageUrl = (file) => '/' + file.replace(/index\.html$/, '').replace(/\.html$/, '');

const readPage = (dir, file) => {
  const html = readFileSync(join(dir, file), 'utf8');
  const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? html.match(/<body\b[\s\S]*<\/body>/i)?.[0] ?? html;
  const refs = new Set();
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/gi)) refs.add(decode(m[1]));
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/gi)) for (const part of m[1].split(',')) refs.add(decode(part.trim().split(/\s+/)[0]));
  const internal = [...refs]
    .filter((r) => r && !/^(https?:|mailto:|tel:|sms:|data:|blob:|javascript:|#|\/\/)/i.test(r))
    .map((r) => new URL(r, 'https://site' + pageUrl(file)).pathname)
    .map((p) => decodeURIComponent(p));
  const mainLinks = new Set([...main.matchAll(/<a\b[^>]*\shref="(\/[^"#?]*)/gi)].map((m) => m[1]));
  return {
    title: textOf(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
    h1: textOf(html.match(/<h1\b[\s\S]*?<\/h1>/i)?.[0] ?? ''),
    text: textOf(main),
    mainLinks,
    internal,
  };
};

// ---------- Compare ----------
const failures = [];
const warnings = [];
const changed = [];
const fail = (kind, page, detail) => failures.push({ kind, page, detail });
const loss = (kind, page, detail) => (allowLoss ? warnings : failures).push({ kind, page, detail });

const basePages = walk(baseDir).filter((f) => f.endsWith('.html'));
const prPages = [...prFiles].filter((f) => f.endsWith('.html'));
const prPageSet = new Set(prPages);

// 1. Pages that disappeared.
let redirected = 0;
for (const f of basePages) {
  if (prPageSet.has(f)) continue;
  const url = pageUrl(f);
  if (f !== '404.html' && serves(url)) redirected++;
  else if (f !== '404.html') loss('page gone', url, 'no longer built and no redirect sends visitors anywhere');
}

// 2. Broken links, images and files, from every page of the PR build.
const brokenFrom = new Map();
const pr = new Map(prPages.map((f) => [f, readPage(prDir, f)]));
for (const [f, page] of pr) {
  for (const target of page.internal) {
    if (serves(target)) continue;
    if (!brokenFrom.has(target)) brokenFrom.set(target, []);
    const from = brokenFrom.get(target);
    if (from.length < 3) from.push(pageUrl(f));
  }
}
for (const [target, from] of brokenFrom) fail('broken link', target, `linked from ${from.join(', ')}`);

// 3. Pages that lost their heading, text or links; and pages that changed at all.
for (const f of basePages) {
  if (!prPageSet.has(f)) continue;
  const before = readPage(baseDir, f);
  const after = pr.get(f);
  const url = pageUrl(f);
  if (before.h1 && !after.h1) loss('heading gone', url, `was "${before.h1.slice(0, 80)}"`);
  if (before.title && !after.title) loss('title gone', url, `was "${before.title.slice(0, 80)}"`);
  if (before.text.length >= 300 && after.text.length < before.text.length * 0.5)
    loss('content shrank', url, `text ${before.text.length} → ${after.text.length} characters`);
  if (before.mainLinks.size >= 10 && after.mainLinks.size < before.mainLinks.size * 0.5)
    loss('links shrank', url, `links ${before.mainLinks.size} → ${after.mainLinks.size}`);
  const removed = [...before.mainLinks].filter((l) => !after.mainLinks.has(l));
  const added = [...after.mainLinks].filter((l) => !before.mainLinks.has(l));
  if (before.text !== after.text || removed.length || added.length)
    changed.push({ page: url, text: after.text.length - before.text.length, removed: removed.length, added: added.length });
}

// 4. Data files loaded by search, the tool explorer and the dashboard.
for (const f of walk(baseDir).filter((x) => /^data\/[^/]+\.json$/.test(x))) {
  const count = (dir) => {
    try {
      const v = JSON.parse(readFileSync(join(dir, f), 'utf8'));
      return Array.isArray(v) ? v.length : Object.keys(v).length;
    } catch {
      return -1;
    }
  };
  const before = count(baseDir);
  const after = existsSync(join(prDir, f)) ? count(prDir) : -1;
  if (after < 0) fail('data file gone', '/' + f, 'missing or unreadable');
  else if (after < before * 0.8) loss('data shrank', '/' + f, `${before} → ${after} entries`);
}

const result = {
  pages: { main: basePages.length, pr: prPages.length, redirected, added: prPages.filter((f) => !basePages.includes(f)).length },
  linksChecked: new Set([...pr.values()].flatMap((p) => p.internal)).size,
  failures,
  warnings,
  changed,
};
writeFileSync('site-diff.json', JSON.stringify(result, null, 2));

console.log(
  `Pages: ${result.pages.main} on main, ${result.pages.pr} in PR (${result.pages.added} new, ${redirected} redirected). ` +
    `${result.linksChecked} distinct internal links checked. ${changed.length} pages changed.`,
);
for (const x of failures) console.log(`FAIL  ${x.kind}: ${x.page} (${x.detail})`);
for (const x of warnings) console.log(`WARN  ${x.kind}: ${x.page} (${x.detail})`);
process.exitCode = failures.length ? 1 : 0;
