# Graph Report - AiToolVerse  (2026-12-17)

## Corpus Check
- 207 files · ~169,398 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2327 nodes · 4581 edges · 113 communities (103 shown, 10 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `90e4e0fa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth and Header UI
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- env
- Base Layout and Weekly
- Trends and Weekly Scripts
- Weekly Workflow
- Catalog Validation Scripts
- Tool Pages
- Trends Workflow
- Discovery PR Workflow
- Tool Discovery Research
- Health Workflow
- Assessment.tsx
- Search Palette
- Agent Markdown and llms.txt
- Discover Workflow
- cards.ts
- env
- Plans and Matching
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- Health PR Workflow
- Category and Capability Pages
- Pipeline Pages
- Home Page Hero
- Firestore Rules Deploy
- Site Diff Guard
- Compare Builder
- Theme and Astro Config
- Package
- Logo Fetching
- Site Health Checks
- Dashboard
- CI Workflow
- WebMCP Tools
- Save and Progress
- Discover
- Package
- Assessment
- Tool Explorer
- Catalog Migration
- Removed Tools and Weekly Body
- Dependabot
- Link Checks
- Health Pr
- Live Check
- Auto Merge
- Visual Summary
- Visual and Smoke Tests
- Health Decision
- Live Check
- Live Check
- Live Check Summary
- PR Body Builder
- Visual
- Visual
- Tsconfig
- Live Pages
- Live Check
- Live Check
- Live Check
- Visual
- Visual
- catalog.mjs
- Site
- Water
- Auto Merge
- Health Decision
- Package
- CompareBuilder.tsx
- Visual
- Package
- Rss.Xml
- costs-test.mjs
- ref_node_fs
- parse
- limits.ts
- worker/pages.ts
- useAuthUser
- SuggestForm.tsx
- [capability].astro
- ToolExplorer
- steps
- palette.ts
- lib/types.ts
- alternatives/[slug].astro
- migrate-catalog.mjs
- compare-test.mjs
- pr-body.mjs
- costCells
- index.ts
- reasonsFor
- publish
- Header.astro
- compareTools
- initAltFilters
- privacy.astro
- ui.ts
- htmlFacts
- @playwright/test
- open
- rowProps

## God Nodes (most connected - your core abstractions)
1. `createShortlistStore()` - 28 edges
2. `firebase` - 25 edges
3. `ToolExplorer()` - 25 edges
4. `scripts` - 24 edges
5. `react` - 24 edges
6. `main()` - 23 edges
7. `ToolboxError` - 23 edges
8. `Dashboard()` - 22 edges
9. `longDate()` - 21 edges
10. `astro` - 19 edges

## Surprising Connections (you probably didn't know these)
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `decode()` --calls--> `qrPixels()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/qr.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts

## Import Cycles
- None detected.

## Communities (113 total, 10 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.08
Nodes (48): firebase, react, AccountButton(), AuthButton(), PersonIcon(), Mode, PROVIDERS, SignInDialog() (+40 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.06
Nodes (48): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+40 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.10
Nodes (38): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+30 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "env"
Cohesion: 0.07
Nodes (28): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+20 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.08
Nodes (25): ACCESS_RANK, catalog, CATEGORY_ROWS, Cell, CompareModel, CompareOptions, Context, CostBasis (+17 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.07
Nodes (28): pipelineSchema, WEEKLY_DIR, weeklySchema, BUZZWORDS, GENERIC_LINES, isGenericLine(), NAMES_WRITTEN_LOWERCASE, reviewFlags() (+20 more)

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (38): year, categories, compareSlug(), comparisonBySlug, comparisonFor(), comparisons, goals, hasAlternativesPage() (+30 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.13
Nodes (28): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+20 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "Assessment.tsx"
Cohesion: 0.16
Nodes (11): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+3 more)

### Community 15 - "Search Palette"
Cohesion: 0.14
Nodes (15): minisearch@^7.2.0, minisearch, CompareBuilder(), slugsFromUrl(), Candidate, capabilitiesInQuery(), createIndex(), Doc (+7 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.06
Nodes (42): Props, comparisonsWith(), pipelinesUsingTool(), stepAlternatives(), trendOf(), SKILL_LABEL, BRAND_SUFFIX, clip() (+34 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "cards.ts"
Cohesion: 0.17
Nodes (16): config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured, recaptchaSiteKey, busy, buttons(), followAccount() (+8 more)

### Community 19 - "env"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.13
Nodes (9): pdf-lib@^1.17.1, pdf-lib, decode(), JPEG, PNG, rejects(), tests, throwsCode() (+1 more)

### Community 21 - "Package Scripts"
Cohesion: 0.10
Nodes (27): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, satori@^0.64.3, sharp@^0.35.6 (+19 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.11
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.12
Nodes (23): astro, capabilities, pipelines, tools, midSentence(), clip(), FONTS, h() (+15 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.14
Nodes (17): ToolboxError, browserImageEnv(), checkPixels(), clampQuality(), compressImage(), CompressOptions, CompressResult, fitWithin() (+9 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (41): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+33 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.10
Nodes (19): lines, stars, action, Props, defaultTaskIndex, tasks, pipelineBySlug, toolBySlug (+11 more)

### Community 29 - "Firestore Rules Deploy"
Cohesion: 0.09
Nodes (21): if, runs-on, steps, jobs, deploy, name, on, push (+13 more)

### Community 30 - "Site Diff Guard"
Cohesion: 0.12
Nodes (18): [baseDir, prDir], basePages, brokenFrom, changed, decode(), failures, pageUrl(), pr (+10 more)

### Community 31 - "Compare Builder"
Cohesion: 0.12
Nodes (10): access, date, evidence, openApiDocument, platform, pricing, skill, slug (+2 more)

### Community 32 - "Theme and Astro Config"
Cohesion: 0.13
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+3 more)

### Community 33 - "Package"
Cohesion: 0.14
Nodes (14): dependencies, astro@^7.5.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, react@^19.3.1, react-dom@^19.3.1, tailwindcss@^4.3.3 (+6 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (20): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+12 more)

### Community 36 - "Dashboard"
Cohesion: 0.08
Nodes (43): AI_AGENTS, BLOCKED_SUFFIXES, buildReport(), textFile(), CAPTCHA_MARKERS, decodeEntities(), ENTITIES, Fetched (+35 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.07
Nodes (40): Props, alternativesFor(), pipelinesForCapability(), shortName(), FACT_LABEL, homeMarkdown(), markdownResponse(), pipelineMarkdown() (+32 more)

### Community 39 - "Save and Progress"
Cohesion: 0.20
Nodes (22): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites() (+14 more)

### Community 40 - "Discover"
Cohesion: 0.12
Nodes (17): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env (+9 more)

### Community 41 - "Package"
Cohesion: 0.08
Nodes (24): scripts, build, changes, check, dev, discover, health, logos (+16 more)

### Community 42 - "Assessment"
Cohesion: 0.13
Nodes (13): concurrency, cancel-in-progress, group, types, name, on, issue_comment, pull_request_review (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.10
Nodes (19): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+11 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.33
Nodes (10): ECC_LABEL, QrTool(), save(), savePng(), Ecc, makeQr(), Qr, QrOptions (+2 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.09
Nodes (29): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+21 more)

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.18
Nodes (11): blocked, count, decode(), exclude, from, only, out, pick() (+3 more)

### Community 48 - "Health Pr"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 49 - "Live Check"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, DRY_RUN, SITE, name, permissions (+3 more)

### Community 50 - "Auto Merge"
Cohesion: 0.14
Nodes (18): change(), draft, input(), feedInput(), buildFeed(), BULK_DAY, escapeXml(), eventTitle() (+10 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.32
Nodes (7): cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES, test

### Community 53 - "Health Decision"
Cohesion: 0.13
Nodes (13): concurrency, cancel-in-progress, group, types, name, on, issue_comment, pull_request_review (+5 more)

### Community 54 - "Live Check"
Cohesion: 0.20
Nodes (10): BASE_URL, DEPLOY, EVENT, NOTIFY_EMAIL, PAGES, RUN_URL, SMOKE, SMTP_PASSWORD (+2 more)

### Community 55 - "Live Check"
Cohesion: 0.20
Nodes (10): on, pull_request, push, schedule, workflow_dispatch, branches, paths, branches (+2 more)

### Community 56 - "Live Check Summary"
Cohesion: 0.20
Nodes (7): broken, out, pages, problems, results, tests, walk()

### Community 57 - "PR Body Builder"
Cohesion: 0.09
Nodes (39): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+31 more)

### Community 58 - "Visual"
Cohesion: 0.25
Nodes (7): concurrency, cancel-in-progress, group, name, permissions, contents, pull-requests

### Community 59 - "Visual"
Cohesion: 0.22
Nodes (9): with, cache, fetch-depth, key, name, node-version, path, persist-credentials (+1 more)

### Community 60 - "Tsconfig"
Cohesion: 0.22
Nodes (8): astro/tsconfigs/strict, compilerOptions, jsx, jsxImportSource, resolveJsonModule, exclude, extends, include

### Community 61 - "Live Pages"
Cohesion: 0.22
Nodes (7): failures, get(), headers, pages, site, urls, worker()

### Community 62 - "Live Check"
Cohesion: 0.29
Nodes (7): GH_REPO, GH_TOKEN, jobs, live, env, runs-on, timeout-minutes

### Community 63 - "Live Check"
Cohesion: 0.14
Nodes (14): steps, continue-on-error, id, if, name, run, uses, with (+6 more)

### Community 64 - "Live Check"
Cohesion: 0.11
Nodes (26): Props, CURRENCIES, DIGITS, Load, PageState, Props, reasonFor(), View (+18 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "catalog.mjs"
Cohesion: 0.10
Nodes (21): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkedDate, checkOfferAndFacts() (+13 more)

### Community 68 - "Site"
Cohesion: 0.33
Nodes (15): run(), rangeLabel(), checkFiles(), blank(), checkIndexes(), everyNPages(), extractPages(), mergePdfs() (+7 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 72 - "Package"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 73 - "CompareBuilder.tsx"
Cohesion: 0.28
Nodes (13): Comparison(), others(), reasons(), unique(), pairSlug(), PRICE_RANK, SKILL_RANK, categoryOf() (+5 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.16
Nodes (16): Indent, JsonTool(), check(), show(), KIND, checkJson(), formatJson(), isError() (+8 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.11
Nodes (33): Done, EXT, Format, ImageTool(), pick(), run(), size(), Mode (+25 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.07
Nodes (42): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+34 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.15
Nodes (8): updated, dir, files, ROOT, toolSchema, port, root, types

### Community 86 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

### Community 87 - "limits.ts"
Cohesion: 0.27
Nodes (8): WordCount(), ToolboxErrorCode, LIMITS, Sized, countText(), seg(), TextCount, WORDS_PER_MINUTE

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "useAuthUser"
Cohesion: 0.22
Nodes (19): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+11 more)

### Community 90 - "SuggestForm.tsx"
Cohesion: 0.35
Nodes (9): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), requestSignIn() (+1 more)

### Community 91 - "[capability].astro"
Cohesion: 0.09
Nodes (20): categoryById, toolsWithCapability(), Capability, { capability }, category, flows, getStaticPaths(), list (+12 more)

### Community 92 - "ToolExplorer"
Cohesion: 0.17
Nodes (11): CompareToggle(), Props, SaveToggle(), ToolActions(), readView(), today(), ToolExplorer(), apply() (+3 more)

### Community 93 - "steps"
Cohesion: 0.12
Nodes (17): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, steps (+9 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (28): shortlist(), build(), CompareRow, direct(), el(), entries, Entry, fetchIndex() (+20 more)

### Community 95 - "lib/types.ts"
Cohesion: 0.05
Nodes (37): PriceLabel(), Props, ToolTile(), months, Props, Props, tools, Props (+29 more)

### Community 96 - "alternatives/[slug].astro"
Cohesion: 0.08
Nodes (43): rivalGroupOf(), saving(), IntentTool, offerSection(), asBilled(), budgetPlans(), daysSince(), describePlan() (+35 more)

### Community 97 - "migrate-catalog.mjs"
Cohesion: 0.13
Nodes (10): inferCapabilities(), TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY (+2 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.17
Nodes (5): fathom, fireflies, otter, profile, weights

### Community 99 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 100 - "costCells"
Cohesion: 0.33
Nodes (9): bestBy(), cellsFor(), commonBasis(), costCells(), factCell(), lowestOn(), amount(), sourceOf() (+1 more)

### Community 101 - "index.ts"
Cohesion: 0.17
Nodes (18): normalizeTarget(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, agentCheck() (+10 more)

### Community 102 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 103 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 104 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 105 - "compareTools"
Cohesion: 0.33
Nodes (5): compareTools(), isFailed(), rankByPriority(), sameValue(), statusOf()

### Community 106 - "initAltFilters"
Cohesion: 0.67
Nodes (3): initAltFilters(), apply(), words()

### Community 108 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 110 - "htmlFacts"
Cohesion: 0.33
Nodes (9): blocks(), captchaWidgets(), docsHostOf(), htmlFacts(), named(), shown(), parseAttrs(), plainText() (+1 more)

### Community 112 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

## Knowledge Gaps
- **6 isolated node(s):** `RFC-9457`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457`, `RFC-9110` (+1 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1110 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Health Decision` to `Weekly Workflow`, `Assessment`, `Discovery PR Workflow`, `Trends Workflow`, `Health Workflow`, `Health Pr`, `Discover Workflow`, `Live Check`, `Auto Merge Workflow`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `ToolExplorer()` (e.g. with `today()` and `removeConstraint()`) actually correct?**
  _`ToolExplorer()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-9457`, `astro/tsconfigs/strict`, `RFC-9457` to the rest of the system?**
  _6 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.07868852459016394 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth and Header UI` to `useAuthUser`, `Package`, `Agent Check UI and Fixes`, `Agent Check Worker`, `Live Check`, `Save and Progress`, `CompareBuilder.tsx`, `Package`, `Rss.Xml`, `Catalog Migration`, `Assessment.tsx`, `Package Scripts`, `limits.ts`, `PR Body Builder`, `SuggestForm.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.06377204884667571 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._