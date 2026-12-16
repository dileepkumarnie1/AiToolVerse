# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**Directory redesign and product roadmap:** start at the [build queue and resume instructions](docs/BUILD-PLAN.md). Check for a handoff on an open PR first. The owner requests GPT-6.3 Astra exclusively for original design and all UI implementation. If unavailable or not permitted, resume non-UI tickets only. Spotlight is deferred, not the design brief. Apply the mobile and security gates before every overhaul and the shipping rules below to every build.

AIToolVerse (aitoolverse.ai) is a fully static Astro 7 site: a catalog of AI tools plus step-by-step "pipelines" that chain tools toward a goal. React islands handle the interactive parts; Firebase (Auth + Firestore) is optional and only used for signed-in profile syncing. Served as static assets from Cloudflare (`wrangler.jsonc`, `public/_headers`, `public/_redirects`).

## Commands

```bash
npm run dev        # http://localhost:4321
npm run validate   # validate all catalog data (tools, pipelines, weekly issues, firestore.rules ids)
npm run check      # astro check (TypeScript + .astro type checking)
npm run build      # validate, then astro build to dist/
npm run preview    # serve dist/
npm run test:visual           # smoke tests + screenshot comparison against dist/ (Playwright; run after a build)
npm run test:visual:baseline  # record screenshots of the current dist/ as the baseline
```

CI (`.github/workflows/ci.yml`) runs `npm run validate`, `npx astro check`, `npx astro build`. Node 24 (`.node-version`).

**Visual check** (`.github/workflows/visual.yml`, every PR to `main` that touches the site) builds `main` and the PR and makes sure nothing that worked on `main` stopped working:
1. **Every page, link and data file** (`scripts/site-diff.mjs`, all ~1,700 pages, ~3 s, no browser). Fails when a page of `main` is gone without a redirect, any internal link/image/file leads nowhere, a page lost its heading, title, half its text or half its links, or a `/data/*.json` file the search and explorers load is missing or 20% smaller. Changed pages are listed, not failed. The PR label `content-removal-ok` turns an intended removal into a warning (broken links still fail). Run locally: `node scripts/site-diff.mjs <main-dist> <pr-dist>`.
2. **Smoke tests in a browser** (`tests/visual/smoke.spec.ts`) on 18 key pages, desktop and phone: page loads, no console errors, failed requests, broken images or sideways scrolling; search, phone menu, dashboard, tool list and pipeline steps work. Failures fail the check.
3. **Screenshots** of the same pages compared with `main`'s (`tests/visual/visual.spec.ts`). Differences are listed for the owner, with a downloadable side-by-side report; they don't fail the check.

It posts one comment on the PR, updated on every push. Key pages: `tests/visual/pages.ts` (add new kinds of page there). Baselines are never committed; they come from `main` in the same run. Outside requests are blocked in browser tests, and a saved guest plan is seeded so the dashboard has content.

**Automated merges are guarded too.** PRs opened by workflows (discovery, health, trending, weekly) don't start the visual check, so their merge workflows (`discovery-decision.yml`, `health-decision.yml`, `auto-merge.yml`) run `scripts/site-guard.sh` before merging: it builds the matching `main` commit and runs `site-diff.mjs` against the approved build. A failure stops the merge, comments on the PR and emails the owner.

