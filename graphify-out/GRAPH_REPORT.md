# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 286 files · ~254,826 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3227 nodes · 7236 edges · 134 communities (124 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d4c6f72f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- cards.ts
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
- messageOf
- Health Decision Workflow
- Plans and Matching
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- og.ts
- Category and Capability Pages
- Pipeline Pages
- Base.astro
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
- stack-test.mjs
- Package
- Assessment
- imageFiles.ts
- tools/[slug].astro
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
- lib/types.ts
- Visual
- Visual
- Copy Rules
- Site
- Water
- Auto Merge
- server.ts
- Package
- Visual
- Visual
- Package
- ImagesToPdf.tsx
- costs-test.mjs
- compare/[slug].astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- toolbox/[slug].astro
- free.astro
- steps
- alternatives/[slug].astro
- steps
- palette.ts
- release-review.mjs
- limits.ts
- isCurrent
- compare-test.mjs
- stackView.ts
- health-pr.yml
- index.ts
- jsonDiff
- offer.ts
- pages/index.astro
- StackPanel.tsx
- discover.yml
- AiTextTool.tsx
- auth.ts
- steps
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- pipelines/[slug].astro
- rowProps
- CollectionSaveButton.tsx
- with
- pr-body.mjs
- @playwright/test
- Encoder
- CompareBuilder.tsx
- decide
- SuggestForm.tsx
- Header.astro
- open
- budgetPlans
- reasonsFor
- browserTools.ts
- ShareButton
- agent-ready/index.astro
- overrides
- privacy.astro
- parse

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 81 edges
2. `messageOf()` - 46 edges
3. `react` - 44 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `Dashboard()` - 35 edges
7. `isCurrent()` - 33 edges
8. `scripts` - 31 edges
9. `createShortlistStore()` - 29 edges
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

## Communities (134 total, 10 thin omitted)

