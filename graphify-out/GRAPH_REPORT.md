# Graph Report - AiToolVerse  (2027-01-01)

## Corpus Check
- 326 files · ~312,111 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3758 nodes · 8765 edges · 157 communities (142 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 87 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `869e22bc`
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
- json.ts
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
- Copy Rules
- messageOf
- Water
- Base.astro
- Health Decision
- Package
- formatBytes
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
- limits.ts
- compare-test.mjs
- media.ts
- health-pr.yml
- index.ts
- ToolExplorer
- offer.ts
- answer-test.mjs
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
- [capability]/index.astro
- Encoder
- CompareBuilder.tsx
- scene.ts
- scene-test.mjs
- Header.astro
- xml.ts
- health.yml
- stack-test.mjs
- browserTools.ts
- cron.ts
- search.ts
- decide
- pages/index.astro
- agent-ready/index.astro
- publish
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
- PdfCompress.tsx
- workflowView.ts
- env
- decide
- open
- Verse
- env
- ShareButton
- reasonsFor
- bindPlanet
- privacy.astro
- overrides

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
- `rankFn()` --calls--> `rank()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/search.ts
- `search()` --calls--> `searchTools()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/intent.ts
- `intentOf()` --calls--> `parseQuery()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/intent.ts
- `keys()` --calls--> `extractConstraints()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/intent.ts

## Import Cycles
- None detected.

## Communities (157 total, 15 thin omitted)

### Community 0 - "utility.ts"
Cohesion: 0.05
Nodes (70): ColorPicker(), open(), pick(), ColorInput(), ColorTool(), Copy(), Swatch(), useColor() (+62 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (62): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+54 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.09
Nodes (43): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+35 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "steps"
Cohesion: 0.20
Nodes (10): steps, id, if, name, run, uses, with, cache (+2 more)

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
Cohesion: 0.05
Nodes (40): compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong(), goals, hasAlternativesPage(), HEADLINE_MATCHUPS (+32 more)

### Community 9 - "toolbox-test.mjs"
Cohesion: 0.06
Nodes (32): bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng() (+24 more)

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
Cohesion: 0.12
Nodes (16): steps, ATTENTION, HEALTH_FLAGGED_FILE, HEALTH_REPORT_FILE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+8 more)

### Community 14 - "OG Images"
Cohesion: 0.13
Nodes (32): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+24 more)

