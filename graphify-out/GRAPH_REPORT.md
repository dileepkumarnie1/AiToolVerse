# Graph Report - AiToolVerse  (2027-01-01)

## Corpus Check
- 335 files · ~319,247 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3797 nodes · 8870 edges · 151 communities (136 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 88 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b4b4b893`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- utility.ts
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- steps
- Base Layout and Weekly
- Trends and Weekly Scripts
- catalog.ts
- media.ts
- toolbox-test.mjs
- trends.yml
- steps
- Tool Discovery Research
- Health Workflow
- OG Images
- Search Palette
- Agent Markdown and llms.txt
- Discover Workflow
- SEO and Share Links
- Health Decision Workflow
- catalog.ts
- Package Scripts
- Discovery Data Edits
- Matching and User Data
- Auto Merge Workflow
- og.ts
- toolbox-test.mjs
- Pipeline Pages
- codeMinify.ts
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
- price-test.mjs
- Package
- with
- scene.ts
- Catalog Migration
- Removed Tools and Weekly Body
- Dependabot
- Link Checks
- Health Pr
- Live Check
- Auto Merge
- Visual Summary
- Visual and Smoke Tests
- notify-review.sh script
- Live Check
- Live Check
- Live Check Summary
- PR Body Builder
- Visual
- Visual
- Tsconfig
- Live Pages
- Live Check
- steps
- Live Check
- Visual
- Visual
- health.yml
- SuggestForm.tsx
- Water
- lib/types.ts
- Health Decision
- PipelineProgress.tsx
- DropZone
- Visual
- Package
- createVerse
- offer.ts
- tools/[slug].astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- textTools.ts
- free.astro
- steps
- StackPanel.tsx
- steps
- palette.ts
- release-review.mjs
- formatBytes
- reasonsFor
- compare-test.mjs
- MediaTool.tsx
- health-pr.yml
- index.ts
- ToolExplorer.tsx
- alternatives/[slug].astro
- answer-test.mjs
- toolbox/[slug].astro
- discover.yml
- AiTextTool.tsx
- ColorTool.tsx
- fact-changes.mjs
- catalog-test.mjs
- home.ts
- searchView.ts
- Verse
- searchState.ts
- engine.ts
- with
- pr-body.mjs
- [capability]/index.astro
- Encoder
- CompareBuilder.tsx
- RandomTool.tsx
- steps
- Header.astro
- xml.ts
- with
- ui.ts
- browserTools.ts
- cron.ts
- search.ts
- with
- Verse
- agent-ready/index.astro
- decide
- playDemo
- health-decision.yml
- ToolTile.tsx
- turndown
- @playwright/test
- steps
- gfm
- strikethrough
- tables
- taskListItems
- overrides
- auth.ts
- env
- rowProps
- open
- env

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 138 edges
2. `messageOf()` - 85 edges
3. `Status()` - 63 edges
4. `react` - 63 edges
5. `formatBytes()` - 52 edges
6. `CodeBlock()` - 46 edges
7. `Dashboard()` - 35 edges
8. `isCurrent()` - 33 edges
9. `Phase` - 32 edges
10. `TextInput()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `inRange()` --calls--> `wordCount()`  [EXTRACTED]
  scripts/answer-test.mjs → src/lib/answer.ts
- `GET()` --calls--> `problemType()`  [EXTRACTED]
  src/pages/llms.txt.ts → worker/errors.ts

## Import Cycles
- None detected.

## Communities (151 total, 15 thin omitted)

### Community 0 - "utility.ts"
Cohesion: 0.09
Nodes (30): PasswordTool(), make(), SETS, AMBIGUOUS, bad(), channel(), checkPassword(), clamp() (+22 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (61): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+53 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.09
Nodes (43): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+35 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "steps"
Cohesion: 0.11
Nodes (18): env, if, runs-on, steps, timeout-minutes, GH_REPO, GH_TOKEN, PR (+10 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.09
Nodes (32): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+24 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "catalog.ts"
Cohesion: 0.03
Nodes (73): year, capabilities, categories, compareEntry(), comparisonBySlug, comparisons, comparisonsWith(), goals (+65 more)

### Community 8 - "media.ts"
Cohesion: 0.11
Nodes (25): pdfjs-dist, openPdf(), PageImage, renderPage(), DPI_LABEL, PdfToImage(), dropPreviews(), reset() (+17 more)

### Community 9 - "toolbox-test.mjs"
Cohesion: 0.04
Nodes (54): jsqr, bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg() (+46 more)

### Community 10 - "trends.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, jobs, refresh, name, on, schedule (+7 more)

### Community 11 - "steps"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.09
Nodes (36): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+28 more)

### Community 13 - "Health Workflow"
Cohesion: 0.12
Nodes (16): steps, ATTENTION, HEALTH_FLAGGED_FILE, HEALTH_REPORT_FILE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+8 more)

### Community 14 - "OG Images"
Cohesion: 0.10
Nodes (41): BaseTool(), bases(), run(), show(), NAMED, DevTool(), fail(), hashFile() (+33 more)

### Community 15 - "Search Palette"
Cohesion: 0.08
Nodes (45): rules, Props, ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, COLLECTION_WRITES, CollectionField, CollectionOutcome (+37 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.21
Nodes (18): marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool(), run() (+10 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "catalog.ts"
Cohesion: 0.06
Nodes (37): capability, pieces, Props, tools, Props, tools, Audience, IndiaData (+29 more)

### Community 21 - "Package Scripts"
Cohesion: 0.07
Nodes (37): devDependencies, @anthropic-ai/sdk@^1.25.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/zalando-sans@^5.3.1, @fontsource/zalando-sans-semiexpanded@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+29 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (23): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+15 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (17): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+9 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "og.ts"
Cohesion: 0.13
Nodes (21): midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode(), monogram() (+13 more)

### Community 26 - "toolbox-test.mjs"
Cohesion: 0.08
Nodes (60): run(), encodeJpeg(), LEVELS, FORMATS, Item, Mode, pagesWord(), addFiles() (+52 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (43): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+35 more)

### Community 28 - "codeMinify.ts"
Cohesion: 0.18
Nodes (14): csso@^5.0.5, terser@^5.51.4, csso, terser, css(), html(), isModule(), js() (+6 more)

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
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.11, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+3 more)

### Community 33 - "Package"
Cohesion: 0.06
Nodes (35): dependencies, astro@^7.5.3, cronstrue@^3.71.0, diff@^10.0.1, firebase@^13.5.1, @fontsource-variable/zalando-sans@^6.0.2, @fontsource-variable/zalando-sans-semiexpanded@^6.0.2, gifenc@^1.0.3 (+27 more)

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
Cohesion: 0.07
Nodes (38): Props, Props, p, Props, rows, pipelinesForCapability(), WORDS_PER_MINUTE, MAX_EDITS (+30 more)

### Community 39 - "Save and Progress"
Cohesion: 0.11
Nodes (43): edit(), isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), applyPatch(), cachedUserData(), Change, changeAccount() (+35 more)

### Community 40 - "price-test.mjs"
Cohesion: 0.13
Nodes (12): isPriceReason(), notCheckedText(), PRICE_REASONS, PriceCheck, PriceReason, REASON_SHORT, CATALOG_LABEL, LABEL (+4 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (32): scripts, build, changes, check, dev, discover, health, logos (+24 more)

### Community 42 - "with"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 43 - "scene.ts"
Cohesion: 0.06
Nodes (52): CATS, clear, dist, pending, TOOLS, DAY, NIGHT, rgb() (+44 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.06
Nodes (79): Age(), attempt(), DateCalc(), whole(), DateDifference(), DateField(), ErrorLine(), EverydayMode (+71 more)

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
Nodes (18): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+10 more)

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
Cohesion: 0.19
Nodes (11): pdf-lib@^1.17.1, pdf-lib, sceneTest, SOFTWARE_GL, cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages() (+3 more)

### Community 53 - "notify-review.sh script"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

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

### Community 63 - "steps"
Cohesion: 0.29
Nodes (7): steps, continue-on-error, id, if, name, run, uses

### Community 64 - "Live Check"
Cohesion: 0.07
Nodes (49): BUDGETS, SKILLS, StepId, STEPS, BUDGET_OPTIONS, capLabel, Dashboard(), change() (+41 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "health.yml"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

### Community 68 - "SuggestForm.tsx"
Cohesion: 0.36
Nodes (6): ConfirmEmailNotice(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation()

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "lib/types.ts"
Cohesion: 0.08
Nodes (24): action, Props, Props, Props, rows, months, Props, audiencesForTool() (+16 more)

### Community 71 - "Health Decision"
Cohesion: 0.05
Nodes (49): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+41 more)

### Community 72 - "PipelineProgress.tsx"
Cohesion: 0.14
Nodes (25): Assessment(), finish(), multi(), toggle(), AccountButton(), AuthButton(), PersonIcon(), PipelineProgress() (+17 more)

### Community 73 - "DropZone"
Cohesion: 0.15
Nodes (21): ImagesToPdf(), Item, PAPERS, MediaTool(), PdfCompress(), PdfTool(), canRecord(), ScreenRecorder() (+13 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.06
Nodes (41): ANCHORS, EXT, ImageEdit(), pick(), run(), Mode, RATIOS, TYPES (+33 more)

### Community 76 - "createVerse"
Cohesion: 0.17
Nodes (21): createVerse(), bindChart(), bindPlanet(), end(), draw(), fail(), frame(), layoutChart() (+13 more)

### Community 84 - "offer.ts"
Cohesion: 0.05
Nodes (81): alts, pipeline, tools, wtools, Props, FlowTool, PipelineWorkflow(), shareUrl() (+73 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.05
Nodes (32): Props, Props, stepAlternatives(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription() (+24 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.09
Nodes (28): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+20 more)

### Community 87 - "Tool"
Cohesion: 0.08
Nodes (40): astro, on, Props, rows, alternativesFor(), categoryOf(), priceCheckFor(), tools (+32 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.14
Nodes (27): lines(), Mode, TextTools(), done(), run(), ctx, Job, cap() (+19 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (27): dir, real, taxonomy, today, Props, rows, freeListFor(), FREE_LIST_MIN (+19 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "StackPanel.tsx"
Cohesion: 0.09
Nodes (35): chat, cheap, free, other, plus, stale, tools, asStackTool() (+27 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (30): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+22 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "formatBytes"
Cohesion: 0.06
Nodes (67): Base64Tool(), run(), Done, EXT, ImageClean(), run(), addFiles(), head() (+59 more)

### Community 97 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "MediaTool.tsx"
Cohesion: 0.12
Nodes (29): mediabunny@^1.66.8, mediabunny, addSoundToVideo(), convertAudio(), decodeSound(), formatFor(), MergeOptions, mergeVideos() (+21 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "ToolExplorer.tsx"
Cohesion: 0.11
Nodes (22): Props, CURRENCIES, DIGITS, Load, PageState, Props, readView(), today() (+14 more)

### Community 103 - "alternatives/[slug].astro"
Cohesion: 0.11
Nodes (17): rivalGroupOf(), formatPrice(), minorDigits(), capOptions, group, lastChecked, name, on (+9 more)

### Community 104 - "answer-test.mjs"
Cohesion: 0.20
Nodes (14): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+6 more)

### Community 105 - "toolbox/[slug].astro"
Cohesion: 0.05
Nodes (77): react, CodeTool(), run(), EXT, open(), ConfigTool(), run(), CronTool() (+69 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "ColorTool.tsx"
Cohesion: 0.15
Nodes (18): ColorPicker(), pick(), ColorInput(), ColorTool(), Copy(), Swatch(), useColor(), alpha() (+10 more)

### Community 109 - "fact-changes.mjs"
Cohesion: 0.15
Nodes (16): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+8 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.11
Nodes (21): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+13 more)

### Community 111 - "home.ts"
Cohesion: 0.09
Nodes (22): ToolHit, ToolSearch, canvas, carryChoices(), context, form, input, leaveFor() (+14 more)

### Community 112 - "searchView.ts"
Cohesion: 0.15
Nodes (16): reasonFor(), Constraints, Check, Constraint, Filters, ParsedQuery, Chip, constraintLabel() (+8 more)

### Community 113 - "Verse"
Cohesion: 0.23
Nodes (8): el(), rememberPlain(), sceneOff(), seat(), seatTiles(), show(), startScene(), wireScene()

### Community 114 - "searchState.ts"
Cohesion: 0.19
Nodes (13): ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), minorDigits(), parseFilters(), parseUnder() (+5 more)

### Community 115 - "engine.ts"
Cohesion: 0.25
Nodes (6): HALF, Ring, Slot, Stage, tileGeometry(), VerseData

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 118 - "[capability]/index.astro"
Cohesion: 0.05
Nodes (48): CompareView(), name(), Props, Row(), SourceLink(), PipelineTile(), Props, picked (+40 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.13
Nodes (19): CollectionSaveButton(), Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug() (+11 more)

### Community 121 - "RandomTool.tsx"
Cohesion: 0.20
Nodes (17): Mode, RandomTool(), go(), whole(), between(), LIST_MAX, listItems(), makeLorem() (+9 more)

### Community 122 - "steps"
Cohesion: 0.18
Nodes (11): NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env, id, if (+3 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 126 - "ui.ts"
Cohesion: 0.22
Nodes (8): SEARCH_PARAMS, THEME_COLORS, THEME_KEY, THEME_SCRIPT, VERSE_PLAIN_KEY, isMac, openSearch(), reduceMotion

### Community 127 - "browserTools.ts"
Cohesion: 0.36
Nodes (8): names(), ALSO, FILLER, hits(), hitsOne(), matchBrowserTools(), norm(), wordsOf()

### Community 128 - "cron.ts"
Cohesion: 0.21
Nodes (11): run(), CRON_FIELDS, CronField, CronSchedule, dayMatches(), describeCron(), MACROS, nextCronRuns() (+3 more)

### Community 129 - "search.ts"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 130 - "with"
Cohesion: 0.29
Nodes (7): with, cache, name, node-version, path, persist-credentials, retention-days

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 134 - "playDemo"
Cohesion: 0.47
Nodes (5): playDemo(), stop(), yieldNow(), run(), searchTools()

### Community 136 - "health-decision.yml"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 137 - "ToolTile.tsx"
Cohesion: 0.14
Nodes (15): profile, capLabel, SharedStack(), Props, CompareToggle(), Props, SaveToggle(), ToolActions() (+7 more)

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

### Community 140 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 145 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 146 - "auth.ts"
Cohesion: 0.06
Nodes (68): firebase, resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), submitEmail() (+60 more)

### Community 147 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 149 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 151 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `gfm`, `strikethrough`, `tables`, `taskListItems` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1545 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `toolbox/[slug].astro` to `utility.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `media.ts`, `ToolTile.tsx`, `toolbox-test.mjs`, `OG Images`, `Search Palette`, `auth.ts`, `SEO and Share Links`, `Package Scripts`, `toolbox-test.mjs`, `Package`, `Save and Progress`, `Catalog Migration`, `PR Body Builder`, `Live Check`, `SuggestForm.tsx`, `PipelineProgress.tsx`, `DropZone`, `Package`, `offer.ts`, `textTools.ts`, `StackPanel.tsx`, `formatBytes`, `MediaTool.tsx`, `ToolExplorer.tsx`, `AiTextTool.tsx`, `ColorTool.tsx`, `CompareBuilder.tsx`, `RandomTool.tsx`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `gfm`, `strikethrough` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `utility.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0855614973262032 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `notify-review.sh script` to `health.yml`, `health-pr.yml`, `health-decision.yml`, `discover.yml`, `steps`, `trends.yml`, `with`, `Live Check`, `Auto Merge Workflow`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `health-decision.yml` to `decide`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._