### Community 0 - "cards.ts"
Cohesion: 0.14
Nodes (19): COLLECTIONS_DROPPED, config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured, onDemand(), PopupHelper, recaptchaSiteKey (+11 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.06
Nodes (50): browser(), denied, CompareTray(), empty, Lite, store, COMPARE_ACK, COMPARE_FULL (+42 more)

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
Cohesion: 0.10
Nodes (26): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), CompareOptions, compareTools() (+18 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.03
Nodes (69): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Audience (+61 more)

### Community 9 - "Tool Pages"
Cohesion: 0.14
Nodes (27): lines(), Mode, TextTools(), done(), run(), ctx, Job, cap() (+19 more)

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
Nodes (36): rules, ACCOUNT_FIELDS, COLLECTION_FIELDS, COLLECTION_WRITES, CollectionResult, compareKey(), decodeCompare(), decodeWorkflow() (+28 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "messageOf"
Cohesion: 0.10
Nodes (40): marked, react, Base64Tool(), IconTool(), run(), MarkdownPdf(), preview(), ALIGN (+32 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.07
Nodes (34): audiencesForCapability(), categoryById, toolsWithCapability(), midSentence(), pngResponse(), renderOg(), Capability, Comparison (+26 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (31): devDependencies, @anthropic-ai/sdk@^1.23.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1 (+23 more)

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
Cohesion: 0.21
Nodes (10): clip(), FONTS, h(), logoCache, logoData(), logoNode(), monogram(), Node (+2 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.08
Nodes (57): run(), encodeJpeg(), LEVELS, run(), FORMATS, Item, Mode, run() (+49 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (45): intentOf(), keys(), ALT_PATTERNS, Bare, Check, checkConstraint(), combineConstraints(), compact() (+37 more)

### Community 28 - "Base.astro"
Cohesion: 0.05
Nodes (35): action, Props, PriceLabel(), capLabel, SharedStack(), Props, ToolTile(), months (+27 more)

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
Nodes (26): dependencies, astro@^7.5.2, diff@^9.0.0, firebase@^13.5.1, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, gifenc@^1.0.3, marked@^18.4.2 (+18 more)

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
Nodes (31): Props, pipelinesForCapability(), MAX_ROWS, MARKDOWN_MAX_CHARS, WORDS_PER_MINUTE, MAX_EDITS, MAX_MATCHES, MAX_PATTERN (+23 more)

### Community 39 - "Save and Progress"
Cohesion: 0.11
Nodes (41): reset(), Collections, isPreviousSiteDoc(), isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), applyPatch(), Change (+33 more)

### Community 40 - "stack-test.mjs"
Cohesion: 0.17
Nodes (8): chat, cheap, free, other, plus, stale, tools, listNames()

### Community 41 - "Package"
Cohesion: 0.06
Nodes (31): scripts, build, changes, check, dev, discover, health, logos (+23 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "imageFiles.ts"
Cohesion: 0.11
Nodes (31): run(), Done, EXT, ImageClean(), run(), addFiles(), outName(), readBytes() (+23 more)

### Community 44 - "tools/[slug].astro"
Cohesion: 0.09
Nodes (22): Props, rows, audiencesForTool(), ACCESS_LABEL, LABEL, ORDER, PrivacyRow, privacyRows() (+14 more)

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
Nodes (21): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+13 more)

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
Cohesion: 0.11
Nodes (30): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+22 more)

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

### Community 64 - "lib/types.ts"
Cohesion: 0.06
Nodes (57): finish(), BUDGETS, SKILLS, StepId, STEPS, BUDGET_OPTIONS, capLabel, RemovedNote (+49 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.15
Nodes (20): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, decodeWorkflow(), DropReason, encodeWorkflow() (+12 more)

### Community 68 - "Site"
Cohesion: 0.14
Nodes (18): Indent, JsonTool(), check(), show(), KIND, checkJson(), formatJson(), isError() (+10 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "server.ts"
Cohesion: 0.05
Nodes (46): baseHeaders(), connector, CORS, Env, handle(), Id, INSTRUCTIONS, Json (+38 more)

### Community 72 - "Package"
Cohesion: 0.12
Nodes (27): Assessment(), multi(), toggle(), Dashboard(), change(), changeAnswer(), removeButton(), previousVisit() (+19 more)

### Community 73 - "Visual"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.07
Nodes (39): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+31 more)

### Community 76 - "ImagesToPdf.tsx"
Cohesion: 0.13
Nodes (20): ImageEdit(), pick(), run(), ImagesToPdf(), Item, PAPERS, PdfCompress(), pagesWord() (+12 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.10
Nodes (24): alts, pipeline, tools, wtools, addMonths(), Alternative, Constraints, daysIn() (+16 more)

### Community 85 - "compare/[slug].astro"
Cohesion: 0.08
Nodes (33): CompareView(), name(), Props, Row(), SourceLink(), label(), PathCard(), ToolChip() (+25 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (27): CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView, cellView() (+19 more)

### Community 87 - "Tool"
Cohesion: 0.10
Nodes (33): astro, year, alternativesFor(), capabilities, categories, categoryOf(), pipelines, pipelinesUsingTool() (+25 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.12
Nodes (14): VideoMode, GROUP_PHRASE, aiTools, dataModes, devModes, editMode, flows, hub (+6 more)

### Community 90 - "free.astro"
Cohesion: 0.05
Nodes (49): dir, inRange(), label, real, taxonomy, dir, real, taxonomy (+41 more)

### Community 91 - "steps"
Cohesion: 0.12
Nodes (17): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env (+9 more)

### Community 92 - "alternatives/[slug].astro"
Cohesion: 0.11
Nodes (18): CompareToggle(), Props, SaveToggle(), ToolActions(), rivalGroupOf(), capOptions, group, lastChecked (+10 more)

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
Cohesion: 0.11
Nodes (30): cannot(), ConvertOptions, convertVideo(), extractAudio(), probe(), run(), stopped(), VideoFormat (+22 more)

### Community 97 - "isCurrent"
Cohesion: 0.25
Nodes (13): chargeFor(), chargeOf(), CurrencyTotal, totals(), isCurrent(), choosablePlans(), stackLine(), summarize() (+5 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "stackView.ts"
Cohesion: 0.23
Nodes (11): Cell, Charge, saving(), Totals, LowerStart, CheaperOption, Missing, Renewal (+3 more)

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
Cohesion: 0.09
Nodes (33): on, Props, rows, asBilled(), facetsOf(), formatPrice(), minorDigits(), monthly() (+25 more)

### Community 104 - "pages/index.astro"
Cohesion: 0.15
Nodes (13): lines, stars, bothLogos(), EXAMPLES, featuredPipelines, GOAL_ICON, GOAL_NAME, GOAL_PICKS (+5 more)

### Community 105 - "StackPanel.tsx"
Cohesion: 0.10
Nodes (24): profile, asStackTool(), capLabel, CURRENCIES, digits(), label(), load(), Loaded (+16 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.07
Nodes (66): firebase, AccountButton(), AuthButton(), PersonIcon(), resend(), Mode, PROVIDERS, SignInDialog() (+58 more)

### Community 109 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.07
Nodes (33): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+25 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (44): pdf-lib, bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg() (+36 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.10
Nodes (26): Props, CURRENCIES, DIGITS, Load, PageState, readView(), today(), ToolExplorer() (+18 more)

### Community 113 - "pipelines/[slug].astro"
Cohesion: 0.22
Nodes (7): Props, stepAlternatives(), alternatives, flowTools, { pipeline }, steps, titles

### Community 115 - "CollectionSaveButton.tsx"
Cohesion: 0.24
Nodes (11): CollectionSaveButton(), Props, Props, StackToolButton(), CAPS, CollectionField, CollectionOutcome, saveMessage() (+3 more)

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
Nodes (16): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), MAX_TOOLS (+8 more)

### Community 121 - "decide"
Cohesion: 0.22
Nodes (9): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, jobs (+1 more)

### Community 122 - "SuggestForm.tsx"
Cohesion: 0.42
Nodes (6): ConfirmEmailNotice(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation()

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 125 - "budgetPlans"
Cohesion: 0.48
Nodes (7): commonBasis(), costCells(), lowestOn(), amount(), yearlyTotal(), budgetPlans(), StartCost

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 128 - "ShareButton"
Cohesion: 0.53
Nodes (4): ShareButton(), ShareIcon(), shareLink(), ShareResult

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 134 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

### Community 136 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1395 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `messageOf` to `ShareButton`, `Agent Check Worker`, `Agent Check UI and Fixes`, `Tool Pages`, `OG Images`, `Package Scripts`, `Category and Capability Pages`, `Base.astro`, `Package`, `Save and Progress`, `imageFiles.ts`, `PR Body Builder`, `lib/types.ts`, `Copy Rules`, `Site`, `Package`, `Package`, `ImagesToPdf.tsx`, `limits.ts`, `StackPanel.tsx`, `AiTextTool.tsx`, `auth.ts`, `toolbox-test.mjs`, `ToolExplorer.tsx`, `CollectionSaveButton.tsx`, `CompareBuilder.tsx`, `SuggestForm.tsx`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `cards.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.06351236146632566 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `steps` to `discover.yml`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._