# Graph Report - AiToolVerse  (2026-12-13)

## Corpus Check
- 151 files · ~109,630 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 6 file(s) not represented in the graph (top: (none) 4, .rules 1, .jsonc 1)

## Summary
- 1586 nodes · 2822 edges · 84 communities (75 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.76)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `264139cf`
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
- Package
- Rss.Xml

## God Nodes (most connected - your core abstractions)
1. `firebase` - 24 edges
2. `main()` - 23 edges
3. `Dashboard()` - 22 edges
4. `loadUserData()` - 19 edges
5. `react` - 17 edges
6. `shortName()` - 17 edges
7. `getFirebaseAuth()` - 16 edges
8. `renderOg()` - 16 edges
9. `buildReport()` - 16 edges
10. `scripts` - 15 edges

## Surprising Connections (you probably didn't know these)
- `getStaticPaths()` --calls--> `toolsWithCapability()`  [EXTRACTED]
  src/pages/og/best/[capability].png.ts → src/lib/catalog.ts
- `UserData` --references--> `Profile`  [EXTRACTED]
  src/lib/userData.ts → src/lib/types.ts
- `main()` --calls--> `hostOf()`  [EXTRACTED]
  scripts/discover.mjs → scripts/lib/catalog.mjs
- `main()` --calls--> `reviewFlags()`  [EXTRACTED]
  scripts/discover.mjs → scripts/lib/copy-rules.mjs
- `main()` --calls--> `tidyName()`  [EXTRACTED]
  scripts/discover.mjs → scripts/lib/copy-rules.mjs

## Import Cycles
- None detected.

## Communities (84 total, 9 thin omitted)

### Community 0 - "Auth and Header UI"
Cohesion: 0.13
Nodes (28): firebase, submitEmail(), submit(), afterSignIn(), ALL_PROVIDERS, configured, connectProvider(), createEmailAccount() (+20 more)

### Community 1 - "Agent Check Worker"
Cohesion: 0.06
Nodes (58): byId, facts, live, pages, robots, AI_AGENTS, BLOCKED_SUFFIXES, blocks() (+50 more)

### Community 2 - "Agent Check UI and Fixes"
Cohesion: 0.09
Nodes (44): AgentCheck(), AgentPath(), Chip(), CopyButton(), FixTile(), heat(), longDate(), Mark() (+36 more)

### Community 3 - "Health Apply Decisions"
Cohesion: 0.04
Nodes (35): actionable, approved, changes, chosen, decisionText, destOf, DISCOVERY_STATE, effects (+27 more)

