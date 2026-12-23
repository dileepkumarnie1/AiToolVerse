# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 276 files · ~247,875 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 3132 nodes · 7057 edges · 126 communities (117 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9e362945`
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
- with
- Catalog Validation Scripts
- textTools.ts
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
- Base.astro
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
- toolboxPages.ts
- Save and Progress
- StackPanel.tsx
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
- fact-changes.mjs
- data.ts
- Visual
- Visual
- Tsconfig
- Live Pages
- Live Check
- steps
- Live Check
- Visual
- Visual
- Copy Rules
- json.ts
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- Package
- Rss.Xml
- costs-test.mjs
- tools/[slug].astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- toolbox/[slug].astro
- free.astro
- steps
- yaml.ts
- steps
- palette.ts
- migrate-catalog.mjs
- videoJob.ts
- stack-test.mjs
- compare-test.mjs
- ToolAvatar
- health-pr.yml
- index.ts
- jsonDiff
- offer.ts
- firebase.ts
- with
- discover.yml
- AiTextTool.tsx
- privacy.astro
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- rowProps
- agent-ready/index.astro
- with
- @playwright/test
- Encoder
- CompareBuilder.tsx
- [audience].astro
- Header.astro
- searchView.ts
- reasonsFor
- isCurrent
- ui.ts
- open
- parse

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 81 edges
2. `messageOf()` - 46 edges
3. `react` - 43 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `Dashboard()` - 33 edges
7. `isCurrent()` - 31 edges
8. `createShortlistStore()` - 29 edges
9. `scripts` - 28 edges
10. `firebase` - 28 edges

## Surprising Connections (you probably didn't know these)
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `inRange()` --calls--> `wordCount()`  [EXTRACTED]
  scripts/answer-test.mjs → src/lib/answer.ts
- `viewOf()` --calls--> `compareTools()`  [EXTRACTED]
  scripts/compare-test.mjs → src/lib/compare.ts

## Import Cycles
- None detected.

## Communities (126 total, 9 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.07
Nodes (65): firebase, AccountButton(), AuthButton(), PersonIcon(), Mode, PROVIDERS, SignInDialog(), finish() (+57 more)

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
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (32): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+24 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "with"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.04
Nodes (57): lines, stars, compareEntry(), compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong() (+49 more)

### Community 9 - "textTools.ts"
Cohesion: 0.12
Nodes (30): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, TextTools(), done(), run(), ToolboxErrorCode (+22 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.10
Nodes (34): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+26 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.15
Nodes (30): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+22 more)

