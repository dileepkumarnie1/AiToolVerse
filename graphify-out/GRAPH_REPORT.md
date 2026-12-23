# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 268 files · ~234,428 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 2992 nodes · 6589 edges · 128 communities (119 shown, 9 thin omitted)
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
- steps
- Catalog Validation Scripts
- Tool Pages
- Trends Workflow
- Discovery PR Workflow
- Tool Discovery Research
- Health Workflow
- Assessment.tsx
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
- discovery-decision.yml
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
- SignInDialog.tsx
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
- steps
- useAuthUser
- pr-body.mjs
- compare-test.mjs
- CompareView.tsx
- health-pr.yml
- index.ts
- notify-review.sh script
- alternatives/[slug].astro
- cards.ts
- SuggestForm.tsx
- discover.yml
- AiTextTool.tsx
- compare/[slug].astro
- steps
- catalog-test.mjs
- toolbox-test.mjs
- browserTools.ts
- with
- rowProps
- open
- with
- publish
- @playwright/test
- Encoder
- CompareBuilder.tsx
- Base.astro
- decide
- Header.astro
- env
- agent-ready/index.astro
- reasonsFor
- overrides

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 79 edges
2. `messageOf()` - 44 edges
3. `react` - 41 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `createShortlistStore()` - 28 edges
7. `longDate()` - 28 edges
8. `firebase` - 27 edges
9. `ToolExplorer()` - 26 edges
10. `checkFiles()` - 26 edges

## Surprising Connections (you probably didn't know these)
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `build()` --indirect_call--> `input()`  [INFERRED]
  src/scripts/palette.ts → scripts/feed-test.mjs
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `GET()` --calls--> `problemType()`  [EXTRACTED]
  src/pages/llms.txt.ts → worker/errors.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts

## Import Cycles
- None detected.

