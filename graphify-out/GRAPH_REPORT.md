# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 273 files · ~243,555 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 3084 nodes · 6903 edges · 138 communities (129 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `924cfc35`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- Discovery Decision Workflow
- Base Layout and Weekly
- Trends and Weekly Scripts
- weekly.yml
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
- toolboxPages.ts
- Save and Progress
- VideoTool.tsx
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
- Dashboard.tsx
- Visual
- Visual
- Tsconfig
- Live Pages
- Live Check
- Live Check
- SharedPlan.tsx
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
- Base.astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- toolbox/[slug].astro
- free.astro
- steps
- SignInDialog.tsx
- steps
- palette.ts
- pr-body.mjs
- videoJob.ts
- firebase
- compare-test.mjs
- alternatives/[slug].astro
- health-pr.yml
- index.ts
- compare/index.astro
- priceView.ts
- firebase.ts
- decide
- discover.yml
- AiTextTool.tsx
- ageStep.ts
- health.yml
- catalog-test.mjs
- limits.ts
- ToolExplorer.tsx
- offer.ts
- rowProps
- agent-ready/index.astro
- with
- scan.ts
- @playwright/test
- Encoder
- CompareBuilder.tsx
- [audience].astro
- steps
- Header.astro
- searchView.ts
- CollectionSaveButton.tsx
- reasonsFor
- SuggestForm.tsx
- steps
- ToolExplorer
- steps
- with
- isCurrent
- ui.ts
- open
- SignInDialog
- parse
- env

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 81 edges
2. `messageOf()` - 46 edges
3. `react` - 42 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `Dashboard()` - 33 edges
7. `createShortlistStore()` - 29 edges
8. `longDate()` - 28 edges
9. `firebase` - 28 edges
10. `scripts` - 27 edges

## Surprising Connections (you probably didn't know these)
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `decode()` --calls--> `qrPixels()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/qr.ts
- `names()` --calls--> `matchBrowserTools()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/browserTools.ts

## Import Cycles
- None detected.

## Communities (138 total, 9 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.12
Nodes (17): submitEmail(), afterSignIn(), ALL_PROVIDERS, configured, confirmAge(), createEmailAccount(), enabled, FIREBASE_IDS (+9 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (61): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+53 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.09
Nodes (43): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+35 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.11
Nodes (19): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+11 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (27): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), CompareOptions, compareTools() (+19 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "weekly.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, jobs, draft, name (+7 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.04
Nodes (59): year, lines, stars, capabilities, categories, compareEntry(), comparisonBySlug, comparisons (+51 more)

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (33): Props, rows, Props, Props, audiencesForTool(), ACCESS_LABEL, SKILL_LABEL, LABEL (+25 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.09
Nodes (40): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+32 more)

### Community 13 - "Health Workflow"
Cohesion: 0.12
Nodes (16): steps, ATTENTION, HEALTH_FLAGGED_FILE, HEALTH_REPORT_FILE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+8 more)

### Community 14 - "OG Images"
Cohesion: 0.15
Nodes (29): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+21 more)

