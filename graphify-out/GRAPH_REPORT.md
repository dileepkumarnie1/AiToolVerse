# Graph Report - AiToolVerse  (2026-12-23)

## Corpus Check
- 280 files · ~249,805 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 3, .rules 1, .jsonc 1)

## Summary
- 3150 nodes · 7106 edges · 137 communities (127 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 81 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e50e54ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth and Header UI
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- steps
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
- Discover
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
- live-summary.mjs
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
- Copy Rules
- Site
- Water
- Auto Merge
- Health Decision
- Package
- Visual
- Visual
- alternatives/[slug].astro
- messageOf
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
- free.astro
- limits.ts
- ToolTile.tsx
- compare-test.mjs
- ToolAvatar
- health-pr.yml
- index.ts
- jsonDiff
- offer.ts
- pages/index.astro
- health.yml
- discover.yml
- AiTextTool.tsx
- QrTool.tsx
- lib/types.ts
- catalog-test.mjs
- toolbox-test.mjs
- ToolExplorer.tsx
- index.ts
- rowProps
- steps
- with
- pr-body.mjs
- @playwright/test
- Encoder
- CompareBuilder.tsx
- [audience].astro
- compare/index.astro
- Header.astro
- searchView.ts
- env
- reasonsFor
- browserTools.ts
- publish
- decide
- decide
- textDiff.ts
- env
- overrides
- open
- parse

## God Nodes (most connected - your core abstractions)
1. `ToolboxError` - 81 edges
2. `messageOf()` - 46 edges
3. `react` - 44 edges
4. `formatBytes()` - 39 edges
5. `Status()` - 37 edges
6. `Dashboard()` - 35 edges
7. `isCurrent()` - 31 edges
8. `scripts` - 29 edges
9. `createShortlistStore()` - 29 edges
10. `firebase` - 28 edges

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

## Communities (137 total, 10 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.05
Nodes (79): firebase, AccountButton(), AuthButton(), PersonIcon(), ConfirmEmailNotice(), resend(), Mode, PROVIDERS (+71 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.05
Nodes (61): browser(), denied, CompareTray(), empty, Lite, store, COLLECTIONS_DROPPED, COMPARE_ACK (+53 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.08
Nodes (46): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+38 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (34): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+26 more)

### Community 4 - "steps"
Cohesion: 0.20
Nodes (10): steps, id, if, name, run, uses, with, cache (+2 more)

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
Nodes (48): capabilities, compareEntry(), comparisonBySlug, comparisons, comparisonsWith(), hasAlternativesPage(), HEADLINE_MATCHUPS, interests (+40 more)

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
Cohesion: 0.12
Nodes (16): steps, ATTENTION, HEALTH_FLAGGED_FILE, HEALTH_REPORT_FILE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+8 more)

### Community 14 - "OG Images"
Cohesion: 0.15
Nodes (30): DevTool(), fail(), hashFile(), ok(), reset(), run(), Direction(), Mode (+22 more)

### Community 15 - "Search Palette"
Cohesion: 0.10
Nodes (36): rules, CollectionSaveButton(), Props, StackToolButton(), ACCOUNT_FIELDS, CAPS, COLLECTION_FIELDS, CollectionField (+28 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.04
Nodes (51): zod@^4.6.7, zod, ACCESS, ACCESS_FOR_PRICING, AUDIENCES_FILE, BILLING, capabilityId, capabilityIds (+43 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.20
Nodes (10): ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN, SMTP_PASSWORD (+2 more)

### Community 18 - "MarkdownTool.tsx"
Cohesion: 0.21
Nodes (18): marked, MarkdownPdf(), preview(), ALIGN, Blocks(), Inline(), MarkdownTool(), run() (+10 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.11
Nodes (18): steps, BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD (+10 more)

### Community 20 - "[capability]/index.astro"
Cohesion: 0.09
Nodes (21): Props, rows, Props, audiencesForTool(), goals, toPipelineIndexEntry(), SKILL_LABEL, PipelineIndexEntry (+13 more)

### Community 21 - "Package Scripts"
Cohesion: 0.09
Nodes (29): devDependencies, @anthropic-ai/sdk@^1.20.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, jsqr@^1.4.0, @phosphor-icons/core@^2.1.1, satori@^0.64.3 (+21 more)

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
Nodes (26): astro, categoryById, toolsWithCapability(), midSentence(), clip(), FONTS, h(), logoCache (+18 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.09
Nodes (54): pdf-lib, FORMATS, Item, Mode, run(), POSITIONS, rangeLabel(), STRENGTH (+46 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.08
Nodes (38): keys(), ALT_PATTERNS, Bare, combineConstraints(), compact(), createNameIndex(), CURRENCY, currencyOf() (+30 more)

### Community 28 - "Base.astro"
Cohesion: 0.07
Nodes (17): year, action, Props, months, Props, Props, weeklyIssues, WeeklyIssue (+9 more)

### Community 29 - "Firestore Rules Deploy"
Cohesion: 0.09
Nodes (21): if, runs-on, steps, jobs, deploy, name, on, push (+13 more)

### Community 30 - "Site Diff Guard"
Cohesion: 0.12
Nodes (18): [baseDir, prDir], basePages, brokenFrom, changed, decode(), failures, pageUrl(), pr (+10 more)

### Community 31 - "Compare Builder"
Cohesion: 0.11
Nodes (15): GET(), API_ERRORS, problemType(), RATE_LIMIT_PERIOD_SECONDS, SITE, RFC-9457, access, date (+7 more)

### Community 32 - "Theme and Astro Config"
Cohesion: 0.09
Nodes (17): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.10, @astrojs/sitemap@^3.7.7, @tailwindcss/vite@^4.3.5 (+9 more)

### Community 33 - "Package"
Cohesion: 0.08
Nodes (24): dependencies, astro@^7.5.0, diff@^9.0.0, firebase@^13.5.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, gifenc@^1.0.3, marked@^18.4.2 (+16 more)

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
Nodes (29): Props, pipelinesForCapability(), MAX_MATCHES, MAX_PATTERN, TOOLBOX_ART, ToolboxArt, dataLimits, GROUP_LABEL (+21 more)

### Community 39 - "Save and Progress"
Cohesion: 0.09
Nodes (51): edit(), COLLECTION_WRITES, CollectionResult, SavedCompare, SavedWorkflow, isValidProfile(), clearShortlistScope(), applyPatch() (+43 more)

### Community 40 - "Discover"
Cohesion: 0.08
Nodes (38): chat, cheap, free, other, plus, stale, tools, asStackTool() (+30 more)

### Community 41 - "Package"
Cohesion: 0.07
Nodes (29): scripts, build, changes, check, dev, discover, health, logos (+21 more)

### Community 42 - "Assessment"
Cohesion: 0.12
Nodes (14): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+6 more)

### Community 43 - "Tool Explorer"
Cohesion: 0.14
Nodes (24): checkImage(), ascii(), BASE64_MAX_BYTES, concat(), damaged(), ExifFacts, ICON_HTML, ImageBytes (+16 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.29
Nodes (10): inRange(), alternativesAnswer(), ANSWER_MAX, ANSWER_MIN, bestAnswer(), fitAnswer(), total(), ListFacts (+2 more)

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
Nodes (22): ALTERNATIVES, bySlug, candidates, capabilities, categoryOfCap, COMPARISONS, ctx, dir (+14 more)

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
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 54 - "Live Check"
Cohesion: 0.20
Nodes (10): BASE_URL, DEPLOY, EVENT, NOTIFY_EMAIL, PAGES, RUN_URL, SMOKE, SMTP_PASSWORD (+2 more)

### Community 55 - "Live Check"
Cohesion: 0.20
Nodes (10): on, pull_request, push, schedule, workflow_dispatch, branches, paths, branches (+2 more)

### Community 56 - "live-summary.mjs"
Cohesion: 0.20
Nodes (7): broken, out, pages, problems, results, tests, walk()

### Community 57 - "PR Body Builder"
Cohesion: 0.13
Nodes (22): RFC-4180, INPUT, Mode, NAME, SEPARATORS, cellJson(), cleanCsv(), CleanOptions (+14 more)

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

### Community 67 - "Copy Rules"
Cohesion: 0.13
Nodes (23): FlowTool, PipelineWorkflow(), shareUrl(), plural(), Props, ShareButton(), ShareIcon(), shareLink() (+15 more)

### Community 68 - "Site"
Cohesion: 0.14
Nodes (18): Indent, JsonTool(), check(), show(), KIND, checkJson(), formatJson(), isError() (+10 more)

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.19
Nodes (14): ACCESS, FILTER_PARAMS, first(), formatUnder(), hasFilters(), minorDigits(), parseFilters(), parseUnder() (+6 more)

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

### Community 75 - "alternatives/[slug].astro"
Cohesion: 0.09
Nodes (20): compareSlug(), comparisonFor(), comparisonsAmong(), rivalGroupOf(), capOptions, group, lastChecked, name (+12 more)

### Community 76 - "messageOf"
Cohesion: 0.07
Nodes (69): react, Base64Tool(), run(), IconTool(), run(), Done, EXT, ImageClean() (+61 more)

### Community 84 - "costs-test.mjs"
Cohesion: 0.09
Nodes (31): alts, pipeline, tools, wtools, addMonths(), Alternative, chargeFor(), chargeOf() (+23 more)

### Community 85 - "tools/[slug].astro"
Cohesion: 0.06
Nodes (37): dir, label, real, taxonomy, Props, stepAlternatives(), ACCESS_LABEL, LABEL (+29 more)

### Community 86 - "lib/compareView.ts"
Cohesion: 0.10
Nodes (27): Cell, CompareModel, Evidence, Reason, Row, RowStatus, ACCESS_SHORT, CellView (+19 more)

### Community 87 - "Tool"
Cohesion: 0.09
Nodes (35): on, Props, rows, alternativesFor(), categories, categoryOf(), pipelines, priceCheckFor() (+27 more)

### Community 88 - "worker/pages.ts"
Cohesion: 0.20
Nodes (16): RFC-9110, chooseVariant(), MediaRange, parseAccept(), quality(), split(), Variant, Assets (+8 more)

### Community 89 - "toolbox/[slug].astro"
Cohesion: 0.11
Nodes (15): Props, VideoMode, GROUP_PHRASE, aiTools, dataModes, devModes, editMode, flows (+7 more)

### Community 90 - "free.astro"
Cohesion: 0.09
Nodes (28): dir, real, taxonomy, today, Props, rows, StackTool, FREE_LIST_MIN (+20 more)

### Community 91 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 92 - "yaml.ts"
Cohesion: 0.24
Nodes (13): DataTool(), done(), failed(), run(), checkLength(), csvCell(), jsonPaths(), jsonToCsv() (+5 more)

### Community 93 - "steps"
Cohesion: 0.11
Nodes (18): CHECKED, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE (+10 more)

### Community 94 - "palette.ts"
Cohesion: 0.11
Nodes (31): MAX_QUERY, adoptGuestShortlist(), shortlist(), BrowserRow, build(), CompareRow, direct(), el() (+23 more)

### Community 95 - "free.astro"
Cohesion: 0.12
Nodes (15): audiencesForCapability(), freeListFor(), Capability, answer, { capability, entries }, category, getStaticPaths(), job (+7 more)

### Community 96 - "limits.ts"
Cohesion: 0.09
Nodes (36): cannot(), ConvertOptions, convertVideo(), extractAudio(), probe(), run(), stopped(), VideoFormat (+28 more)

### Community 97 - "ToolTile.tsx"
Cohesion: 0.14
Nodes (15): profile, PriceLabel(), capLabel, SharedStack(), Props, Props, ToolAvatar(), Props (+7 more)

### Community 98 - "compare-test.mjs"
Cohesion: 0.15
Nodes (9): fathom, fireflies, offer(), otter, plan(), profile, src(), weights (+1 more)

### Community 99 - "ToolAvatar"
Cohesion: 0.26
Nodes (12): CompareView(), name(), Props, Row(), SourceLink(), nameOf(), CompareView, Source (+4 more)

### Community 100 - "health-pr.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 101 - "index.ts"
Cohesion: 0.19
Nodes (15): Fetched, isChallenge(), isPublicHostname(), PAGE_CAP, parseRobots(), RawScan, USER_AGENT, failed() (+7 more)

### Community 102 - "jsonDiff"
Cohesion: 0.25
Nodes (11): cellText(), compact(), jsonDiff(), note(), walk(), walk(), kindOf(), same() (+3 more)

### Community 103 - "offer.ts"
Cohesion: 0.12
Nodes (25): TOOLS, asBilled(), describePlan(), facetsOf(), formatPrice(), minorDigits(), monthly(), PER (+17 more)

### Community 104 - "pages/index.astro"
Cohesion: 0.15
Nodes (13): lines, stars, bothLogos(), EXAMPLES, featuredPipelines, GOAL_ICON, GOAL_NAME, GOAL_PICKS (+5 more)

### Community 105 - "health.yml"
Cohesion: 0.13
Nodes (14): runs-on, timeout-minutes, concurrency, cancel-in-progress, group, jobs, check, name (+6 more)

### Community 106 - "discover.yml"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, BRANCH, name, on, workflow_dispatch (+3 more)

### Community 107 - "AiTextTool.tsx"
Cohesion: 0.19
Nodes (17): AiTextTool(), run(), CHANGE_LABEL, fmt(), Mode, OPTIONS, windowLabel(), CHARS_PER_TOKEN (+9 more)

### Community 108 - "QrTool.tsx"
Cohesion: 0.29
Nodes (11): decode(), ECC_LABEL, QrTool(), save(), savePng(), Ecc, makeQr(), Qr (+3 more)

### Community 109 - "lib/types.ts"
Cohesion: 0.21
Nodes (11): IntentTool, PRICING_LABEL, Access, Billing, Evidence, Fact, PipelineStep, SkillLevel (+3 more)

### Community 110 - "catalog-test.mjs"
Cohesion: 0.07
Nodes (33): accepts(), changes, errorsOf(), offer(), { offer: _offer, facts: _facts, ...base }, rejects(), test(), tool() (+25 more)

### Community 111 - "toolbox-test.mjs"
Cohesion: 0.05
Nodes (38): bigJpeg(), BT, crc32(), exifApp1(), JPEG, makeJpeg(), makePng(), photo (+30 more)

### Community 112 - "ToolExplorer.tsx"
Cohesion: 0.09
Nodes (25): Props, CompareToggle(), Props, SaveToggle(), ToolActions(), CURRENCIES, DIGITS, Load (+17 more)

### Community 113 - "index.ts"
Cohesion: 0.30
Nodes (11): normalizeTarget(), rateKey(), agentCheck(), fetcher(), Context, Env, fail(), fetch() (+3 more)

### Community 115 - "steps"
Cohesion: 0.18
Nodes (11): runs-on, steps, timeout-minutes, jobs, discover, continue-on-error, id, if (+3 more)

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
Cohesion: 0.16
Nodes (14): Catalog, CompareBuilder(), leftOut(), Detail, listNames(), pairSlug(), MAX_TOOLS, RowKey (+6 more)

### Community 121 - "[audience].astro"
Cohesion: 0.05
Nodes (40): capability, Props, tools, defaultTaskIndex, Pick, taskConfig, tasks, Props (+32 more)

### Community 122 - "compare/index.astro"
Cohesion: 0.24
Nodes (9): headlineComparisons, groupOf, groups, headline, rest, initCompareHub(), run(), initCompareToggles() (+1 more)

### Community 123 - "Header.astro"
Cohesion: 0.29
Nodes (4): compare, more, primary, Props

### Community 124 - "searchView.ts"
Cohesion: 0.15
Nodes (16): reasonFor(), Constraints, Check, Constraint, Filters, ParsedQuery, Chip, constraintLabel() (+8 more)

### Community 125 - "env"
Cohesion: 0.22
Nodes (9): BRANCH, BUILD, COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME (+1 more)

### Community 126 - "reasonsFor"
Cohesion: 0.70
Nodes (4): reasonsFor(), cell(), row(), yesAlone()

### Community 127 - "browserTools.ts"
Cohesion: 0.33
Nodes (8): names(), ALSO, FILLER, hits(), hitsOne(), matchBrowserTools(), norm(), wordsOf()

### Community 128 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 129 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 130 - "decide"
Cohesion: 0.25
Nodes (8): env, if, runs-on, timeout-minutes, GH_REPO, GH_TOKEN, PR, decide

### Community 131 - "textDiff.ts"
Cohesion: 0.29
Nodes (7): DIFF_TIMEOUT_MS, diffAsText(), DiffPart, DiffResult, MAX_EDITS, textDiff(), withEnd()

### Community 132 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 133 - "overrides"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 134 - "open"
Cohesion: 0.25
Nodes (8): BRANCH, GH_REPO, GH_TOKEN, jobs, open, env, runs-on, timeout-minutes

### Community 136 - "parse"
Cohesion: 0.43
Nodes (7): Fail, parse(), fail(), num(), str(), value(), ws()

## Knowledge Gaps
- **7 isolated node(s):** `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict`, `RFC-9457`, `RFC-9457` (+2 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1358 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `messageOf` to `Auth and Header UI`, `Agent Check Worker`, `Agent Check UI and Fixes`, `Tool Pages`, `OG Images`, `Search Palette`, `MarkdownTool.tsx`, `Package Scripts`, `Category and Capability Pages`, `Package`, `Save and Progress`, `Discover`, `PR Body Builder`, `Live Check`, `Copy Rules`, `Site`, `Package`, `limits.ts`, `ToolTile.tsx`, `AiTextTool.tsx`, `QrTool.tsx`, `ToolExplorer.tsx`, `CompareBuilder.tsx`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `RFC-9457`, `RFC-4180`, `astro/tsconfigs/strict` to the rest of the system?**
  _7 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.05343993267410057 - nodes in this community are weakly interconnected._
- **Why does `notify-review.sh script` connect `Assessment` to `health-pr.yml`, `Weekly Workflow`, `health.yml`, `discover.yml`, `Discovery PR Workflow`, `Trends Workflow`, `Live Check`, `Health Decision`, `Auto Merge Workflow`?**
  _High betweenness centrality (0.069) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.05308641975308642 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `steps` to `discover.yml`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.08295625942684766 - nodes in this community are weakly interconnected._