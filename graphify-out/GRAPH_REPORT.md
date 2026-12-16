# Graph Report - AiToolVerse  (2026-12-16)

## Corpus Check
- 166 files · ~128,018 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 1816 nodes · 3269 edges · 99 communities (91 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 51 edges (avg confidence: 0.77)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ee7ebdc9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- env
- Base.astro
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
- Agent Markdown and llms.txt
- Discover Workflow
- SEO and Share Links
- Health Decision Workflow
- Plans and Matching
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- Health PR Workflow
- Category and Capability Pages
- intent.ts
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
- steps
- Package
- Assessment
- search-test.mjs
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
- SignInDialog.tsx
- Visual
- Visual
- catalog.mjs
- pipelines/[slug].astro
- Water
- searchState.ts
- Health Decision
- Package
- Visual
- Visual
- react
- discover.yml
- on
- CompareBuilder.tsx
- fact-changes.mjs
- Header.astro
- worker/pages.ts
- useAuthUser
- extractConstraints
- @playwright/test
- Assessment.tsx
- ToolTile.tsx
- ui.ts
- offer.ts
- searchTools
- AuthButton.tsx
- SkillLevel

## God Nodes (most connected - your core abstractions)
1. `firebase` - 24 edges
2. `main()` - 23 edges
3. `Dashboard()` - 22 edges
4. `shortName()` - 19 edges
5. `loadUserData()` - 19 edges
6. `scripts` - 18 edges
7. `react` - 17 edges
8. `astro` - 16 edges
9. `getFirebaseAuth()` - 16 edges
10. `renderOg()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `rankFn()` --calls--> `rank()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/search.ts
- `search()` --calls--> `searchTools()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/intent.ts

## Import Cycles
- None detected.

## Communities (99 total, 8 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.14
Nodes (26): firebase, submitEmail(), afterSignIn(), ALL_PROVIDERS, configured, connectProvider(), createEmailAccount(), credentialFromError() (+18 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.20
Nodes (14): Fetched, isChallenge(), PAGE_CAP, parseRobots(), RawScan, USER_AGENT, failed(), Fetcher (+6 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.08
Nodes (47): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+39 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "env"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 5 - "Base.astro"
Cohesion: 0.08
Nodes (16): action, Props, months, Props, Props, weeklyIssues, longDate(), WeeklyIssue (+8 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.08
Nodes (24): PIPELINES_FILE, pipelineSchema, WEEKLY_DIR, weeklySchema, BUZZWORDS, GENERIC_LINES, isGenericLine(), NAMES_WRITTEN_LOWERCASE (+16 more)

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (38): compareSlug(), comparisonBySlug, comparisonFor(), comparisons, hasAlternativesPage(), HEADLINE_MATCHUPS, interests, knownTools (+30 more)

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

### Community 14 - "OG Images"
Cohesion: 0.16
Nodes (14): Props, ACCESS_LABEL, SKILL_LABEL, Access, Billing, Evidence, Fact, Offer (+6 more)

### Community 15 - "Search Palette"
Cohesion: 0.11
Nodes (29): ToolExplorer(), Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank() (+21 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.11
Nodes (21): year, Props, alternativesFor(), categories, categoryOf(), pipelinesUsingTool(), toolsInCategory(), FACT_LABEL (+13 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.07
Nodes (28): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+20 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.06
Nodes (36): Props, comparisonsWith(), trendOf(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription() (+28 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.14
Nodes (20): PipelineTile(), BUDGET, capLabel, label(), SharedPlan(), SKILL, capabilityWeights(), choiceCaps() (+12 more)

### Community 21 - "Package Scripts"
Cohesion: 0.10
Nodes (25): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, satori@^0.64.3, sharp@^0.35.6, @types/react@^19.3.3 (+17 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (23): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+15 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.12
Nodes (15): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+7 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.08
Nodes (25): COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR, SMTP_PASSWORD (+17 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.12
Nodes (22): astro@^7.5.0, astro, categoryById, midSentence(), clip(), FONTS, h(), logoCache (+14 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.12
Nodes (17): capabilities, pipelinesForCapability(), toolsWithCapability(), Capability, { capability }, category, flows, getStaticPaths() (+9 more)

### Community 27 - "intent.ts"
Cohesion: 0.09
Nodes (29): ALT_PATTERNS, Bare, Check, compact(), Constraint, createNameIndex(), CURRENCY, decide() (+21 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.09
Nodes (22): lines, stars, goals, headlineComparisons, pipelines, tools, toPipelineIndexEntry(), groupOf (+14 more)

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
Cohesion: 0.15
Nodes (13): dependencies, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, minisearch@^7.2.0, react@^19.3.1, react-dom@^19.3.1, tailwindcss@^4.3.3 (+5 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (22): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+14 more)

### Community 36 - "Dashboard"
Cohesion: 0.11
Nodes (29): AI_AGENTS, BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets(), decodeEntities() (+21 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 39 - "Save and Progress"
Cohesion: 0.21
Nodes (24): isValidProfile(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites(), hasGuestData(), isProgressList() (+16 more)

### Community 40 - "steps"
Cohesion: 0.08
Nodes (25): ACTIONABLE, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+17 more)

### Community 41 - "Package"
Cohesion: 0.11
Nodes (18): scripts, build, changes, check, dev, discover, health, logos (+10 more)

### Community 42 - "Assessment"
Cohesion: 0.18
Nodes (9): concurrency, cancel-in-progress, group, jobs, name, permissions, contents, pull-requests (+1 more)

### Community 43 - "search-test.mjs"
Cohesion: 0.09
Nodes (20): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+12 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.14
Nodes (9): TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING (+1 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.10
Nodes (24): zod@^4.6.7, zod, accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects() (+16 more)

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
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.36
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

### Community 64 - "SignInDialog.tsx"
Cohesion: 0.15
Nodes (17): resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), TITLES, SignInOptions() (+9 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "catalog.mjs"
Cohesion: 0.08
Nodes (23): updated, dir, files, ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkOfferAndFacts() (+15 more)

### Community 68 - "pipelines/[slug].astro"
Cohesion: 0.10
Nodes (16): defaultTaskIndex, tasks, Props, tools, capabilityById, pipelineBySlug, stepAlternatives(), toolBySlug (+8 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "searchState.ts"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.18
Nodes (17): GET(), isPublicHostname(), normalizeTarget(), API_ERRORS, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457 (+9 more)

### Community 72 - "Package"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 73 - "Visual"
Cohesion: 0.23
Nodes (14): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+6 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "react"
Cohesion: 0.22
Nodes (12): react, ConfirmEmailNotice(), SuggestForm(), submit(), needsEmailConfirmation(), refreshEmailConfirmation(), config, FirebaseAuthServices (+4 more)

### Community 76 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 84 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 85 - "CompareBuilder.tsx"
Cohesion: 0.21
Nodes (10): CompareBuilder(), Comparison(), others(), reasons(), unique(), pairSlug(), PRICE_RANK, SKILL_RANK (+2 more)

### Community 86 - "fact-changes.mjs"
Cohesion: 0.22
Nodes (9): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+1 more)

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
Cohesion: 0.22
Nodes (10): intentOf(), keys(), currencyOf(), extractConstraints(), mask(), scan(), minorDigits(), parseQuery() (+2 more)

### Community 92 - "Assessment.tsx"
Cohesion: 0.16
Nodes (11): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+3 more)

### Community 93 - "ToolTile.tsx"
Cohesion: 0.36
Nodes (8): Props, Props, Props, ToolTile(), isNew(), CapabilityKeywords, Category, ToolIndexEntry

### Community 94 - "ui.ts"
Cohesion: 0.19
Nodes (10): ShareButton(), ShareIcon(), shareLink(), ShareResult, THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac (+2 more)

### Community 95 - "offer.ts"
Cohesion: 0.31
Nodes (8): TOOLS, asBilled(), facetsOf(), formatPrice(), minorDigits(), monthly(), PER, Plan

### Community 96 - "searchTools"
Cohesion: 0.25
Nodes (7): checkConstraint(), combineConstraints(), daysBetween(), explicitConstraints(), isFresh(), legacy(), searchTools()

### Community 97 - "AuthButton.tsx"
Cohesion: 0.60
Nodes (5): AccountButton(), AuthButton(), PersonIcon(), requestSignIn(), signOutUser()

### Community 98 - "SkillLevel"
Cohesion: 0.40
Nodes (6): Filters, IntentTool, Platform, Pricing, SkillLevel, ToolFacets

## Knowledge Gaps
- **6 isolated node(s):** `RFC-9457`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457`, `RFC-9110` (+1 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 924 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Assessment` to `Weekly Workflow`, `Trends Workflow`, `Discovery PR Workflow`, `discover.yml`, `Health Workflow`, `Health Pr`, `Live Check`, `Auto Merge`, `Health Decision`?**
  _High betweenness centrality (0.152) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `astro/tsconfigs/strict`, `RFC-9457` to the rest of the system?**
  _6 weakly-connected nodes found - possible missing edges._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `SignInDialog.tsx`, `Package`, `Agent Check UI and Fixes`, `AuthButton.tsx`, `Save and Progress`, `Visual`, `Plans and Matching`, `Package Scripts`, `CompareBuilder.tsx`, `useAuthUser`, `Assessment.tsx`, `ToolTile.tsx`, `ui.ts`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.08055152394775036 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `env` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._