### Community 15 - "Search Palette"
Cohesion: 0.10
Nodes (35): rules, CollectionSaveButton(), Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, CollectionField (+27 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.05
Nodes (45): ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds, checkOfferAndFacts(), CURRENCIES (+37 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.12
Nodes (17): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+9 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.11
Nodes (37): marked, react, Base64Tool(), IconTool(), run(), MarkdownPdf(), preview(), ALIGN (+29 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Base.astro"
Cohesion: 0.05
Nodes (34): year, Props, audiencesForCapability(), capabilities, categories, categoryById, toolsWithCapability(), Category (+26 more)

### Community 21 - "Package Scripts"
Cohesion: 0.08
Nodes (33): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1, satori@^0.64.3 (+25 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (23): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+15 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (17): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+9 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.11
Nodes (26): astro, categoryOf(), midSentence(), clip(), FONTS, h(), logoCache, logoData() (+18 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.08
Nodes (60): run(), encodeJpeg(), LEVELS, FORMATS, Item, Mode, pagesWord(), addFiles() (+52 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "lib/types.ts"
Cohesion: 0.07
Nodes (32): action, Props, Props, rows, Props, Props, Props, months (+24 more)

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
Cohesion: 0.10
Nodes (21): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, marked@^18.4.2, pdf-lib@^1.17.1 (+13 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (22): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+14 more)

### Community 36 - "Dashboard"
Cohesion: 0.09
Nodes (40): AI_AGENTS, anyOpenTags(), BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets() (+32 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "toolboxPages.ts"
Cohesion: 0.09
Nodes (26): Props, MAX_ROWS, MAX_MATCHES, MAX_PATTERN, TOOLBOX_ART, ToolboxArt, dataLimits, GROUP_LABEL (+18 more)

### Community 39 - "Save and Progress"
Cohesion: 0.09
Nodes (49): COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), applyPatch() (+41 more)

### Community 40 - "StackPanel.tsx"
Cohesion: 0.11
Nodes (29): asStackTool(), capLabel, CURRENCIES, digits(), label(), load(), Loaded, Props (+21 more)

### Community 41 - "Package"
Cohesion: 0.07
Nodes (28): scripts, build, changes, check, dev, discover, health, logos (+20 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.11
Nodes (30): run(), Done, EXT, ImageClean(), run(), readBytes(), ascii(), BASE64_MAX_BYTES (+22 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.17
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.10
Nodes (19): updated, dir, files, ROOT, toolSchema, distinct(), fmt(), HOW_TO (+11 more)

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
Cohesion: 0.07
Nodes (40): change(), draft, input(), editorialTestSchema, feedInput(), ChangesDay, countBySource(), describeChange() (+32 more)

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

### Community 56 - "fact-changes.mjs"
Cohesion: 0.11
Nodes (16): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+8 more)

### Community 57 - "data.ts"
Cohesion: 0.13
Nodes (21): RFC-4180, INPUT, Mode, NAME, SEPARATORS, cellJson(), cleanCsv(), CleanOptions (+13 more)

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

### Community 63 - "steps"
Cohesion: 0.29
Nodes (7): steps, continue-on-error, id, if, name, run, uses

### Community 64 - "Live Check"
Cohesion: 0.06
Nodes (51): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+43 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.14
Nodes (22): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, decodeWorkflow(), DropReason, encodeWorkflow() (+14 more)

### Community 68 - "json.ts"
Cohesion: 0.14
Nodes (18): Indent, JsonTool(), check(), show(), KIND, checkJson(), formatJson(), isError() (+10 more)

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
Cohesion: 0.22
Nodes (19): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+11 more)

### Community 73 - "Visual"
Cohesion: 0.17
Nodes (15): minisearch@^7.2.0, minisearch, Props, Candidate, capabilitiesInQuery(), CapabilityKeywords, createIndex(), Doc (+7 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.08
Nodes (34): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+26 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.08
Nodes (43): ImageEdit(), pick(), run(), ImagesToPdf(), addFiles(), Item, PAPERS, ImageTool() (+35 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.11
Nodes (23): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), Constraints (+15 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.04
Nodes (52): Props, Props, comparisonsWith(), headlineComparisons, pipelinesForCapability(), stepAlternatives(), shortName(), LABEL (+44 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (26): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, cellView() (+18 more)

### Community 87 - "Tool"
Cohesion: 0.10
Nodes (26): Props, alternativesFor(), pipelinesUsingTool(), tools, toolsInCategory(), FACT_LABEL, homeMarkdown(), markdownResponse() (+18 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.12
Nodes (15): VideoMode, GROUP_PHRASE, relatedPipelines(), aiTools, dataModes, devModes, editMode, flows (+7 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (27): dir, real, taxonomy, today, Props, rows, freeListFor(), FREE_LIST_MIN (+19 more)

### Community 91 - "steps"
Cohesion: 0.12
Nodes (17): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env (+9 more)

### Community 92 - "yaml.ts"
Cohesion: 0.22
Nodes (15): DataTool(), done(), failed(), run(), where(), run(), checkLength(), csvCell() (+7 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (31): IntentContext, NamedPick, shortlist(), BrowserRow, build(), CompareRow, direct(), el() (+23 more)

### Community 95 - "migrate-catalog.mjs"
Cohesion: 0.14
Nodes (9): TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING (+1 more)

### Community 96 - "videoJob.ts"
Cohesion: 0.14
Nodes (15): gifenc@^1.0.3, mediabunny@^1.66.8, gifenc, mediabunny, cannot(), ConvertOptions, convertVideo(), extractAudio() (+7 more)

### Community 97 - "stack-test.mjs"
Cohesion: 0.17
Nodes (7): chat, cheap, free, other, plus, stale, tools

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "ToolAvatar"
Cohesion: 0.39
Nodes (8): CompareView(), name(), Props, Row(), SourceLink(), ToolAvatar(), CompareView, Source

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "jsonDiff"
Cohesion: 0.25
Nodes (11): cellText(), compact(), jsonDiff(), note(), walk(), walk(), kindOf(), same() (+3 more)

### Community 103 - "offer.ts"
Cohesion: 0.06
Nodes (54): on, Props, rows, PriceLabel(), priceCheckFor(), rivalGroupOf(), FreeCandidate, IntentTool (+46 more)

### Community 104 - "firebase.ts"
Cohesion: 0.15
Nodes (15): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), config (+7 more)

### Community 105 - "with"
Cohesion: 0.29
Nodes (7): with, cache, name, node-version, path, persist-credentials, retention-days

### Community 106 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

### Community 110 - "catalog-test.mjs"
Cohesion: 0.08
Nodes (29): zod, accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test() (+21 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (39): bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng() (+31 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.09
Nodes (26): names(), CompareToggle(), Props, SaveToggle(), ToolActions(), CURRENCIES, DIGITS, Load (+18 more)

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
Cohesion: 0.15
Nodes (15): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), MAX_TOOLS (+7 more)

### Community 121 - "[audience].astro"
Cohesion: 0.06
Nodes (36): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+28 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "searchView.ts"
Cohesion: 0.17
Nodes (14): reasonFor(), Check, Constraint, Filters, ParsedQuery, Chip, constraintLabel(), filterChips() (+6 more)

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 132 - "isCurrent"
Cohesion: 0.20
Nodes (16): Charge, chargeOf(), CurrencyTotal, isWhole(), saving(), budgetPlans(), isCurrent(), LowerStart (+8 more)

### Community 133 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 134 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 136 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1350 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `SEO and Share Links` to `auth.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `textTools.ts`, `OG Images`, `Search Palette`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `StackPanel.tsx`, `Tool Explorer`, `data.ts`, `Live Check`, `Copy Rules`, `json.ts`, `Package`, `Package`, `Rss.Xml`, `firebase.ts`, `AiTextTool.tsx`, `toolbox-test.mjs`, `ToolExplorer.tsx`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06686140863356053 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `with`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._