# Graph Report - AiToolVerse  (2026-12-26)

## Corpus Check
- 320 files · ~292,691 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3621 nodes · 8480 edges · 149 communities (135 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 83 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d31e502c`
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
- Plans and Matching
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
- Discover
- Package
- Assessment
- formatBytes
- everyday.ts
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
- toolbox/[slug].astro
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
- textTools.ts
- free.astro
- steps
- mediaJob.ts
- steps
- palette.ts
- release-review.mjs
- imageFiles.ts
- messageOf
- compare-test.mjs
- media.ts
- health-pr.yml
- index.ts
- ToolExplorer
- offer.ts
- json.ts
- codeMinify.ts
- discover.yml
- AiTextTool.tsx
- auth.ts
- Dashboard.tsx
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- [group]/index.astro
- rowProps
- PasswordTool.tsx
- with
- pr-body.mjs
- Base.astro
- Encoder
- CompareBuilder.tsx
- RandomTool.tsx
- firebase.ts
- Header.astro
- xml.ts
- config.ts
- reasonsFor
- browserTools.ts
- cron.ts
- search.ts
- workflowView.ts
- compare/[slug].astro
- agent-ready/index.astro
- steps
- open
- ScreenRecorder.tsx
- decide
- turndown
- @playwright/test
- overrides
- gfm
- strikethrough
- tables
- taskListItems
- ShareButton
- makeLorem
- BaseTool
- privacy.astro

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
- `decode()` --calls--> `qrPixels()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/qr.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `rejects()` --calls--> `isToolboxError()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/errors.ts
- `throwsCode()` --calls--> `isToolboxError()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/toolbox/errors.ts

## Import Cycles
- None detected.

## Communities (149 total, 14 thin omitted)

### Community 0 - "utility.ts"
Cohesion: 0.08
Nodes (25): AMBIGUOUS, bad(), channel(), clamp(), hex2(), Hsl, hslToRgb(), LOREM_WORDS (+17 more)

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
Nodes (31): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+23 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.04
Nodes (57): lines, stars, compareEntry(), compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong() (+49 more)

### Community 9 - "Tool Pages"
Cohesion: 0.10
Nodes (26): ECC_LABEL, QrTool(), save(), savePng(), WordCount(), DROP, LIMITS, Sized (+18 more)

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
Cohesion: 0.13
Nodes (34): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+26 more)

