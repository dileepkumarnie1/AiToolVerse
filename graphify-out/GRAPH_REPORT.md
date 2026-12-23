# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 281 files · ~251,444 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 3184 nodes · 7157 edges · 137 communities (127 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `37cd3036`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- firebase.ts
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
- Base.astro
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
- WebMCP Tools
- Save and Progress
- stackView.ts
- Package
- Assessment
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
- Package
- Visual
- Visual
- image.ts
- Rss.Xml
- costs-test.mjs
- tools/[slug].astro
- lib/compareView.ts
- Tool
- worker/pages.ts
- toolbox/[slug].astro
- free.astro
- steps
- yaml.ts
- steps
- palette.ts
- release-review.mjs
- limits.ts
- Assessment.tsx
- compare-test.mjs
- ToolAvatar
- health-pr.yml
- index.ts
- jsonDiff
- offer.ts
- pages/index.astro
- StackPanel.tsx
- discover.yml
- react
- auth.ts
- SignInDialog.tsx
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- firebase
- rowProps
- CollectionSaveButton.tsx
- with
- pr-body.mjs
- @playwright/test
- Encoder
- CompareBuilder.tsx
- [audience].astro
- ageStep.ts
- Header.astro
- searchView.ts
- ui.ts
- reasonsFor
- browserTools.ts
- publish
- decide
- SignInDialog
- PipelineWorkflow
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
8. `scripts` - 30 edges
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

## Communities (137 total, 10 thin omitted)

### Community 0 - "firebase.ts"
Cohesion: 0.14
Nodes (17): ConfirmEmailNotice(), resend(), SuggestForm(), submit(), Target, useCorrectionTarget(), needsEmailConfirmation(), refreshEmailConfirmation() (+9 more)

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
Nodes (43): compareEntry(), compareSlug(), comparisonBySlug, comparisonFor(), comparisons, comparisonsAmong(), goals, hasAlternativesPage() (+35 more)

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
Cohesion: 0.11
Nodes (37): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+29 more)

