# Graph Report - AiToolVerse  (2027-01-01)

## Corpus Check
- 330 files · ~316,739 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3778 nodes · 8814 edges · 164 communities (150 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 88 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `36a4c898`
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
- Weekly Workflow
- Catalog Validation Scripts
- toolbox-test.mjs
- trends.yml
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
- og.ts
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
- WebMCP Tools
- Save and Progress
- Discover
- Package
- alternatives/[slug].astro
- sceneAtlas.ts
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
- PipelineWorkflow.tsx
- textDiff.ts
- Water
- Base.astro
- Health Decision
- Package
- messageOf
- Visual
- Package
- createVerse
- costs-test.mjs
- tools/[slug].astro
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
- ToolTile.tsx
- compare-test.mjs
- limits.ts
- health-pr.yml
- index.ts
- ToolExplorer
- priceView.ts
- answer-test.mjs
- toolbox/[slug].astro
- discover.yml
- AiTextTool.tsx
- firebase.ts
- fact-changes.mjs
- catalog-test.mjs
- home.ts
- ToolExplorer.tsx
- Verse
- rowProps
- engine.ts
- with
- pr-body.mjs
- [capability]/index.astro
- Encoder
- CompareBuilder.tsx
- scene.ts
- scene-test.mjs
- Header.astro
- xml.ts
- health.yml
- ColorTool.tsx
- ToolExplorer.tsx
- cron.ts
- search.ts
- decide
- pages/index.astro
- agent-ready/index.astro
- labels.ts
- playDemo
- health-decision.yml
- config.ts
- turndown
- @playwright/test
- steps
- gfm
- strikethrough
- tables
- taskListItems
- index.ts
- auth.ts
- env
- SignInDialog.tsx
- open
- firebase
- env
- CollectionSaveButton.tsx
- RandomTool.tsx
- steps
- with
- overrides
- ui.ts
- tool-hues.mjs
- [...removed].astro
- ageStep.ts
- SignInDialog
- audiences.ts
- toolLook.ts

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
- `factAges` --calls--> `daysSince()`  [EXTRACTED]
  scripts/release-review.mjs → src/lib/offer.ts
- `offerState()` --calls--> `isCurrent()`  [EXTRACTED]
  scripts/release-review.mjs → src/lib/offer.ts
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts

## Import Cycles
- None detected.

## Communities (164 total, 14 thin omitted)

### Community 0 - "utility.ts"
Cohesion: 0.07
Nodes (37): PasswordTool(), make(), SETS, AMBIGUOUS, bad(), between(), channel(), checkPassword() (+29 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (61): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+53 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.10
Nodes (42): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+34 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "steps"
Cohesion: 0.11
Nodes (18): env, if, runs-on, steps, timeout-minutes, GH_REPO, GH_TOKEN, PR (+10 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.08
Nodes (37): viewOf(), ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, cellsFor(), commonBasis(), CompareOptions (+29 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.05
Nodes (38): year, IndiaData, capabilities, categories, comparisonBySlug, comparisons, goals, hasAlternativesPage() (+30 more)

### Community 9 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (35): jsqr, bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg() (+27 more)

### Community 10 - "trends.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, jobs, refresh, name, on, schedule (+7 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.09
Nodes (39): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+31 more)

### Community 13 - "Health Workflow"
Cohesion: 0.12
Nodes (16): steps, ATTENTION, HEALTH_FLAGGED_FILE, HEALTH_REPORT_FILE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+8 more)

### Community 14 - "OG Images"
Cohesion: 0.10
Nodes (39): BaseTool(), bases(), run(), show(), NAMED, DevTool(), fail(), hashFile() (+31 more)

### Community 15 - "Search Palette"
Cohesion: 0.14
Nodes (26): rules, ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, compareKey(), decodeCompare(), decodeWorkflow(), EMPTY_COLLECTIONS (+18 more)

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

### Community 20 - "Plans and Matching"
Cohesion: 0.08
Nodes (24): capability, Props, tools, Props, tools, Audience, PromptEntry, audiences (+16 more)

### Community 21 - "Package Scripts"
Cohesion: 0.08
Nodes (36): devDependencies, @anthropic-ai/sdk@^1.25.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/zalando-sans@^5.3.1, @fontsource/zalando-sans-semiexpanded@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+28 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.09
Nodes (25): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+17 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.10
Nodes (16): assets, byId, call(), conforms(), dist, facts, files, isProblem() (+8 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 25 - "og.ts"
Cohesion: 0.12
Nodes (21): astro, categoryOf(), clip(), FONTS, h(), logoCache, logoData(), logoNode() (+13 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.10
Nodes (47): pdf-lib, run(), rangeLabel(), checkFiles(), addPageNumbers(), addWatermark(), blank(), Box (+39 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (43): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+35 more)

### Community 28 - "lib/types.ts"
Cohesion: 0.14
Nodes (20): FlowTool, Constraints, FreeCandidate, Filters, IntentTool, PriceInput, Billing, Evidence (+12 more)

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
Cohesion: 0.14
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.11, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+3 more)

### Community 33 - "Package"
Cohesion: 0.05
Nodes (37): dependencies, astro@^7.5.3, cronstrue@^3.71.0, csso@^5.0.5, diff@^10.0.1, firebase@^13.5.1, @fontsource-variable/zalando-sans@^6.0.2, @fontsource-variable/zalando-sans-semiexpanded@^6.0.2 (+29 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.12
Nodes (14): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+6 more)

### Community 36 - "Dashboard"
Cohesion: 0.09
Nodes (37): AI_AGENTS, anyOpenTags(), BLOCKED_SUFFIXES, blocks(), buildReport(), textFile(), CAPTCHA_MARKERS, captchaWidgets() (+29 more)

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.07
Nodes (33): Props, MAX_ROWS, WORDS_PER_MINUTE, MAX_EDITS, MAX_MATCHES, MAX_PATTERN, LOREM_MAX, RANDOM_COUNT_MAX (+25 more)

### Community 39 - "Save and Progress"
Cohesion: 0.10
Nodes (45): onAgeStepChange(), COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), adoptGuestShortlist(), clearShortlistScope() (+37 more)

### Community 40 - "Discover"
Cohesion: 0.09
Nodes (37): chat, cheap, free, other, plus, stale, tools, asStackTool() (+29 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (32): scripts, build, changes, check, dev, discover, health, logos (+24 more)

### Community 42 - "alternatives/[slug].astro"
Cohesion: 0.10
Nodes (19): compareSlug(), comparisonFor(), comparisonsAmong(), rivalGroupOf(), capOptions, group, lastChecked, name (+11 more)

### Community 43 - "sceneAtlas.ts"
Cohesion: 0.14
Nodes (19): sharp, ATLAS_BUDGET, LOGO_SIDE, MARK_SIDE, monogramFace(), SCENE_CELL, sceneCell(), SceneLayout (+11 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.06
Nodes (79): Age(), attempt(), DateCalc(), whole(), DateDifference(), DateField(), ErrorLine(), EverydayMode (+71 more)

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.07
Nodes (18): updated, dir, files, inferCapabilities(), ROOT, slugify(), toolSchema, byKey (+10 more)

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.13
Nodes (13): blocked, count, decode(), exclude, from, only, out, pick() (+5 more)

### Community 48 - "Health Pr"
Cohesion: 0.08
Nodes (33): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+25 more)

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
Nodes (9): sceneTest, SOFTWARE_GL, cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES (+1 more)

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
Nodes (66): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+58 more)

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
Cohesion: 0.06
Nodes (50): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+42 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "PipelineWorkflow.tsx"
Cohesion: 0.18
Nodes (12): react-dom, PipelineWorkflow(), shareUrl(), plural(), ShareButton(), ShareIcon(), shareLink(), ShareResult (+4 more)

### Community 68 - "textDiff.ts"
Cohesion: 0.33
Nodes (8): TextDiffTool(), run(), DIFF_TIMEOUT_MS, diffAsText(), DiffPart, DiffResult, textDiff(), withEnd()

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Base.astro"
Cohesion: 0.07
Nodes (14): action, Props, months, Props, Props, weeklyIssues, WeeklyIssue, analytics (+6 more)

### Community 71 - "Health Decision"
Cohesion: 0.05
Nodes (49): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+41 more)

### Community 72 - "Package"
Cohesion: 0.22
Nodes (18): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+10 more)