### Community 15 - "Search Palette"
Cohesion: 0.10
Nodes (35): rules, CollectionSaveButton(), Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, CollectionField (+27 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.24
Nodes (16): marked, preview(), ALIGN, Blocks(), Inline(), run(), block(), decodeEntities() (+8 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.07
Nodes (31): capability, Props, tools, Props, tools, Audience, IndiaData, IndiaNote (+23 more)

### Community 21 - "Package Scripts"
Cohesion: 0.08
Nodes (35): devDependencies, @anthropic-ai/sdk@^1.25.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/zalando-sans@^5.3.1, @fontsource/zalando-sans-semiexpanded@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+27 more)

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
Cohesion: 0.08
Nodes (33): astro, audiencesForCapability(), capabilities, pipelines, tools, toolsWithCapability(), midSentence(), clip() (+25 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.09
Nodes (55): FORMATS, Item, Mode, pagesWord(), addFiles(), fail(), run(), POSITIONS (+47 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "lib/types.ts"
Cohesion: 0.08
Nodes (40): Props, rows, Props, Props, FlowTool, Props, PriceLabel(), Props (+32 more)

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
Nodes (19): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.11, @astrojs/sitemap@^3.7.8, @tailwindcss/vite@^4.3.5 (+11 more)

### Community 33 - "Package"
Cohesion: 0.06
Nodes (36): dependencies, astro@^7.5.3, csso@^5.0.5, diff@^10.0.1, firebase@^13.5.1, @fontsource-variable/zalando-sans@^6.0.2, @fontsource-variable/zalando-sans-semiexpanded@^6.0.2, gifenc@^1.0.3 (+28 more)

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
Cohesion: 0.05
Nodes (49): EverydayMode, MediaMode, VideoMode, Props, MAX_MATCHES, MAX_PATTERN, LIST_MAX, RANDOM_COUNT_MAX (+41 more)

### Community 39 - "Save and Progress"
Cohesion: 0.09
Nodes (50): edit(), COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), clearShortlistScope(), applyPatch() (+42 more)

### Community 40 - "Discover"
Cohesion: 0.11
Nodes (30): asStackTool(), capLabel, CURRENCIES, digits(), label(), load(), Loaded, Props (+22 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (32): scripts, build, changes, check, dev, discover, health, logos (+24 more)

### Community 42 - "json.ts"
Cohesion: 0.11
Nodes (25): Indent, JsonTool(), check(), show(), KIND, checkJson(), Fail, formatJson() (+17 more)

### Community 43 - "sceneAtlas.ts"
Cohesion: 0.14
Nodes (18): LOGO_SIDE, MARK_SIDE, monogramFace(), SCENE_CELL, sceneCell(), SceneLayout, TileFace, AtlasTool (+10 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.06
Nodes (78): Age(), attempt(), DateCalc(), whole(), DateDifference(), DateField(), ErrorLine(), EverydayTool() (+70 more)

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
Cohesion: 0.07
Nodes (35): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+27 more)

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
Cohesion: 0.08
Nodes (47): RFC-4180, DataTool(), done(), failed(), run(), INPUT, Mode, NAME (+39 more)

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
Nodes (55): profile, Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId (+47 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.12
Nodes (20): PipelineWorkflow(), shareUrl(), plural(), decodeWorkflow(), DropReason, encodeWorkflow(), freeToStart(), Picks (+12 more)

### Community 68 - "messageOf"
Cohesion: 0.07
Nodes (57): react, BaseTool(), bases(), run(), show(), NAMED, CodeTool(), ConfigTool() (+49 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Base.astro"
Cohesion: 0.08
Nodes (14): year, action, Props, months, Props, Props, weeklyIssues, WeeklyIssue (+6 more)

### Community 71 - "Health Decision"
Cohesion: 0.06
Nodes (48): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+40 more)

### Community 72 - "Package"
Cohesion: 0.22
Nodes (19): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+11 more)

### Community 73 - "formatBytes"
Cohesion: 0.09
Nodes (46): IconTool(), ImageClean(), ImagesToPdf(), addFiles(), Item, PAPERS, ACTION, head() (+38 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.06
Nodes (40): ANCHORS, EXT, ImageEdit(), pick(), run(), Mode, RATIOS, TYPES (+32 more)

### Community 76 - "createVerse"
Cohesion: 0.21
Nodes (16): createVerse(), draw(), fail(), frame(), layoutChart(), readCells(), resize(), slotOf() (+8 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.11
Nodes (23): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), Constraints (+15 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.08
Nodes (26): Props, comparisonsWith(), ACCESS_LABEL, LABEL, ORDER, PrivacyRow, privacyRows(), VALUE (+18 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.09
Nodes (28): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+20 more)

### Community 87 - "Tool"
Cohesion: 0.11
Nodes (29): alternativesFor(), categories, categoryOf(), priceCheckFor(), toolsInCategory(), longDate(), FACT_LABEL, homeMarkdown() (+21 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.12
Nodes (29): REGEX_TIMEOUT_MS, runRegexJob(), lines(), Mode, done(), run(), ToolboxErrorCode, ctx (+21 more)

### Community 90 - "free.astro"
Cohesion: 0.08
Nodes (33): dir, real, taxonomy, today, Props, rows, freeListFor(), FREE_LIST_MIN (+25 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "mediaJob.ts"
Cohesion: 0.13
Nodes (27): mediabunny@^1.66.8, mediabunny, addSoundToVideo(), convertAudio(), decodeSound(), formatFor(), MergeOptions, mergeVideos() (+19 more)

### Community 93 - "steps"
Cohesion: 0.11
Nodes (18): CHECKED, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE (+10 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (31): adoptGuestShortlist(), shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries (+23 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "imageFiles.ts"
Cohesion: 0.19
Nodes (17): run(), ICON_SIZES, ascii(), concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+9 more)

### Community 97 - "limits.ts"
Cohesion: 0.14
Nodes (18): ACTION, DROP, htmlToMarkdown(), LIMITS, Sized, countText(), seg(), TextCount (+10 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "media.ts"
Cohesion: 0.10
Nodes (35): pdfjs-dist, Base64Tool(), run(), Done, EXT, run(), openPdf(), PageImage (+27 more)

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
Nodes (48): on, Props, rows, rivalGroupOf(), asBilled(), facetsOf(), formatPrice(), FRESH_DAYS (+40 more)

### Community 104 - "answer-test.mjs"
Cohesion: 0.16
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

### Community 105 - "codeMinify.ts"
Cohesion: 0.16
Nodes (19): run(), EXT, EXT, run(), checkCode(), CODE_LANGUAGES, CodeLanguage, guessLanguage() (+11 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "auth.ts"
Cohesion: 0.05
Nodes (78): firebase, AccountButton(), AuthButton(), PersonIcon(), ConfirmEmailNotice(), resend(), Mode, PROVIDERS (+70 more)

### Community 109 - "fact-changes.mjs"
Cohesion: 0.14
Nodes (17): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+9 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.12
Nodes (20): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+12 more)

### Community 111 - "home.ts"
Cohesion: 0.11
Nodes (17): ToolHit, ToolSearch, canvas, context, form, input, list, note (+9 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.12
Nodes (22): CURRENCIES, DIGITS, Load, PageState, reasonFor(), View, Check, Constraint (+14 more)

### Community 113 - "Verse"
Cohesion: 0.25
Nodes (8): el(), rememberPlain(), sceneOff(), seat(), seatTiles(), show(), startScene(), wireScene()

### Community 115 - "engine.ts"
Cohesion: 0.25
Nodes (6): HALF, Ring, Slot, Stage, tileGeometry(), VerseData

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

### Community 118 - "[capability]/index.astro"
Cohesion: 0.08
Nodes (20): categoryById, pipelinesForCapability(), { capability }, category, flows, free, jobPrompts, lastChecked (+12 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.13
Nodes (18): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), Props (+10 more)

### Community 121 - "scene.ts"
Cohesion: 0.13
Nodes (15): Props, ATLAS_BUDGET, DARK_FACE, INDEX_BUDGET_GZIP, LIGHT_FACE, logoFace(), monogramLetter(), oklchToRgb() (+7 more)

### Community 122 - "scene-test.mjs"
Cohesion: 0.13
Nodes (11): sharp@^0.35.6, sharp, CATS, clear, dist, pending, TOOLS, SCENE_MAX_SIDE (+3 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "health.yml"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

### Community 126 - "stack-test.mjs"
Cohesion: 0.15
Nodes (9): chat, cheap, free, other, plus, stale, tools, Charge (+1 more)

### Community 127 - "browserTools.ts"
Cohesion: 0.31
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 128 - "cron.ts"
Cohesion: 0.16
Nodes (15): cronstrue@^3.71.0, cronstrue, CronTool(), run(), EXAMPLES, CRON_FIELDS, CronField, CronSchedule (+7 more)

### Community 129 - "search.ts"
Cohesion: 0.20
Nodes (13): minisearch@^7.3.0, minisearch, Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords() (+5 more)

### Community 130 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 131 - "pages/index.astro"
Cohesion: 0.07
Nodes (41): CompareView(), name(), Props, Row(), SourceLink(), PathCard(), Props, ToolAvatar() (+33 more)

### Community 132 - "agent-ready/index.astro"
Cohesion: 0.50
Nodes (3): how, icons, safely

### Community 133 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 134 - "playDemo"
Cohesion: 0.38
Nodes (6): playDemo(), stop(), yieldNow(), run(), searchTools(), wireSearch()

### Community 136 - "health-decision.yml"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 137 - "config.ts"
Cohesion: 0.24
Nodes (11): run(), ConfigFormat, ConfigResult, configToJson(), count(), guessConfigFormat(), parseEnv(), parseIni() (+3 more)

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

### Community 140 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 145 - "PdfCompress.tsx"
Cohesion: 0.24
Nodes (10): run(), encodeJpeg(), LEVELS, run(), outName(), pdfBlob(), COMPRESS_LEVELS, CompressLevel (+2 more)

### Community 146 - "workflowView.ts"
Cohesion: 0.36
Nodes (8): chargeOf(), CurrencyTotal, totals(), OWN, perMonth(), startCost(), WorkflowCost, workflowCost()

### Community 147 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 148 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 149 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 151 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 152 - "ShareButton"
Cohesion: 0.53
Nodes (4): ShareButton(), ShareIcon(), shareLink(), ShareResult

### Community 153 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 154 - "bindPlanet"
Cohesion: 0.60
Nodes (5): bindChart(), bindPlanet(), end(), pickAt(), setHover()

### Community 155 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

### Community 156 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `RFC-9457`, `gfm`, `strikethrough`, `tables` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1526 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `messageOf` to `utility.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `cron.ts`, `toolbox-test.mjs`, `OG Images`, `Search Palette`, `PdfCompress.tsx`, `SEO and Share Links`, `Package Scripts`, `ShareButton`, `Category and Capability Pages`, `lib/types.ts`, `Package`, `Save and Progress`, `Discover`, `json.ts`, `Catalog Migration`, `PR Body Builder`, `Live Check`, `Package`, `formatBytes`, `Package`, `textTools.ts`, `imageFiles.ts`, `limits.ts`, `media.ts`, `codeMinify.ts`, `AiTextTool.tsx`, `auth.ts`, `ToolExplorer.tsx`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.101) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-9457`, `gfm` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `utility.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.04908160192713038 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `notify-review.sh script` to `health-pr.yml`, `Weekly Workflow`, `health-decision.yml`, `discover.yml`, `Discovery PR Workflow`, `Trends Workflow`, `Live Check`, `Auto Merge Workflow`, `health.yml`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05209274314965372 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `Visual` to `Visual`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._