### Community 15 - "Search Palette"
Cohesion: 0.09
Nodes (37): rules, ACCOUNT_FIELDS, COLLECTION_FIELDS, COLLECTION_WRITES, CollectionResult, compareKey(), decodeCompare(), decodeWorkflow() (+29 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.12
Nodes (17): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+9 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.21
Nodes (18): marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool(), run() (+10 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Base.astro"
Cohesion: 0.05
Nodes (34): year, Props, audiencesForCapability(), capabilities, categories, categoryById, pipelinesForCapability(), toolsWithCapability() (+26 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (31): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, axe-core@^4.14.1, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1 (+23 more)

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
Cohesion: 0.12
Nodes (24): astro, pipelines, midSentence(), clip(), FONTS, h(), logoCache, logoData() (+16 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.10
Nodes (52): FORMATS, Item, Mode, pagesWord(), addFiles(), fail(), run(), POSITIONS (+44 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (42): intentOf(), keys(), ALT_PATTERNS, Bare, checkConstraint(), combineConstraints(), compact(), createNameIndex() (+34 more)

### Community 28 - "lib/types.ts"
Cohesion: 0.06
Nodes (37): action, Props, Props, rows, Props, Props, Props, months (+29 more)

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
Nodes (11): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+3 more)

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
Cohesion: 0.08
Nodes (28): Props, MAX_ROWS, BASE64_MAX_BYTES, MAX_EDITS, MAX_MATCHES, MAX_PATTERN, TOOLBOX_ART, ToolboxArt (+20 more)

### Community 39 - "Save and Progress"
Cohesion: 0.12
Nodes (40): onAgeStepChange(), isValidProfile(), adoptGuestShortlist(), clearShortlistScope(), applyPatch(), Change, changeAccount(), changeGuest() (+32 more)

### Community 40 - "stackView.ts"
Cohesion: 0.12
Nodes (21): chat, cheap, free, other, plus, stale, tools, Charge (+13 more)

### Community 41 - "Package"
Cohesion: 0.07
Nodes (30): scripts, build, changes, check, dev, discover, health, logos (+22 more)

### Community 42 - "Assessment"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.20
Nodes (16): run(), ascii(), concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes, MIME (+8 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.17
Nodes (16): dir, inRange(), label, real, taxonomy, alternativesAnswer(), ANSWER_MAX, ANSWER_MIN (+8 more)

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

### Community 57 - "PR Body Builder"
Cohesion: 0.13
Nodes (21): RFC-4180, INPUT, Mode, NAME, SEPARATORS, cellJson(), cleanCsv(), CleanOptions (+13 more)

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
Nodes (37): BUDGET_OPTIONS, capLabel, Dashboard(), change(), removeButton(), label(), PathCard(), previousVisit() (+29 more)

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.18
Nodes (11): jobs, visual, continue-on-error, id, if, name, run, uses (+3 more)

### Community 67 - "Copy Rules"
Cohesion: 0.14
Nodes (24): FlowTool, plural(), Props, CurrencyTotal, decodeWorkflow(), DropReason, encodeWorkflow(), freeToStart() (+16 more)

### Community 68 - "Site"
Cohesion: 0.16
Nodes (15): JsonTool(), check(), show(), checkJson(), formatJson(), isError(), JsonCheck, JsonNode (+7 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.17
Nodes (15): MAX_QUERY, ACCESS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits(), parseFilters() (+7 more)

### Community 71 - "Health Decision"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 72 - "Package"
Cohesion: 0.22
Nodes (18): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+10 more)

### Community 73 - "Visual"
Cohesion: 0.20
Nodes (13): minisearch@^7.2.0, minisearch, Candidate, capabilitiesInQuery(), createIndex(), Doc, normalize(), queryWords() (+5 more)

### Community 74 - "Visual"
Cohesion: 0.40
Nodes (5): on, pull_request, branches, paths-ignore, types

### Community 75 - "image.ts"
Cohesion: 0.07
Nodes (40): ANCHORS, EXT, Mode, RATIOS, TYPES, Done, EXT, Format (+32 more)

### Community 76 - "Rss.Xml"
Cohesion: 0.09
Nodes (48): Base64Tool(), run(), IconTool(), Done, EXT, ImageClean(), run(), ImageEdit() (+40 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.10
Nodes (25): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), Constraints (+17 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.04
Nodes (54): Props, Props, Props, comparisonsWith(), headlineComparisons, stepAlternatives(), shortName(), LABEL (+46 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (28): Cell, CompareModel, Evidence, Reason, Row, ACCESS_SHORT, CellView, cellView() (+20 more)

### Community 87 - "Tool"
Cohesion: 0.12
Nodes (29): alternativesFor(), categoryOf(), pipelinesUsingTool(), priceCheckFor(), tools, toolsInCategory(), longDate(), FACT_LABEL (+21 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.10
Nodes (18): Indent, KIND, VideoMode, JsonError, GROUP_PHRASE, relatedPipelines(), aiTools, dataModes (+10 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (30): dir, real, taxonomy, today, Props, rows, freeListFor(), FREE_LIST_MIN (+22 more)

### Community 91 - "steps"
Cohesion: 0.08
Nodes (25): ACTIONABLE, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+17 more)

### Community 92 - "yaml.ts"
Cohesion: 0.29
Nodes (10): DataTool(), done(), failed(), run(), checkLength(), jsonPaths(), parseJsonTree(), jsonToYaml() (+2 more)

### Community 93 - "steps"
Cohesion: 0.11
Nodes (18): CHECKED, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE (+10 more)

### Community 94 - "palette.ts"
Cohesion: 0.12
Nodes (29): shortlist(), BrowserRow, build(), CompareRow, direct(), el(), entries, Entry (+21 more)

### Community 95 - "release-review.mjs"
Cohesion: 0.07
Nodes (24): auditOf(), chain(), changes, count(), ecosystems, factAges, factsList, json() (+16 more)

### Community 96 - "limits.ts"
Cohesion: 0.11
Nodes (29): cannot(), ConvertOptions, convertVideo(), extractAudio(), probe(), run(), stopped(), VideoFormat (+21 more)

### Community 97 - "Assessment.tsx"
Cohesion: 0.08
Nodes (27): profile, Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId (+19 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "ToolAvatar"
Cohesion: 0.29
Nodes (9): CompareView(), name(), Props, Row(), SourceLink(), RowStatus, CompareView, RowView (+1 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.13
Nodes (26): Fetched, isChallenge(), isPublicHostname(), normalizeTarget(), PAGE_CAP, parseRobots(), rateKey(), RawScan (+18 more)

### Community 102 - "jsonDiff"
Cohesion: 0.21
Nodes (14): cellText(), compact(), csvCell(), jsonDiff(), note(), walk(), walk(), jsonToCsv() (+6 more)

### Community 103 - "offer.ts"
Cohesion: 0.06
Nodes (48): on, Props, rows, PriceLabel(), rivalGroupOf(), asBilled(), facetsOf(), FRESH_DAYS (+40 more)

### Community 104 - "pages/index.astro"
Cohesion: 0.15
Nodes (13): lines, stars, bothLogos(), EXAMPLES, featuredPipelines, GOAL_ICON, GOAL_NAME, GOAL_PICKS (+5 more)

### Community 105 - "StackPanel.tsx"
Cohesion: 0.13
Nodes (19): asStackTool(), capLabel, CURRENCIES, digits(), label(), load(), Loaded, Props (+11 more)

### Community 106 - "discover.yml"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 107 - "react"
Cohesion: 0.09
Nodes (34): react, AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel() (+26 more)

### Community 108 - "auth.ts"
Cohesion: 0.12
Nodes (13): ALL_PROVIDERS, configured, enabled, FIREBASE_IDS, googleClientId, GoogleIdentity, LinkRequiredError, loadScript() (+5 more)

### Community 109 - "SignInDialog.tsx"
Cohesion: 0.19
Nodes (13): Mode, PROVIDERS, TITLES, SignInOptions(), connect(), errorCode(), isCancelled(), linkedProviders() (+5 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.08
Nodes (32): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+24 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.06
Nodes (27): bigJpeg(), BT, crc32(), decode(), exifApp1(), JPEG, makeJpeg(), makePng() (+19 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.11
Nodes (20): CompareToggle(), Props, SaveToggle(), ToolActions(), CURRENCIES, DIGITS, Load, PageState (+12 more)

### Community 113 - "firebase"
Cohesion: 0.30
Nodes (15): firebase, submitEmail(), afterSignIn(), confirmAge(), connectProvider(), createEmailAccount(), credentialFromError(), linkPending() (+7 more)

### Community 115 - "CollectionSaveButton.tsx"
Cohesion: 0.27
Nodes (10): CollectionSaveButton(), Props, StackToolButton(), CAPS, CollectionField, CollectionOutcome, saveMessage(), WHAT (+2 more)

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
Nodes (17): Catalog, CompareBuilder(), leftOut(), nameOf(), Detail, listNames(), pairSlug(), Props (+9 more)

### Community 121 - "[audience].astro"
Cohesion: 0.06
Nodes (35): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+27 more)

### Community 122 - "ageStep.ts"
Cohesion: 0.39
Nodes (8): announce(), holdAccount(), isHeld(), releaseAccount(), stored(), whileChecking(), signInAndHoldNew(), signedInUser()

### Community 123 - "Header.astro"
Cohesion: 0.21
Nodes (9): AccountButton(), AuthButton(), PersonIcon(), compare, more, primary, Props, requestSignIn() (+1 more)

### Community 124 - "searchView.ts"
Cohesion: 0.17
Nodes (14): reasonFor(), Check, Constraint, Filters, ParsedQuery, Chip, constraintLabel(), filterChips() (+6 more)

### Community 125 - "ui.ts"
Cohesion: 0.28
Nodes (6): THEME_COLORS, THEME_KEY, THEME_SCRIPT, isMac, openSearch(), reduceMotion

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "browserTools.ts"
Cohesion: 0.29
Nodes (9): names(), ALSO, BrowserTool, FILLER, hits(), hitsOne(), matchBrowserTools(), norm() (+1 more)

### Community 128 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 129 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 130 - "SignInDialog"
Cohesion: 0.39
Nodes (7): SignInDialog(), finish(), run(), under18(), clearPendingLink(), declineAge(), registerSignInDialog()

### Community 131 - "PipelineWorkflow"
Cohesion: 0.40
Nodes (3): PipelineWorkflow(), shareUrl(), writeWorkflowAddress()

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
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1378 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `firebase.ts`, `Agent Check Worker`, `Agent Check UI and Fixes`, `Tool Pages`, `OG Images`, `SEO and Share Links`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `PR Body Builder`, `Live Check`, `Copy Rules`, `Package`, `image.ts`, `Rss.Xml`, `toolbox/[slug].astro`, `limits.ts`, `Assessment.tsx`, `StackPanel.tsx`, `SignInDialog.tsx`, `toolbox-test.mjs`, `ToolExplorer.tsx`, `CollectionSaveButton.tsx`, `CompareBuilder.tsx`, `Header.astro`?**
  _High betweenness centrality (0.095) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `firebase.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13852813852813853 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Auto Merge Workflow` to `health-pr.yml`, `Weekly Workflow`, `discover.yml`, `Discovery PR Workflow`, `Assessment`, `Health Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05209274314965372 - nodes in this community are weakly interconnected._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._
- **Should `Health Apply Decisions` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._