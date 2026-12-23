# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 268 files · ~234,605 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2988 nodes · 6586 edges · 130 communities (120 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c5021d67`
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
- Agent Markdown and llms.txt
- Discover Workflow
- Status
- steps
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
- tools/[slug].astro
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
- Copy Rules
- Site
- Water
- Auto Merge
- Health Decision
- textTools.ts
- concat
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
- steps
- useAuthUser
- pr-body.mjs
- compare-test.mjs
- CompareView.tsx
- health-pr.yml
- index.ts
- toolbox-test.mjs
- alternatives/[slug].astro
- firebase.ts
- SuggestForm.tsx
- discover.yml
- AiTextTool.tsx
- compare/[slug].astro
- SignInDialog.tsx
- catalog-test.mjs
- toolbox-test.mjs
- browserTools.ts
- Dashboard
- rowProps
- open
- with
- videoJob.ts
- @playwright/test
- Encoder
- CompareBuilder.tsx
- Base.astro
- steps
- Header.astro
- env
- env
- reasonsFor
- publish
- decide
- env

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 81 edges
2. `messageOf()` - 46 edges
3. `react` - 41 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `createShortlistStore()` - 28 edges
7. `longDate()` - 28 edges
8. `firebase` - 27 edges
9. `isCurrent()` - 26 edges
10. `checkFiles()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `viewOf()` --calls--> `compareTools()`  [EXTRACTED]
  scripts/compare-test.mjs → src/lib/compare.ts
- `rejects()` --calls--> `isToolboxError()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/errors.ts
- `throwsCode()` --calls--> `isToolboxError()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/errors.ts

## Import Cycles
- None detected.

## Communities (130 total, 10 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.10
Nodes (38): firebase, submitEmail(), submit(), announce(), holdAccount(), isHeld(), onAgeStepChange(), releaseAccount() (+30 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (59): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+51 more)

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
Cohesion: 0.08
Nodes (36): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, Cell, cellsFor(), commonBasis() (+28 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.67
Nodes (3): initAltFilters(), apply(), words()

### Community 9 - "Tool Pages"
Cohesion: 0.04
Nodes (53): year, capabilities, categories, compareEntry(), comparisonBySlug, comparisons, goals, hasAlternativesPage() (+45 more)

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
Nodes (14): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+6 more)

### Community 15 - "Search Palette"
Cohesion: 0.12
Nodes (15): VideoMode, GROUP_PHRASE, relatedPipelines(), aiTools, dataModes, devModes, editMode, flows (+7 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "Status"
Cohesion: 0.09
Nodes (38): marked, Base64Tool(), MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool() (+30 more)

### Community 19 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

### Community 21 - "Package Scripts"
Cohesion: 0.08
Nodes (32): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1, satori@^0.64.3 (+24 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.11
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.12
Nodes (23): astro, categoryOf(), midSentence(), clip(), FONTS, h(), logoCache, logoData() (+15 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.08
Nodes (57): pdf-lib, FORMATS, Item, Mode, pagesWord(), addFiles(), fail(), run() (+49 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.06
Nodes (41): action, Props, Props, rows, Props, FlowTool, Props, Props (+33 more)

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
Cohesion: 0.12
Nodes (15): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+7 more)

### Community 36 - "Dashboard"
Cohesion: 0.08
Nodes (43): AI_AGENTS, BLOCKED_SUFFIXES, buildReport(), textFile(), CAPTCHA_MARKERS, decodeEntities(), ENTITIES, Fetched (+35 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "tools/[slug].astro"
Cohesion: 0.06
Nodes (31): Props, CompareToggle(), Props, SaveToggle(), ToolActions(), Props, ToolTile(), categoryById (+23 more)

### Community 39 - "Save and Progress"
Cohesion: 0.20
Nodes (25): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites() (+17 more)

### Community 40 - "Discover"
Cohesion: 0.14
Nodes (23): probe(), ACTION, VideoTool(), choose(), reset(), run(), ascii(), FileKind (+15 more)

### Community 41 - "Package"
Cohesion: 0.08
Nodes (26): scripts, build, changes, check, dev, discover, health, logos (+18 more)

### Community 42 - "Assessment"
Cohesion: 0.13
Nodes (13): concurrency, cancel-in-progress, group, types, name, on, issue_comment, pull_request_review (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.15
Nodes (29): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+21 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.16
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
Cohesion: 0.08
Nodes (36): capLabel, label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section(), ToolChip() (+28 more)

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
Cohesion: 0.09
Nodes (31): CURRENCIES, DIGITS, Load, PageState, readView(), today(), ToolExplorer(), apply() (+23 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 68 - "Site"
Cohesion: 0.05
Nodes (71): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+63 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 72 - "textTools.ts"
Cohesion: 0.12
Nodes (29): REGEX_TIMEOUT_MS, runRegexJob(), FLAGS, lines(), Mode, run(), ToolboxErrorCode, ctx (+21 more)

### Community 73 - "concat"
Cohesion: 0.36
Nodes (8): ascii(), concat(), damaged(), orientationOnlyApp1(), readExif(), stripJpeg(), stripPng(), stripWebp()

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.08
Nodes (36): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+28 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.08
Nodes (52): react, run(), IconTool(), run(), Done, EXT, ImageClean(), run() (+44 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.06
Nodes (45): alts, pipeline, tools, wtools, PipelineWorkflow(), shareUrl(), plural(), addMonths() (+37 more)

### Community 85 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

### Community 86 - "lib/compareView.ts"
Cohesion: 0.13
Nodes (21): RowStatus, ACCESS_SHORT, CellView, cellView(), compareView(), headlineOf(), moreOf(), factLine() (+13 more)

### Community 87 - "Tool"
Cohesion: 0.09
Nodes (34): on, Props, rows, alternativesFor(), pipelines, pipelinesUsingTool(), priceCheckFor(), tools (+26 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolboxPages.ts"
Cohesion: 0.09
Nodes (26): Props, BASE64_MAX_BYTES, MAX_MATCHES, MAX_PATTERN, TOOLBOX_ART, ToolboxArt, dataLimits, GROUP_LABEL (+18 more)

### Community 90 - "free.astro"
Cohesion: 0.10
Nodes (25): dir, real, taxonomy, today, Props, rows, FREE_LIST_MIN, FreeEntry (+17 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "tools/[slug].astro"
Cohesion: 0.06
Nodes (35): Props, Props, comparisonsWith(), headlineComparisons, stepAlternatives(), shortName(), clip(), DESCRIPTION_MAX (+27 more)

### Community 93 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (29): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+21 more)

### Community 95 - "steps"
Cohesion: 0.08
Nodes (25): audiencesForCapability(), freeListFor(), pipelinesForCapability(), toolsWithCapability(), getStaticPaths(), { capability }, category, flows (+17 more)

### Community 96 - "useAuthUser"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 97 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "CompareView.tsx"
Cohesion: 0.39
Nodes (7): CompareView(), name(), Props, Row(), SourceLink(), CompareView, Source

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.17
Nodes (18): normalizeTarget(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, agentCheck() (+10 more)

### Community 102 - "toolbox-test.mjs"
Cohesion: 0.07
Nodes (16): bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+8 more)

### Community 103 - "alternatives/[slug].astro"
Cohesion: 0.06
Nodes (59): Props, PriceLabel(), compareSlug(), comparisonFor(), comparisonsAmong(), rivalGroupOf(), asBilled(), budgetPlans() (+51 more)

### Community 104 - "firebase.ts"
Cohesion: 0.16
Nodes (14): ConfirmEmailNotice(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), config, FirebaseAuthServices (+6 more)

### Community 105 - "SuggestForm.tsx"
Cohesion: 0.33
Nodes (9): blocks(), captchaWidgets(), docsHostOf(), htmlFacts(), named(), shown(), parseAttrs(), plainText() (+1 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 109 - "SignInDialog.tsx"
Cohesion: 0.13
Nodes (21): resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), under18(), TITLES (+13 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.08
Nodes (32): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+24 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.17
Nodes (18): decode(), ECC_LABEL, QrTool(), save(), savePng(), WordCount(), LIMITS, Sized (+10 more)

### Community 112 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 113 - "Dashboard"
Cohesion: 0.25
Nodes (16): Dashboard(), PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind (+8 more)

### Community 115 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "videoJob.ts"
Cohesion: 0.15
Nodes (14): gifenc@^1.0.3, mediabunny@^1.66.8, gifenc, mediabunny, cannot(), ConvertOptions, convertVideo(), extractAudio() (+6 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.12
Nodes (19): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), Props (+11 more)

### Community 121 - "Base.astro"
Cohesion: 0.06
Nodes (35): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+27 more)

### Community 122 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 125 - "env"
Cohesion: 0.25
Nodes (8): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, env

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 128 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 129 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `astro/tsconfigs/strict` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1311 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Rss.Xml` to `Agent Check Worker`, `Agent Check UI and Fixes`, `OG Images`, `Status`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `Discover`, `Tool Explorer`, `PR Body Builder`, `Live Check`, `Site`, `textTools.ts`, `Package`, `alternatives/[slug].astro`, `firebase.ts`, `AiTextTool.tsx`, `SignInDialog.tsx`, `toolbox-test.mjs`, `Dashboard`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.10303030303030303 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Trends Workflow`, `Live Check`, `Plans and Matching`, `Health Decision`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05387861084063616 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `open` to `health-pr.yml`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._