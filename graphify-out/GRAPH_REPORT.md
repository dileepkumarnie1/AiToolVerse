# Graph Report - AiToolVerse  (2026-12-17)

## Corpus Check
- 237 files · ~209,338 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2694 nodes · 5751 edges · 121 communities (112 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4dfda6c5`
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
- useAuthUser
- agentFixes.ts
- Discover Workflow
- toolbox/markdown.ts
- env
- search.ts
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
- discovery-pr.yml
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
- Copy Rules
- Site
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- Package
- Rss.Xml
- costs-test.mjs
- ref_node_fs
- lib/compareView.ts
- lib/types.ts
- worker/pages.ts
- textTools.ts
- alternatives/[slug].astro
- health-pr.yml
- tools/[slug].astro
- steps
- palette.ts
- labels.ts
- alternatives/[slug].astro
- migrate-catalog.mjs
- compare-test.mjs
- SuggestForm.tsx
- shortName
- index.ts
- reasonsFor
- decide
- Header.astro
- open
- pr-body.mjs
- AiTextTool.tsx
- compare/index.astro
- toolboxPages.ts
- textDiff.ts
- image.ts
- browserTools.ts
- env
- rowProps
- publish
- agent-ready/index.astro
- @playwright/test
- CompareBuilder.tsx
- open
- env

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 67 edges
2. `messageOf()` - 39 edges
3. `react` - 38 edges
4. `Status()` - 33 edges
5. `formatBytes()` - 30 edges
6. `createShortlistStore()` - 28 edges
7. `ToolExplorer()` - 26 edges
8. `checkFiles()` - 25 edges
9. `firebase` - 25 edges
10. `shortName()` - 24 edges

## Surprising Connections (you probably didn't know these)
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `viewOf()` --calls--> `compareTools()`  [EXTRACTED]
  scripts/compare-test.mjs → src/lib/compare.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts

## Import Cycles
- None detected.

## Communities (121 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.08
Nodes (45): firebase, Mode, PROVIDERS, SignInDialog(), finish(), run(), submitEmail(), TITLES (+37 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (58): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+50 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.13
Nodes (27): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+19 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.11
Nodes (19): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+11 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (31): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+23 more)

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
Cohesion: 0.05
Nodes (48): compareEntry(), comparisonBySlug, comparisons, comparisonsWith(), goals, hasAlternativesPage(), HEADLINE_MATCHUPS, interests (+40 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "steps"
Cohesion: 0.12
Nodes (16): NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env, id (+8 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.13
Nodes (28): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+20 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.14
Nodes (16): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+8 more)

### Community 15 - "useAuthUser"
Cohesion: 0.25
Nodes (16): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+8 more)

### Community 16 - "agentFixes.ts"
Cohesion: 0.23
Nodes (16): draftLlmsTxt(), clean(), titleOf(), expiry(), fence(), Fix, fixFor(), headerCode() (+8 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "toolbox/markdown.ts"
Cohesion: 0.35
Nodes (11): Inline(), block(), decodeEntities(), ENTITY, esc(), inline(), MARKDOWN_MAX_CHARS, markdownToHtml() (+3 more)

### Community 19 - "env"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "search.ts"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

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
Cohesion: 0.10
Nodes (28): astro, capabilities, categories, pipelines, tools, toolsWithCapability(), midSentence(), clip() (+20 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.11
Nodes (46): run(), FORMATS, Item, Mode, run(), POSITIONS, rangeLabel(), STRENGTH (+38 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.09
Nodes (34): keys(), ALT_PATTERNS, Bare, compact(), createNameIndex(), CURRENCY, currencyOf(), decide() (+26 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.10
Nodes (19): lines, stars, defaultTaskIndex, Pick, taskConfig, tasks, pipelineBySlug, toolBySlug (+11 more)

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
Cohesion: 0.09
Nodes (17): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+9 more)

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
Nodes (46): AI_AGENTS, BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets(), decodeEntities() (+38 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "discovery-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, jobs, name, on, push, permissions (+3 more)

### Community 39 - "Save and Progress"
Cohesion: 0.22
Nodes (22): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites() (+14 more)

### Community 40 - "Discover"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 41 - "Package"
Cohesion: 0.08
Nodes (24): scripts, build, changes, check, dev, discover, health, logos (+16 more)

### Community 42 - "Assessment"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.15
Nodes (30): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+22 more)

### Community 44 - "data.ts"
Cohesion: 0.05
Nodes (71): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+63 more)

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
Cohesion: 0.08
Nodes (26): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+18 more)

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

### Community 57 - "PR Body Builder"
Cohesion: 0.10
Nodes (37): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+29 more)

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
Cohesion: 0.17
Nodes (13): reasonFor(), Check, Constraint, ParsedQuery, Chip, constraintLabel(), filterChips(), matchReason() (+5 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.10
Nodes (21): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkedDate, checkOfferAndFacts() (+13 more)

### Community 68 - "Site"
Cohesion: 0.10
Nodes (24): Props, CompareToggle(), Props, SaveToggle(), ToolActions(), CURRENCIES, DIGITS, Load (+16 more)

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
Cohesion: 0.13
Nodes (25): run(), openImage(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML (+17 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.07
Nodes (25): BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+17 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.07
Nodes (59): marked, react, Base64Tool(), run(), IconTool(), Done, EXT, ImageClean() (+51 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.07
Nodes (40): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+32 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.15
Nodes (8): updated, dir, files, ROOT, toolSchema, port, root, types

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (25): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+17 more)

### Community 87 - "lib/types.ts"
Cohesion: 0.13
Nodes (21): Props, Props, StackTool, Filters, IntentTool, PriceInput, Billing, Evidence (+13 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.12
Nodes (29): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, done(), run(), ToolboxErrorCode, ctx (+21 more)

### Community 90 - "alternatives/[slug].astro"
Cohesion: 0.12
Nodes (16): compareSlug(), comparisonFor(), rivalGroupOf(), capOptions, group, name, on, PER (+8 more)

### Community 91 - "health-pr.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, permissions (+4 more)

### Community 92 - "tools/[slug].astro"
Cohesion: 0.05
Nodes (44): Props, Props, Props, ToolTile(), categoryById, stepAlternatives(), ACCESS_LABEL, isNew() (+36 more)

### Community 93 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (29): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+21 more)

### Community 95 - "labels.ts"
Cohesion: 0.06
Nodes (19): year, action, Props, months, Props, Props, tools, Props (+11 more)

### Community 96 - "alternatives/[slug].astro"
Cohesion: 0.08
Nodes (49): PriceLabel(), alternativesFor(), categoryOf(), toolsInCategory(), saving(), longDate(), FACT_LABEL, homeMarkdown() (+41 more)

### Community 97 - "migrate-catalog.mjs"
Cohesion: 0.13
Nodes (10): inferCapabilities(), TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY (+2 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "SuggestForm.tsx"
Cohesion: 0.18
Nodes (14): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), signInErrorMessage() (+6 more)

### Community 100 - "shortName"
Cohesion: 0.33
Nodes (10): CompareView(), name(), Props, Row(), SourceLink(), CompareView, Source, shortName() (+2 more)

### Community 101 - "index.ts"
Cohesion: 0.18
Nodes (17): GET(), normalizeTarget(), API_ERRORS, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, agentCheck() (+9 more)

### Community 102 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 103 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 104 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 105 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 106 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "compare/index.astro"
Cohesion: 0.24
Nodes (9): headlineComparisons, groupOf, groups, headline, rest, initCompareHub(), run(), initCompareToggles() (+1 more)

### Community 109 - "toolboxPages.ts"
Cohesion: 0.06
Nodes (41): pipelinesForCapability(), toolboxMarkdown(), MAX_MATCHES, MAX_PATTERN, dataLimits, GROUP_LABEL, GROUP_PHRASE, HUB_MIN (+33 more)

### Community 110 - "textDiff.ts"
Cohesion: 0.33
Nodes (6): DIFF_TIMEOUT_MS, DiffPart, DiffResult, MAX_EDITS, textDiff(), withEnd()

### Community 111 - "image.ts"
Cohesion: 0.06
Nodes (41): run(), ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT (+33 more)

### Community 112 - "browserTools.ts"
Cohesion: 0.33
Nodes (8): names(), ALSO, FILLER, hits(), hitsOne(), matchBrowserTools(), norm(), wordsOf()

### Community 113 - "env"
Cohesion: 0.25
Nodes (8): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, env

### Community 115 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 116 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.15
Nodes (15): Catalog, CompareBuilder(), nameOf(), Detail, listNames(), pairSlug(), MAX_TOOLS, Pick (+7 more)

### Community 124 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 125 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-4180` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1200 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Rss.Xml` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `OG Images`, `useAuthUser`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `Tool Explorer`, `data.ts`, `PR Body Builder`, `Site`, `Package`, `textTools.ts`, `SuggestForm.tsx`, `AiTextTool.tsx`, `image.ts`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.08082706766917293 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Assessment` to `discovery-pr.yml`, `Weekly Workflow`, `Trends Workflow`, `Health Workflow`, `Discover Workflow`, `Live Check`, `Health Decision`, `Auto Merge Workflow`, `health-pr.yml`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.053946053946053944 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `env` to `Health Decision`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.12688172043010754 - nodes in this community are weakly interconnected._