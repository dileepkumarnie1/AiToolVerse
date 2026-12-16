# Graph Report - AiToolVerse  (2026-12-16)

## Corpus Check
- 178 files · ~138,153 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 1990 nodes · 3680 edges · 103 communities (95 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 58 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7495880d`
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
- Discovery PR Workflow
- Tool Discovery Research
- Health Workflow
- OG Images
- Search Palette
- markdown.ts
- Discover Workflow
- SEO and Share Links
- Health Decision Workflow
- Plans and Matching
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- auto-merge.yml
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
- catalog-test.mjs
- Save and Progress
- steps
- Package
- Assessment
- Tool Explorer
- Catalog Migration
- Removed Tools and Weekly Body
- Dependabot
- Link Checks
- Health Pr
- Live Check
- [capability].astro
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
- [...removed].astro
- Visual
- Visual
- ref_node_fs
- Site
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- Package
- Rss.Xml
- on
- searchTools
- parse
- Header.astro
- worker/pages.ts
- useAuthUser
- extractConstraints
- scan.ts
- react
- steps
- on
- lib/types.ts
- env
- migrate-catalog.mjs
- publish
- open
- env
- on
- @playwright/test

## God Nodes (most connected - your core abstractions)
1. `createShortlistStore()` - 28 edges
2. `firebase` - 24 edges
3. `ToolboxError` - 23 edges
4. `main()` - 23 edges
5. `Dashboard()` - 22 edges
6. `scripts` - 20 edges
7. `loadUserData()` - 19 edges
8. `shortName()` - 19 edges
9. `buildReport()` - 18 edges
10. `react` - 17 edges

## Surprising Connections (you probably didn't know these)
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `rankFn()` --calls--> `rank()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/search.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts

## Import Cycles
- None detected.

## Communities (103 total, 8 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.08
Nodes (49): firebase, AccountButton(), AuthButton(), PersonIcon(), Mode, PROVIDERS, SignInDialog(), finish() (+41 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.07
Nodes (44): browser(), denied, addPick(), cleanList(), cleanSearch(), clearPicks(), COMPARE_MAX, compareHref() (+36 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.08
Nodes (45): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+37 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.07
Nodes (28): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+20 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (14): action, Props, months, Props, Props, weeklyIssues, longDate(), WeeklyIssue (+6 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.06
Nodes (36): ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkOfferAndFacts(), CURRENCIES, duplicates(), fact() (+28 more)

### Community 9 - "Tool Pages"
Cohesion: 0.05
Nodes (45): compareSlug(), comparisonBySlug, comparisonFor(), comparisons, hasAlternativesPage(), HEADLINE_MATCHUPS, headlineComparisons, interests (+37 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.10
Nodes (35): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+27 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.18
Nodes (9): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+1 more)

### Community 15 - "Search Palette"
Cohesion: 0.06
Nodes (53): CompareBuilder(), Comparison(), others(), reasons(), unique(), pairSlug(), PRICE_RANK, Props (+45 more)

### Community 16 - "markdown.ts"
Cohesion: 0.16
Nodes (16): alternativesFor(), categoryOf(), ACCESS_LABEL, PRICING_LABEL, SKILL_LABEL, FACT_LABEL, homeMarkdown(), markdownResponse() (+8 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.09
Nodes (22): Props, comparisonsWith(), stepAlternatives(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription() (+14 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.11
Nodes (15): pdf-lib@^1.17.1, pdf-lib, decode(), JPEG, PNG, rejects(), tests, throwsCode() (+7 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, satori@^0.64.3, sharp@^0.35.6 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.12
Nodes (15): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+7 more)

### Community 24 - "auto-merge.yml"
Cohesion: 0.22
Nodes (8): concurrency, cancel-in-progress, group, jobs, name, permissions, contents, pull-requests

### Community 25 - "Health PR Workflow"
Cohesion: 0.11
Nodes (26): astro, categoryById, midSentence(), clip(), FONTS, h(), logoCache, logoData() (+18 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.11
Nodes (21): ToolboxError, browserImageEnv(), checkPixels(), clampQuality(), compressImage(), CompressOptions, CompressResult, DEFAULT_QUALITY (+13 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.09
Nodes (29): ALT_PATTERNS, Bare, Check, compact(), Constraint, createNameIndex(), CURRENCY, decide() (+21 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.12
Nodes (16): lines, stars, goals, pipelines, toPipelineIndexEntry(), bothLogos(), EXAMPLES, featuredPipelines (+8 more)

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
Cohesion: 0.12
Nodes (16): dependencies, astro@^7.5.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, minisearch@^7.2.0, react@^19.3.1, react-dom@^19.3.1 (+8 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (20): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+12 more)

### Community 36 - "Dashboard"
Cohesion: 0.10
Nodes (32): AI_AGENTS, BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets(), decodeEntities() (+24 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "catalog-test.mjs"
Cohesion: 0.07
Nodes (41): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+33 more)

### Community 39 - "Save and Progress"
Cohesion: 0.19
Nodes (27): adopt(), isValidProfile(), clearShortlistScope(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites() (+19 more)

### Community 40 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 41 - "Package"
Cohesion: 0.10
Nodes (20): scripts, build, changes, check, dev, discover, health, logos (+12 more)

### Community 42 - "Assessment"
Cohesion: 0.20
Nodes (8): concurrency, cancel-in-progress, group, name, permissions, contents, pull-requests, site-guard.sh script

### Community 43 - "Tool Explorer"
Cohesion: 0.10
Nodes (19): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+11 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.13
Nodes (18): pipelinesUsingTool(), trendOf(), { comparison }, label(), more, nameA, nameB, only() (+10 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.13
Nodes (18): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+10 more)

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.18
Nodes (11): blocked, count, decode(), exclude, from, only, out, pick() (+3 more)

### Community 48 - "Health Pr"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, permissions (+4 more)

### Community 49 - "Live Check"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, DRY_RUN, SITE, name, permissions (+3 more)

### Community 50 - "[capability].astro"
Cohesion: 0.12
Nodes (16): year, capabilities, categories, pipelinesForCapability(), toolsInCategory(), toolsWithCapability(), { capability }, category (+8 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.36
Nodes (7): cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES, test

### Community 53 - "Health Decision"
Cohesion: 0.20
Nodes (8): concurrency, cancel-in-progress, group, name, permissions, contents, pull-requests, notify-review.sh script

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
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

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

### Community 64 - "[...removed].astro"
Cohesion: 0.12
Nodes (12): defaultTaskIndex, tasks, Props, tools, capabilityById, pipelineBySlug, toolBySlug, capability (+4 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "ref_node_fs"
Cohesion: 0.15
Nodes (8): updated, dir, files, ROOT, toolSchema, port, root, types

### Community 68 - "Site"
Cohesion: 0.40
Nodes (12): checkFiles(), blank(), checkIndexes(), extractPages(), mergePdfs(), pageCount(), PdfInput, pick() (+4 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.18
Nodes (18): GET(), normalizeTarget(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457 (+10 more)

### Community 72 - "Package"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 73 - "Visual"
Cohesion: 0.09
Nodes (38): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+30 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.30
Nodes (11): checkJson(), formatJson(), isError(), JsonCheck, JsonError, JsonOk, minifyJson(), Node (+3 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.24
Nodes (8): ToolboxErrorCode, formatBytes(), LIMITS, Sized, countText(), seg(), TextCount, WORDS_PER_MINUTE

### Community 84 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 85 - "searchTools"
Cohesion: 0.22
Nodes (8): intentOf(), checkConstraint(), combineConstraints(), explicitConstraints(), isFresh, legacy(), parseQuery(), searchTools()

### Community 86 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

### Community 87 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "useAuthUser"
Cohesion: 0.27
Nodes (14): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+6 more)

### Community 90 - "extractConstraints"
Cohesion: 0.29
Nodes (8): keys(), currencyOf(), extractConstraints(), mask(), scan(), minorDigits(), removeConstraint(), tidy()

### Community 91 - "scan.ts"
Cohesion: 0.19
Nodes (15): Fetched, isChallenge(), isPublicHostname(), PAGE_CAP, parseRobots(), RawScan, USER_AGENT, failed() (+7 more)

### Community 92 - "react"
Cohesion: 0.22
Nodes (11): react, ConfirmEmailNotice(), resend(), SuggestForm(), needsEmailConfirmation(), refreshEmailConfirmation(), config, FirebaseAuthServices (+3 more)

### Community 93 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 94 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 95 - "lib/types.ts"
Cohesion: 0.12
Nodes (20): Props, Props, Filters, IntentTool, Access, Billing, Evidence, Fact (+12 more)

### Community 96 - "env"
Cohesion: 0.25
Nodes (8): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, env

### Community 97 - "migrate-catalog.mjs"
Cohesion: 0.14
Nodes (9): TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING (+1 more)

### Community 98 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 99 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 100 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 101 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

## Knowledge Gaps
- **6 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `astro/tsconfigs/strict` (+1 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 978 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Health Decision` to `Weekly Workflow`, `Assessment`, `Discovery PR Workflow`, `Trends Workflow`, `Health Workflow`, `Health Pr`, `Discover Workflow`, `Live Check`, `auto-merge.yml`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _6 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.08038075092543628 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Auth and Header UI`, `Package`, `Agent Check UI and Fixes`, `Save and Progress`, `Visual`, `OG Images`, `Search Palette`, `Package Scripts`, `useAuthUser`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.07213114754098361 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Package Scripts` to `Catalog Validation Scripts`, `Health Apply Decisions`, `Removed Tools and Weekly Body`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.08392156862745098 - nodes in this community are weakly interconnected._