## Communities (128 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.08
Nodes (50): firebase, AccountButton(), AuthButton(), PersonIcon(), submitEmail(), announce(), holdAccount(), isHeld() (+42 more)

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
Nodes (28): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+20 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.10
Nodes (26): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), CompareOptions, compareTools() (+18 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "steps"
Cohesion: 0.12
Nodes (16): runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, TRENDS_OUT, jobs (+8 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.67
Nodes (3): initAltFilters(), apply(), words()

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (39): year, capabilities, categories, compareEntry(), compareSlug(), comparisonBySlug, comparisonFor(), comparisons (+31 more)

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

### Community 14 - "Assessment.tsx"
Cohesion: 0.18
Nodes (10): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+2 more)

### Community 15 - "Search Palette"
Cohesion: 0.12
Nodes (14): VideoMode, GROUP_PHRASE, aiTools, dataModes, devModes, editMode, flows, hub (+6 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.36
Nodes (11): Blocks(), Inline(), block(), decodeEntities(), ENTITY, esc(), inline(), markdownToHtml() (+3 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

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
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.12
Nodes (22): astro, midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode() (+14 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.09
Nodes (53): FORMATS, Item, Mode, run(), POSITIONS, rangeLabel(), STRENGTH, checkFiles() (+45 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.06
Nodes (44): action, Props, FlowTool, Props, Props, ToolTile(), months, Props (+36 more)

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
Cohesion: 0.08
Nodes (25): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, gifenc@^1.0.3, marked@^18.4.2 (+17 more)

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
Cohesion: 0.12
Nodes (30): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, TextTools(), done(), run(), ToolboxErrorCode (+22 more)

### Community 39 - "Save and Progress"
Cohesion: 0.20
Nodes (26): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites() (+18 more)

### Community 40 - "Discover"
Cohesion: 0.12
Nodes (28): cannot(), ConvertOptions, convertVideo(), extractAudio(), probe(), run(), VideoFormat, VideoInfo (+20 more)

### Community 41 - "Package"
Cohesion: 0.08
Nodes (26): scripts, build, changes, check, dev, discover, health, logos (+18 more)

### Community 42 - "discovery-decision.yml"
Cohesion: 0.13
Nodes (13): concurrency, cancel-in-progress, group, types, name, on, issue_comment, pull_request_review (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.15
Nodes (30): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+22 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.13
Nodes (21): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+13 more)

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
Nodes (41): capLabel, Dashboard(), label(), PathCard(), previousVisit(), RemovedNote, removedNotes, Section() (+33 more)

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
Nodes (30): CURRENCIES, DIGITS, Load, PageState, readView(), today(), ToolExplorer(), apply() (+22 more)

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

### Community 72 - "SignInDialog.tsx"
Cohesion: 0.14
Nodes (19): resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), under18(), TITLES (+11 more)

### Community 73 - "Visual"
Cohesion: 0.13
Nodes (26): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+18 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.08
Nodes (33): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+25 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.07
Nodes (63): marked, react, Base64Tool(), run(), IconTool(), Done, EXT, ImageClean() (+55 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.06
Nodes (57): alts, pipeline, tools, wtools, PipelineWorkflow(), shareUrl(), plural(), Props (+49 more)

### Community 85 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (25): Cell, CompareModel, Evidence, Reason, Row, ACCESS_SHORT, CellView, cellView() (+17 more)

### Community 87 - "Tool"
Cohesion: 0.12
Nodes (15): Props, rows, audiencesForTool(), markdownResponse(), pipelineMarkdown(), toolboxIndexMarkdown(), toolboxMarkdown(), relatedTools() (+7 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolboxPages.ts"
Cohesion: 0.08
Nodes (28): Props, pipelinesForCapability(), MARKDOWN_MAX_CHARS, MAX_MATCHES, MAX_PATTERN, TOOLBOX_ART, ToolboxArt, dataLimits (+20 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (26): dir, real, taxonomy, today, Props, rows, FREE_LIST_MIN, FreeEntry (+18 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "tools/[slug].astro"
Cohesion: 0.07
Nodes (27): Props, Props, Props, Props, stepAlternatives(), ACCESS_LABEL, SKILL_LABEL, pickDescription() (+19 more)

### Community 93 - "steps"
Cohesion: 0.12
Nodes (17): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, steps (+9 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (28): BrowserRow, build(), CompareRow, direct(), el(), entries, Entry, fetchIndex() (+20 more)

### Community 95 - "steps"
Cohesion: 0.06
Nodes (33): audiencesForCapability(), categoryById, freeListFor(), toolsWithCapability(), getStaticPaths(), answer, { capability }, category (+25 more)

### Community 96 - "useAuthUser"
Cohesion: 0.27
Nodes (14): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+6 more)

### Community 97 - "pr-body.mjs"
Cohesion: 0.29
Nodes (10): readTools(), distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools (+2 more)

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

### Community 102 - "notify-review.sh script"
Cohesion: 0.14
Nodes (12): concurrency, cancel-in-progress, group, name, on, schedule, workflow_dispatch, permissions (+4 more)

### Community 103 - "alternatives/[slug].astro"
Cohesion: 0.05
Nodes (68): on, Props, rows, PriceLabel(), alternativesFor(), categoryOf(), pipelinesUsingTool(), priceCheckFor() (+60 more)

### Community 104 - "cards.ts"
Cohesion: 0.27
Nodes (11): busy, buttons(), followAccount(), hide(), loadSaved(), paint(), startSave(), status() (+3 more)

### Community 105 - "SuggestForm.tsx"
Cohesion: 0.31
Nodes (7): ConfirmEmailNotice(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation()

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "compare/[slug].astro"
Cohesion: 0.06
Nodes (37): lines, stars, comparisonsWith(), headlineComparisons, trendOf(), shortName(), BROWSER_TOOLS, Comparison (+29 more)

### Community 109 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.08
Nodes (32): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+24 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (39): bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng() (+31 more)

### Community 112 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 113 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 115 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.13
Nodes (17): Catalog, CompareBuilder(), nameOf(), Detail, listNames(), pairSlug(), Props, MAX_TOOLS (+9 more)

### Community 121 - "Base.astro"
Cohesion: 0.05
Nodes (35): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+27 more)

### Community 122 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 125 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-9457`, `RFC-9457`, `RFC-9457`, `astro/tsconfigs/strict` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1312 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Rss.Xml` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `Assessment.tsx`, `Package Scripts`, `Category and Capability Pages`, `Package`, `WebMCP Tools`, `Save and Progress`, `Discover`, `Tool Explorer`, `PR Body Builder`, `Live Check`, `Site`, `SignInDialog.tsx`, `Package`, `costs-test.mjs`, `useAuthUser`, `SuggestForm.tsx`, `AiTextTool.tsx`, `toolbox-test.mjs`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.093) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `RFC-9457` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.08007013442431327 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `steps` to `notify-review.sh script`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.06321334503950835 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._