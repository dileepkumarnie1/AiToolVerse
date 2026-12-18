# Graph Report - AiToolVerse  (2026-12-18)

## Corpus Check
- 244 files · ~215,424 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2745 nodes · 5909 edges · 122 communities (113 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c45f3341`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth and Header UI
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- Discovery Decision Workflow
- Base Layout and Weekly
- Trends and Weekly Scripts
- Weekly Workflow
- Catalog Validation Scripts
- Tool Pages
- Trends Workflow
- steps
- Tool Discovery Research
- Health Workflow
- OG Images
- Search Palette
- Agent Markdown and llms.txt
- Discover Workflow
- SEO and Share Links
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
- data.ts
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
- Dashboard.tsx
- Visual
- Visual
- Tsconfig
- Live Pages
- Live Check
- Live Check
- Live Check
- Visual
- Visual
- shortName
- json.ts
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- Package
- PdfTool.tsx
- costs-test.mjs
- SignInDialog.tsx
- lib/compareView.ts
- lib/types.ts
- worker/pages.ts
- textTools.ts
- DataTool.tsx
- health-pr.yml
- tools/[slug].astro
- steps
- palette.ts
- lib/types.ts
- ui.ts
- migrate-catalog.mjs
- compare-test.mjs
- SuggestForm.tsx
- parse
- index.ts
- publish
- alternatives/[slug].astro
- jsonDiff
- htmlFacts
- pr-body.mjs
- AiTextTool.tsx
- ToolboxCard.astro
- toolboxPages.ts
- fact-changes.mjs
- limits.ts
- browserTools.ts
- decide
- rowProps
- run
- @playwright/test
- toolbox/[slug].astro
- CompareBuilder.tsx
- Header.astro
- open
- reasonsFor

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 67 edges
2. `react` - 39 edges
3. `messageOf()` - 39 edges
4. `Status()` - 33 edges
5. `formatBytes()` - 30 edges
6. `createShortlistStore()` - 28 edges
7. `ToolExplorer()` - 26 edges
8. `scripts` - 25 edges
9. `firebase` - 25 edges
10. `checkFiles()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts
- `viewOf()` --calls--> `compareTools()`  [EXTRACTED]
  scripts/compare-test.mjs → src/lib/compare.ts

## Import Cycles
- None detected.

## Communities (122 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.09
Nodes (38): firebase, AccountButton(), AuthButton(), PersonIcon(), submitEmail(), submit(), afterSignIn(), ALL_PROVIDERS (+30 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (60): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+52 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.10
Nodes (38): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+30 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.07
Nodes (28): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+20 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (32): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+24 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.07
Nodes (28): FRESH_DAYS, pipelineSchema, weeklySchema, BUZZWORDS, GENERIC_LINES, isGenericLine(), NAMES_WRITTEN_LOWERCASE, reviewFlags() (+20 more)

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (38): compareEntry(), comparisonBySlug, comparisons, goals, hasAlternativesPage(), HEADLINE_MATCHUPS, interests, knownTools (+30 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "steps"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.12
Nodes (30): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+22 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.18
Nodes (10): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+2 more)

### Community 15 - "Search Palette"
Cohesion: 0.27
Nodes (14): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+6 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.12
Nodes (17): ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkOfferAndFacts(), CURRENCIES, duplicates(), fact() (+9 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.11
Nodes (29): marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool(), run() (+21 more)

### Community 19 - "env"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1, satori@^0.64.3 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (23): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+15 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.11
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.07
Nodes (38): astro, categoryById, pipelinesForCapability(), toolsWithCapability(), midSentence(), clip(), FONTS, h() (+30 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.13
Nodes (41): run(), rangeLabel(), ToolboxError, checkFiles(), addPageNumbers(), addWatermark(), blank(), Box (+33 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (41): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+33 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.06
Nodes (34): lines, stars, defaultTaskIndex, Pick, taskConfig, tasks, Props, headlineComparisons (+26 more)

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
Cohesion: 0.12
Nodes (12): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+4 more)

### Community 33 - "Package"
Cohesion: 0.09
Nodes (23): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, marked@^18.4.2, minisearch@^7.2.0 (+15 more)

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
Cohesion: 0.08
Nodes (15): BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng(), photo, PNG (+7 more)

### Community 39 - "Save and Progress"
Cohesion: 0.21
Nodes (25): isValidProfile(), clearShortlistScope(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites(), hasGuestData() (+17 more)

### Community 40 - "Discover"
Cohesion: 0.12
Nodes (17): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env (+9 more)

### Community 41 - "Package"
Cohesion: 0.08
Nodes (25): scripts, build, changes, check, dev, discover, health, logos (+17 more)

### Community 42 - "Assessment"
Cohesion: 0.13
Nodes (13): concurrency, cancel-in-progress, group, types, name, on, issue_comment, pull_request_review (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.15
Nodes (29): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+21 more)

### Community 44 - "data.ts"
Cohesion: 0.15
Nodes (21): RFC-4180, cellJson(), cellText(), cleanCsv(), CleanOptions, compact(), csvCell(), csvToJson() (+13 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.12
Nodes (10): updated, dir, files, ROOT, toolSchema, port, root, types (+2 more)

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.18
Nodes (11): blocked, count, decode(), exclude, from, only, out, pick() (+3 more)

### Community 48 - "Health Pr"
Cohesion: 0.10
Nodes (19): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+11 more)

### Community 49 - "Live Check"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, DRY_RUN, SITE, name, permissions (+3 more)

### Community 50 - "Auto Merge"
Cohesion: 0.09
Nodes (23): change(), draft, input(), dir, real, taxonomy, today, feedInput() (+15 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.33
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

### Community 57 - "Dashboard.tsx"
Cohesion: 0.08
Nodes (42): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+34 more)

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
Cohesion: 0.08
Nodes (32): Props, CURRENCIES, DIGITS, Load, PageState, readView(), today(), ToolExplorer() (+24 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "shortName"
Cohesion: 0.31
Nodes (10): CompareView(), name(), Props, Row(), SourceLink(), nameOf(), CompareView, Source (+2 more)

### Community 68 - "json.ts"
Cohesion: 0.11
Nodes (26): Indent, JsonTool(), check(), show(), KIND, where(), YamlTool(), run() (+18 more)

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

### Community 73 - "Visual"
Cohesion: 0.21
Nodes (15): ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes, MIME (+7 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.08
Nodes (34): ANCHORS, EXT, Mode, RATIOS, TYPES, browserImageEnv(), canvasTransform(), checkPixels() (+26 more)

### Community 76 - "PdfTool.tsx"
Cohesion: 0.08
Nodes (55): react, Base64Tool(), run(), IconTool(), run(), Done, EXT, ImageClean() (+47 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.06
Nodes (56): alts, pipeline, tools, wtools, FlowTool, PipelineWorkflow(), shareUrl(), plural() (+48 more)

### Community 85 - "SignInDialog.tsx"
Cohesion: 0.16
Nodes (16): Mode, PROVIDERS, SignInDialog(), finish(), run(), TITLES, SignInOptions(), connect() (+8 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (24): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+16 more)

### Community 87 - "lib/types.ts"
Cohesion: 0.10
Nodes (34): PriceLabel(), alternativesFor(), capabilities, categories, categoryOf(), pipelines, pipelinesUsingTool(), tools (+26 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.11
Nodes (33): REGEX_TIMEOUT_MS, runRegexJob(), FLAGS, RegexTester(), run(), lines(), Mode, TextTools() (+25 more)

### Community 90 - "DataTool.tsx"
Cohesion: 0.20
Nodes (9): INPUT, Mode, NAME, SEPARATORS, Delimiter, Difference, MAX_DIFFERENCES, MAX_PATHS (+1 more)

### Community 91 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 92 - "tools/[slug].astro"
Cohesion: 0.05
Nodes (38): year, Props, Props, Props, comparisonsWith(), stepAlternatives(), BRAND_SUFFIX, clip() (+30 more)

### Community 93 - "steps"
Cohesion: 0.12
Nodes (17): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, steps (+9 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (28): BrowserRow, build(), CompareRow, direct(), el(), entries, Entry, fetchIndex() (+20 more)

### Community 95 - "lib/types.ts"
Cohesion: 0.06
Nodes (36): action, Props, Props, Props, Props, months, Props, Props (+28 more)

### Community 96 - "ui.ts"
Cohesion: 0.32
Nodes (5): THEME_COLORS, THEME_KEY, isMac, openSearch(), reduceMotion

### Community 97 - "migrate-catalog.mjs"
Cohesion: 0.14
Nodes (9): TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING (+1 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "SuggestForm.tsx"
Cohesion: 0.33
Nodes (8): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), requestSignIn()

### Community 100 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

### Community 101 - "index.ts"
Cohesion: 0.17
Nodes (18): normalizeTarget(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, agentCheck() (+10 more)

### Community 102 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 103 - "alternatives/[slug].astro"
Cohesion: 0.05
Nodes (60): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+52 more)

### Community 104 - "jsonDiff"
Cohesion: 0.40
Nodes (6): jsonDiff(), note(), walk(), walk(), kindOf(), pathText()

### Community 105 - "htmlFacts"
Cohesion: 0.33
Nodes (9): blocks(), captchaWidgets(), docsHostOf(), htmlFacts(), named(), shown(), parseAttrs(), plainText() (+1 more)

### Community 106 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "ToolboxCard.astro"
Cohesion: 0.50
Nodes (3): Props, TOOLBOX_ART, ToolboxArt

### Community 109 - "toolboxPages.ts"
Cohesion: 0.10
Nodes (22): MAX_ROWS, MAX_MATCHES, MAX_PATTERN, dataLimits, GROUP_LABEL, HUB_MIN, HUB_TEXT, hubFor() (+14 more)

### Community 110 - "fact-changes.mjs"
Cohesion: 0.10
Nodes (22): zod@^4.6.7, zod, after, { all, added }, baseFiles, before, CHANGES_FILE, git() (+14 more)

### Community 111 - "limits.ts"
Cohesion: 0.17
Nodes (18): decode(), ECC_LABEL, QrTool(), save(), savePng(), WordCount(), LIMITS, Sized (+10 more)

### Community 112 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 113 - "decide"
Cohesion: 0.22
Nodes (9): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, jobs (+1 more)

### Community 115 - "run"
Cohesion: 0.83
Nodes (4): DataTool(), done(), failed(), run()

### Community 119 - "toolbox/[slug].astro"
Cohesion: 0.12
Nodes (14): GROUP_PHRASE, relatedPipelines(), aiTools, dataModes, devModes, editMode, flows, hub (+6 more)

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.15
Nodes (14): Catalog, CompareBuilder(), Detail, listNames(), pairSlug(), MAX_TOOLS, RowKey, CompareAddress (+6 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1218 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `PdfTool.tsx` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `OG Images`, `Search Palette`, `SEO and Share Links`, `Package Scripts`, `Package`, `Save and Progress`, `Tool Explorer`, `Dashboard.tsx`, `Live Check`, `json.ts`, `Package`, `costs-test.mjs`, `SignInDialog.tsx`, `textTools.ts`, `DataTool.tsx`, `SuggestForm.tsx`, `AiTextTool.tsx`, `limits.ts`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.09158186864014801 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Assessment` to `Weekly Workflow`, `Trends Workflow`, `steps`, `Health Workflow`, `Discover Workflow`, `Live Check`, `Health Decision`, `Auto Merge Workflow`, `health-pr.yml`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.053164556962025315 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._