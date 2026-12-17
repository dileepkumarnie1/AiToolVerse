# Graph Report - AiToolVerse  (2026-12-17)

## Corpus Check
- 235 files · ~207,178 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2675 nodes · 5701 edges · 126 communities (117 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7a434e36`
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
- Base.astro
- with
- SEO and Share Links
- steps
- labels.ts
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
- lib/markdown.ts
- worker/pages.ts
- textTools.ts
- SignInDialog.tsx
- health-pr.yml
- compare/[slug].astro
- steps
- palette.ts
- labels.ts
- alternatives/[slug].astro
- migrate-catalog.mjs
- compare-test.mjs
- SuggestForm.tsx
- cards.ts
- index.ts
- reasonsFor
- tools/[slug].astro
- Header.astro
- compareTools
- agent-ready/index.astro
- AiTextTool.tsx
- useAuthUser
- toolbox/[slug].astro
- htmlFacts
- image.ts
- decide
- discovery-pr.yml
- rowProps
- textDiff.ts
- env
- env
- @playwright/test
- ui.ts
- [group]/index.astro
- decide
- regexWorker.ts
- open
- open
- env

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 67 edges
2. `messageOf()` - 39 edges
3. `react` - 38 edges
4. `Status()` - 33 edges
5. `formatBytes()` - 30 edges
6. `createShortlistStore()` - 28 edges
7. `checkFiles()` - 25 edges
8. `ToolExplorer()` - 25 edges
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

## Communities (126 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.11
Nodes (33): firebase, AccountButton(), AuthButton(), PersonIcon(), submitEmail(), submit(), afterSignIn(), ALL_PROVIDERS (+25 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.06
Nodes (48): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+40 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.09
Nodes (43): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+35 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.20
Nodes (10): steps, id, if, name, run, uses, with, cache (+2 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.10
Nodes (27): ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions, Context (+19 more)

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
Nodes (36): year, capabilities, categories, comparisonBySlug, comparisons, goals, hasAlternativesPage(), HEADLINE_MATCHUPS (+28 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "steps"
Cohesion: 0.12
Nodes (16): NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env, id (+8 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.12
Nodes (28): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+20 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.18
Nodes (10): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+2 more)

### Community 15 - "Search Palette"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 16 - "Base.astro"
Cohesion: 0.08
Nodes (22): Props, pipelinesForCapability(), stepAlternatives(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription() (+14 more)

### Community 17 - "with"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.15
Nodes (23): marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool(), run() (+15 more)

### Community 19 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 20 - "labels.ts"
Cohesion: 0.09
Nodes (30): CompareView(), name(), Props, Row(), SourceLink(), Props, Props, ToolAvatar() (+22 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, satori@^0.64.3, sharp@^0.35.6 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (23): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+15 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.11
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.10
Nodes (28): astro, categoryOf(), tools, toolsWithCapability(), midSentence(), clip(), FONTS, h() (+20 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.12
Nodes (44): run(), rangeLabel(), ToolboxError, openImage(), stripImageMetadata(), checkFiles(), addPageNumbers(), addWatermark() (+36 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.09
Nodes (32): keys(), ALT_PATTERNS, Bare, compact(), createNameIndex(), CURRENCY, currencyOf(), decide() (+24 more)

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
Cohesion: 0.13
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+3 more)

### Community 33 - "Package"
Cohesion: 0.09
Nodes (22): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, marked@^18.4.2, minisearch@^7.2.0 (+14 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (22): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+14 more)

### Community 36 - "Dashboard"
Cohesion: 0.09
Nodes (37): AI_AGENTS, BLOCKED_SUFFIXES, buildReport(), textFile(), CAPTCHA_MARKERS, decodeEntities(), ENTITIES, Fetched (+29 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "toolboxPages.ts"
Cohesion: 0.13
Nodes (17): MARKDOWN_MAX_CHARS, WORDS_PER_MINUTE, MAX_EDITS, dataLimits, GROUP_LABEL, HUB_MIN, HUB_TEXT, hubFor() (+9 more)

### Community 39 - "Save and Progress"
Cohesion: 0.19
Nodes (27): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), cachedUserData(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount() (+19 more)

### Community 40 - "steps"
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
Nodes (29): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+21 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.05
Nodes (70): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+62 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.08
Nodes (30): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+22 more)

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.18
Nodes (11): blocked, count, decode(), exclude, from, only, out, pick() (+3 more)

### Community 48 - "Health Pr"
Cohesion: 0.08
Nodes (28): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+20 more)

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
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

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
Nodes (35): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+27 more)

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
Nodes (25): Props, CURRENCIES, DIGITS, Load, PageState, Props, reasonFor(), View (+17 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.10
Nodes (19): ACCESS, ACCESS_FOR_PRICING, BILLING, capabilityIds, checkedDate, checkOfferAndFacts(), CURRENCIES, duplicates() (+11 more)

### Community 68 - "Site"
Cohesion: 0.21
Nodes (8): readView(), today(), ToolExplorer(), apply(), closeSheet(), showResults(), urlFor(), activeFilterCount()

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
Cohesion: 0.14
Nodes (22): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+14 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.06
Nodes (33): pdf-lib, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+25 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.09
Nodes (52): react, Base64Tool(), run(), IconTool(), Done, EXT, ImageClean(), run() (+44 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.07
Nodes (43): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+35 more)

### Community 85 - "ref_node_fs"
Cohesion: 0.11
Nodes (17): updated, dir, files, ROOT, toolSchema, distinct(), fmt(), HOW_TO (+9 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.09
Nodes (28): Cell, CompareModel, Evidence, Reason, Row, RowKey, RowStatus, ACCESS_SHORT (+20 more)

### Community 87 - "lib/markdown.ts"
Cohesion: 0.14
Nodes (19): alternativesFor(), ACCESS_LABEL, FACT_LABEL, homeMarkdown(), markdownResponse(), offerSection(), pipelineMarkdown(), SITE (+11 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.17
Nodes (22): lines(), Mode, TextTools(), done(), run(), cap(), CASE_LABEL, CaseMode (+14 more)

### Community 90 - "SignInDialog.tsx"
Cohesion: 0.16
Nodes (15): Mode, PROVIDERS, SignInDialog(), finish(), run(), TITLES, SignInOptions(), connect() (+7 more)

### Community 91 - "health-pr.yml"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, permissions (+4 more)

### Community 92 - "compare/[slug].astro"
Cohesion: 0.09
Nodes (23): Props, compareEntry(), comparisonsWith(), headlineComparisons, pipelinesUsingTool(), trendOf(), groupOf, groups (+15 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (25): COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR, SMTP_PASSWORD (+17 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (28): shortlist(), build(), CompareRow, direct(), el(), entries, Entry, fetchIndex() (+20 more)

### Community 95 - "labels.ts"
Cohesion: 0.07
Nodes (24): action, Props, Props, months, Props, Props, tools, capabilityById (+16 more)

### Community 96 - "alternatives/[slug].astro"
Cohesion: 0.06
Nodes (59): CompareBuilder(), Comparison(), others(), reasons(), unique(), pairSlug(), PRICE_RANK, SKILL_RANK (+51 more)

### Community 97 - "migrate-catalog.mjs"
Cohesion: 0.14
Nodes (9): TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING (+1 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "SuggestForm.tsx"
Cohesion: 0.30
Nodes (9): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), requestSignIn() (+1 more)

### Community 100 - "cards.ts"
Cohesion: 0.17
Nodes (16): config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured, recaptchaSiteKey, busy, buttons(), followAccount() (+8 more)

### Community 101 - "index.ts"
Cohesion: 0.18
Nodes (17): GET(), normalizeTarget(), API_ERRORS, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, agentCheck() (+9 more)

### Community 102 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 103 - "tools/[slug].astro"
Cohesion: 0.13
Nodes (15): CompareToggle(), Props, SaveToggle(), ToolActions(), alternatives, APPLICATION_CATEGORY, category, description (+7 more)

### Community 104 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 105 - "compareTools"
Cohesion: 0.29
Nodes (6): viewOf(), compareTools(), isFailed(), rankByPriority(), sameValue(), statusOf()

### Community 106 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "useAuthUser"
Cohesion: 0.26
Nodes (13): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+5 more)

### Community 109 - "toolbox/[slug].astro"
Cohesion: 0.12
Nodes (14): GROUP_PHRASE, relatedPipelines(), aiTools, dataModes, devModes, editMode, flows, hub (+6 more)

### Community 110 - "htmlFacts"
Cohesion: 0.33
Nodes (9): blocks(), captchaWidgets(), docsHostOf(), htmlFacts(), named(), shown(), parseAttrs(), plainText() (+1 more)

### Community 111 - "image.ts"
Cohesion: 0.08
Nodes (32): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+24 more)

### Community 112 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 113 - "discovery-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, jobs, name, on, push, permissions (+3 more)

### Community 115 - "textDiff.ts"
Cohesion: 0.33
Nodes (8): TextDiffTool(), run(), DIFF_TIMEOUT_MS, diffAsText(), DiffPart, DiffResult, textDiff(), withEnd()

### Community 116 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 117 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 119 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 120 - "[group]/index.astro"
Cohesion: 0.22
Nodes (7): TOOLBOX_HUBS, ToolboxHub, aiTools, { hub }, lead, others, pages

### Community 121 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 122 - "regexWorker.ts"
Cohesion: 0.29
Nodes (7): ctx, Job, escapeRegex(), findReplace(), ReplaceOptions, searchPattern(), testRegex()

### Community 123 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 124 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 125 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-4180` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1197 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Rss.Xml` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `OG Images`, `SEO and Share Links`, `Package Scripts`, `Package`, `Save and Progress`, `Tool Explorer`, `Catalog Migration`, `PR Body Builder`, `Live Check`, `Package`, `textTools.ts`, `SignInDialog.tsx`, `alternatives/[slug].astro`, `SuggestForm.tsx`, `AiTextTool.tsx`, `useAuthUser`, `image.ts`, `textDiff.ts`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.11282051282051282 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Assessment` to `Weekly Workflow`, `Trends Workflow`, `Health Workflow`, `with`, `discovery-pr.yml`, `Live Check`, `Health Decision`, `Auto Merge Workflow`, `health-pr.yml`?**
  _High betweenness centrality (0.070) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.06377204884667571 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `Live Check` to `Live Check`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._