### Community 4 - "Discovery Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 5 - "Base Layout and Weekly"
Cohesion: 0.12
Nodes (13): action, Props, months, Props, weeklyIssues, longDate(), WeeklyIssue, months (+5 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.07
Nodes (35): hostOf(), request(), search(), sleep(), storiesSince(), isExcluded(), byHost, escapeRegex() (+27 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "Catalog Validation Scripts"
Cohesion: 0.09
Nodes (21): pipelineSchema, WEEKLY_DIR, weeklySchema, BUZZWORDS, GENERIC_LINES, isGenericLine(), NAMES_WRITTEN_LOWERCASE, reviewFlags() (+13 more)

### Community 9 - "Tool Pages"
Cohesion: 0.06
Nodes (34): compareSlug(), comparisonBySlug, comparisonFor(), hasAlternativesPage(), HEADLINE_MATCHUPS, interests, knownTools, namedWithin() (+26 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.10
Nodes (34): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+26 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.11
Nodes (25): astro@^7.4.14, astro, categoryById, midSentence(), clip(), FONTS, h(), logoCache (+17 more)

### Community 15 - "Search Palette"
Cohesion: 0.08
Nodes (35): minisearch@^7.2.0, minisearch, Candidate, capabilitiesInQuery(), Doc, normalize(), queryWords(), rank() (+27 more)

### Community 16 - "Agent Markdown and llms.txt"
Cohesion: 0.21
Nodes (11): alternativesFor(), categoryOf(), markdownResponse(), pipelineMarkdown(), SITE, toolMarkdown(), Pipeline, Tool (+3 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.07
Nodes (28): steps, ANTHROPIC_API_KEY, DISCOVERY_REPORT_FILE, DISCOVERY_SLUGS_FILE, DISCOVERY_SUMMARY_FILE, GH_TOKEN, NOTIFY_EMAIL, PRODUCTHUNT_TOKEN (+20 more)

### Community 18 - "SEO and Share Links"
Cohesion: 0.05
Nodes (31): Props, Props, Props, comparisonsWith(), pipelinesForCapability(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX (+23 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.05
Nodes (73): react, BUDGETS, SKILLS, StepId, STEPS, CompareBuilder(), Comparison(), others() (+65 more)

### Community 21 - "Package Scripts"
Cohesion: 0.10
Nodes (27): devDependencies, @anthropic-ai/sdk@^1.18.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, satori@^0.64.3, sharp@^0.35.6, @types/react@^19.3.3 (+19 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.11
Nodes (22): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+14 more)

### Community 23 - "Matching and User Data"
Cohesion: 0.20
Nodes (26): isValidProfile(), cachedUserData(), clearAccountCache(), CURRENT_FIELDS, deleteMyData(), fromAccount(), fromLegacyFavorites(), hasGuestData() (+18 more)

### Community 24 - "Auto Merge Workflow"
Cohesion: 0.08
Nodes (25): COMMENT, EVENT, GH_REPO, GH_TOKEN, GUARD, NOTIFY_EMAIL, PR, SMTP_PASSWORD (+17 more)

### Community 25 - "Health PR Workflow"
Cohesion: 0.08
Nodes (25): ACTIONABLE, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME (+17 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.16
Nodes (12): year, capabilities, categories, toIndexEntry(), tools, toolsInCategory(), toolsWithCapability(), getStaticPaths() (+4 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.13
Nodes (18): pipelinesUsingTool(), trendOf(), { comparison }, label(), more, nameA, nameB, only() (+10 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.11
Nodes (17): lines, stars, goals, pipelines, toPipelineIndexEntry(), trends, bothLogos(), EXAMPLES (+9 more)

### Community 29 - "Firestore Rules Deploy"
Cohesion: 0.09
Nodes (21): if, runs-on, steps, jobs, deploy, name, on, push (+13 more)

### Community 30 - "Site Diff Guard"
Cohesion: 0.12
Nodes (18): [baseDir, prDir], basePages, brokenFrom, changed, decode(), failures, pageUrl(), pr (+10 more)

### Community 31 - "Compare Builder"
Cohesion: 0.15
Nodes (17): resend(), Mode, PROVIDERS, SignInDialog(), finish(), run(), TITLES, SignInOptions() (+9 more)

### Community 32 - "Theme and Astro Config"
Cohesion: 0.14
Nodes (10): analytics, env, lastmodByPath, leaked, oneTap, @astrojs/react@^7.1.9, @astrojs/sitemap@^3.7.7, @astrojs/react (+2 more)

### Community 33 - "Package"
Cohesion: 0.15
Nodes (13): dependencies, firebase@^13.4.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, react@^19.3.1, react-dom@^19.3.1, tailwindcss@^4.3.3, @tailwindcss/vite@^4.3.5 (+5 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (22): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+14 more)

### Community 36 - "Dashboard"
Cohesion: 0.16
Nodes (7): updated, dir, files, ROOT, port, root, types

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 39 - "Save and Progress"
Cohesion: 0.28
Nodes (13): PipelineProgress(), key(), reset(), toggle(), SaveToolButton(), markNudged(), NudgeKind, shouldNudge() (+5 more)

### Community 40 - "Discover"
Cohesion: 0.12
Nodes (15): concurrency, cancel-in-progress, group, runs-on, timeout-minutes, env, BRANCH, jobs (+7 more)

### Community 41 - "Package"
Cohesion: 0.13
Nodes (15): scripts, build, check, dev, discover, health, logos, migrate (+7 more)

### Community 42 - "Assessment"
Cohesion: 0.33
Nodes (6): Assessment(), finish(), multi(), toggle(), adopt(), saveProfile()

### Community 43 - "Tool Explorer"
Cohesion: 0.23
Nodes (9): ConfirmEmailNotice(), SuggestForm(), needsEmailConfirmation(), refreshEmailConfirmation(), config, FirebaseAuthServices, FirebaseServices, isFirebaseConfigured (+1 more)

### Community 44 - "Catalog Migration"
Cohesion: 0.15
Nodes (8): byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY, TRACKING, usedSlugs

### Community 45 - "Removed Tools and Weekly Body"
Cohesion: 0.13
Nodes (12): Props, tools, capabilityById, stepAlternatives(), toolBySlug, { pipeline }, steps, capability (+4 more)

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.18
Nodes (11): blocked, count, decode(), exclude, from, only, out, pick() (+3 more)

### Community 48 - "Health Pr"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, name, on, push, permissions, contents (+3 more)

### Community 49 - "Live Check"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, DRY_RUN, SITE, name, permissions (+3 more)

### Community 50 - "Auto Merge"
Cohesion: 0.14
Nodes (13): concurrency, cancel-in-progress, group, types, jobs, name, on, issue_comment (+5 more)

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.36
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
Cohesion: 0.33
Nodes (9): distinct(), fmt(), HOW_TO, [kind, ...args], longDate(), nameOf(), tools, trendsBody() (+1 more)

### Community 58 - "Visual"
Cohesion: 0.22
Nodes (8): concurrency, cancel-in-progress, group, name, on, permissions, contents, pull-requests

### Community 59 - "Visual"
Cohesion: 0.22
Nodes (9): with, cache, fetch-depth, key, name, node-version, path, persist-credentials (+1 more)

### Community 60 - "Tsconfig"
Cohesion: 0.22
Nodes (8): astro/tsconfigs/strict, compilerOptions, jsx, jsxImportSource, resolveJsonModule, exclude, extends, include

### Community 61 - "Live Pages"
Cohesion: 0.25
Nodes (7): failures, get(), headers, pages, site, urls, worker()

### Community 62 - "Live Check"
Cohesion: 0.29
Nodes (7): GH_REPO, GH_TOKEN, jobs, live, env, runs-on, timeout-minutes

### Community 63 - "Live Check"
Cohesion: 0.29
Nodes (7): steps, continue-on-error, id, if, name, run, uses

### Community 64 - "Live Check"
Cohesion: 0.29
Nodes (7): with, cache, name, node-version, path, persist-credentials, retention-days

### Community 65 - "Visual"
Cohesion: 0.29
Nodes (7): ALLOW_CONTENT_LOSS, BASE_SHA, GH_TOKEN, PR, REPORT_URL, SITE_DIR, env

### Community 66 - "Visual"
Cohesion: 0.29
Nodes (7): continue-on-error, id, if, name, run, uses, steps

### Community 67 - "Copy Rules"
Cohesion: 0.18
Nodes (9): concurrency, cancel-in-progress, group, jobs, name, permissions, contents, pull-requests (+1 more)

### Community 68 - "Site"
Cohesion: 0.20
Nodes (8): comparisons, headlineComparisons, capabilityLabels, examples, groupOf, groups, headline, rest

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 70 - "Auto Merge"
Cohesion: 0.60
Nodes (5): AccountButton(), AuthButton(), PersonIcon(), requestSignIn(), signOutUser()

### Community 71 - "Health Decision"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 72 - "Package"
Cohesion: 0.67
Nodes (3): overrides, css-what, @grpc/grpc-js

### Community 73 - "Visual"
Cohesion: 0.50
Nodes (4): jobs, visual, runs-on, timeout-minutes

### Community 74 - "Visual"
Cohesion: 0.50
Nodes (4): pull_request, branches, paths-ignore, types

## Knowledge Gaps
- **1 isolated node(s):** `astro/tsconfigs/strict`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 821 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Copy Rules` to `Weekly Workflow`, `Discover`, `Trends Workflow`, `Discovery PR Workflow`, `Health Workflow`, `Health Pr`, `Live Check`, `Auto Merge`, `Health Decision`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `Auth and Header UI` be split into smaller, more focused modules?**
  _Cohesion score 0.1265597147950089 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Plans and Matching` to `Package`, `Agent Check UI and Fixes`, `Auto Merge`, `Save and Progress`, `Tool Explorer`, `Package Scripts`, `Matching and User Data`, `Compare Builder`?**
  _High betweenness centrality (0.149) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.06189640035118525 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Package Scripts` to `Health Apply Decisions`, `Tool Discovery Research`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.08734693877551021 - nodes in this community are weakly interconnected._