# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 268 files · ~236,007 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 3008 nodes · 6637 edges · 125 communities (116 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 71 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `74dc0077`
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
- catalog.ts
- Base.astro
- Trends Workflow
- Discovery PR Workflow
- Tool Discovery Research
- Health Workflow
- limits.ts
- Search Palette
- validate-catalog.mjs
- Discover Workflow
- SEO and Share Links
- Health Decision Workflow
- [capability]/index.astro
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- Health PR Workflow
- Category and Capability Pages
- Pipeline Pages
- lib/types.ts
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
- fact-changes.mjs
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
- SignInDialog.tsx
- data.ts
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- Package
- Rss.Xml
- costs-test.mjs
- privacy.astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- toolboxPages.ts
- free.astro
- steps
- tools/[slug].astro
- steps
- palette.ts
- json.ts
- useAuthUser
- videoJob.ts
- compare-test.mjs
- CompareView.tsx
- health-pr.yml
- index.ts
- pages/index.astro
- alternatives/[slug].astro
- firebase.ts
- Assessment.tsx
- discover.yml
- AiTextTool.tsx
- jsonDiff
- parse
- catalog.mjs
- toolbox-test.mjs
- browserTools.ts
- run
- rowProps
- agent-ready/index.astro
- with
- @playwright/test
- Encoder
- CompareBuilder.tsx
- [audience].astro
- steps
- Header.astro
- ToolExplorer.tsx
- reasonsFor

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 79 edges
2. `messageOf()` - 44 edges
3. `react` - 41 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `createShortlistStore()` - 29 edges
7. `longDate()` - 28 edges
8. `firebase` - 28 edges
9. `ToolExplorer()` - 26 edges
10. `checkFiles()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `GET()` --calls--> `problemType()`  [EXTRACTED]
  src/pages/llms.txt.ts → worker/errors.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts

## Import Cycles
- None detected.

## Communities (125 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.10
Nodes (43): firebase, AccountButton(), AuthButton(), PersonIcon(), submitEmail(), announce(), holdAccount(), isHeld() (+35 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.06
Nodes (49): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+41 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.09
Nodes (43): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+35 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (34): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+26 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.06
Nodes (45): hostOf(), readTools(), request(), search(), sleep(), storiesSince(), isExcluded(), distinct() (+37 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "catalog.ts"
Cohesion: 0.05
Nodes (38): Props, rows, audiencesForTool(), compareEntry(), compareSlug(), comparisonBySlug, comparisonFor(), comparisons (+30 more)

### Community 9 - "Base.astro"
Cohesion: 0.06
Nodes (34): year, Props, Props, comparisonsWith(), headlineComparisons, stepAlternatives(), trendOf(), clip() (+26 more)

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

### Community 14 - "limits.ts"
Cohesion: 0.10
Nodes (26): decode(), Indent, KIND, ECC_LABEL, QrTool(), save(), savePng(), WordCount() (+18 more)

### Community 15 - "Search Palette"
Cohesion: 0.12
Nodes (15): VideoMode, GROUP_PHRASE, relatedPipelines(), aiTools, dataModes, devModes, editMode, flows (+7 more)

### Community 16 - "validate-catalog.mjs"
Cohesion: 0.07
Nodes (26): AUDIENCES_FILE, INDIA_FILE, pipelineSchema, WEEKLY_DIR, weeklySchema, all, capabilityIds, changeIds (+18 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.25
Nodes (16): marked, ALIGN, Blocks(), Inline(), MarkdownTool(), run(), block(), decodeEntities() (+8 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "[capability]/index.astro"
Cohesion: 0.08
Nodes (26): audiencesForCapability(), freeListFor(), pipelinesForCapability(), toolsWithCapability(), getStaticPaths(), { capability }, category, flows (+18 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1, satori@^0.64.3 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (17): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+9 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.13
Nodes (21): astro, midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode() (+13 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.08
Nodes (63): FORMATS, Item, Mode, run(), POSITIONS, rangeLabel(), STRENGTH, ToolboxError (+55 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (41): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+33 more)

### Community 28 - "lib/types.ts"
Cohesion: 0.06
Nodes (37): action, Props, Props, FlowTool, Props, Props, months, Props (+29 more)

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
Cohesion: 0.09
Nodes (17): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+9 more)

### Community 33 - "Package"
Cohesion: 0.10
Nodes (21): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, marked@^18.4.2, pdf-lib@^1.17.1 (+13 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (20): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+12 more)

### Community 36 - "Dashboard"
Cohesion: 0.09
Nodes (40): AI_AGENTS, anyOpenTags(), BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets() (+32 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.12
Nodes (29): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, done(), run(), ToolboxErrorCode, ctx (+21 more)

### Community 39 - "Save and Progress"
Cohesion: 0.12
Nodes (39): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), cachedUserData(), Change, changeAccount(), changeGuest(), clearAccountCache() (+31 more)

### Community 40 - "Discover"
Cohesion: 0.11
Nodes (30): ImageEdit(), pick(), run(), ImageTool(), pick(), run(), size(), encodeJpeg() (+22 more)

### Community 41 - "Package"
Cohesion: 0.08
Nodes (26): scripts, build, changes, check, dev, discover, health, logos (+18 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "fact-changes.mjs"
Cohesion: 0.10
Nodes (22): zod@^4.6.7, zod, after, { all, added }, baseFiles, before, CHANGES_FILE, git() (+14 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.17
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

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
Nodes (35): change(), draft, input(), feedInput(), ChangesDay, countBySource(), describeChange(), describeEvent() (+27 more)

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
Nodes (33): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+25 more)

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
Cohesion: 0.13
Nodes (18): reasonFor(), Constraints, StackTool, Check, Constraint, Filters, ParsedQuery, Chip (+10 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "SignInDialog.tsx"
Cohesion: 0.13
Nodes (20): resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), under18(), TITLES (+12 more)

### Community 68 - "data.ts"
Cohesion: 0.13
Nodes (24): RFC-4180, INPUT, Mode, NAME, SEPARATORS, cellJson(), cleanCsv(), CleanOptions (+16 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.17
Nodes (14): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), minorDigits(), parseFilters() (+6 more)

### Community 71 - "Health Decision"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 72 - "Package"
Cohesion: 0.27
Nodes (13): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+5 more)

### Community 73 - "Visual"
Cohesion: 0.13
Nodes (23): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+15 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.09
Nodes (23): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+15 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.07
Nodes (59): react, Base64Tool(), run(), IconTool(), Done, EXT, ImageClean(), run() (+51 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.07
Nodes (49): alts, pipeline, tools, wtools, PipelineWorkflow(), shareUrl(), plural(), Props (+41 more)

### Community 85 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (28): Cell, CompareModel, Evidence, Reason, Row, ACCESS_SHORT, CellView, cellView() (+20 more)

### Community 87 - "Tool"
Cohesion: 0.10
Nodes (33): alternativesFor(), capabilities, categories, categoryOf(), pipelines, pipelinesUsingTool(), priceCheckFor(), tools (+25 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolboxPages.ts"
Cohesion: 0.09
Nodes (26): Props, MAX_ROWS, MAX_MATCHES, MAX_PATTERN, TOOLBOX_ART, ToolboxArt, dataLimits, GROUP_LABEL (+18 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (27): dir, real, taxonomy, today, Props, rows, FREE_LIST_MIN, FreeEntry (+19 more)

### Community 91 - "steps"
Cohesion: 0.08
Nodes (25): ACTIONABLE, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+17 more)

### Community 92 - "tools/[slug].astro"
Cohesion: 0.05
Nodes (41): Props, PriceLabel(), Props, ToolTile(), categoryById, recentlyAdded(), trendMovement(), ACCESS_LABEL (+33 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.08
Nodes (42): minisearch@^7.2.0, minisearch, Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords() (+34 more)

### Community 95 - "json.ts"
Cohesion: 0.16
Nodes (15): JsonTool(), check(), show(), checkJson(), formatJson(), isError(), JsonCheck, JsonNode (+7 more)

### Community 96 - "useAuthUser"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 97 - "videoJob.ts"
Cohesion: 0.15
Nodes (14): gifenc@^1.0.3, mediabunny@^1.66.8, gifenc, mediabunny, cannot(), ConvertOptions, convertVideo(), extractAudio() (+6 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "CompareView.tsx"
Cohesion: 0.29
Nodes (9): CompareView(), name(), Props, Row(), SourceLink(), RowStatus, CompareView, RowView (+1 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "pages/index.astro"
Cohesion: 0.15
Nodes (13): lines, stars, bothLogos(), EXAMPLES, featuredPipelines, GOAL_ICON, GOAL_NAME, GOAL_PICKS (+5 more)

### Community 103 - "alternatives/[slug].astro"
Cohesion: 0.06
Nodes (48): TOOLS, on, Props, rows, rivalGroupOf(), saving(), asBilled(), facetsOf() (+40 more)

### Community 104 - "firebase.ts"
Cohesion: 0.10
Nodes (26): ConfirmEmailNotice(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), config (+18 more)

### Community 105 - "Assessment.tsx"
Cohesion: 0.18
Nodes (10): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+2 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "jsonDiff"
Cohesion: 0.25
Nodes (11): cellText(), compact(), jsonDiff(), note(), walk(), walk(), kindOf(), same() (+3 more)

### Community 109 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

### Community 110 - "catalog.mjs"
Cohesion: 0.07
Nodes (35): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+27 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.06
Nodes (44): bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+36 more)

### Community 112 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 113 - "run"
Cohesion: 0.83
Nodes (4): DataTool(), done(), failed(), run()

### Community 115 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.12
Nodes (20): Catalog, CompareBuilder(), nameOf(), Detail, listNames(), pairSlug(), Props, ShareButton() (+12 more)

### Community 121 - "[audience].astro"
Cohesion: 0.06
Nodes (33): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Audience (+25 more)

### Community 122 - "steps"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "ToolExplorer.tsx"
Cohesion: 0.11
Nodes (21): CompareToggle(), Props, SaveToggle(), ToolActions(), CURRENCIES, DIGITS, Load, PageState (+13 more)

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `astro/tsconfigs/strict` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1318 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Rss.Xml` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `limits.ts`, `SEO and Share Links`, `Package Scripts`, `Category and Capability Pages`, `Package`, `WebMCP Tools`, `Save and Progress`, `Discover`, `PR Body Builder`, `SignInDialog.tsx`, `data.ts`, `Package`, `Package`, `costs-test.mjs`, `firebase.ts`, `Assessment.tsx`, `AiTextTool.tsx`, `toolbox-test.mjs`, `CompareBuilder.tsx`, `ToolExplorer.tsx`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.0996078431372549 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.061) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.0636523266022827 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `Live Check` to `Live Check`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._