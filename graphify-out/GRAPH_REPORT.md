# Graph Report - AiToolVerse  (2026-12-16)

## Corpus Check
- 183 files · ~147,532 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2100 nodes · 3884 edges · 117 communities (109 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 60 edges (avg confidence: 0.78)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d6a5af16`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth and Header UI
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- steps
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
- CompareBuilder.tsx
- Agent Markdown and llms.txt
- Discover Workflow
- SEO and Share Links
- steps
- Plans and Matching
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- Health PR Workflow
- Category and Capability Pages
- Pipeline Pages
- pages/index.astro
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
- Base.astro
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
- SignInDialog.tsx
- parse
- Header.astro
- worker/pages.ts
- useAuthUser
- extractConstraints
- scan.ts
- firebase.ts
- steps
- palette.ts
- lib/types.ts
- search.ts
- migrate-catalog.mjs
- compare-test.mjs
- sniff.ts
- costCells
- index.ts
- reasonsFor
- SuggestForm.tsx
- @playwright/test
- buildReport
- env
- env
- ui.ts
- decide
- decide
- open
- env
- compareTools
- on
- on
- AuthButton.tsx

## God Nodes (most connected - your core abstractions)
1. `createShortlistStore()` - 28 edges
2. `firebase` - 24 edges
3. `main()` - 23 edges
4. `ToolboxError` - 23 edges
5. `scripts` - 22 edges
6. `Dashboard()` - 22 edges
7. `shortName()` - 19 edges
8. `loadUserData()` - 19 edges
9. `buildReport()` - 18 edges
10. `react` - 17 edges

## Surprising Connections (you probably didn't know these)
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `rankFn()` --calls--> `rank()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/search.ts
- `intentOf()` --calls--> `parseQuery()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/intent.ts
- `keys()` --calls--> `extractConstraints()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/intent.ts

## Import Cycles
- None detected.

## Communities (117 total, 8 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.12
Nodes (28): firebase, submitEmail(), submit(), afterSignIn(), ALL_PROVIDERS, configured, connectProvider(), createEmailAccount() (+20 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.08
Nodes (42): browser(), denied, addPick(), cleanList(), cleanSearch(), clearPicks(), COMPARE_MAX, compareHref() (+34 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.10
Nodes (38): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+30 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "steps"
Cohesion: 0.20
Nodes (10): steps, id, if, name, run, uses, with, cache (+2 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.08
Nodes (26): ACCESS_RANK, catalog, CATEGORY_ROWS, Cell, CompareModel, CompareOptions, Context, CostBasis (+18 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.08
Nodes (25): pipelineSchema, WEEKLY_DIR, weeklySchema, BUZZWORDS, GENERIC_LINES, isGenericLine(), NAMES_WRITTEN_LOWERCASE, reviewFlags() (+17 more)

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (38): compareSlug(), comparisonBySlug, comparisonFor(), comparisons, goals, hasAlternativesPage(), HEADLINE_MATCHUPS, interests (+30 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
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
Nodes (11): react, Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId (+3 more)

### Community 15 - "CompareBuilder.tsx"
Cohesion: 0.14
Nodes (20): CompareBuilder(), Comparison(), others(), reasons(), unique(), pairSlug(), PRICE_RANK, Props (+12 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.11
Nodes (24): TOOLS, alternativesFor(), pipelinesUsingTool(), withFacets(), FACT_LABEL, homeMarkdown(), markdownResponse(), offerSection() (+16 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.08
Nodes (27): comparisonsWith(), pipelinesForCapability(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription(), pickTitle() (+19 more)

### Community 19 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.11
Nodes (14): pdf-lib, decode(), JPEG, PNG, rejects(), tests, throwsCode(), isToolboxError() (+6 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, satori@^0.64.3, sharp@^0.35.6 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.11
Nodes (17): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+9 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.18
Nodes (9): concurrency, cancel-in-progress, group, jobs, name, permissions, contents, pull-requests (+1 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.08
Nodes (34): astro, capabilities, categories, categoryOf(), pipelines, toIndexEntry(), tools, toolsInCategory() (+26 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.14
Nodes (14): ToolboxError, browserImageEnv(), checkPixels(), clampQuality(), compressImage(), CompressOptions, CompressResult, DEFAULT_QUALITY (+6 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.09
Nodes (29): ALT_PATTERNS, Bare, Check, compact(), Constraint, createNameIndex(), CURRENCY, decide() (+21 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.15
Nodes (13): lines, stars, bothLogos(), EXAMPLES, featuredPipelines, GOAL_ICON, GOAL_NAME, GOAL_PICKS (+5 more)

### Community 29 - "Firestore Rules Deploy"
Cohesion: 0.09
Nodes (21): if, runs-on, steps, jobs, deploy, name, on, push (+13 more)

### Community 30 - "Site Diff Guard"
Cohesion: 0.12
Nodes (18): [baseDir, prDir], basePages, brokenFrom, changed, decode(), failures, pageUrl(), pr (+10 more)

### Community 31 - "Compare Builder"
Cohesion: 0.10
Nodes (14): API_ERRORS, RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, access, date, evidence, openApiDocument (+6 more)

### Community 32 - "Theme and Astro Config"
Cohesion: 0.13
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+3 more)

### Community 33 - "Package"
Cohesion: 0.13
Nodes (15): dependencies, astro@^7.5.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, pdf-lib@^1.17.1, react@^19.3.1, react-dom@^19.3.1 (+7 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (20): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+12 more)

### Community 36 - "Dashboard"
Cohesion: 0.11
Nodes (28): AI_AGENTS, BLOCKED_SUFFIXES, blocks(), CAPTCHA_MARKERS, captchaWidgets(), decodeEntities(), docsHostOf(), ENTITIES (+20 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.15
Nodes (18): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+10 more)

### Community 39 - "Save and Progress"
Cohesion: 0.21
Nodes (23): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), shortlist(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount() (+15 more)

### Community 40 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 41 - "Package"
Cohesion: 0.09
Nodes (22): scripts, build, changes, check, dev, discover, health, logos (+14 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.08
Nodes (27): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+19 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.11
Nodes (19): Props, trendOf(), Comparison, { comparison }, label(), more, nameA, nameB (+11 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.12
Nodes (19): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+11 more)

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

### Community 50 - "Base.astro"
Cohesion: 0.10
Nodes (9): year, Props, headlineComparisons, groupOf, groups, headline, rest, analytics (+1 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.36
Nodes (7): cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES, test

### Community 53 - "Health Decision"
Cohesion: 0.18
Nodes (9): concurrency, cancel-in-progress, group, jobs, name, permissions, contents, pull-requests (+1 more)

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
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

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
Cohesion: 0.10
Nodes (17): defaultTaskIndex, tasks, Props, tools, capabilityById, categoryById, pipelineBySlug, stepAlternatives() (+9 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.08
Nodes (23): updated, dir, files, ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkOfferAndFacts() (+15 more)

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
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 72 - "Package"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 73 - "Visual"
Cohesion: 0.09
Nodes (42): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+34 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.30
Nodes (11): checkJson(), formatJson(), isError(), JsonCheck, JsonError, JsonOk, minifyJson(), Node (+3 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.24
Nodes (8): ToolboxErrorCode, formatBytes(), LIMITS, Sized, countText(), seg(), TextCount, WORDS_PER_MINUTE

### Community 84 - "costs-test.mjs"
Cohesion: 0.07
Nodes (41): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+33 more)

### Community 85 - "SignInDialog.tsx"
Cohesion: 0.16
Nodes (15): Mode, PROVIDERS, SignInDialog(), finish(), run(), TITLES, SignInOptions(), connect() (+7 more)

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
Cohesion: 0.25
Nodes (16): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+8 more)

### Community 90 - "extractConstraints"
Cohesion: 0.29
Nodes (8): keys(), currencyOf(), extractConstraints(), mask(), scan(), minorDigits(), removeConstraint(), tidy()

### Community 91 - "scan.ts"
Cohesion: 0.16
Nodes (17): Fetched, isAllowed(), isChallenge(), PAGE_CAP, parseRobots(), RawScan, robotsAllowsUs(), ruleMatches() (+9 more)

### Community 92 - "firebase.ts"
Cohesion: 0.33
Nodes (5): config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured, recaptchaSiteKey

### Community 93 - "steps"
Cohesion: 0.08
Nodes (25): COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR, SMTP_PASSWORD (+17 more)

### Community 94 - "palette.ts"
Cohesion: 0.17
Nodes (17): build(), CompareRow, el(), entries, Entry, LIMITS, load(), openPalette() (+9 more)

### Community 95 - "lib/types.ts"
Cohesion: 0.07
Nodes (33): action, Props, Props, months, Props, weeklyIssues, StackTool, Filters (+25 more)

### Community 96 - "search.ts"
Cohesion: 0.21
Nodes (12): minisearch@^7.2.0, minisearch, Candidate, capabilitiesInQuery(), Doc, normalize(), queryWords(), rank() (+4 more)

### Community 97 - "migrate-catalog.mjs"
Cohesion: 0.14
Nodes (9): TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING (+1 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (5): fathom, fireflies, otter, profile, weights

### Community 99 - "sniff.ts"
Cohesion: 0.36
Nodes (7): open(), ascii(), FileKind, KIND_LABEL, notA(), sniff(), startsWith()

### Community 100 - "costCells"
Cohesion: 0.38
Nodes (7): bestBy(), cellsFor(), costCells(), factCell(), amount(), sourceOf(), yearlyTotal()

### Community 101 - "index.ts"
Cohesion: 0.24
Nodes (13): isPublicHostname(), normalizeTarget(), ApiErrorCode, agentCheck(), fetcher(), Context, Env, fail() (+5 more)

### Community 102 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 103 - "SuggestForm.tsx"
Cohesion: 0.36
Nodes (9): ConfirmEmailNotice(), resend(), SuggestForm(), errorCode(), needsEmailConfirmation(), refreshEmailConfirmation(), requestSignIn(), sendConfirmationEmail() (+1 more)

### Community 105 - "buildReport"
Cohesion: 0.22
Nodes (8): buildReport(), textFile(), has(), hostingFrom(), isHtml(), ok(), plural(), scriptHasWebmcp()

### Community 106 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 107 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 108 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 109 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 110 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 111 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 112 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 113 - "compareTools"
Cohesion: 0.33
Nodes (5): compareTools(), isFailed(), rankByPriority(), sameValue(), statusOf()

### Community 114 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 115 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 116 - "AuthButton.tsx"
Cohesion: 0.70
Nodes (4): AccountButton(), AuthButton(), PersonIcon(), signOutUser()

## Knowledge Gaps
- **6 isolated node(s):** `RFC-9457`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457`, `RFC-9110` (+1 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1035 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `Weekly Workflow`, `Assessment`, `Discovery PR Workflow`, `Trends Workflow`, `Health Workflow`, `Health Pr`, `Discover Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `astro/tsconfigs/strict`, `RFC-9457` to the rest of the system?**
  _6 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.11942959001782531 - nodes in this community are weakly interconnected._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.07683000604960677 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `Base Layout and Weekly` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._