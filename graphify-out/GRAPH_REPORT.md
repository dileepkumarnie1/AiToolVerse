# Graph Report - AiToolVerse  (2026-12-13)

## Corpus Check
- 152 files · ~109,673 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 7 file(s) not represented in the graph (top: (none) 5, .rules 1, .jsonc 1)

## Summary
- 1587 nodes · 2826 edges · 82 communities (74 shown, 8 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 46 edges (avg confidence: 0.77)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1cdf9422`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- auth.ts
- Agent Check Worker
- Agent Check UI and Fixes
- Health Apply Decisions
- Discovery Decision Workflow
- Base Layout and Weekly
- Trends and Weekly Scripts
- Weekly Workflow
- catalog.mjs
- Tool Pages
- Trends Workflow
- Discovery PR Workflow
- Tool Discovery Research
- Health Workflow
- OG Images
- Search Palette
- tools/[slug].astro
- Discover Workflow
- Base.astro
- Health Decision Workflow
- Plans and Matching
- Package Scripts
- Discovery Data Edits
- trends.mjs
- steps
- steps
- Category and Capability Pages
- Pipeline Pages
- Home Page Hero
- Firestore Rules Deploy
- Site Diff Guard
- env
- Theme and Astro Config
- Package
- Logo Fetching
- Site Health Checks
- publish
- CI Workflow
- WebMCP Tools
- copy-rules.mjs
- open
- Package
- env
- on
- Catalog Migration
- [...removed].astro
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
- on
- Water
- HomeSky.astro
- Health Decision
- Package
- Visual
- Visual

## God Nodes (most connected - your core abstractions)
1. `firebase` - 24 edges
2. `main()` - 23 edges
3. `Dashboard()` - 22 edges
4. `loadUserData()` - 19 edges
5. `shortName()` - 17 edges
6. `react` - 17 edges
7. `getFirebaseAuth()` - 16 edges
8. `buildReport()` - 16 edges
9. `renderOg()` - 16 edges
10. `useAuthUser()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `UserData` --references--> `Profile`  [EXTRACTED]
  src/lib/userData.ts → src/lib/types.ts
- `Props` --references--> `ToolIndexEntry`  [EXTRACTED]
  src/components/ToolTile.tsx → src/lib/types.ts
- `Props` --references--> `CapabilityKeywords`  [EXTRACTED]
  src/components/CompareBuilder.tsx → src/lib/search.ts
- `afterSignIn()` --calls--> `syncLocalToAccount()`  [EXTRACTED]
  src/lib/auth.ts → src/lib/userData.ts
- `userDoc()` --calls--> `getFirebase()`  [EXTRACTED]
  src/lib/userData.ts → src/lib/firebase.ts

## Import Cycles
- None detected.

## Communities (82 total, 8 thin omitted)

### Community 0 - "auth.ts"
Cohesion: 0.06
Nodes (61): firebase, AccountButton(), AuthButton(), PersonIcon(), ConfirmEmailNotice(), resend(), links, Props (+53 more)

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
Cohesion: 0.10
Nodes (22): action, Props, Props, months, Props, Props, tools, capabilityById (+14 more)

### Community 6 - "Trends and Weekly Scripts"
Cohesion: 0.13
Nodes (18): request(), search(), sleep(), storiesSince(), clean(), DIR, file, hits (+10 more)

### Community 7 - "Weekly Workflow"
Cohesion: 0.05
Nodes (38): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, NOTIFY_EMAIL, SMTP_PASSWORD (+30 more)

### Community 8 - "catalog.mjs"
Cohesion: 0.08
Nodes (27): updated, dir, files, capabilityIds, keywordMatchers, PIPELINES_FILE, pipelineSchema, RIVALS_FILE (+19 more)

### Community 9 - "Tool Pages"
Cohesion: 0.07
Nodes (30): compareSlug(), comparisonBySlug, comparisonFor(), goals, hasAlternativesPage(), HEADLINE_MATCHUPS, interests, knownTools (+22 more)

### Community 10 - "Trends Workflow"
Cohesion: 0.05
Nodes (37): concurrency, cancel-in-progress, group, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, jobs, refresh (+29 more)

### Community 11 - "Discovery PR Workflow"
Cohesion: 0.06
Nodes (34): concurrency, cancel-in-progress, group, BRANCH, GH_REPO, GH_TOKEN, NOTIFY_EMAIL, NOTIFY_KIND (+26 more)

### Community 12 - "Tool Discovery Research"
Cohesion: 0.12
Nodes (29): clean(), fromHackerNews(), fromProductHunt(), getJson(), isProductPage(), isSkippedHost(), LOOKBACK_DAYS, main() (+21 more)

### Community 13 - "Health Workflow"
Cohesion: 0.06
Nodes (30): runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, ATTENTION, HEALTH_FLAGGED_FILE (+22 more)

### Community 14 - "OG Images"
Cohesion: 0.12
Nodes (21): astro, midSentence(), clip(), FONTS, h(), logoCache, logoData(), logoNode() (+13 more)

### Community 15 - "Search Palette"
Cohesion: 0.07
Nodes (47): CompareBuilder(), Comparison(), others(), reasons(), unique(), pairSlug(), PRICE_RANK, Props (+39 more)

### Community 16 - "tools/[slug].astro"
Cohesion: 0.09
Nodes (27): Props, alternativesFor(), categoryById, categoryOf(), comparisonsWith(), pipelinesUsingTool(), PRICING_LABEL, markdownResponse() (+19 more)

### Community 17 - "Discover Workflow"
Cohesion: 0.05
Nodes (43): concurrency, cancel-in-progress, group, runs-on, steps, timeout-minutes, env, ANTHROPIC_API_KEY (+35 more)

### Community 18 - "Base.astro"
Cohesion: 0.10
Nodes (14): Props, Props, stepAlternatives(), BRAND_SUFFIX, clip(), DESCRIPTION_MAX, fullTitle(), pickDescription() (+6 more)

### Community 19 - "Health Decision Workflow"
Cohesion: 0.07
Nodes (27): env, if, runs-on, steps, timeout-minutes, BRANCH, BUILD, COMMENT (+19 more)

### Community 20 - "Plans and Matching"
Cohesion: 0.05
Nodes (88): react, Assessment(), finish(), multi(), toggle(), BUDGETS, SKILLS, StepId (+80 more)

### Community 21 - "Package Scripts"
Cohesion: 0.11
Nodes (25): devDependencies, @anthropic-ai/sdk@^1.18.0, @astrojs/check@^0.9.12, @fontsource/funnel-display@^5.3.1, @fontsource/funnel-sans@^5.3.1, satori@^0.64.3, sharp@^0.35.6, @types/react@^19.3.3 (+17 more)

### Community 22 - "Discovery Data Edits"
Cohesion: 0.11
Nodes (22): approved, batch, [comment = '', bodyFile, resultFile], listed, logos, LOGOS_FILE, m, numbers (+14 more)

### Community 23 - "trends.mjs"
Cohesion: 0.13
Nodes (17): hostOf(), isExcluded(), byHost, escapeRegex(), headlines, hosts, matched, pathOf() (+9 more)

### Community 24 - "steps"
Cohesion: 0.22
Nodes (9): steps, id, if, name, run, uses, with, cache (+1 more)

### Community 25 - "steps"
Cohesion: 0.18
Nodes (11): steps, continue-on-error, id, if, name, run, uses, with (+3 more)

### Community 26 - "Category and Capability Pages"
Cohesion: 0.09
Nodes (23): year, capabilities, categories, pipelinesForCapability(), toIndexEntry(), tools, toolsInCategory(), toolsWithCapability() (+15 more)

### Community 27 - "Pipeline Pages"
Cohesion: 0.07
Nodes (27): comparisons, recentlyAdded(), trendMovement(), trendOf(), trends, heatLevel(), capabilityLabels, examples (+19 more)

### Community 28 - "Home Page Hero"
Cohesion: 0.10
Nodes (19): tasks, headlineComparisons, pipelineBySlug, toolBySlug, groupOf, groups, headline, rest (+11 more)

### Community 29 - "Firestore Rules Deploy"
Cohesion: 0.09
Nodes (21): if, runs-on, steps, jobs, deploy, name, on, push (+13 more)

### Community 30 - "Site Diff Guard"
Cohesion: 0.12
Nodes (18): [baseDir, prDir], basePages, brokenFrom, changed, decode(), failures, pageUrl(), pr (+10 more)

### Community 31 - "env"
Cohesion: 0.25
Nodes (8): COMMENT, EVENT, GUARD, NOTIFY_EMAIL, SMTP_PASSWORD, SMTP_USERNAME, STATE, env

### Community 32 - "Theme and Astro Config"
Cohesion: 0.12
Nodes (12): analytics, env, lastmodByPath, leaked, oneTap, THEME_COLORS, THEME_KEY, THEME_SCRIPT (+4 more)

### Community 33 - "Package"
Cohesion: 0.10
Nodes (20): dependencies, astro@^7.4.14, @astrojs/react@^7.1.9, @astrojs/sitemap@^3.7.7, firebase@^13.4.0, @fontsource-variable/funnel-display@^5.3.1, @fontsource-variable/funnel-sans@^5.3.1, minisearch@^7.2.0 (+12 more)

### Community 34 - "Logo Fetching"
Cohesion: 0.18
Nodes (18): attr(), declaredIcons(), get(), largestImageInIco(), logoFor(), MANIFEST, manifestIcon(), only (+10 more)

### Community 35 - "Site Health Checks"
Cohesion: 0.11
Nodes (20): ending(), flaggedFile, found, line(), md, moved(), only, OWN_ENDINGS (+12 more)

### Community 36 - "publish"
Cohesion: 0.25
Nodes (8): GH_REPO, GH_TOKEN, PR, publish, env, if, runs-on, timeout-minutes

### Community 37 - "CI Workflow"
Cohesion: 0.11
Nodes (17): runs-on, steps, jobs, build, name, on, pull_request, push (+9 more)

### Community 38 - "WebMCP Tools"
Cohesion: 0.17
Nodes (14): AgentTool, agentTools, findPipelines(), getTool(), Json, limitOf(), loadIndex(), ModelContext (+6 more)

### Community 39 - "copy-rules.mjs"
Cohesion: 0.29
Nodes (6): BUZZWORDS, GENERIC_LINES, isGenericLine(), NAMES_WRITTEN_LOWERCASE, reviewFlags(), tidyName()

### Community 40 - "open"
Cohesion: 0.29
Nodes (7): BRANCH, GH_REPO, GH_TOKEN, open, env, runs-on, timeout-minutes

### Community 41 - "Package"
Cohesion: 0.13
Nodes (15): scripts, build, check, dev, discover, health, logos, migrate (+7 more)

### Community 42 - "env"
Cohesion: 0.33
Nodes (6): ACTIONABLE, NOTIFY_EMAIL, NOTIFY_KIND, SMTP_PASSWORD, SMTP_USERNAME, env

### Community 43 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 44 - "Catalog Migration"
Cohesion: 0.13
Nodes (10): slugify(), TOOLS_DIR, byKey, failures, legacy, SECTION_ADDED, SECTION_CAPS, SECTION_POPULARITY (+2 more)

### Community 45 - "[...removed].astro"
Cohesion: 0.25
Nodes (5): capability, description, others, RemovedNote, { slug, note }

### Community 46 - "Dependabot"
Cohesion: 0.15
Nodes (12): minor-and-patch, dependency-name, update-types, update-types, interval, updates, directory, groups (+4 more)

### Community 47 - "Link Checks"
Cohesion: 0.18
Nodes (11): blocked, count, decode(), exclude, from, only, out, pick() (+3 more)

### Community 48 - "Health Pr"
Cohesion: 0.15
Nodes (12): concurrency, cancel-in-progress, group, jobs, name, on, push, permissions (+4 more)

### Community 49 - "Live Check"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, env, DRY_RUN, SITE, name, permissions (+3 more)

### Community 50 - "Auto Merge"
Cohesion: 0.22
Nodes (8): concurrency, cancel-in-progress, group, jobs, name, permissions, contents, pull-requests

### Community 51 - "Visual Summary"
Cohesion: 0.18
Nodes (9): broken, changed, flaky, out, ran, rows, smoke, visual (+1 more)

### Community 52 - "Visual and Smoke Tests"
Cohesion: 0.23
Nodes (9): @playwright/test@^1.65.1, @playwright/test, cloudflareNoise(), GUEST_PROFILE, isLocal(), loadLazyImages(), openSettled(), PAGES (+1 more)

### Community 53 - "Health Decision"
Cohesion: 0.20
Nodes (8): concurrency, cancel-in-progress, group, name, permissions, contents, pull-requests, notify-review.sh script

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

### Community 68 - "on"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 69 - "Water"
Cohesion: 0.40
Nodes (3): drawWater(), draw(), rgba()

### Community 71 - "Health Decision"
Cohesion: 0.40
Nodes (5): types, on, issue_comment, pull_request_review, types

### Community 72 - "Package"
Cohesion: 0.30
Nodes (5): engines, node, overrides, css-what, @grpc/grpc-js

### Community 73 - "Visual"
Cohesion: 0.50
Nodes (4): jobs, visual, runs-on, timeout-minutes

### Community 74 - "Visual"
Cohesion: 0.50
Nodes (4): pull_request, branches, paths-ignore, types

## Knowledge Gaps
- **1 isolated node(s):** `astro/tsconfigs/strict`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 821 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `notify-review.sh script` connect `Health Decision` to `Copy Rules`, `Weekly Workflow`, `Trends Workflow`, `Discovery PR Workflow`, `Health Workflow`, `Health Pr`, `Discover Workflow`, `Auto Merge`, `Live Check`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict` to the rest of the system?**
  _1 weakly-connected nodes found - possible missing edges._
- **Should `auth.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05962059620596206 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Plans and Matching` to `auth.ts`, `Package`, `Agent Check UI and Fixes`, `Search Palette`, `Package Scripts`?**
  _High betweenness centrality (0.122) - this node is a cross-community bridge._
- **Should `Agent Check Worker` be split into smaller, more focused modules?**
  _Cohesion score 0.06189640035118525 - nodes in this community are weakly interconnected._
- **Why does `zod` connect `Package Scripts` to `catalog.mjs`, `Health Apply Decisions`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `Agent Check UI and Fixes` be split into smaller, more focused modules?**
  _Cohesion score 0.08734693877551021 - nodes in this community are weakly interconnected._