### Community 15 - "Search Palette"
Cohesion: 0.10
Nodes (38): rules, CollectionSaveButton(), Props, Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS (+30 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.27
Nodes (13): preview(), Inline(), run(), block(), decodeEntities(), ENTITY, esc(), inline() (+5 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.06
Nodes (35): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+27 more)

### Community 21 - "Package Scripts"
Cohesion: 0.08
Nodes (35): devDependencies, @anthropic-ai/sdk@^1.23.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+27 more)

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
Cohesion: 0.14
Nodes (20): midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode(), monogram() (+12 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.10
Nodes (48): FORMATS, Item, Mode, run(), POSITIONS, rangeLabel(), STRENGTH, checkFiles() (+40 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "lib/types.ts"
Cohesion: 0.06
Nodes (41): action, Props, Props, rows, Props, FlowTool, PriceLabel(), Props (+33 more)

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
Cohesion: 0.06
Nodes (33): dependencies, astro@^7.5.2, cronstrue@^3.71.0, diff@^9.0.0, firebase@^13.5.1, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, gifenc@^1.0.3 (+25 more)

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
Cohesion: 0.10
Nodes (23): WORDS_PER_MINUTE, MAX_EDITS, MAX_MATCHES, MAX_PATTERN, LIST_MAX, LOREM_MAX, SLUG_MAX_LINES, dataLimits (+15 more)

### Community 39 - "Save and Progress"
Cohesion: 0.09
Nodes (48): edit(), submit(), COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, getFirebase(), isValidProfile() (+40 more)

### Community 40 - "Discover"
Cohesion: 0.09
Nodes (36): chat, cheap, free, other, plus, stale, tools, asStackTool() (+28 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (31): scripts, build, changes, check, dev, discover, health, logos (+23 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "formatBytes"
Cohesion: 0.10
Nodes (33): Base64Tool(), run(), IconTool(), ImagesToPdf(), addFiles(), run(), Item, PAPERS (+25 more)

### Community 44 - "everyday.ts"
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
Cohesion: 0.27
Nodes (9): pdf-lib@^1.17.1, pdf-lib, cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES (+1 more)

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
Cohesion: 0.08
Nodes (46): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+38 more)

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
Cohesion: 0.08
Nodes (31): profile, Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId (+23 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.14
Nodes (21): PipelineWorkflow(), shareUrl(), plural(), Props, changeCollections(), CollectionWritesOff, removeWorkflowChoices(), saveWorkflowChoices() (+13 more)

### Community 68 - "toolbox/[slug].astro"
Cohesion: 0.07
Nodes (56): marked, react, NAMED, CodeTool(), run(), EXT, ConfigTool(), CronTool() (+48 more)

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
Cohesion: 0.16
Nodes (23): AccountButton(), AuthButton(), PersonIcon(), PipelineProgress(), key(), reset(), toggle(), SaveToolButton() (+15 more)

### Community 73 - "Visual"
Cohesion: 0.10
Nodes (37): ACTION, head(), MediaMode, chooseMain(), chooseSound(), describe(), fail(), read() (+29 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.11
Nodes (23): browserImageEnv(), canvasTransform(), checkPixels(), clampQuality(), compressImage(), CompressOptions, CompressResult, CropAnchor (+15 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.16
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.10
Nodes (26): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), Constraints (+18 more)

### Community 85 - "Base.astro"
Cohesion: 0.06
Nodes (32): Props, Props, stepAlternatives(), LABEL, ORDER, PrivacyRow, privacyRows(), VALUE (+24 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (27): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+19 more)

### Community 87 - "Tool"
Cohesion: 0.10
Nodes (32): astro, alternativesFor(), categoryOf(), pipelinesUsingTool(), tools, toolsInCategory(), FACT_LABEL, homeMarkdown() (+24 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.12
Nodes (30): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, TextTools(), done(), run(), ToolboxErrorCode (+22 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (26): dir, real, taxonomy, today, Props, rows, freeListFor(), FREE_LIST_MIN (+18 more)

### Community 91 - "steps"
Cohesion: 0.12
Nodes (17): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env (+9 more)

### Community 92 - "mediaJob.ts"
Cohesion: 0.15
Nodes (24): mediabunny@^1.66.8, mediabunny, addSoundToVideo(), convertAudio(), decodeSound(), formatFor(), MergeOptions, mergeVideos() (+16 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (31): IntentContext, adoptGuestShortlist(), shortlist(), BrowserRow, build(), CompareRow, direct(), el() (+23 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "imageFiles.ts"
Cohesion: 0.19
Nodes (17): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+9 more)

### Community 97 - "messageOf"
Cohesion: 0.06
Nodes (47): ColorPicker(), open(), ColorInput(), ColorTool(), Copy(), Swatch(), useColor(), run() (+39 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "media.ts"
Cohesion: 0.11
Nodes (32): Done, EXT, ImageClean(), run(), openPdf(), PageImage, renderPage(), DPI_LABEL (+24 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "ToolExplorer"
Cohesion: 0.15
Nodes (12): CompareToggle(), Props, SaveToggle(), ToolActions(), readView(), today(), ToolExplorer(), apply() (+4 more)

### Community 103 - "offer.ts"
Cohesion: 0.06
Nodes (55): on, Props, rows, priceCheckFor(), rivalGroupOf(), FreeList, asBilled(), budgetPlans() (+47 more)

### Community 104 - "json.ts"
Cohesion: 0.11
Nodes (25): Indent, JsonTool(), check(), show(), KIND, checkJson(), Fail, formatJson() (+17 more)

### Community 105 - "codeMinify.ts"
Cohesion: 0.18
Nodes (14): csso@^5.0.5, terser@^5.51.4, csso, terser, css(), html(), isModule(), js() (+6 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.08
Nodes (55): firebase, resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), submitEmail() (+47 more)

### Community 109 - "Dashboard.tsx"
Cohesion: 0.11
Nodes (25): BUDGET_OPTIONS, capLabel, Dashboard(), change(), removeButton(), label(), PathCard(), previousVisit() (+17 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.08
Nodes (32): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+24 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (29): bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng() (+21 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.11
Nodes (24): Props, CURRENCIES, DIGITS, Load, PageState, Props, reasonFor(), View (+16 more)

### Community 113 - "[group]/index.astro"
Cohesion: 0.15
Nodes (10): Props, TOOLBOX_ART, ToolboxArt, TOOLBOX_HUBS, ToolboxHub, aiTools, { hub }, lead (+2 more)

### Community 115 - "PasswordTool.tsx"
Cohesion: 0.18
Nodes (12): PasswordTool(), make(), SETS, checkPassword(), makePasswords(), PASSWORD_COUNT_MAX, PASSWORD_MAX, PASSWORD_MIN (+4 more)

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

### Community 118 - "Base.astro"
Cohesion: 0.05
Nodes (34): year, Props, audiencesForCapability(), capabilities, categories, categoryById, pipelinesForCapability(), toolsWithCapability() (+26 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.13
Nodes (18): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), MAX_TOOLS (+10 more)

### Community 121 - "RandomTool.tsx"
Cohesion: 0.32
Nodes (11): Mode, RandomTool(), go(), whole(), listItems(), makePassword(), pickFromList(), RANDOM_COUNT_MAX (+3 more)

### Community 122 - "firebase.ts"
Cohesion: 0.16
Nodes (14): ConfirmEmailNotice(), SuggestForm(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), config, FirebaseAuthServices (+6 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "config.ts"
Cohesion: 0.27
Nodes (10): ConfigFormat, ConfigResult, configToJson(), count(), guessConfigFormat(), parseEnv(), parseIni(), Tree (+2 more)

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "browserTools.ts"
Cohesion: 0.36
Nodes (8): names(), ALSO, FILLER, hits(), hitsOne(), matchBrowserTools(), norm(), wordsOf()

### Community 128 - "cron.ts"
Cohesion: 0.21
Nodes (11): run(), CRON_FIELDS, CronField, CronSchedule, dayMatches(), describeCron(), MACROS, nextCronRuns() (+3 more)

### Community 129 - "search.ts"
Cohesion: 0.20
Nodes (13): minisearch@^7.2.0, minisearch, Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords() (+5 more)

### Community 130 - "workflowView.ts"
Cohesion: 0.27
Nodes (10): chargeOf(), CurrencyTotal, totals(), ResolvedWorkflow, Validated, OWN, perMonth(), startCost() (+2 more)

### Community 131 - "compare/[slug].astro"
Cohesion: 0.09
Nodes (29): CompareView(), name(), Props, Row(), SourceLink(), Props, ToolAvatar(), comparisonsWith() (+21 more)

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 134 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 136 - "ScreenRecorder.tsx"
Cohesion: 0.52
Nodes (6): canRecord(), ScreenRecorder(), release(), start(), stop(), pickRecorderType()

### Community 137 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

### Community 140 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 145 - "ShareButton"
Cohesion: 0.53
Nodes (4): ShareButton(), ShareIcon(), shareLink(), ShareResult

### Community 146 - "makeLorem"
Cohesion: 0.60
Nodes (5): between(), makeLorem(), sentences(), sentence(), word()

### Community 147 - "BaseTool"
Cohesion: 0.67
Nodes (3): BaseTool(), bases(), run()

### Community 148 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `RFC-9457`, `gfm`, `strikethrough`, `tables` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1477 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `toolbox/[slug].astro` to `Agent Check Worker`, `Agent Check UI and Fixes`, `ScreenRecorder.tsx`, `Tool Pages`, `OG Images`, `Search Palette`, `ShareButton`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `Discover`, `formatBytes`, `everyday.ts`, `PR Body Builder`, `Live Check`, `Copy Rules`, `Package`, `Visual`, `textTools.ts`, `imageFiles.ts`, `messageOf`, `media.ts`, `json.ts`, `AiTextTool.tsx`, `auth.ts`, `Dashboard.tsx`, `ToolExplorer.tsx`, `PasswordTool.tsx`, `CompareBuilder.tsx`, `RandomTool.tsx`, `firebase.ts`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `gfm` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `utility.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08045977011494253 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Health Decision` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Auto Merge Workflow`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `Package` to `Package Scripts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._