# Graph Report - AiToolVerse  (2026-12-31)

## Corpus Check
- 325 files · ~307,145 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3755 nodes · 8728 edges · 143 communities (129 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0cee7e50`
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
- on
- scene-test.mjs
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
- formatBytes
- Visual
- Package
- createVerse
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
- ColorTool.tsx
- compare-test.mjs
- media.ts
- health-pr.yml
- index.ts
- ToolExplorer
- offer.ts
- index.ts
- codeMinify.ts
- discover.yml
- AiTextTool.tsx
- auth.ts
- fact-changes.mjs
- catalog-test.mjs
- home.ts
- ToolExplorer.tsx
- Verse
- rowProps
- engine.ts
- with
- pr-body.mjs
- Base.astro
- Encoder
- CompareBuilder.tsx
- RandomTool.tsx
- cards.ts
- Header.astro
- xml.ts
- SuggestForm.tsx
- compare/index.astro
- browserTools.ts
- cron.ts
- search.ts
- decide
- shortName
- agent-ready/index.astro
- publish
- playDemo
- on
- turndown
- @playwright/test
- gfm
- strikethrough
- tables
- taskListItems

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 138 edges
2. `messageOf()` - 85 edges
3. `react` - 63 edges
4. `Status()` - 63 edges
5. `formatBytes()` - 52 edges
6. `CodeBlock()` - 46 edges
7. `Dashboard()` - 35 edges
8. `isCurrent()` - 33 edges
9. `scripts` - 32 edges
10. `Phase` - 32 edges

## Surprising Connections (you probably didn't know these)
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `isProblem()` --calls--> `problemType()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/errors.ts
- `inRange()` --calls--> `wordCount()`  [EXTRACTED]
  scripts/answer-test.mjs → src/lib/answer.ts
- `viewOf()` --calls--> `compareTools()`  [EXTRACTED]
  scripts/compare-test.mjs → src/lib/compare.ts
- `offerState()` --calls--> `isCurrent()`  [EXTRACTED]
  scripts/release-review.mjs → src/lib/offer.ts

## Import Cycles
- None detected.

## Communities (143 total, 14 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.08
Nodes (32): PasswordTool(), make(), SETS, AMBIGUOUS, bad(), channel(), checkPassword(), clamp() (+24 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.06
Nodes (51): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+43 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.10
Nodes (42): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+34 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.07
Nodes (28): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+20 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.07
Nodes (44): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, Cell, cellsFor(), commonBasis() (+36 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.04
Nodes (56): year, capabilities, categories, compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong() (+48 more)

### Community 9 - "Tool Pages"
Cohesion: 0.07
Nodes (41): decode(), Indent, KIND, ECC_LABEL, QrTool(), save(), savePng(), REGEX_TIMEOUT_MS (+33 more)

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
Cohesion: 0.09
Nodes (43): BaseTool(), bases(), run(), show(), DevTool(), fail(), hashFile(), ok() (+35 more)

### Community 15 - "Search Palette"
Cohesion: 0.08
Nodes (43): rules, CollectionSaveButton(), Props, Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS (+35 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.12
Nodes (17): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+9 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.23
Nodes (16): marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), block(), decodeEntities() (+8 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.06
Nodes (35): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+27 more)

### Community 21 - "Package Scripts"
Cohesion: 0.07
Nodes (38): devDependencies, @anthropic-ai/sdk@^1.25.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/zalando-sans@^5.3.1, @fontsource/zalando-sans-semiexpanded@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+30 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.10
Nodes (24): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+16 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.15
Nodes (18): categoryOf(), clip(), FONTS, h(), logoCache, logoData(), logoNode(), monogram() (+10 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.05
Nodes (72): bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+64 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.09
Nodes (33): keys(), ALT_PATTERNS, Bare, compact(), createNameIndex(), CURRENCY, currencyOf(), decide() (+25 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.06
Nodes (32): action, Props, Props, rows, Props, Props, Props, months (+24 more)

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
Nodes (17): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.11, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+9 more)

### Community 33 - "Package"
Cohesion: 0.07
Nodes (29): dependencies, csso@^5.0.5, diff@^10.0.1, firebase@^13.5.1, @fontsource-variable/zalando-sans@^6.0.2, @fontsource-variable/zalando-sans-semiexpanded@^6.0.2, js-beautify@^2.0.3, jsqr@^1.4.0 (+21 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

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
Cohesion: 0.07
Nodes (34): Props, pipelinesForCapability(), WORDS_PER_MINUTE, MAX_EDITS, MAX_MATCHES, MAX_PATTERN, LIST_MAX, LOREM_MAX (+26 more)

### Community 39 - "Save and Progress"
Cohesion: 0.12
Nodes (40): isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), applyPatch(), cachedUserData(), Change, changeAccount(), changeGuest() (+32 more)

### Community 40 - "Discover"
Cohesion: 0.08
Nodes (39): chat, cheap, free, other, plus, stale, tools, asStackTool() (+31 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (32): scripts, build, changes, check, dev, discover, health, logos (+24 more)

### Community 42 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 43 - "scene-test.mjs"
Cohesion: 0.07
Nodes (43): sharp@^0.35.6, sharp, CATS, clear, dist, pending, TOOLS, ATLAS_BUDGET (+35 more)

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
Cohesion: 0.08
Nodes (27): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+19 more)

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
Cohesion: 0.22
Nodes (11): pdf-lib@^1.17.1, pdf-lib, sceneTest, SOFTWARE_GL, cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages() (+3 more)

### Community 53 - "notify-review.sh script"
Cohesion: 0.11
Nodes (16): concurrency, cancel-in-progress, group, name, permissions, contents, pull-requests, concurrency (+8 more)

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
Nodes (64): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+56 more)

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
Nodes (57): profile, Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId (+49 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.10
Nodes (32): react-dom@^19.3.1, react-dom, FlowTool, PipelineWorkflow(), shareUrl(), plural(), PriceLabel(), FreeCandidate (+24 more)

### Community 68 - "Site"
Cohesion: 0.06
Nodes (76): react, Base64Tool(), NAMED, CodeTool(), run(), EXT, ColorPicker(), open() (+68 more)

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
Cohesion: 0.23
Nodes (16): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+8 more)

### Community 73 - "formatBytes"
Cohesion: 0.05
Nodes (80): run(), IconTool(), Done, EXT, ImageClean(), run(), ImageEdit(), pick() (+72 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.07
Nodes (42): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+34 more)

### Community 76 - "createVerse"
Cohesion: 0.18
Nodes (18): createVerse(), bindChart(), bindPlanet(), end(), draw(), fail(), frame(), layoutChart() (+10 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.09
Nodes (33): alts, pipeline, tools, wtools, addMonths(), Alternative, Charge, chargeFor() (+25 more)

### Community 85 - "Base.astro"
Cohesion: 0.04
Nodes (47): Props, Props, compareEntry(), comparisonsWith(), pipelinesUsingTool(), stepAlternatives(), trendOf(), LABEL (+39 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.08
Nodes (35): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+27 more)

### Community 87 - "Tool"
Cohesion: 0.13
Nodes (26): astro@^7.5.3, astro, alternativesFor(), priceCheckFor(), tools, longDate(), FACT_LABEL, homeMarkdown() (+18 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.14
Nodes (27): lines(), Mode, TextTools(), done(), run(), ctx, Job, cap() (+19 more)

### Community 90 - "free.astro"
Cohesion: 0.13
Nodes (18): dir, real, taxonomy, today, Props, rows, FREE_LIST_MIN, FreeEntry (+10 more)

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
Cohesion: 0.11
Nodes (30): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+22 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "imageFiles.ts"
Cohesion: 0.18
Nodes (17): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+9 more)

### Community 97 - "ColorTool.tsx"
Cohesion: 0.17
Nodes (16): ColorInput(), ColorTool(), Copy(), Swatch(), useColor(), alpha(), contrast(), hex2() (+8 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "media.ts"
Cohesion: 0.12
Nodes (23): pdfjs-dist, openPdf(), PageImage, renderPage(), DPI_LABEL, run(), AUDIO_FORMATS, AUDIO_KINDS (+15 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.10
Nodes (19): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, jobs, open (+11 more)

### Community 101 - "index.ts"
Cohesion: 0.16
Nodes (18): Fetched, isAllowed(), isChallenge(), isPublicHostname(), PAGE_CAP, parseRobots(), RawScan, robotsAllowsUs() (+10 more)

### Community 102 - "ToolExplorer"
Cohesion: 0.10
Nodes (24): Props, CompareToggle(), Props, SaveToggle(), ToolActions(), CURRENCIES, DIGITS, Load (+16 more)

### Community 103 - "offer.ts"
Cohesion: 0.06
Nodes (48): TOOLS, on, Props, rows, rivalGroupOf(), CellView, asBilled(), facetsOf() (+40 more)

### Community 104 - "index.ts"
Cohesion: 0.19
Nodes (17): GET(), normalizeTarget(), rateKey(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, RFC-9457 (+9 more)

### Community 105 - "codeMinify.ts"
Cohesion: 0.20
Nodes (13): checkCode(), CodeLanguage, beautifyCode(), css(), html(), isModule(), js(), JS_TYPES (+5 more)

### Community 106 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.07
Nodes (60): firebase, AccountButton(), AuthButton(), PersonIcon(), Mode, PROVIDERS, SignInDialog(), finish() (+52 more)

### Community 109 - "fact-changes.mjs"
Cohesion: 0.14
Nodes (17): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+9 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.11
Nodes (21): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+13 more)

### Community 111 - "home.ts"
Cohesion: 0.11
Nodes (16): ToolHit, ToolSearch, canvas, context, form, input, list, note (+8 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.14
Nodes (17): reasonFor(), Constraints, Check, Constraint, Filters, ParsedQuery, Chip, constraintLabel() (+9 more)

### Community 113 - "Verse"
Cohesion: 0.16
Nodes (7): Verse, el(), sceneOff(), seat(), show(), startScene(), wireScene()

### Community 115 - "engine.ts"
Cohesion: 0.17
Nodes (10): three@^0.188.0, three, ChartBlock, ChartInfo, HALF, Ring, Slot, Stage (+2 more)

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

### Community 118 - "Base.astro"
Cohesion: 0.07
Nodes (33): audiencesForCapability(), freeListFor(), toolsWithCapability(), midSentence(), Capability, answer, { capability, entries }, category (+25 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.10
Nodes (24): Catalog, CompareBuilder(), leftOut(), Detail, listNames(), pairSlug(), ShareButton(), ShareIcon() (+16 more)

### Community 121 - "RandomTool.tsx"
Cohesion: 0.21
Nodes (16): Mode, RandomTool(), go(), whole(), between(), listItems(), makeLorem(), sentences() (+8 more)

### Community 122 - "cards.ts"
Cohesion: 0.15
Nodes (18): config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured, onDemand(), PopupHelper, recaptchaSiteKey, busy (+10 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "SuggestForm.tsx"
Cohesion: 0.30
Nodes (10): ConfirmEmailNotice(), resend(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation() (+2 more)

### Community 126 - "compare/index.astro"
Cohesion: 0.24
Nodes (9): headlineComparisons, groupOf, groups, headline, rest, initCompareHub(), run(), initCompareToggles() (+1 more)

### Community 127 - "browserTools.ts"
Cohesion: 0.36
Nodes (8): names(), ALSO, FILLER, hits(), hitsOne(), matchBrowserTools(), norm(), wordsOf()

### Community 128 - "cron.ts"
Cohesion: 0.17
Nodes (13): cronstrue@^3.71.0, cronstrue, run(), CRON_FIELDS, CronField, CronSchedule, dayMatches(), describeCron() (+5 more)

### Community 129 - "search.ts"
Cohesion: 0.20
Nodes (13): minisearch@^7.3.0, minisearch, Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords() (+5 more)

### Community 130 - "decide"
Cohesion: 0.22
Nodes (9): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, jobs (+1 more)

### Community 131 - "shortName"
Cohesion: 0.10
Nodes (24): CompareView(), name(), Props, Row(), SourceLink(), nameOf(), PathCard(), PipelineTile() (+16 more)

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 134 - "playDemo"
Cohesion: 0.38
Nodes (6): playDemo(), stop(), yieldNow(), run(), searchTools(), wireSearch()

### Community 136 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1534 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Site` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `Tool Pages`, `OG Images`, `Search Palette`, `SEO and Share Links`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `Discover`, `Catalog Migration`, `PR Body Builder`, `Live Check`, `Copy Rules`, `Package`, `formatBytes`, `Package`, `textTools.ts`, `ColorTool.tsx`, `media.ts`, `ToolExplorer`, `AiTextTool.tsx`, `auth.ts`, `CompareBuilder.tsx`, `RandomTool.tsx`, `SuggestForm.tsx`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.08095238095238096 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `notify-review.sh script` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Trends Workflow`, `Health Workflow`, `Live Check`, `Auto Merge Workflow`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.060764587525150904 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09620721554116558 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._