### Community 15 - "Search Palette"
Cohesion: 0.13
Nodes (27): rules, ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, compareKey(), decodeCompare(), decodeWorkflow(), EMPTY_COLLECTIONS (+19 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.09
Nodes (46): marked, react, Base64Tool(), DataTool(), done(), failed(), run(), IconTool() (+38 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.08
Nodes (24): audiencesForCapability(), freeListFor(), toolsWithCapability(), getStaticPaths(), { capability }, category, flows, free (+16 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1, satori@^0.64.3 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.12
Nodes (24): astro, categoryOf(), midSentence(), clip(), FONTS, h(), logoCache, logoData() (+16 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.05
Nodes (65): bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+57 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (41): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+33 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.08
Nodes (14): action, Props, months, Props, Props, weeklyIssues, WeeklyIssue, analytics (+6 more)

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
Cohesion: 0.09
Nodes (23): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, marked@^18.4.2, minisearch@^7.2.0 (+15 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.12
Nodes (15): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+7 more)

### Community 36 - "Dashboard"
Cohesion: 0.09
Nodes (40): AI_AGENTS, anyOpenTags(), BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets() (+32 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "toolboxPages.ts"
Cohesion: 0.06
Nodes (55): lines(), Mode, TextTools(), done(), run(), Props, pipelinesForCapability(), MAX_ROWS (+47 more)

### Community 39 - "Save and Progress"
Cohesion: 0.10
Nodes (45): COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), clearShortlistScope(), applyPatch(), cachedUserData() (+37 more)

### Community 40 - "VideoTool.tsx"
Cohesion: 0.18
Nodes (20): outName(), probe(), ACTION, VideoTool(), choose(), reset(), run(), canEncodeHere() (+12 more)

### Community 41 - "Package"
Cohesion: 0.07
Nodes (27): scripts, build, changes, check, dev, discover, health, logos (+19 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.21
Nodes (15): ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes, MIME (+7 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.20
Nodes (14): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+6 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.07
Nodes (19): updated, dir, files, ROOT, TOOLS_DIR, toolSchema, byKey, failures (+11 more)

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
Cohesion: 0.08
Nodes (33): draft, feedInput(), ChangesDay, countBySource(), describeChange(), describeEvent(), groupByDay(), plain() (+25 more)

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
Cohesion: 0.13
Nodes (22): capLabel, Dashboard(), change(), removeButton(), label(), previousVisit(), RemovedNote, removedNotes (+14 more)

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

### Community 64 - "SharedPlan.tsx"
Cohesion: 0.08
Nodes (28): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+20 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.12
Nodes (25): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, CellView, formatPrice(), Pipeline (+17 more)

### Community 68 - "Site"
Cohesion: 0.06
Nodes (57): RFC-4180, INPUT, Mode, NAME, SEPARATORS, Indent, JsonTool(), check() (+49 more)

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
Cohesion: 0.24
Nodes (15): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+7 more)

### Community 73 - "Visual"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.07
Nodes (44): run(), ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT (+36 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.08
Nodes (40): run(), Done, EXT, ImageClean(), ImageEdit(), pick(), run(), ImagesToPdf() (+32 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.10
Nodes (29): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+21 more)

### Community 85 - "Base.astro"
Cohesion: 0.07
Nodes (30): Props, comparisonsWith(), stepAlternatives(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription() (+22 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.11
Nodes (25): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, cellView() (+17 more)

### Community 87 - "Tool"
Cohesion: 0.10
Nodes (33): on, Props, rows, alternativesFor(), priceCheckFor(), longDate(), FACT_LABEL, homeMarkdown() (+25 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.12
Nodes (14): VideoMode, GROUP_PHRASE, aiTools, dataModes, devModes, editMode, flows, hub (+6 more)

### Community 90 - "free.astro"
Cohesion: 0.12
Nodes (18): dir, real, taxonomy, today, Props, rows, FREE_LIST_MIN, FreeEntry (+10 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "SignInDialog.tsx"
Cohesion: 0.16
Nodes (14): Mode, PROVIDERS, TITLES, SignInOptions(), connect(), errorCode(), isCancelled(), linkedProviders() (+6 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.10
Nodes (32): change(), input(), adoptGuestShortlist(), shortlist(), BrowserRow, build(), CompareRow, direct() (+24 more)

### Community 95 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 96 - "videoJob.ts"
Cohesion: 0.15
Nodes (14): gifenc@^1.0.3, mediabunny@^1.66.8, gifenc, mediabunny, cannot(), ConvertOptions, convertVideo(), extractAudio() (+6 more)

### Community 97 - "firebase"
Cohesion: 0.30
Nodes (15): firebase, AccountButton(), AuthButton(), PersonIcon(), connectProvider(), credentialFromError(), providerFor(), reauthenticate() (+7 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "alternatives/[slug].astro"
Cohesion: 0.05
Nodes (44): name(), nameOf(), PriceLabel(), defaultTaskIndex, Pick, taskConfig, tasks, CompareToggle() (+36 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.21
Nodes (15): GET(), isPublicHostname(), normalizeTarget(), rateKey(), problemType(), agentCheck(), fetcher(), Context (+7 more)

### Community 102 - "compare/index.astro"
Cohesion: 0.24
Nodes (9): headlineComparisons, groupOf, groups, headline, rest, initCompareHub(), run(), initCompareToggles() (+1 more)

### Community 103 - "priceView.ts"
Cohesion: 0.14
Nodes (18): saving(), isPriceReason(), notCheckedText(), PRICE_REASONS, PriceCheck, PriceReason, REASON_SHORT, CATALOG_LABEL (+10 more)

### Community 104 - "firebase.ts"
Cohesion: 0.22
Nodes (8): config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured, onDemand(), PopupHelper, recaptchaSiteKey, followAccount()

### Community 105 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "ageStep.ts"
Cohesion: 0.39
Nodes (8): announce(), holdAccount(), isHeld(), onAgeStepChange(), releaseAccount(), stored(), whileChecking(), signInAndHoldNew()

### Community 109 - "health.yml"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.07
Nodes (33): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+25 more)

### Community 111 - "limits.ts"
Cohesion: 0.11
Nodes (26): decode(), ECC_LABEL, QrTool(), save(), savePng(), REGEX_TIMEOUT_MS, runRegexJob(), WordCount() (+18 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.13
Nodes (20): names(), Props, CURRENCIES, DIGITS, Load, PageState, Props, View (+12 more)

### Community 113 - "offer.ts"
Cohesion: 0.19
Nodes (14): TOOLS, StackTool, FreeCandidate, IntentTool, asBilled(), daysSince(), facetsOf(), minorDigits() (+6 more)

### Community 115 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "scan.ts"
Cohesion: 0.22
Nodes (13): Fetched, isChallenge(), PAGE_CAP, parseRobots(), RawScan, USER_AGENT, failed(), Options (+5 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.09
Nodes (31): CompareView(), Props, Row(), SourceLink(), Catalog, CompareBuilder(), leftOut(), Detail (+23 more)

### Community 121 - "[audience].astro"
Cohesion: 0.07
Nodes (31): capability, Props, tools, Props, tools, Audience, IndiaData, IndiaNote (+23 more)

### Community 122 - "steps"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "searchView.ts"
Cohesion: 0.14
Nodes (17): reasonFor(), Constraints, Check, Constraint, Filters, ParsedQuery, Chip, constraintLabel() (+9 more)

### Community 125 - "CollectionSaveButton.tsx"
Cohesion: 0.28
Nodes (10): CollectionSaveButton(), Props, StackToolButton(), CollectionField, CollectionOutcome, saveMessage(), WHAT, CollectionSave (+2 more)

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "SuggestForm.tsx"
Cohesion: 0.27
Nodes (10): ConfirmEmailNotice(), resend(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation() (+2 more)

### Community 128 - "steps"
Cohesion: 0.17
Nodes (12): steps, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, TRENDS_OUT, continue-on-error, env, id (+4 more)

### Community 129 - "ToolExplorer"
Cohesion: 0.21
Nodes (8): readView(), today(), ToolExplorer(), apply(), closeSheet(), showResults(), urlFor(), activeFilterCount()

### Community 130 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 131 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 132 - "isCurrent"
Cohesion: 0.36
Nodes (10): commonBasis(), costCells(), lowestOn(), amount(), yearlyTotal(), budgetPlans(), isCurrent(), perMonth() (+2 more)

### Community 133 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 134 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 135 - "SignInDialog"
Cohesion: 0.39
Nodes (7): SignInDialog(), finish(), run(), under18(), clearPendingLink(), declineAge(), registerSignInDialog()

### Community 136 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

### Community 137 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `astro/tsconfigs/strict` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1332 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Health Decision` to `health-pr.yml`, `weekly.yml`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `health.yml`, `Trends Workflow`, `Live Check`, `Auto Merge Workflow`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11688311688311688 - nodes in this community are weakly interconnected._
- **Why does `react` connect `SEO and Share Links` to `Agent Check Worker`, `Agent Check UI and Fixes`, `OG Images`, `Package Scripts`, `Category and Capability Pages`, `Package`, `toolboxPages.ts`, `Save and Progress`, `VideoTool.tsx`, `Dashboard.tsx`, `SharedPlan.tsx`, `Copy Rules`, `Site`, `Package`, `Package`, `Rss.Xml`, `SignInDialog.tsx`, `firebase`, `AiTextTool.tsx`, `limits.ts`, `ToolExplorer.tsx`, `CompareBuilder.tsx`, `CollectionSaveButton.tsx`, `SuggestForm.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `Auto Merge Workflow` to `steps`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._