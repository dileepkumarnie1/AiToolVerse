# Graph Report - AiToolVerse  (2026-12-24)

## Corpus Check
- 294 files · ~264,462 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3327 nodes · 7537 edges · 127 communities (117 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a89580fb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utility.ts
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
- SEO and Share Links
- Health Decision Workflow
- lib/types.ts
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- og.ts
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
- stackView.ts
- Package
- Assessment
- messageOf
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
- data.ts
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
- [audience].astro
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- Package
- answer-test.mjs
- costs-test.mjs
- Base.astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- toolbox/[slug].astro
- free.astro
- steps
- videoJob.ts
- steps
- palette.ts
- release-review.mjs
- limits.ts
- isCurrent
- compare-test.mjs
- plan-test.mjs
- health-pr.yml
- index.ts
- compareUrl.ts
- offer.ts
- ui.ts
- StackPanel.tsx
- discover.yml
- AiTextTool.tsx
- auth.ts
- decide
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- rowProps
- with
- pr-body.mjs
- @playwright/test
- Encoder
- CompareBuilder.tsx
- SuggestForm.tsx
- Header.astro
- reasonsFor
- browserTools.ts
- agent-ready/index.astro
- overrides
- privacy.astro

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 93 edges
2. `messageOf()` - 60 edges
3. `react` - 51 edges
4. `Status()` - 41 edges
5. `formatBytes()` - 39 edges
6. `Dashboard()` - 35 edges
7. `isCurrent()` - 33 edges
8. `scripts` - 31 edges
9. `CodeBlock()` - 31 edges
10. `createShortlistStore()` - 29 edges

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

## Communities (127 total, 10 thin omitted)

### Community 0 - "utility.ts"
Cohesion: 0.04
Nodes (77): jsqr, ColorPicker(), open(), pick(), ColorInput(), ColorTool(), Copy(), Swatch() (+69 more)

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
Nodes (32): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+24 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.05
Nodes (44): capabilities, compareEntry(), compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong(), goals (+36 more)

### Community 9 - "Tool Pages"
Cohesion: 0.12
Nodes (30): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, TextTools(), done(), run(), ToolboxErrorCode (+22 more)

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
Cohesion: 0.09
Nodes (41): rules, CollectionSaveButton(), Props, Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS (+33 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.12
Nodes (17): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+9 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.09
Nodes (42): marked, react, LoremTool(), UNITS, MarkdownPdf(), preview(), ALIGN, Blocks() (+34 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "lib/types.ts"
Cohesion: 0.04
Nodes (55): Props, rows, Props, Props, Props, Props, ToolTile(), audiencesForCapability() (+47 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.23.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+21 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (17): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+9 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "og.ts"
Cohesion: 0.12
Nodes (25): astro, toolsWithCapability(), headlineOf(), midSentence(), clip(), FONTS, h(), logoCache (+17 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.08
Nodes (64): ImagesToPdf(), run(), Item, PAPERS, FORMATS, Item, Mode, pagesWord() (+56 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "pages/index.astro"
Cohesion: 0.06
Nodes (25): lines, stars, action, Props, months, Props, weeklyIssues, WeeklyIssue (+17 more)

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
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+3 more)

### Community 33 - "Package"
Cohesion: 0.09
Nodes (23): dependencies, astro@^7.5.2, diff@^9.0.0, firebase@^13.5.1, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, jsqr@^1.4.0, marked@^18.4.2 (+15 more)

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
Cohesion: 0.07
Nodes (30): Props, MARKDOWN_MAX_CHARS, WORDS_PER_MINUTE, MAX_EDITS, MAX_MATCHES, MAX_PATTERN, LOREM_MAX, SLUG_MAX_LINES (+22 more)

### Community 39 - "Save and Progress"
Cohesion: 0.11
Nodes (43): isPreviousSiteDoc(), isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), applyPatch(), cachedUserData(), Change, changeAccount() (+35 more)

### Community 40 - "stackView.ts"
Cohesion: 0.11
Nodes (21): chat, cheap, free, other, plus, stale, tools, Charge (+13 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (31): scripts, build, changes, check, dev, discover, health, logos (+23 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "messageOf"
Cohesion: 0.07
Nodes (51): Base64Tool(), run(), IconTool(), run(), Done, EXT, ImageClean(), run() (+43 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.10
Nodes (19): ACCESS_LABEL, LABEL, ORDER, PrivacyRow, privacyRows(), VALUE, Tool, alternatives (+11 more)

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

### Community 57 - "data.ts"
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

### Community 64 - "Live Check"
Cohesion: 0.05
Nodes (56): BUDGETS, SKILLS, StepId, STEPS, BUDGET_OPTIONS, capLabel, Dashboard(), change() (+48 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.14
Nodes (21): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, decodeWorkflow(), DropReason, encodeWorkflow() (+13 more)

### Community 68 - "[audience].astro"
Cohesion: 0.06
Nodes (35): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+27 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.05
Nodes (49): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+41 more)

### Community 72 - "Package"
Cohesion: 0.15
Nodes (24): Assessment(), finish(), multi(), toggle(), AccountButton(), AuthButton(), PersonIcon(), PipelineProgress() (+16 more)

### Community 73 - "Visual"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.07
Nodes (40): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+32 more)

### Community 76 - "answer-test.mjs"
Cohesion: 0.16
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.10
Nodes (23): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), Constraints (+15 more)

### Community 85 - "Base.astro"
Cohesion: 0.06
Nodes (35): year, Props, Props, comparisonsWith(), headlineComparisons, stepAlternatives(), BRAND_SUFFIX, clip() (+27 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.11
Nodes (22): Cell, CompareModel, Evidence, Reason, Row, ACCESS_SHORT, CellView, cellView() (+14 more)

### Community 87 - "Tool"
Cohesion: 0.11
Nodes (31): alternativesFor(), categories, categoryOf(), pipelines, pipelinesUsingTool(), priceCheckFor(), tools, toolsInCategory() (+23 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.12
Nodes (15): VideoMode, GROUP_PHRASE, relatedPipelines(), aiTools, dataModes, devModes, editMode, flows (+7 more)

### Community 90 - "free.astro"
Cohesion: 0.08
Nodes (33): dir, real, taxonomy, today, Props, rows, freeListFor(), FREE_LIST_MIN (+25 more)

### Community 91 - "steps"
Cohesion: 0.08
Nodes (25): ACTIONABLE, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+17 more)

### Community 92 - "videoJob.ts"
Cohesion: 0.15
Nodes (14): gifenc@^1.0.3, mediabunny@^1.66.8, gifenc, mediabunny, cannot(), ConvertOptions, convertVideo(), extractAudio() (+6 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (29): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+21 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "limits.ts"
Cohesion: 0.19
Nodes (19): probe(), ACTION, VideoTool(), choose(), reset(), run(), canEncodeHere(), checkDuration() (+11 more)

### Community 97 - "isCurrent"
Cohesion: 0.36
Nodes (8): chargeOf(), CurrencyTotal, totals(), OWN, perMonth(), startCost(), WorkflowCost, workflowCost()

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "plan-test.mjs"
Cohesion: 0.27
Nodes (6): profile, capLabel, SharedStack(), STACK_SHARE_MAX, stackFromSearch(), stackPath()

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "compareUrl.ts"
Cohesion: 0.25
Nodes (7): MAX_TOOLS, RowKey, RowStatus, CompareAddress, MAX_PRIORITIES, PRIORITY_KEYS, RowView

### Community 103 - "offer.ts"
Cohesion: 0.06
Nodes (48): on, Props, rows, PriceLabel(), rivalGroupOf(), asBilled(), facetsOf(), formatPrice() (+40 more)

### Community 104 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 105 - "StackPanel.tsx"
Cohesion: 0.14
Nodes (19): asStackTool(), capLabel, CURRENCIES, digits(), label(), load(), Loaded, shortDate() (+11 more)

### Community 106 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.06
Nodes (68): firebase, Mode, PROVIDERS, SignInDialog(), finish(), run(), submitEmail(), under18() (+60 more)

### Community 109 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 110 - "catalog-test.mjs"
Cohesion: 0.07
Nodes (33): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+25 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.06
Nodes (33): pdf-lib, bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg() (+25 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.09
Nodes (29): CURRENCIES, DIGITS, Load, PageState, readView(), today(), ToolExplorer(), apply() (+21 more)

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
Cohesion: 0.11
Nodes (26): CompareView(), name(), Props, Row(), SourceLink(), Catalog, CompareBuilder(), leftOut() (+18 more)

### Community 122 - "SuggestForm.tsx"
Cohesion: 0.33
Nodes (8): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), signInErrorMessage()

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 134 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1415 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `SEO and Share Links` to `utility.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `Tool Pages`, `OG Images`, `Search Palette`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `messageOf`, `data.ts`, `Live Check`, `Copy Rules`, `Package`, `Package`, `limits.ts`, `plan-test.mjs`, `StackPanel.tsx`, `AiTextTool.tsx`, `auth.ts`, `toolbox-test.mjs`, `ToolExplorer.tsx`, `CompareBuilder.tsx`, `SuggestForm.tsx`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `utility.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.043922369765066395 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.066) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._