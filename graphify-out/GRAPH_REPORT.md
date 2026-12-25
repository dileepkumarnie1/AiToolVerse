# Graph Report - AiToolVerse  (2026-12-25)

## Corpus Check
- 318 files · ~285,491 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3536 nodes · 8220 edges · 145 communities (131 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 82 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `16029aed`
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
- MarkdownTool.tsx
- Health Decision Workflow
- [capability]/index.astro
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
- WebMCP Tools
- Save and Progress
- Discover
- Package
- Assessment
- Tool Explorer
- pages/index.astro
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
- CodeBlock
- Water
- Auto Merge
- Health Decision
- useAuthUser
- MediaTool.tsx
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
- firebase
- compare-test.mjs
- lib/types.ts
- health-pr.yml
- index.ts
- ToolExplorer
- offer.ts
- index.ts
- SignInDialog.tsx
- discover.yml
- AiTextTool.tsx
- auth.ts
- Dashboard.tsx
- catalog.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- publish
- rowProps
- alternatives/[slug].astro
- with
- pr-body.mjs
- free.astro
- Encoder
- CompareBuilder.tsx
- CollectionSaveButton.tsx
- firebase.ts
- Header.astro
- xml.ts
- config.ts
- reasonsFor
- ToolExplorer.tsx
- cron.ts
- search.ts
- fact-changes.mjs
- compare/index.astro
- agent-ready/index.astro
- requestSignIn
- SignInDialog
- YamlTool.tsx
- decide
- turndown
- @playwright/test
- overrides
- gfm
- strikethrough
- tables
- taskListItems

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 125 edges
2. `messageOf()` - 83 edges
3. `Status()` - 63 edges
4. `react` - 62 edges
5. `formatBytes()` - 52 edges
6. `CodeBlock()` - 43 edges
7. `Dashboard()` - 35 edges
8. `isCurrent()` - 33 edges
9. `Phase` - 32 edges
10. `TextInput()` - 32 edges

## Surprising Connections (you probably didn't know these)
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts
- `inRange()` --calls--> `wordCount()`  [EXTRACTED]
  scripts/answer-test.mjs → src/lib/answer.ts
- `viewOf()` --calls--> `compareTools()`  [EXTRACTED]
  scripts/compare-test.mjs → src/lib/compare.ts

## Import Cycles
- None detected.

## Communities (145 total, 14 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.05
Nodes (56): ColorInput(), ColorTool(), Copy(), Swatch(), useColor(), LoremTool(), make(), UNITS (+48 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (61): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+53 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.10
Nodes (42): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+34 more)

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
Nodes (44): year, IndiaData, capabilities, categories, compareEntry(), comparisonBySlug, comparisons, goals (+36 more)

### Community 9 - "Tool Pages"
Cohesion: 0.10
Nodes (28): decode(), ECC_LABEL, QrTool(), save(), savePng(), REGEX_TIMEOUT_MS, runRegexJob(), TextDiffTool() (+20 more)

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

### Community 14 - "OG Images"
Cohesion: 0.10
Nodes (40): BaseTool(), bases(), run(), show(), NAMED, DevTool(), fail(), hashFile() (+32 more)

### Community 15 - "Search Palette"
Cohesion: 0.14
Nodes (26): rules, ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, compareKey(), decodeCompare(), decodeWorkflow(), EMPTY_COLLECTIONS (+18 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.06
Nodes (39): zod@^4.6.7, zod, AUDIENCES_FILE, checkedDate, httpsUrl, INDIA_FILE, pipelineSchema, PROMPTS_FILE (+31 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.12
Nodes (17): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+9 more)

### Community 18 - "MarkdownTool.tsx"
Cohesion: 0.23
Nodes (17): marked@^18.4.2, marked, ALIGN, Blocks(), Inline(), MarkdownTool(), run(), block() (+9 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "[capability]/index.astro"
Cohesion: 0.05
Nodes (36): capability, Props, tools, Audience, PromptEntry, capabilityById, compareSlug(), comparisonFor() (+28 more)

### Community 21 - "Package Scripts"
Cohesion: 0.08
Nodes (33): devDependencies, @anthropic-ai/sdk@^1.23.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+25 more)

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
Cohesion: 0.10
Nodes (27): astro@^7.5.2, astro, categoryById, midSentence(), clip(), FONTS, h(), logoCache (+19 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.09
Nodes (56): FORMATS, Item, Mode, pagesWord(), addFiles(), fail(), run(), POSITIONS (+48 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.05
Nodes (33): Props, rows, action, Props, months, Props, Props, tools (+25 more)

### Community 29 - "Firestore Rules Deploy"
Cohesion: 0.09
Nodes (21): if, runs-on, steps, jobs, deploy, name, on, push (+13 more)

### Community 30 - "Site Diff Guard"
Cohesion: 0.12
Nodes (18): [baseDir, prDir], basePages, brokenFrom, changed, decode(), failures, pageUrl(), pr (+10 more)

### Community 31 - "Compare Builder"
Cohesion: 0.12
Nodes (11): SITE, access, date, evidence, openApiDocument, platform, pricing, skill (+3 more)

### Community 32 - "Theme and Astro Config"
Cohesion: 0.09
Nodes (17): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+9 more)

### Community 33 - "Package"
Cohesion: 0.06
Nodes (36): dependencies, cronstrue@^3.71.0, csso@^5.0.5, diff@^9.0.0, firebase@^13.5.1, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, gifenc@^1.0.3 (+28 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.15
Nodes (20): sharp@^0.35.6, sharp, attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST (+12 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (20): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+12 more)

### Community 36 - "Dashboard"
Cohesion: 0.09
Nodes (37): AI_AGENTS, anyOpenTags(), BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets() (+29 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.05
Nodes (55): MediaMode, VideoMode, Props, pipelinesForCapability(), toolsWithCapability(), toolboxMarkdown(), WORDS_PER_MINUTE, MAX_EDITS (+47 more)

### Community 39 - "Save and Progress"
Cohesion: 0.10
Nodes (46): edit(), COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), clearShortlistScope(), applyPatch() (+38 more)

### Community 40 - "Discover"
Cohesion: 0.09
Nodes (36): chat, cheap, free, other, plus, stale, tools, asStackTool() (+28 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (31): scripts, build, changes, check, dev, discover, health, logos (+23 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.06
Nodes (73): react, Base64Tool(), run(), ColorPicker(), open(), CronTool(), EXAMPLES, IconTool() (+65 more)

### Community 44 - "pages/index.astro"
Cohesion: 0.10
Nodes (18): lines, stars, defaultTaskIndex, Pick, taskConfig, tasks, pipelineBySlug, bothLogos() (+10 more)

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
Cohesion: 0.05
Nodes (67): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+59 more)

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
Cohesion: 0.07
Nodes (40): profile, BUDGETS, SKILLS, StepId, STEPS, changeAnswer(), PipelineTile(), Props (+32 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.13
Nodes (24): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, PriceLabel(), pageDate(), Pipeline (+16 more)

### Community 68 - "CodeBlock"
Cohesion: 0.09
Nodes (36): CodeTool(), run(), EXT, HtmlMarkdownTool(), run(), EXT, MinifyTool(), run() (+28 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.16
Nodes (16): MAX_QUERY, ACCESS, DEFAULT_FILTERS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits() (+8 more)

### Community 71 - "Health Decision"
Cohesion: 0.06
Nodes (48): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+40 more)

### Community 72 - "useAuthUser"
Cohesion: 0.17
Nodes (20): Assessment(), finish(), multi(), toggle(), PipelineProgress(), key(), reset(), toggle() (+12 more)

### Community 73 - "MediaTool.tsx"
Cohesion: 0.07
Nodes (55): pdfjs-dist, ACTION, head(), chooseMain(), chooseSound(), fail(), read(), run() (+47 more)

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
Cohesion: 0.10
Nodes (35): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+27 more)

### Community 85 - "Base.astro"
Cohesion: 0.05
Nodes (39): Props, rows, Props, audiencesForTool(), comparisonsWith(), stepAlternatives(), ACCESS_LABEL, SKILL_LABEL (+31 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (27): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+19 more)

### Community 87 - "Tool"
Cohesion: 0.13
Nodes (23): alternativesFor(), categoryOf(), pipelines, pipelinesUsingTool(), priceCheckFor(), tools, toolsInCategory(), FACT_LABEL (+15 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.14
Nodes (27): lines(), Mode, TextTools(), done(), run(), ctx, Job, cap() (+19 more)

### Community 90 - "free.astro"
Cohesion: 0.12
Nodes (16): dir, real, taxonomy, today, FREE_LIST_MIN, FreeCandidate, FreeEntry, FreeList (+8 more)

### Community 91 - "steps"
Cohesion: 0.08
Nodes (25): ACTIONABLE, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+17 more)

### Community 92 - "mediaJob.ts"
Cohesion: 0.14
Nodes (26): mediabunny, addSoundToVideo(), convertAudio(), decodeSound(), formatFor(), MergeOptions, mergeVideos(), mixdown() (+18 more)

### Community 93 - "steps"
Cohesion: 0.11
Nodes (18): CHECKED, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE (+10 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (30): adoptGuestShortlist(), shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries (+22 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "imageFiles.ts"
Cohesion: 0.18
Nodes (17): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+9 more)

### Community 97 - "firebase"
Cohesion: 0.19
Nodes (19): firebase, submit(), connectProvider(), credentialFromError(), providerFor(), reauthenticate(), sendPasswordReset(), signInWithEmail() (+11 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "lib/types.ts"
Cohesion: 0.09
Nodes (27): Props, Props, Props, IndiaNote, rupeePlans(), Constraints, StackTool, Filters (+19 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.16
Nodes (18): Fetched, isAllowed(), isChallenge(), isPublicHostname(), PAGE_CAP, parseRobots(), RawScan, robotsAllowsUs() (+10 more)

### Community 102 - "ToolExplorer"
Cohesion: 0.21
Nodes (8): readView(), today(), ToolExplorer(), apply(), closeSheet(), showResults(), urlFor(), activeFilterCount()

### Community 103 - "offer.ts"
Cohesion: 0.09
Nodes (35): TOOLS, on, Props, rows, offerSection(), asBilled(), describePlan(), facetsOf() (+27 more)

### Community 104 - "index.ts"
Cohesion: 0.19
Nodes (17): GET(), normalizeTarget(), rateKey(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, RFC-9457 (+9 more)

### Community 105 - "SignInDialog.tsx"
Cohesion: 0.17
Nodes (13): Mode, PROVIDERS, TITLES, SignInOptions(), connect(), errorCode(), isCancelled(), linkedProviders() (+5 more)

### Community 106 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.12
Nodes (21): announce(), holdAccount(), isHeld(), onAgeStepChange(), releaseAccount(), stored(), whileChecking(), afterSignIn() (+13 more)

### Community 109 - "Dashboard.tsx"
Cohesion: 0.10
Nodes (30): CompareView(), name(), Props, Row(), SourceLink(), BUDGET_OPTIONS, capLabel, Dashboard() (+22 more)

### Community 110 - "catalog.mjs"
Cohesion: 0.07
Nodes (36): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+28 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (40): jsqr, bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng() (+32 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.17
Nodes (13): reasonFor(), Check, Constraint, ParsedQuery, Chip, constraintLabel(), filterChips(), matchReason() (+5 more)

### Community 113 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 115 - "alternatives/[slug].astro"
Cohesion: 0.12
Nodes (15): rivalGroupOf(), capOptions, group, lastChecked, name, on, PER, platformOptions (+7 more)

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

### Community 118 - "free.astro"
Cohesion: 0.14
Nodes (13): audiencesForCapability(), freeListFor(), answer, { capability, entries }, category, getStaticPaths(), job, names (+5 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.09
Nodes (26): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), ShareButton() (+18 more)

### Community 121 - "CollectionSaveButton.tsx"
Cohesion: 0.23
Nodes (12): CollectionSaveButton(), Props, StackToolButton(), CollectionField, CollectionOutcome, Collections, saveMessage(), WHAT (+4 more)

### Community 122 - "firebase.ts"
Cohesion: 0.26
Nodes (9): ConfirmEmailNotice(), resend(), SuggestForm(), Target, useCorrectionTarget(), createEmailAccount(), needsEmailConfirmation(), refreshEmailConfirmation() (+1 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "config.ts"
Cohesion: 0.24
Nodes (12): ConfigTool(), run(), ConfigFormat, ConfigResult, configToJson(), count(), guessConfigFormat(), parseEnv() (+4 more)

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "ToolExplorer.tsx"
Cohesion: 0.13
Nodes (20): names(), Props, CURRENCIES, DIGITS, Load, PageState, Props, View (+12 more)

### Community 128 - "cron.ts"
Cohesion: 0.21
Nodes (11): run(), CRON_FIELDS, CronField, CronSchedule, dayMatches(), describeCron(), MACROS, nextCronRuns() (+3 more)

### Community 129 - "search.ts"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 130 - "fact-changes.mjs"
Cohesion: 0.20
Nodes (10): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+2 more)

### Community 131 - "compare/index.astro"
Cohesion: 0.24
Nodes (9): headlineComparisons, groupOf, groups, headline, rest, initCompareHub(), run(), initCompareToggles() (+1 more)

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "requestSignIn"
Cohesion: 0.36
Nodes (8): AccountButton(), AuthButton(), PersonIcon(), loadScript(), requestSignIn(), sha256Hex(), signOutUser(), startOneTap()

### Community 134 - "SignInDialog"
Cohesion: 0.36
Nodes (8): SignInDialog(), finish(), run(), submitEmail(), under18(), clearPendingLink(), declineAge(), registerSignInDialog()

### Community 136 - "YamlTool.tsx"
Cohesion: 0.42
Nodes (7): where(), YamlTool(), run(), checkLength(), jsonToYaml(), YAML_OPTIONS, yamlToJson()

### Community 137 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

### Community 140 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1460 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Tool Explorer` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `requestSignIn`, `YamlTool.tsx`, `Tool Pages`, `OG Images`, `MarkdownTool.tsx`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `Discover`, `PR Body Builder`, `Live Check`, `Copy Rules`, `CodeBlock`, `useAuthUser`, `MediaTool.tsx`, `Package`, `textTools.ts`, `SignInDialog.tsx`, `AiTextTool.tsx`, `Dashboard.tsx`, `toolbox-test.mjs`, `CompareBuilder.tsx`, `CollectionSaveButton.tsx`, `firebase.ts`, `config.ts`, `ToolExplorer.tsx`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.05384615384615385 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09620721554116558 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._