### Community 73 - "messageOf"
Cohesion: 0.06
Nodes (79): react, Base64Tool(), run(), IconTool(), Done, EXT, ImageClean(), run() (+71 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.07
Nodes (50): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+42 more)

### Community 76 - "createVerse"
Cohesion: 0.17
Nodes (21): createVerse(), bindChart(), bindPlanet(), end(), draw(), fail(), frame(), layoutChart() (+13 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.08
Nodes (42): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), chargeOf() (+34 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.05
Nodes (38): Props, Props, Props, pipelinesForCapability(), stepAlternatives(), clip(), DESCRIPTION_MAX, fullTitle() (+30 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.09
Nodes (32): TOOLS, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+24 more)

### Community 87 - "Tool"
Cohesion: 0.09
Nodes (39): on, Props, rows, PriceLabel(), alternativesFor(), pipelinesUsingTool(), priceCheckFor(), tools (+31 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.14
Nodes (27): lines(), Mode, TextTools(), done(), run(), ctx, Job, cap() (+19 more)

### Community 90 - "free.astro"
Cohesion: 0.13
Nodes (16): dir, real, taxonomy, today, FREE_LIST_MIN, FreeEntry, FreeList, freeList() (+8 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "mediaJob.ts"
Cohesion: 0.07
Nodes (46): mediabunny@^1.66.8, mediabunny, addSoundToVideo(), convertAudio(), decodeSound(), formatFor(), MergeOptions, mergeVideos() (+38 more)

### Community 93 - "steps"
Cohesion: 0.08
Nodes (26): CHECKED, COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR (+18 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (30): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+22 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "imageFiles.ts"
Cohesion: 0.18
Nodes (17): run(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+9 more)

### Community 97 - "ToolTile.tsx"
Cohesion: 0.16
Nodes (15): profile, capLabel, SharedStack(), Props, CompareToggle(), Props, SaveToggle(), ToolActions() (+7 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "limits.ts"
Cohesion: 0.09
Nodes (29): pdfjs-dist, Indent, KIND, PageImage, renderPage(), DPI_LABEL, run(), WordCount() (+21 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.16
Nodes (18): Fetched, isAllowed(), isChallenge(), isPublicHostname(), PAGE_CAP, parseRobots(), RawScan, robotsAllowsUs() (+10 more)

### Community 102 - "ToolExplorer"
Cohesion: 0.21
Nodes (8): readView(), today(), ToolExplorer(), apply(), closeSheet(), showResults(), urlFor(), activeFilterCount()

### Community 103 - "priceView.ts"
Cohesion: 0.10
Nodes (24): Cell, saving(), isPriceReason(), notCheckedText(), PRICE_REASONS, PriceCheck, PriceReason, REASON_SHORT (+16 more)

### Community 104 - "answer-test.mjs"
Cohesion: 0.15
Nodes (18): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+10 more)

### Community 105 - "toolbox/[slug].astro"
Cohesion: 0.05
Nodes (59): CodeTool(), run(), EXT, HtmlMarkdownTool(), run(), LoremTool(), make(), UNITS (+51 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "firebase.ts"
Cohesion: 0.14
Nodes (17): ConfirmEmailNotice(), resend(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation() (+9 more)

### Community 109 - "fact-changes.mjs"
Cohesion: 0.14
Nodes (17): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+9 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.11
Nodes (21): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+13 more)

### Community 111 - "home.ts"
Cohesion: 0.09
Nodes (22): ToolHit, ToolSearch, canvas, carryChoices(), context, form, input, leaveFor() (+14 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.17
Nodes (13): reasonFor(), Check, Constraint, ParsedQuery, Chip, constraintLabel(), filterChips(), matchReason() (+5 more)

### Community 113 - "Verse"
Cohesion: 0.23
Nodes (8): el(), rememberPlain(), sceneOff(), seat(), seatTiles(), show(), startScene(), wireScene()

### Community 115 - "engine.ts"
Cohesion: 0.12
Nodes (9): three@^0.188.0, three, HALF, Ring, Slot, Stage, tileGeometry(), Verse (+1 more)

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

### Community 118 - "[capability]/index.astro"
Cohesion: 0.08
Nodes (28): audiencesForCapability(), freeListFor(), toolsWithCapability(), headlineOf(), midSentence(), Capability, { capability }, category (+20 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.09
Nodes (30): CompareView(), Props, Row(), SourceLink(), Catalog, CompareBuilder(), leftOut(), Detail (+22 more)

### Community 121 - "scene.ts"
Cohesion: 0.14
Nodes (13): Props, Props, DARK_FACE, LIGHT_FACE, logoFace(), monogramLetter(), Rgb, rgbToOklch() (+5 more)

### Community 122 - "scene-test.mjs"
Cohesion: 0.15
Nodes (10): CATS, clear, dist, pending, TOOLS, INDEX_BUDGET_GZIP, SCENE_MAX_SIDE, SceneIndex (+2 more)

### Community 123 - "Header.astro"
Cohesion: 0.21
Nodes (9): AccountButton(), AuthButton(), PersonIcon(), compare, more, primary, Props, requestSignIn() (+1 more)

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "health.yml"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

### Community 126 - "ColorTool.tsx"
Cohesion: 0.17
Nodes (16): ColorPicker(), pick(), ColorInput(), ColorTool(), Copy(), Swatch(), useColor(), alpha() (+8 more)

### Community 127 - "ToolExplorer.tsx"
Cohesion: 0.13
Nodes (20): names(), Props, CURRENCIES, DIGITS, Load, PageState, Props, View (+12 more)

### Community 128 - "cron.ts"
Cohesion: 0.18
Nodes (13): CronTool(), run(), EXAMPLES, CRON_FIELDS, CronField, CronSchedule, dayMatches(), describeCron() (+5 more)

### Community 129 - "search.ts"
Cohesion: 0.24
Nodes (11): Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords(), rank(), stem() (+3 more)

### Community 130 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 131 - "pages/index.astro"
Cohesion: 0.07
Nodes (34): name(), nameOf(), compareEntry(), comparisonsWith(), headlineComparisons, toolsInCategory(), trendOf(), shortName() (+26 more)

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "labels.ts"
Cohesion: 0.12
Nodes (15): Props, rows, Props, rows, audiencesForTool(), recentlyAdded(), trendMovement(), freeRow() (+7 more)

### Community 134 - "playDemo"
Cohesion: 0.47
Nodes (5): playDemo(), stop(), yieldNow(), run(), searchTools()

### Community 136 - "health-decision.yml"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 137 - "config.ts"
Cohesion: 0.13
Nodes (18): ConfigTool(), run(), REGEX_TIMEOUT_MS, runRegexJob(), FLAGS, RegexTester(), run(), ConfigFormat (+10 more)

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

### Community 140 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 145 - "index.ts"
Cohesion: 0.19
Nodes (17): GET(), normalizeTarget(), rateKey(), API_ERRORS, ApiErrorCode, problemType(), RATE_LIMIT_PERIOD_SECONDS, RFC-9457 (+9 more)

### Community 146 - "auth.ts"
Cohesion: 0.12
Nodes (13): ALL_PROVIDERS, configured, enabled, FIREBASE_IDS, googleClientId, GoogleIdentity, LinkRequiredError, loadScript() (+5 more)

### Community 147 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 148 - "SignInDialog.tsx"
Cohesion: 0.19
Nodes (13): Mode, PROVIDERS, TITLES, SignInOptions(), connect(), errorCode(), isCancelled(), linkedProviders() (+5 more)

### Community 149 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 150 - "firebase"
Cohesion: 0.30
Nodes (15): firebase, submitEmail(), afterSignIn(), confirmAge(), connectProvider(), createEmailAccount(), credentialFromError(), linkPending() (+7 more)

### Community 151 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 152 - "CollectionSaveButton.tsx"
Cohesion: 0.30
Nodes (9): CollectionSaveButton(), Props, StackToolButton(), CollectionField, CollectionOutcome, saveMessage(), WHAT, CollectionSave (+1 more)

### Community 153 - "RandomTool.tsx"
Cohesion: 0.32
Nodes (11): Mode, RandomTool(), go(), whole(), LIST_MAX, listItems(), makePassword(), pickFromList() (+3 more)

### Community 154 - "steps"
Cohesion: 0.18
Nodes (11): NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env, id, if (+3 more)

### Community 155 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 156 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 157 - "ui.ts"
Cohesion: 0.22
Nodes (8): SEARCH_PARAMS, THEME_COLORS, THEME_KEY, THEME_SCRIPT, VERSE_PLAIN_KEY, isMac, openSearch(), reduceMotion

### Community 158 - "tool-hues.mjs"
Cohesion: 0.28
Nodes (8): DAY, NIGHT, rgb(), TOOL_HUES_FILE, toolHuesCss(), HUE_STEP, oklchToRgb(), toSrgb()

### Community 159 - "[...removed].astro"
Cohesion: 0.22
Nodes (6): categoryById, capability, description, others, RemovedNote, { slug, note }

### Community 160 - "ageStep.ts"
Cohesion: 0.39
Nodes (8): announce(), holdAccount(), isHeld(), releaseAccount(), stored(), whileChecking(), signInAndHoldNew(), signedInUser()

### Community 161 - "SignInDialog"
Cohesion: 0.39
Nodes (7): SignInDialog(), finish(), run(), under18(), clearPendingLink(), declineAge(), registerSignInDialog()

### Community 162 - "audiences.ts"
Cohesion: 0.38
Nodes (5): IndiaNote, rupeePlans(), on, rows, year

### Community 163 - "toolLook.ts"
Cohesion: 0.60
Nodes (4): hueStep(), tileLook(), sceneAtlas(), toolLooks()

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `gfm`, `strikethrough`, `tables`, `taskListItems` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1533 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `messageOf` to `cron.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `utility.ts`, `config.ts`, `toolbox-test.mjs`, `OG Images`, `SEO and Share Links`, `SignInDialog.tsx`, `Package Scripts`, `CollectionSaveButton.tsx`, `RandomTool.tsx`, `Package`, `Save and Progress`, `Discover`, `Catalog Migration`, `PR Body Builder`, `Live Check`, `PipelineWorkflow.tsx`, `textDiff.ts`, `Package`, `Package`, `textTools.ts`, `mediaJob.ts`, `ToolTile.tsx`, `limits.ts`, `toolbox/[slug].astro`, `AiTextTool.tsx`, `firebase.ts`, `CompareBuilder.tsx`, `Header.astro`, `ColorTool.tsx`, `ToolExplorer.tsx`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `gfm`, `strikethrough` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `utility.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07317073170731707 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `notify-review.sh script` to `health-pr.yml`, `Weekly Workflow`, `health-decision.yml`, `discover.yml`, `Discovery PR Workflow`, `trends.yml`, `Live Check`, `Auto Merge Workflow`, `health.yml`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `health-decision.yml` to `decide`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09620721554116558 - nodes in this community are weakly interconnected._