**Live site check** (`.github/workflows/live-check.yml`): after every deploy of `main` (it waits for Cloudflare's build check) and daily at 06:17 UTC, it loads every page in the live sitemap plus the data files (`scripts/live-pages.mjs`, ~90 s, honest user agent) and runs the smoke tests against https://aitoolverse.ai (`BASE_URL`). A problem emails the owner and opens one issue labelled `live-site` (later failures comment on it); the next healthy run comments, closes it and emails the all-clear. On the live site the known Cloudflare bot-detection CSP noise is ignored. All live-check traffic (crawler and browsers) carries `AIToolVerse-catalog-check` in its user agent, so it can be filtered out of Cloudflare's traffic analytics. When an alert comes in: roll back in Cloudflare (Workers → aitoolverse → Deployments) or revert the offending merge, then fix through a normal PR.

Data-refresh scripts (network access, write into `src/data/` / `public/logos/`):
- `npm run discover` — tool discovery. Twice a month a scheduled Claude agent (subscription) follows `docs/discovery-agent.md`: `--shortlist=` writes candidates, the agent researches them, `DISCOVERY_ANSWERS=` turns its answers into at most 8 validated entries, it pushes `claude/discovery-<date>`, and `discovery-pr.yml` opens the PR. With `ANTHROPIC_API_KEY` the script researches by itself through the API (`discover.yml`, manual only). The owner decides by PR comment (`discovery-decision.yml`).
- `npm run health` — weekly site check of every tool (`health.yml`, Mondays); writes `data/site-health.json` and `data/health-flagged.json`. A scheduled Claude agent then follows `docs/health-agent.md` and pushes only `data/health-review.json` to `claude/health-<date>`; `health-pr.yml` applies it with `scripts/health-apply.mjs` (updates, removals with replacements, redirects, `src/data/removed-tools.json`) and opens the PR; the owner decides by comment (`health-decision.yml`).
- Automation state, decisions and next steps: `docs/HANDOFF.md`.
- Owner decisions and lessons from earlier sessions (read before suggesting something already declined): `docs/PROJECT-NOTES.md`.
- `npm run trends` — rebuilds `src/data/trends.json` (HN points per tool, 30-day window).
- `npm run weekly` — drafts `src/data/weekly/<date>.json` (`--force` replaces today's). Run `trends` first. Weekly CI opens a PR on Mondays.
- `npm run logos` — fetches tool icons into `public/logos/<slug>.webp` and updates `src/data/logos.json` (`--all`, `--only=a,b`).
- `npm run migrate` — one-time legacy import; not part of normal work.

**Code graph.** `graphify-out/` holds a graphify graph of the code only (`.graphifyignore` leaves out catalog data, logos and docs). For "where is X / what calls Y" questions, try `graphify def|callers|callees|importers NAME` or `graphify query "…"` before reading many files. After larger code changes, refresh it with `graphify update .` and commit `graph.json`, `GRAPH_REPORT.md` and `manifest.json`.

## Architecture

**Content is JSON, validated by zod.** `scripts/lib/catalog.mjs` is the single source of schema truth (`toolSchema`, `pipelineSchema`, `weeklySchema`) and is shared by all scripts. `src/lib/types.ts` mirrors those shapes for the site — keep both in sync when changing a field.
- `src/data/tools/<slug>.json` — one file per tool; file name must equal `slug`. Schema is `.strict()` (no extra keys), text fields reject `<`/`>`, URLs must be public https. `capabilities` (1–5) must be ids from `taxonomy.json`; the **first** capability determines the tool's category. Optional verified facts: `offer` (access, billing, plans in currency minor units, trial, free limits) and `facts` (platforms, offline, API, account, file types, data policy…), each with an official `source` and a real `checkedAt`. Add them only after reading that source; a missing fact means unchecked, never "no". Cross-field rules reject contradictions, including an `offer.access` that disagrees with `pricing`, so a health update that changes `pricing` must re-check the offer too. Search gets compact `facets` (`src/lib/offer.ts`) only for facts that hold on every plan. A checked offer counts as current for 60 days (`FRESH_DAYS`, `isCurrent`, owner decision H05): older ones keep their date but back no current label, search match or budget claim (`budgetPlans`), and `npm run validate` lists them for a recheck. `npm run test:catalog` runs the fixtures. When a verified fact changes, `npm run changes` (`scripts/fact-changes.mjs`, against `origin/main`) proposes dated records in `src/data/changes.json`; check each against its source and set `reviewed: true` (`notify: false` for a correction of our own mistake), or validation fails. A first import and a recheck with no change make no record. Facts that can't be confirmed go in `docs/manual-check-list.md`.
- `src/data/pipelines.json` — steps reference tools by slug; unknown slugs fail validation.
- `src/data/taxonomy.json` — categories, capabilities (with keywords used by `inferCapabilities` for discovery, how-to steps, sample prompts), and assessment goals/tasks/interests.
- **Cross-file coupling:** every goal/task/interest id in `taxonomy.json` must also appear in `validProfile()` in `firestore.rules`; `validate-catalog.mjs` enforces this. Adding a taxonomy id means editing the rules too.

**Site data layer.** `src/lib/catalog.ts` loads all tool JSON via `import.meta.glob`, sorts by popularity, attaches `logo` from `logos.json`, and exposes the derived views pages use (category/capability lookups, alternatives, trending with de-duplication of products listed twice, compare pairs from the hand-curated `RIVAL_GROUPS`). Pages under `src/pages/` are statically generated from these helpers via `getStaticPaths`. `src/pages/data/*.json.ts` emit compact JSON indexes (`toIndexEntry`) fetched by client code — e.g. the Ctrl/⌘K search palette (`src/scripts/palette.ts`, minisearch) and `ToolExplorer`. `src/lib/search.ts` ranks; `src/lib/intent.ts` reads what a query asks for (`A vs B`, `alternatives to X`, hard constraints such as free, open source, platform or `under ₹500`, checked against verified facets that count as current for `FRESH_DAYS` = 60, owner decision H05) and holds the shared filter/sort; `src/lib/searchState.ts` reads and writes the filters in the address. Both are pure (`npm run test:search`); U03 wires them into the page. The Compare tray, recently viewed tools and opt-in search history live in `src/lib/shortlist.ts` (pure list rules: four picks at most, never evicted silently) and `src/lib/shortlistStore.ts` (one shared store per page over versioned localStorage records, per guest or account; moved into the account on sign-in, removed on sign-out and deletion; memory-only when storage fails); `npm run test:shortlist`. The comparison view model for curated pairs and the custom builder is one pure function, `compareTools` in `src/lib/compare.ts` (D05): rows with per-tool cells, evidence and difference status, a capability matrix, reason codes for "choose if" and drawbacks, and a verdict that refuses partial or unevidenced picks; it never treats a missing tag or fact as "no", compares prices only on one currency and billing basis, and keeps pipelines and Hacker News out of the verdict (`npm run test:compare`). `src/lib/match.ts` scores fit only; popularity breaks ties, as `/about/` says. Compare is not Saved: saved tools stay in `userData.ts` and Firestore. The browser toolbox logic (D15) lives in `src/lib/toolbox/` (PDF merge/split/extract/reorder with `pdf-lib`, image compress and resize, QR codes with `uqr`, word count, JSON check/format): files are processed only in the visitor's browser, never fetched, uploaded or stored; file type is read from content, sizes are capped (`limits.ts`), and errors are one `ToolboxError` with a plain message. `npm run test:toolbox` also fails if any toolbox file uses a network API.

**For AI agents.** `/llms.txt` (guide) and `/llms-full.txt` (whole catalog) are built from the catalog. `/tools/<slug>.md` and `/pipelines/<slug>.md` (`src/lib/markdown.ts`) are Markdown versions of those pages, linked from each page's `<head>`. `src/scripts/webmcp.ts` registers three read-only WebMCP tools (search, one tool, pipelines) when the browser supports it; Chrome needs the origin-trial value in `PUBLIC_WEBMCP_ORIGIN_TRIAL`. `public/.well-known/api-catalog` lists the JSON files (RFC 9727); `public/_headers` links it and `/llms.txt` from every response. Keep agent tools read-only unless a change is reviewed for security.

**Worker (`worker/`).** The site is static, plus one Cloudflare Worker that runs first only for `/api/*` and `/`, and for any address with no static file (`wrangler.jsonc`: `main`, `assets.run_worker_first`, no `not_found_handling`). `worker/pages.ts` answers `/` and missing pages as HTML or Markdown by the `Accept` header (`worker/negotiate.ts`, RFC 9110; `/index.md` is the Markdown home page, a missing page gets a fixed Markdown 404) and adds the `/*` headers of `public/_headers`, which Cloudflare does not apply to Worker responses; a test keeps the two lists equal. Keep `run_worker_first` short: on the free plan, once the daily Worker limit is used up, those routes answer 429 instead of the static files. The daily live check probes the negotiation. `GET /api/agent-check?url=` is the agent-ready checker behind `/agent-ready/` (plan: `docs/research/Agent-ready checker.md`): `worker/analyze.ts` holds the pure logic (address guard, robots.txt, HTML facts, checks), `worker/scan.ts` the guarded fetching, `src/lib/agentFixes.ts` the fixes and draft llms.txt. It must stay safe to point at any address: public domain names only, redirects re-checked, size caps, timeouts, the honest user agent, robots.txt respected, nothing stored. Every `/api/*` error is an RFC 9457 problem document (`application/problem+json`, with `code` and `error` kept for the page) built from the one table in `worker/errors.ts`; `/openapi.json` (`worker/openapi.ts`, linked from `/.well-known/api-catalog` and `/llms.txt`) describes the API and the `/data/*` files, so change it with them. `npm run test:agent-check` runs its tests, including the Worker's answers and the OpenAPI schemas against real output (add `-- --live example.com` to scan real sites).

**Client code.** React islands in `src/components/*.tsx` (Assessment, Dashboard, ToolExplorer, AuthButton, SaveToolButton, SuggestForm). `src/lib/match.ts` scores tools/pipelines for the assessment. `src/lib/firebase.ts` lazy-loads Firebase in two tiers: `getFirebaseAuth()` (every page, sign-in state only) and `getFirebase()` (adds App Check + Firestore, only for signed-in features). Everything no-ops when `PUBLIC_FIREBASE_*` env vars are absent. `src/lib/userData.ts` reads/writes the user's Firestore document.

## Constraints to respect

- **Strict CSP** is configured in `astro.config.mjs` (hash-based). Consequences:
  - No inline `style` attributes — set positions, delays, bar widths via classes in `src/styles/`.
  - The only hand-written inline script is `THEME_SCRIPT` in `src/lib/theme.mjs`; its hash is computed into the CSP, so it must stay self-contained.
  - No third-party requests: logos are stored locally; any new external origin must be added to the CSP directives (and `connect-src` etc.) deliberately.
- **Env vars:** only `PUBLIC_*` values reach the browser; the build throws if a `PUBLIC_` name looks like a secret (SECRET/PRIVATE/TOKEN/GEMINI/OPENAI/ANTHROPIC…). See `.env.example`.
- `trailingSlash: 'always'` — internal links end in `/`.
- Light (Refract) and dark (Dusk) looks; default is dark (Dusk) for everyone; the switch saves the visitor's choice; `?theme=light|dark` overrides. Without JS the page is dark. Motion lives in `src/styles/motion.css` / `src/scripts/ui.ts`, must degrade without JS and respect `prefers-reduced-motion`.
- `/dashboard/` and `/suggest/` are excluded from the sitemap.
- Firebase must stay on the free Spark plan; don't add features that need Gemini/Generative Language APIs, Cloud Functions, or billing. Firestore access is per-user-document only; suggestions are create-only and rate-limited in `firestore.rules`.
- Automated discovery/weekly output lands as PRs for human review — scripts should write reviewable data files, not publish directly.

## Shipping a change (required)

`main` deploys straight to aitoolverse.ai, so the owner checks every site change on a Cloudflare preview first.

1. Work on a branch, never on `main`. Use a short `feat/…` or `fix/…` name.
2. Run `npm run validate`, `npx astro check` and `npx astro build` before pushing.
3. Push the branch and open a PR.
4. Wait for the **Visual check** comment on the PR. Fix any site-check or smoke failure. For each screenshot difference, say whether it is the intended change or a regression.
5. Give the owner the **PR number and link** and the **preview URL** together, plus the visual check result, in the reply and in the PR description: `https://<branch-slug>-aitoolverse.dileepkumarnie1.workers.dev/`. The slug is the branch name in lower case with `/` and other symbols turned into `-` (for example `feat/polish-analytics` becomes `https://feat-polish-analytics-aitoolverse.dileepkumarnie1.workers.dev/`). Link the exact pages the change touches.
6. Say what to check on the preview, including phone width for anything visual.
7. Merge only after the owner has checked the preview and says to merge.

The scheduled discovery and health agents are the exception: they follow `docs/discovery-agent.md` and `docs/health-agent.md`, and their PRs are approved by comment.
