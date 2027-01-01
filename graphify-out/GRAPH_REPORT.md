# Graph Report - AiToolVerse  (2027-01-01)

## Corpus Check
- 333 files · ~318,459 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 3, .jsonc 2, .rules 1)

## Summary
- 3790 nodes · 8849 edges · 153 communities (139 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 88 edges (avg confidence: 0.81)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `013415e2`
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
- compare/[slug].astro
- limits.ts
- with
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
- stackView.ts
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
- Live Check
- Live Check
- Visual
- Visual
- workflow.ts
- firebase.ts
- Water
- lib/types.ts
- Health Decision
- PipelineProgress.tsx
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
- StackPanel.tsx
- steps
- palette.ts
- release-review.mjs
- imageFiles.ts
- reasonsFor
- compare-test.mjs
- media.ts
- health-pr.yml
- index.ts
- ToolExplorer.tsx
- offer.ts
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
- config.ts
- engine.ts
- with
- pr-body.mjs
- [capability]/index.astro
- Encoder
- CompareBuilder.tsx
- RandomTool.tsx
- stack-test.mjs
- Header.astro
- xml.ts
- discovery-pr.yml
- publish
- browserTools.ts
- cron.ts
- search.ts
- open
- LoremTool.tsx
- agent-ready/index.astro
- decide
- playDemo
- health-decision.yml
- ref_node_assert
- turndown
- @playwright/test
- steps
- gfm
- strikethrough
- tables
- taskListItems
- compareTools
- auth.ts
- env
- rowProps
- open
- bindPlanet
- env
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
- `TOOLS` --calls--> `facetsOf()`  [EXTRACTED]
  scripts/search-test.mjs → src/lib/offer.ts
- `browser()` --calls--> `createShortlistStore()`  [EXTRACTED]
  scripts/shortlist-test.mjs → src/lib/shortlistStore.ts
- `call()` --calls--> `fetch()`  [EXTRACTED]
  scripts/agent-check-test.mjs → worker/index.ts
- `inRange()` --calls--> `wordCount()`  [EXTRACTED]
  scripts/answer-test.mjs → src/lib/answer.ts
- `names()` --calls--> `matchBrowserTools()`  [EXTRACTED]
  scripts/toolbox-test.mjs → src/lib/browserTools.ts

## Import Cycles
- None detected.

## Communities (153 total, 14 thin omitted)

### Community 0 - "utility.ts"
Cohesion: 0.09
Nodes (28): SETS, AMBIGUOUS, bad(), channel(), checkPassword(), clamp(), Hsl, hslToRgb() (+20 more)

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
Cohesion: 0.08
Nodes (31): ACCESS_RANK, bestBy(), catalog, CATEGORY_ROWS, Cell, cellsFor(), commonBasis(), CompareModel (+23 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "catalog.ts"
Cohesion: 0.05
Nodes (36): compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong(), goals, hasAlternativesPage(), HEADLINE_MATCHUPS (+28 more)

### Community 8 - "compare/[slug].astro"
Cohesion: 0.09
Nodes (29): CompareView(), name(), Props, Row(), SourceLink(), comparisonsWith(), headlineComparisons, trendOf() (+21 more)

### Community 9 - "limits.ts"
Cohesion: 0.14
Nodes (20): decode(), Indent, KIND, ECC_LABEL, QrTool(), save(), savePng(), WordCount() (+12 more)

### Community 10 - "with"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "steps"
Cohesion: 0.12
Nodes (16): NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, steps, continue-on-error, env, id (+8 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.10
Nodes (35): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+27 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.04
Nodes (63): jsqr, pdf-lib, bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg() (+55 more)

### Community 15 - "Search Palette"
Cohesion: 0.09
Nodes (38): rules, Props, ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, COLLECTION_WRITES, CollectionField, CollectionOutcome (+30 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.19
Nodes (19): marked@^18.4.4, marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool() (+11 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "catalog.ts"
Cohesion: 0.06
Nodes (34): capability, pieces, Props, tools, Props, tools, Audience, IndiaData (+26 more)

### Community 21 - "Package Scripts"
Cohesion: 0.07
Nodes (40): devDependencies, @anthropic-ai/sdk@^1.25.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/zalando-sans@^5.3.1, @fontsource/zalando-sans-semiexpanded@^5.3.1, @phosphor-icons/core@^2.1.1, satori@^0.67.1 (+32 more)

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
Cohesion: 0.11
Nodes (23): categoryById, midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode() (+15 more)

### Community 26 - "toolbox-test.mjs"
Cohesion: 0.09
Nodes (56): FORMATS, Item, Mode, pagesWord(), addFiles(), fail(), run(), POSITIONS (+48 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "codeMinify.ts"
Cohesion: 0.16
Nodes (19): run(), EXT, EXT, run(), checkCode(), CODE_LANGUAGES, CodeLanguage, guessLanguage() (+11 more)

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
Nodes (34): dependencies, astro@^7.5.3, csso@^5.0.5, diff@^10.0.1, firebase@^13.5.1, @fontsource-variable/zalando-sans@^6.0.2, @fontsource-variable/zalando-sans-semiexpanded@^6.0.2, gifenc@^1.0.3 (+26 more)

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
Cohesion: 0.08
Nodes (31): Props, WORDS_PER_MINUTE, MAX_EDITS, MAX_MATCHES, MAX_PATTERN, LIST_MAX, SLUG_MAX_LINES, TOOLBOX_ART (+23 more)

### Community 39 - "Save and Progress"
Cohesion: 0.12
Nodes (40): edit(), isValidProfile(), clearShortlistScope(), applyPatch(), cachedUserData(), Change, changeAccount(), changeGuest() (+32 more)

### Community 40 - "stackView.ts"
Cohesion: 0.15
Nodes (14): Charge, Constraints, saving(), StackTool, Totals, CheaperOption, MAX_SEATS, Missing (+6 more)

### Community 41 - "Package"
Cohesion: 0.06
Nodes (32): scripts, build, changes, check, dev, discover, health, logos (+24 more)

### Community 42 - "with"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 43 - "scene.ts"
Cohesion: 0.06
Nodes (53): CATS, clear, dist, pending, TOOLS, DAY, NIGHT, rgb() (+45 more)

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
Cohesion: 0.06
Nodes (51): Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId, STEPS (+43 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "workflow.ts"
Cohesion: 0.23
Nodes (11): decodeWorkflow(), DropReason, freeToStart(), Picks, progressKey(), resolveWorkflow(), SHARE_VERSION, stepIds() (+3 more)

### Community 68 - "firebase.ts"
Cohesion: 0.15
Nodes (16): ConfirmEmailNotice(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation(), config (+8 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "lib/types.ts"
Cohesion: 0.05
Nodes (43): action, Props, Props, FlowTool, Props, Props, months, Props (+35 more)

### Community 71 - "Health Decision"
Cohesion: 0.06
Nodes (48): baseHeaders(), connector, CORS, Env, handle(), ICONS, Id, INSTRUCTIONS (+40 more)

### Community 72 - "PipelineProgress.tsx"
Cohesion: 0.20
Nodes (17): react-dom@^19.3.1, react-dom, PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged() (+9 more)

### Community 73 - "messageOf"
Cohesion: 0.07
Nodes (73): react, Base64Tool(), run(), IconTool(), Done, EXT, ImageClean(), run() (+65 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "Package"
Cohesion: 0.08
Nodes (34): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+26 more)

### Community 76 - "createVerse"
Cohesion: 0.21
Nodes (16): createVerse(), draw(), fail(), frame(), layoutChart(), readCells(), resize(), slotOf() (+8 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.10
Nodes (29): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), chargeOf() (+21 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.05
Nodes (36): year, Props, Props, Props, stepAlternatives(), LABEL, ORDER, PrivacyRow (+28 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.12
Nodes (23): RowStatus, ACCESS_SHORT, CellView, cellView(), compareView(), headlineOf(), moreOf(), factLine() (+15 more)

### Community 87 - "Tool"
Cohesion: 0.08
Nodes (44): astro, alternativesFor(), categories, categoryOf(), compareEntry(), pipelines, pipelinesUsingTool(), priceCheckFor() (+36 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "textTools.ts"
Cohesion: 0.14
Nodes (27): lines(), Mode, TextTools(), done(), run(), ctx, Job, cap() (+19 more)

### Community 90 - "free.astro"
Cohesion: 0.10
Nodes (26): dir, real, taxonomy, today, Props, rows, FREE_LIST_MIN, FreeList (+18 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "StackPanel.tsx"
Cohesion: 0.16
Nodes (20): asStackTool(), capLabel, CURRENCIES, digits(), label(), load(), Loaded, Props (+12 more)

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
Cohesion: 0.12
Nodes (28): run(), head(), read(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts (+20 more)

### Community 97 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "media.ts"
Cohesion: 0.05
Nodes (71): mediabunny, pdfjs-dist, addSoundToVideo(), convertAudio(), decodeSound(), formatFor(), MergeOptions, mergeVideos() (+63 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "ToolExplorer.tsx"
Cohesion: 0.13
Nodes (15): capLabel, SharedStack(), CompareToggle(), Props, SaveToggle(), ToolActions(), readView(), today() (+7 more)

### Community 103 - "offer.ts"
Cohesion: 0.06
Nodes (53): on, Props, rows, PriceLabel(), rivalGroupOf(), withFacets(), FreeEntry, asBilled() (+45 more)

### Community 104 - "answer-test.mjs"
Cohesion: 0.17
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

### Community 105 - "toolbox/[slug].astro"
Cohesion: 0.05
Nodes (53): CodeTool(), EverydayMode, HtmlMarkdownTool(), run(), MediaMode, MinifyTool(), CodeBlock(), Indent (+45 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "ColorTool.tsx"
Cohesion: 0.17
Nodes (16): ColorPicker(), pick(), ColorInput(), ColorTool(), Copy(), Swatch(), useColor(), alpha() (+8 more)

### Community 109 - "fact-changes.mjs"
Cohesion: 0.14
Nodes (17): after, { all, added }, baseFiles, before, CHANGES_FILE, git(), proposed, removedFile (+9 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.12
Nodes (20): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+12 more)

### Community 111 - "home.ts"
Cohesion: 0.09
Nodes (23): encodeWorkflow(), ToolHit, ToolSearch, canvas, carryChoices(), context, form, input (+15 more)

### Community 112 - "searchView.ts"
Cohesion: 0.11
Nodes (24): Props, CURRENCIES, DIGITS, Load, PageState, reasonFor(), View, Check (+16 more)

### Community 113 - "Verse"
Cohesion: 0.25
Nodes (8): el(), rememberPlain(), sceneOff(), seat(), seatTiles(), show(), startScene(), wireScene()

### Community 114 - "config.ts"
Cohesion: 0.24
Nodes (12): ConfigTool(), run(), ConfigFormat, ConfigResult, configToJson(), count(), guessConfigFormat(), parseEnv() (+4 more)

### Community 115 - "engine.ts"
Cohesion: 0.12
Nodes (7): HALF, Ring, Slot, Stage, tileGeometry(), Verse, VerseData

### Community 116 - "with"
Cohesion: 0.18
Nodes (11): with, add-paths, body-path, branch, cache, commit-message, delete-branch, labels (+3 more)

### Community 117 - "pr-body.mjs"
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

### Community 118 - "[capability]/index.astro"
Cohesion: 0.05
Nodes (38): Props, rows, Props, picked, Props, rows, Props, SIZES (+30 more)

### Community 119 - "Encoder"
Cohesion: 0.29
Nodes (3): gifenc, Encoder, Palette

### Community 120 - "CompareBuilder.tsx"
Cohesion: 0.08
Nodes (35): CollectionSaveButton(), Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug() (+27 more)

### Community 121 - "RandomTool.tsx"
Cohesion: 0.32
Nodes (11): Mode, RandomTool(), go(), whole(), listItems(), makePassword(), pickFromList(), RANDOM_COUNT_MAX (+3 more)

### Community 122 - "stack-test.mjs"
Cohesion: 0.15
Nodes (8): chat, cheap, free, other, plus, stale, tools, cheaperCandidates()

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "xml.ts"
Cohesion: 0.20
Nodes (12): badAmp(), Element, formatXml(), inline(), isBlank(), lineColumn(), Node, parseXml() (+4 more)

### Community 125 - "discovery-pr.yml"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+2 more)

### Community 126 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 127 - "browserTools.ts"
Cohesion: 0.31
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 128 - "cron.ts"
Cohesion: 0.16
Nodes (15): cronstrue@^3.71.0, cronstrue, CronTool(), run(), EXAMPLES, CRON_FIELDS, CronField, CronSchedule (+7 more)

### Community 129 - "search.ts"
Cohesion: 0.20
Nodes (13): minisearch@^7.3.0, minisearch, Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords() (+5 more)

### Community 130 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 131 - "LoremTool.tsx"
Cohesion: 0.24
Nodes (10): LoremTool(), make(), UNITS, between(), LOREM_MAX, LoremUnit, makeLorem(), sentences() (+2 more)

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

### Community 137 - "ref_node_assert"
Cohesion: 0.38
Nodes (3): profile, STACK_SHARE_MAX, stackPath()

### Community 138 - "turndown"
Cohesion: 0.50
Nodes (3): turndown@^7.2.5, turndown, turndown-plugin-gfm

### Community 140 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

### Community 145 - "compareTools"
Cohesion: 0.29
Nodes (6): viewOf(), compareTools(), isFailed(), rankByPriority(), sameValue(), statusOf()

### Community 146 - "auth.ts"
Cohesion: 0.07
Nodes (64): firebase, AccountButton(), AuthButton(), PersonIcon(), resend(), Mode, PROVIDERS, SignInDialog() (+56 more)

### Community 147 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 149 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 150 - "bindPlanet"
Cohesion: 0.60
Nodes (5): bindChart(), bindPlanet(), end(), pickAt(), setHover()

### Community 151 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 157 - "privacy.astro"
Cohesion: 0.50
Nodes (3): analytics, newsletter, oneTap

## Knowledge Gaps
- **11 isolated node(s):** `RFC-9457`, `gfm`, `strikethrough`, `tables`, `taskListItems` (+6 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1542 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `messageOf` to `cron.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `LoremTool.tsx`, `utility.ts`, `limits.ts`, `OG Images`, `Search Palette`, `auth.ts`, `SEO and Share Links`, `Package Scripts`, `toolbox-test.mjs`, `codeMinify.ts`, `Package`, `Save and Progress`, `Catalog Migration`, `PR Body Builder`, `Live Check`, `firebase.ts`, `PipelineProgress.tsx`, `Package`, `textTools.ts`, `StackPanel.tsx`, `media.ts`, `ToolExplorer.tsx`, `toolbox/[slug].astro`, `AiTextTool.tsx`, `ColorTool.tsx`, `searchView.ts`, `config.ts`, `CompareBuilder.tsx`, `RandomTool.tsx`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `gfm`, `strikethrough` to the rest of the system?**
  _11 weakly-connected nodes found - possible missing edges._
- **Should `utility.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08669354838709678 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `notify-review.sh script` to `health-pr.yml`, `health-decision.yml`, `discover.yml`, `with`, `with`, `Health Workflow`, `Live Check`, `Auto Merge Workflow`, `discovery-pr.yml`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `Package` to `Package Scripts`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._