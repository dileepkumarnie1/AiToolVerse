# Graph Report - AiToolVerse  (2026-12-24)

## Corpus Check
- 301 files · ~273,948 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3403 nodes · 7850 edges · 127 communities (118 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dbb0f9e7`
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
- limits.ts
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
- [capability]/index.astro
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- Health PR Workflow
- Category and Capability Pages
- Pipeline Pages
- labels.ts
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
- messageOf
- compare/[slug].astro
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
- SharedPlan.tsx
- Visual
- Visual
- Copy Rules
- Site
- Water
- Auto Merge
- Health Decision
- Dashboard.tsx
- media.ts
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
- mediaJob.ts
- steps
- palette.ts
- release-review.mjs
- imageFiles.ts
- isCurrent
- compare-test.mjs
- lib/types.ts
- health-pr.yml
- index.ts
- ToolExplorer
- offer.ts
- changes/index.astro
- StackPanel.tsx
- discover.yml
- AiTextTool.tsx
- auth.ts
- ToolAvatar
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- publish
- rowProps
- Pricing
- with
- pr-body.mjs
- Encoder
- CompareBuilder.tsx
- firebase.ts
- Header.astro
- reasonsFor
- browserTools.ts
- agent-ready/index.astro
- privacy.astro

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 107 edges
2. `messageOf()` - 67 edges
3. `react` - 54 edges
4. `formatBytes()` - 50 edges
5. `Status()` - 47 edges
6. `Dashboard()` - 35 edges
7. `isCurrent()` - 33 edges
8. `scripts` - 31 edges
9. `CodeBlock()` - 31 edges
10. `DropZone()` - 29 edges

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

## Communities (127 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.05
Nodes (75): ColorPicker(), open(), pick(), ColorInput(), ColorTool(), Copy(), Swatch(), useColor() (+67 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (59): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+51 more)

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

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.06
Nodes (32): capabilities, compareEntry(), comparisonBySlug, comparisons, goals, hasAlternativesPage(), HEADLINE_MATCHUPS, interests (+24 more)

### Community 9 - "limits.ts"
Cohesion: 0.11
Nodes (26): decode(), ECC_LABEL, QrTool(), save(), savePng(), REGEX_TIMEOUT_MS, runRegexJob(), run() (+18 more)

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
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.15
Nodes (30): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+22 more)

### Community 15 - "Search Palette"
Cohesion: 0.10
Nodes (35): rules, CollectionSaveButton(), Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, CollectionField (+27 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.12
Nodes (17): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+9 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.10
Nodes (40): marked, react, Base64Tool(), MarkdownPdf(), preview(), ALIGN, Blocks(), Inline() (+32 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "[capability]/index.astro"
Cohesion: 0.05
Nodes (38): Props, audiencesForCapability(), freeListFor(), prompts, toolsWithCapability(), FreeEntry, Capability, Category (+30 more)

### Community 21 - "Package Scripts"
Cohesion: 0.07
Nodes (34): devDependencies, @anthropic-ai/sdk@^1.23.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, @phosphor-icons/core@^2.1.1, @playwright/test@^1.66.1 (+26 more)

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
Cohesion: 0.12
Nodes (20): categoryById, midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode() (+12 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.10
Nodes (52): FORMATS, Item, Mode, pagesWord(), addFiles(), fail(), run(), POSITIONS (+44 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (43): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+35 more)

### Community 28 - "labels.ts"
Cohesion: 0.06
Nodes (32): action, Props, PriceLabel(), Props, months, Props, Props, tools (+24 more)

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
Nodes (17): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+9 more)

### Community 33 - "Package"
Cohesion: 0.08
Nodes (25): dependencies, astro@^7.5.2, diff@^9.0.0, firebase@^13.5.1, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, jsqr@^1.4.0, marked@^18.4.2 (+17 more)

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

### Community 38 - "WebMCP Tools"
Cohesion: 0.05
Nodes (58): lines(), Mode, TextTools(), done(), run(), Props, pipelinesForCapability(), ctx (+50 more)

### Community 39 - "Save and Progress"
Cohesion: 0.08
Nodes (51): reset(), COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), adoptGuestShortlist(), clearShortlistScope() (+43 more)

### Community 40 - "Discover"
Cohesion: 0.10
Nodes (25): chat, cheap, free, other, plus, stale, tools, Charge (+17 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (31): scripts, build, changes, check, dev, discover, health, logos (+23 more)

### Community 42 - "Assessment"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 43 - "messageOf"
Cohesion: 0.06
Nodes (80): run(), Done, EXT, ImageClean(), run(), ImageEdit(), pick(), run() (+72 more)

### Community 44 - "compare/[slug].astro"
Cohesion: 0.06
Nodes (35): lines, stars, comparisonsWith(), headlineComparisons, trendOf(), shortName(), answer, groupOf (+27 more)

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
Cohesion: 0.09
Nodes (20): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+12 more)

### Community 49 - "Live Check"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, DRY_RUN, SITE, name, permissions (+3 more)

### Community 50 - "Auto Merge"
Cohesion: 0.11
Nodes (26): change(), draft, input(), feedInput(), ChangesDay, countBySource(), describeChange(), describeEvent() (+18 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.33
Nodes (7): cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES, test

### Community 53 - "Health Decision"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, env, if, runs-on, timeout-minutes, GH_REPO (+13 more)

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
Cohesion: 0.05
Nodes (70): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+62 more)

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
Cohesion: 0.07
Nodes (36): profile, BUDGETS, SKILLS, StepId, STEPS, PipelineTile(), BUDGET, capLabel (+28 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.14
Nodes (22): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, decodeWorkflow(), DropReason, encodeWorkflow() (+14 more)

### Community 68 - "Site"
Cohesion: 0.07
Nodes (30): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Audience (+22 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.06
Nodes (48): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+40 more)

### Community 72 - "Dashboard.tsx"
Cohesion: 0.08
Nodes (44): Assessment(), finish(), multi(), toggle(), BUDGET_OPTIONS, capLabel, Dashboard(), change() (+36 more)

### Community 73 - "media.ts"
Cohesion: 0.11
Nodes (31): pdfjs-dist, openPdf(), PageImage, renderPage(), DPI_LABEL, PdfToImage(), choose(), dropPreviews() (+23 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.08
Nodes (33): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+25 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.17
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.11
Nodes (22): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), chargeOf() (+14 more)

### Community 85 - "Base.astro"
Cohesion: 0.07
Nodes (28): year, Props, Props, stepAlternatives(), ACCESS_LABEL, clip(), DESCRIPTION_MAX, fullTitle() (+20 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.09
Nodes (30): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+22 more)

### Community 87 - "Tool"
Cohesion: 0.09
Nodes (35): astro, alternativesFor(), categories, categoryOf(), pipelines, pipelinesUsingTool(), priceCheckFor(), tools (+27 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.11
Nodes (17): MediaMode, VideoMode, GROUP_PHRASE, aiTools, dataModes, devModes, editMode, flows (+9 more)

### Community 90 - "free.astro"
Cohesion: 0.12
Nodes (16): dir, real, taxonomy, today, rows, FREE_LIST_MIN, FreeList, freeList() (+8 more)

### Community 91 - "steps"
Cohesion: 0.12
Nodes (17): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env (+9 more)

### Community 92 - "mediaJob.ts"
Cohesion: 0.13
Nodes (27): gifenc@^1.0.3, mediabunny@^1.66.8, gifenc, mediabunny, addSoundToVideo(), convertAudio(), decodeSound(), formatFor() (+19 more)

### Community 93 - "steps"
Cohesion: 0.11
Nodes (18): CHECKED, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE (+10 more)

### Community 94 - "palette.ts"
Cohesion: 0.09
Nodes (40): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+32 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "imageFiles.ts"
Cohesion: 0.16
Nodes (19): IconTool(), run(), ICON_SIZES, ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts (+11 more)

### Community 97 - "isCurrent"
Cohesion: 0.57
Nodes (6): budgetPlans(), isCurrent(), OWN, perMonth(), StartCost, startCost()

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "lib/types.ts"
Cohesion: 0.13
Nodes (16): Props, rows, Props, Props, audiencesForTool(), SKILL_LABEL, Billing, Choice (+8 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, jobs, open (+11 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "ToolExplorer"
Cohesion: 0.15
Nodes (12): CompareToggle(), Props, SaveToggle(), ToolActions(), readView(), today(), ToolExplorer(), apply() (+4 more)

### Community 103 - "offer.ts"
Cohesion: 0.05
Nodes (51): on, Props, rows, compareSlug(), comparisonFor(), comparisonsAmong(), rivalGroupOf(), asBilled() (+43 more)

### Community 104 - "changes/index.astro"
Cohesion: 0.20
Nodes (9): counts, days, events, KIND_WORDS, names, notes, on, plural() (+1 more)

### Community 105 - "StackPanel.tsx"
Cohesion: 0.13
Nodes (22): ShareButton(), ShareIcon(), asStackTool(), capLabel, CURRENCIES, digits(), label(), load() (+14 more)

### Community 106 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.06
Nodes (65): firebase, AccountButton(), AuthButton(), PersonIcon(), resend(), Mode, PROVIDERS, SignInDialog() (+57 more)

### Community 109 - "ToolAvatar"
Cohesion: 0.36
Nodes (9): CompareView(), name(), Props, Row(), SourceLink(), ToolAvatar(), CompareView, Source (+1 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.08
Nodes (32): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+24 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.06
Nodes (21): jsqr, bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng() (+13 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.11
Nodes (25): CURRENCIES, DIGITS, Load, PageState, Props, reasonFor(), View, BrowserTool (+17 more)

### Community 113 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 115 - "Pricing"
Cohesion: 0.47
Nodes (6): Props, StackTool, FreeCandidate, PriceInput, Offer, Pricing

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.14
Nodes (17): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), Props (+9 more)

### Community 122 - "firebase.ts"
Cohesion: 0.16
Nodes (14): ConfirmEmailNotice(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), config, FirebaseAuthServices (+6 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "browserTools.ts"
Cohesion: 0.36
Nodes (8): names(), ALSO, FILLER, hits(), hitsOne(), matchBrowserTools(), norm(), wordsOf()

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 134 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1429 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `SEO and Share Links` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `limits.ts`, `OG Images`, `Search Palette`, `Package Scripts`, `Category and Capability Pages`, `Package`, `WebMCP Tools`, `Save and Progress`, `messageOf`, `PR Body Builder`, `SharedPlan.tsx`, `Copy Rules`, `Dashboard.tsx`, `media.ts`, `Package`, `imageFiles.ts`, `StackPanel.tsx`, `AiTextTool.tsx`, `auth.ts`, `ToolExplorer.tsx`, `CompareBuilder.tsx`, `firebase.ts`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.04570970328789094 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.054527750730282376 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._