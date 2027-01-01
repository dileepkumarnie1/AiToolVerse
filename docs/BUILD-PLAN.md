# AIToolVerse: discover, compare, build, track

Implementation playbook for VS Code / Copilot, Claude Code and Codex. The product goal is a short, trustworthy path from **"I need to do X"** to **"these are my options, this is the trade-off, and here is my first step."** Make that path memorable, not the decoration around it.

## Start here

**Initial state, 13 December 2026:** plan only. No redesign ticket is shipped by publishing this file. First UI ticket: **U01 original mobile-first homepage**. First independent logic ticket: **D01 evidence and pricing**. The status table below, current GitHub PRs and production checks supersede this initial note. Do not rely on a chat transcript, a local task list or a model remembering a previous session.

**Backlog only:** keep the original Spotlight proposal in [HANDOFF.md, item 6](HANDOFF.md#next-steps) unchanged. It is not a prerequisite, reference layout or fallback for the new design. Do not start it unless the owner explicitly reopens it.

| Lane | Who implements | Boundary |
|---|---|---|
| **U** | Claude Code with **Opus 5.5**, or **Fable 5.2** where the work needs it (for example design-heavy screens); Sonnet or Haiku for routine sub-tasks as Opus directs | Original concept through final polish: art direction, mockups, copy, visual decisions, all HTML/Astro/JSX, CSS, responsive behavior, client interactions, accessibility, print and email presentation, visible error states, UI tests and visual fixes. Also owns final integration of data into any UI. |
| **D** | Claude Code with **Opus 5.5**, or **Fable 5.2** where the work needs it; Sonnet or Haiku for routine sub-tasks as Opus directs | Schemas, reviewed catalog data, pure functions, indexing, persistence, feeds, nonvisual tests, documentation and automation. No layout, styles, UI strings, DOM or rendered component changes. |
| **H** | Owner / human reviewer | Preview decisions, editorial verification, provider choices, account settings and release approval. Not an automatic agent action. |

Owner decision, 16 Dec 2026: the earlier rule that only GPT-6.3 Astra builds the U lane is withdrawn. Both lanes are built in Claude Code. Opus 5.5 is the default for planning and heavy work; use Fable 5.2 where the work needs it, such as original design and design-heavy screens; Opus hands routine sub-tasks to Sonnet or Haiku. State the selected model in the PR handoff. The lanes still set what a ticket may touch, and one row is still one reviewable PR. No agent needs access to another agent's account.

### Resume in a new session

Copy this into any coding client:

> Read AGENTS.md, CLAUDE.md and docs/BUILD-PLAN.md. Check GitHub for an active roadmap PR and its latest handoff. State your selected model, ticket, dependencies and first unfinished step. Resume only your lane. Work through one reviewable ticket, run its acceptance tests and repository gates, update the ledger and PR handoff, provide the Cloudflare links and stop for owner approval. Do not deploy or merge.

1. Read [shipping rules](../CLAUDE.md), [design system](../DESIGN.md), [owner decisions](PROJECT-NOTES.md) and the relevant [handoff notes](HANDOFF.md). Use U01 below as the active creative brief. Treat the [growth research](research/Features%20for%20repeat%20visits%20and%20revenue.md) as background, not deployed features. Cloudflare Web Analytics is already live. Scheduled catalog agents keep their own workflows.
2. Inspect the working tree and remote **before editing**. Preserve unrelated work. If the checkout contains unfinished, conflicting changes, stop and coordinate; never reset it. If another agent is active, do not take over without a handoff.

   ```sh
   git status --short --branch
   git fetch origin main
   git log -1 --oneline origin/main
   gh pr list --state open --json number,title,headRefName,url
   # For a matching PR:
   gh pr view NUMBER --comments
   gh pr checks NUMBER
   ```

3. Look for `[U01]`-style titles and `feat/u01-home`-style branches. For an interrupted PR, use `gh pr checkout NUMBER` in a clean checkout, verify `git rev-parse HEAD` against the PR head and read `git diff --stat origin/main...HEAD`. Check the latest comment, actual diff and failed checks before doing the next numbered step. No PR? Check `git branch -a` and the previous workspace for unpushed work. Local-only edits do not travel between clients. If GitHub is unavailable, record the limitation, never infer approval.
4. Otherwise pick the first pending row in your lane whose dependencies have merged and passed deployment checks. `H` gates require actual decisions. Prefer one active build at a time; independent lanes may use separate branches, never the same checkout or overlapping edits. Use `git switch --no-track -c feat/u01-home origin/main` with the correct ticket slug. Use Node 24, follow the existing lockfile, and use `npm ci` for a fresh checkout without dependencies.
5. One row is a review boundary, not an instruction to build all rows at once. Split large rows into `U07a`, `U07b`, etc. **before** starting if needed; add subrows, explicit dependencies and tests. Parent completes only when all children ship. Keep current behavior usable between merges. No unconnected controls or mock data in production. If a D change cannot ship alone, land a backward-compatible helper with tests, then wire it in its U ticket.

### Build ledger

Update **only your row** on your branch. Use `pending`, `active`, `blocked`, `review`, `shipped`, `deferred`. In the last column record branch/PR, latest step and next action or blocker. The PR's latest handoff is authoritative while open. On merge, use the GitHub merge and successful live check as proof; reconcile `review` to `shipped` with that PR link in the next roadmap PR. Never commit a prediction of approval, a self-referential commit hash, or a second independent backlog.

| ID | Deliverable | Requires | State | PR / next step |
|---|---|---|---|---|
| U01 | Original mobile-first homepage | - | shipped | [#117](https://github.com/dileepkumarnie1/AiToolVerse/pull/117) · [production checks passed](https://github.com/dileepkumarnie1/AiToolVerse/actions/runs/49164383979) |
| D01 | Evidence, price and access contract | - | shipped | [#124](https://github.com/dileepkumarnie1/AiToolVerse/pull/124) · [production checks passed](https://github.com/dileepkumarnie1/AiToolVerse/actions/runs/49269211555) |
| U02 | Shared shell and design system | U01 | shipped | [#118](https://github.com/dileepkumarnie1/AiToolVerse/pull/118) · [production checks passed](https://github.com/dileepkumarnie1/AiToolVerse/actions/runs/49171908527) |
| D02 | Verified pilot and change history | D01 | shipped | Steps 1–3 for the 7 pilot tools (#126). Step 4 shipped (#132): 60-day rule (H05). Headline batch 1 shipped (#133): GitHub Copilot, Ideogram, HeyGen. Batch 2 shipped (#134): ElevenLabs, Murf, Zapier, n8n, Suno, Udio (pricing corrected to freemium), Runway, Pika. Batch 3 shipped (#138): Lovable, Bolt, v0, Grammarly, Notion AI (Perplexity, QuillBot, Gamma to the manual list). Batch 4 shipped (#139): Windsurf, Descript, DeepL, Semrush, Jasper (8 others to the manual list). Batch 5 shipped (#140): Granola, Wispr Flow, Replit, ProWritingAid, Originality.ai, Speechify, Colossyan, Opus Clip, Greptile (pricing corrected to freemium). Batch 6 shipped (#141): Tana (pricing corrected to freemium), Capacities, Pitch, Beautiful.ai, AIVA, Obsidian, Frase, Gumloop, Writesonic. Batch 7 shipped (#142): Luma, Aqua Voice, AudioPen, Copy.ai, Anyword, Uizard, Graphite, Base44, Framer, Webflow, Kickresume, Rezi, LALAL.AI. Batch 8 shipped (#143): IFTTT, Hugging Face, Huntr, Pangram, Goodcall, Rosie, Decktopus. Batch 9 shipped (#144): InVideo, Wolfram Alpha, Zed, ClickUp, Airtable, Kiro, Supabase, Napkin, Submagic, YNAB, vidIQ, Snyk, Klaviyo. Batch 10 shipped (#145): Goodnotes, Attio, Raycast, lemlist, Knowt, Jotform, Helicone, Gorgias, Captions, Braintrust, Monarch, Browserbase, Traceloop. Batch 11 shipped (#146): Picsart, Khanmigo, Cartesia, Semgrep, Pinecone, HeadshotPro, Factory, Xero, Screen Studio, Rork, MacWhisper, Vellum. Batch 12 shipped (#147): Fyxer, Vizard, Softr, Recall, Liner, Juicebox, Glide, Emergent, Weaviate, Vectorizer.AI, Taplio, Mermaid, Keeper, folk. Batch 13 shipped (#148): Supademo, Quadratic, Peec AI, NoteGPT, Liveblocks, Jamie, Gling, Eraser, Bluedot, Voicenotes, Sourcetable, Pebblely, Morgen, Metaview. Batch 14 shipped (#149): Guidde, Cube, Chronicle, Anara, Akiflow, Sim, Saner.AI, mymind, Calendly, Blotato, Krisp. Batch 15 shipped (#150): Rocket Lawyer, ResearchRabbit, Undermind, Shortcut, Rodin, Ello, Better Analyst, Strawberry, Zep, Zoho Books. Batch 16 shipped (#151): Whimsical, Visme, Vimcal, Viggle AI, Venngage, Typecast, Topaz Video, Topaz Photo, Weights & Biases. Batch 17 shipped (#152): Activepieces, Albato, Augment Code, Avoma, Botpress, Cal.com, Circleback, Clearscope, Clipping Magic, CustomGPT, Docsumo, Elai, Fillout, Firecrawl, Kagi, Landbot, Langfuse, Let's Enhance. Batch 18 shipped (#153): Lindy, Lumen5, MagicSlides, Miro, Ocoya, Photoroom, Pixlr, PromptLayer, Riverside, ScreenApp, Sembly AI, Shortwave, Slab, Slite, Sunsama, Tally, Taskade, Tella, SavvyCal. Batch 19 shipped (#154): SiteGPT, Sloyd, Snappa, Stack AI, Tavily, Mubert, Simplified, Octane AI, Parsio, Photo AI, Pieces, Plus AI, Polymer, Postiz, Presentations.AI, Manatal, Ludo.ai. Batch 20 shipped (#155): Antigravity, QuickBooks, Huckleberry, Poke, Unify, 3Commas, AgentGPT, Arthur, Amplemarket. Batch 21 shipped (#156): Cladwell, Clara, Coohom, Cradl AI, Crowdin, DeepBrain AI, Dify, Docusign, E2B, Botkeeper, AutoGPT, ALwrity, Decorilla. Batch 22 shipped (#157): Eat This Much, Figma AI, FreshBooks, Headliner, Hex, Hootsuite OwlyWriter, HyperWrite, Inbox Zero, Kilo Code, Kommunicate, LangWatch, Later, LunarCrush, Mage.Space, MailMaestro, Mashvisor, Mistral. Batch 23 shipped (#158): Moonbeam, MyMemo, Oura, Rosebud AI, Santiment, ShortlyAI, Simon Says, Skyvern, Sprout Social, SquadCast, Regie.ai. Batch 24 shipped (#159): Wren AI, Zendesk AI, Kite, Raycast AI, Ramp, Shopify Magic, Recombee, Tipalti, Rossum, Sourcegraph Cody, Nano Banana. Batch 25 shipped (#160): Claude, Freshdesk Freddy, LlamaIndex, Power Automate, PhotoPrism, Lightpanda, MindsDB, Superagent, Extend. Cursor, Midjourney, Synthesia stay in the manual list. 286 tools have checked offers; the rest need a browser, a sales call or usage pricing (docs/manual-check-list.md). |
| D03 | Intent search and URL state | D01 | shipped | #130 · pure helpers and 45 query tests (`npm run test:search`); wiring into pages is U03 |
| D04 | Shortlist and history state | - | shipped | #131 · pure list rules and one shared store (`npm run test:shortlist`, 19 tests); sign-in/out hooks in `userData.ts`; wiring is U03/U04 |
| U03 | Search, filters and discovery | U02, D02, D03, D04 | shipped | Connect shared search; built with Opus 5.5 |
| U04 | Tool cards and comparison tray | U03, D04 | shipped | Add selection actions; built with Opus 5.5 |
| U05 | Tool pages, sources and alternatives | U04, D02 | shipped | Put decision facts first; built with Opus 5.5 |
| D05 | Comparison engine | D02 | shipped | Pure engine `src/lib/compare.ts` with `npm run test:compare` (28 tests, #163); popularity made a tie-breaker in `match.ts`. U06 renders it |
| U06 | Comparison hub, pair and custom views | U05, D05 | shipped | Split as U06.1 allows. **U06a** (hub and curated pairs, shared `compareView.ts` wording and `CompareView.tsx` layout): shipped #186. **U06b** (custom builder on the same layer, priorities, reorder, Retry, share order, print): shipped #188. Saved comparisons wait for D07 via U08 |
| D06 | Cost, stack and workflow logic | D02 | shipped | `src/lib/costs.ts` (charges, currency totals, renewals, savings, stacks) and `src/lib/workflow.ts` (step ids, picks, free-only paths, share links); `npm run test:costs` (22 tests, #164). U07 renders it |
| U07 | Interactive pipelines | U06, D06 | shipped | Swap per step, free-only, start cost, share choices (`PipelineWorkflow.tsx`, `workflowView.ts`); durable saves wait for U08 |
| D07 | Private collections and sync | D04, D06, H01 | shipped | D07a shipped #219 (readers, rules; owner published the rules 23 Dec). D07b shipped #220 (writers behind `COLLECTION_WRITES`). U08a switches writes on (`docs/sync.md`) |
| U08 | Dashboard, plans and personal stack | U07, D07 | shipped | U08a #221 (save buttons, dashboard lists, writes on), U08b #222 (My AI stack costs, private details in this browser only), U08c #223 (two-step assessment, "Why this fits", level and budget on the plan, Share my stack), plus the fade fix #225 |
| D08 | Editorial tests, updates and SEO data | D02 | active | Step 2 shipped: `src/lib/feed.ts`, `/data/feed.json`, `/feed.xml`, shown at `/changes/` (U09a). Step 1: template (`scripts/lib/editorial.mjs`, `docs/editorial-tests.md`) and, owner pick 26 Dec 2026, a ready-to-run pilot kit in `docs/tests/chat-summary-pilot/` (ChatGPT, Claude, Gemini, Microsoft Copilot and Perplexity on free plans summarising one original article; rubric and answer key written first); waits for a person to run it and a second person to review it. Step 3 waits for query data (Search Console or site search) |
| U09 | Guides, trends, changes and remaining pages | U06, D08 | shipped | U09a shipped #210 (`/changes/`). U09b shipped #211: best pages add who each pick suits (`PickNotes.astro`), prompts, comparisons among the top picks, audience lists and how we pick; category pages add a short answer, task links, free-plan links and audience lists. U09c in review: About explains price and fact checks, list order and What changed, and says discovery runs twice a month; privacy covers the browser tools; fuller descriptions; hidden pages drop their canonical link. Reuse approved components |
| D09 | Opt-in notification delivery | D07, D08, H02 | blocked | No provider or sending approval yet |
| U10 | Watch preferences, notifications and digest | U08, U09, D09 | blocked | Wait for delivery proof |
| D10 | Measurement and release review | U08, U09 | shipped | Release review in review: `npm run review` (`scripts/release-review.mjs`) writes `docs/reviews/<date>.md` from the repository, the build and a local browser (price and fact freshness, page weight, axe-core WCAG 2.1 AA scan of the key pages, npm audit, Dependabot). First review 2026-12-23. Traffic, Search Console and the usability test (`docs/usability-test.md`) are the owner's and stay out of Git |
| H01 | Persistence scope | - | decided | Account sync (owner, 23 Dec 2026). First the audit fixes: saved-data safety, Agent check hardening, user experience, workflows |
| H02 | Email scope | - | pending | Owner confirms provider, privacy, costs, unsubscribe and sending path |
| D11 | Maker and collection publishing | H03 | deferred | Moderation and evidence policy first |
| U11 | Optional community and install features | U09, H03 | deferred | D11 also required for publishing features |
| H03 | Optional scope | - | deferred | Owner selects experiments after evidence from D10 |
| U12 | One-line task cards on the homepage | U02 | shipped | Owner request 2026-12-13: write one short line per pick; built with Opus 5.5. Retired by U24b (#264): the section is replaced by the chart, the chain and the pair |
| U13 | Agent Check links and heading order | - | shipped | Replace the dead Cloudflare link; move the sign-in dialog after the page H1; built with Opus 5.5 |
| D12 | OpenAPI and problem-JSON API errors | - | shipped | [#120](https://github.com/dileepkumarnie1/AiToolVerse/pull/120) · [production checks passed](https://github.com/dileepkumarnie1/AiToolVerse/actions/runs/49242861122) |
| H05 | Freshness policy for verified facts | - | shipped | Owner, 16 Dec 2026: 60 days. Older checks count as unknown (`FRESH_DAYS` in `src/lib/intent.ts`); the check date is always shown |
| H04 | Worker on page routes | - | shipped | **A — Worker negotiation**, owner decision 2026-12-13 |
| D14 | Health corrections from the 14 Dec 2026 check | - | shipped | Health flow opened #161 (Elicit, Cogram); owner approves by comment |
| D13 | Markdown negotiation and Markdown 404s | H04 | shipped | [#121](https://github.com/dileepkumarnie1/AiToolVerse/pull/121) · [production checks passed](https://github.com/dileepkumarnie1/AiToolVerse/actions/runs/49252047221) |
| D15 | Browser toolbox logic (files never leave the device) | - | shipped | #136: `src/lib/toolbox/`, 21 tests (`npm run test:toolbox`), checked offline in Chromium. U14 should load the PDF code (about 200 KB gzip) only on PDF pages |
| U14 | Browser toolbox pages | D15, U02 | shipped | Owner backlog 2026-12-16; built with Opus 5.5 |
| U15 | "Suggest a correction" on tool pages | U02 | shipped | Small; prefilled `/suggest/`, no new data store; built with Opus 5.5 |
| H06 | Search Console and Bing access | - | decided | Owner decision 2026-12-23: verify a Domain property in Google Search Console by DNS TXT in Cloudflare, import it into Bing Webmaster Tools, turn on Cloudflare Crawler Hints (IndexNow); share data as a monthly CSV export (queries and pages, last 3 months) uploaded to the session, never committed. Waiting on the first export |
| D16 | Verified free-plan lists | D02 | shipped | Data for "free" and "best free" lists per category, only from current verified offers |
| U16 | Free and best-free list pages | U02, D16 | shipped | Answer on top, table, check dates; reuse `/best/` before new routes |
| U17 | Answer-first pass and unique titles | U02 | shipped | 40–60 word answer, table, "last checked" date and year on best, compare and alternatives pages; unique titles on tool pages; "AI tools list" title on `/tools/` |
| H07 | Read-only connector and directory listings | - | decided | Owner decision 2026-12-23: Worker `aitoolverse-mcp` on custom domain `mcp.aitoolverse.ai` (free plan, its own Worker; the daily request budget is shared per account); prepare listings for the Claude Connectors Directory and the ChatGPT app directory after the security review; support contact = the one in `/.well-known/security.txt`. The owner accepts each directory's terms |
| D17 | Read-only MCP connector | H07, D12 | shipped | `mcp/server.ts` (entry `mcp/worker.ts`, config `mcp/wrangler.jsonc`): stateless Streamable HTTP, the three tools shared with WebMCP through `src/lib/agentTools.ts`, read-only, caps, per-visitor rate limit; docs at `/connector/`; `npm run test:mcp`. Owner connects the Worker build in Cloudflare; listings after a security review. Live at https://mcp.aitoolverse.ai/mcp (#230), hardened with logo, website and setup help (#234), and a Cloudflare WAF rule: 20 requests per 10 seconds per IP on `/mcp`. Directory listing copy, checks and owner steps for Claude and ChatGPT: `docs/directory-listings.md`; the owner submits |
| D18 | Rising categories in discovery | - | shipped | `docs/discovery-agent.md` step 3 scouts about half from the rising categories (coding tools, AI agents, video tools) and the rest from the thinnest; ties go to rising ones. Same exclusions, review gate and 8-tool cap; never padded |
| D19 | Privacy and safety facts coverage | D01 | shipped | Check `trainsOnUserData`, `accountRequired`, `commercialUse` from official sources for headline tools; U05 shows them Batch 1 (21 Dec 2026): 14 facts for 12 headline tools from official terms and privacy pages; the rest in `docs/manual-check-list.md`. Tool pages show a "Privacy and use" panel (`src/lib/privacyView.ts`) only for checked facts. |
| D20 | Audience, India and prompt data | D16 | shipped | About ten hand-edited audience lists, rupee prices only where vendors list INR, prompts tied to tools and pipelines Built 21 Dec 2026: 10 audiences (`src/data/audiences.json`), India notes (`india.json`) and 22 prompts (`prompts.json`), schemas in `scripts/lib/catalog.mjs`, links checked by `npm run validate`, loaders in `catalog.ts`, `rupeePlans` in `src/lib/audiences.ts`. Rupee plans read from Adobe India pages for Firefly, Express and Photoshop. |
| U18 | Audience, India and prompt pages | U16, D20 | shipped | Hand-edited pages only, no generated combinations |
| D21 | In-browser AI calculators | H06 | deferred | Token counter and API cost calculator; demand is unproven, start only if H06 data shows it |
| H08 | Earned mentions | - | pending | Owner: get AIToolVerse named on other sites' lists of AI directories and free tools; never paid |
| D22 | Toolbox expansion, in batches | D15 | in progress | Batch 1 (PDF) shipped #179. Batch 2 (images) shipped #180. Batch 3 (data) shipped #181. Batch 4 (text) shipped #183. Batch 5 (developer) shipped #184. Batch 6 (AI text) shipped #185. Batch 7 (owner pick 24 Dec 2026, everyday utilities: password generator, color converter with contrast check, image color picker, QR code scanner, lorem ipsum, random number generator and list picker, slug generator) shipped #235. Batch 8 (owner pick 24 Dec 2026, media and PDF to image: PDF to JPG or PNG, screen recorder, trim audio, convert audio, merge videos, add audio to video) shipped #237; adds pdf.js, 95 toolbox tests. Extract audio now writes M4A only as AAC (WAV otherwise), as Convert audio does. Batch 9 (owner pick 25 Dec 2026, Developer 2: code beautifier, code minifier, SQL formatter, cron explainer, number base converter, HTML to Markdown, XML formatter, .env and INI to JSON) shipped #240; 108 toolbox tests. Batch 10 (owner pick 26 Dec 2026, everyday calculators in a new Everyday group and hub: time zone converter, unit converter, percentage calculator, days between dates, age calculator, date calculator) shipped #241; no new library, 115 toolbox tests. Later batches need a new owner list. Owner backlog 2026-12-17 (after looking at nextool.ai/toolbox): about 40 more browser-only tools in batches of 6–8, highest search demand first; same no-upload rules as D15 |
| U19 | Toolbox categories and pages | U14, D22 | shipped | `/toolbox/pdf/` hub shipped #179; `/toolbox/image/` hub shipped #180; `/toolbox/data/` hub shipped #181; `/toolbox/text/` hub shipped #183; `/toolbox/developer/` hub shipped #184. The three AI-text pages (batch 6) sit in their own group without a hub until it has 4 tools. Toolbox tools in search (the search box and `/tools/`) as their own "Browser tools" group, never ranked with AI tools: review. `/toolbox/<category>/` hubs once a category has 4+ tools; one page per D22 tool; built with the D22 batch it shows |
| U20 | Hero tiles for Agent check and browser tools | U13, U19 | shipped | Two icon tiles in the home hero: Agent check and the free browser tools (owner backlog 2026-12-18). Follow-up 2026-12-18: tiles 10% smaller and in a column beside the search on wide screens; toolbox cards are raised keys whose icon draws itself, with the intro sliding up under the pointer |
| D23 | Prices read with a real browser | D02 | shipped | Retry the tools whose pricing pages show no prices without scripts (Perplexity, Microsoft Copilot, Grok and the rest in `docs/manual-check-list.md`) with headless Chromium; same source and date rules (owner backlog 2026-12-18). Batch 1: 11 tools recorded (Grok, Midjourney, Canva AI, Synthesia, Adobe Firefly, Mistral Le Chat, CapCut, Adobe Express, Wix, Adobe Photoshop, ChatPDF); the rest logged with a reason code in `docs/manual-check-list.md` for U21 |
| U21 | Say why a price is not checked | D23 | shipped | Replace a bare "Not checked" with a short reason from the manual-check list, such as "Pricing page needs a browser" or "No public price page", on tool, best, alternatives and compare pages (owner backlog 2026-12-18) |
| U22 | Hero tiles in one row under the search | U20 | shipped #249 | Owner, 29 Dec 2026, high priority for the first build on 30 Dec: Agent check, Browser tools and the MCP connector side by side directly under the search bar, the row's edges lined up with the search bar's, above the "Try" links; nothing beside the search on wide screens. Same icons, words and links; equal widths and heights; on phones each key stacks its picture over its words. Layout only. |
| D24 | Toolbox: PDF compress and video tools | D22, U19 | shipped | PDF compress, and video compress, convert, trim, video to GIF and audio extract, loaded only on use, in a worker, with size caps; one reviewed CSP change for WebAssembly (owner backlog 2026-12-18) Built (owner chose the browser engine, 21 Dec 2026): Mediabunny (MPL-2.0) on WebCodecs for video, gifenc (MIT) for GIFs, the canvas for PDF photos; static imports on those pages only, no CSP change, no GPL, no WebAssembly. Outputs MP4 or WebM; no in-page video preview (media-src has no blob:). |
| H09 | Redesign direction: The Verse | - | decided 2026-12-31 | Owner approved the live 3D prototype and chose: the new look on every page first, then the 3D home; keep dark and light; leave the Learn AI block out until Learn AI exists. See "Owner decision 2026-12-31" below |
| U23 | The new look on every page | H09 | shipped (#258) | New colours, fonts, top bar and footer on all pages, dark and light. No page layout changes |
| D25 | Scene data for the 3D home | H09 | shipped (#259) | Build-time logo atlas and a compact scene index, with tests and a size budget |
| U24 | The 3D home | U23, D25 | shipped (U24a #259, U24b #264) | The tile globe, glass search, job chart, pipeline chain and compare pair on `/`, with every fallback. U24a is the hero: the globe, glass search and results in the page. U24b is the job chart, pipeline chain and compare pair; at the owner's choice (2027-01-01) it keeps Trending and the weekly issue and retires Explore by task (U12), Start with a goal, the pipelines row, Head to head and Browse by category |
| U25 | Tool page in the new design | U23 | shipped (#265) | Facts first, tinted by the tool's logo colour, same data as today. The logo is a tile, plans are a ledger, comparisons are rows. 580 of 973 logos give their page a hue |
| U26 | Lists and hubs in the new design | U23 | U26a shipped (#267), U26b shipped (#268), U26c shipped (#269), U26d shipped (#270) | One PR per group. U26a: `/tools/`, categories, best, alternatives, and the logo tile on every page. U26b: compare hub, comparison pages, the builder, pipeline list and pipeline cards. U26c: `/for/`, `/india/`, `/prompts/`, `/changes/`. U26d: the toolbox, its hubs and tool pages, and Agent check; the last group. The white logos reported in U25 (Tactiq, Krisp) were lazy images not yet loaded in a screenshot: no logo file is blank |
| U27 | Motion and speed pass | U24 | in review: part 1 | Part 1: the top bar no longer slides while a page arrives, `/?speed` shows frame rates on a real device, and the release review of 2027-01-01. The plain home page keeps its eight logos a kind: they load only near the screen and weigh far less than the scene. Part 2 waits for the owner's readings from a mid-range Android phone, an iPhone and a laptop without a separate graphics card; change the scene only if they show a need |

### Handoff that survives a token limit

After each coherent step, before a client switch, or when blocked, update the row and leave a handoff. Commit only scoped files on the feature branch. Run the pre-push gates below before pushing. For incomplete but passing work use a **draft** PR; otherwise keep the branch local and tell the owner exactly which checkout has unpushed work. Do not assume a remote client can see it. Never put credentials, personal data or private mockups into notes. Update the PR body or add a dated comment, without making a new commit just to record a SHA. Include:

```text
[ID] Status / date UTC / model / lane / available for takeover: yes or no
Branch / PR URL / tested head SHA / base SHA:
Done: step numbers, changed paths, decisions and contract version:
Next: one exact action, file/function, expected output and test:
Still missing or blocked: owner decision, dependency PR, failing check:
Commands run, outcomes, tests not run and reason:
Preview origin + exact routes / phone and desktop results / visual report:
Security and privacy: affected data, permissions, origins and checks (or why unchanged):
Approval: awaiting owner | explicit approval on SHA ... | merged + live run URL
```

If the token expires abruptly, recover from the branch, PR, tests and ledger in that order. An incoming agent can reproduce a checkpoint without the original chat. Do not reuse an old approval after changing the build.

## Release gate for every roadmap PR

1. **Before coding:** record current behavior at the affected routes, including empty/loading/error states. For every overhaul, plan the phone journey first: primary task, touch targets, keyboard-open state, narrowest layout and fallback without JS. Capture phone and desktop references from the current base. List any changes to data collected, storage, permissions, third-party requests and CSP. A visual change must not require weaker protections. Resolve any new data or permissions requirement separately with the owner before proceeding. For a changed algorithm write a failing example first. Keep changes scoped. Do not mix unrelated scheduled catalog refreshes into a build.
2. **Before every push** run the ticket checks and the repository commands below. Stop at failure, correct it and rerun. Use `npm run test:agent-check` without live targets. For larger code changes follow the graph refresh instructions in `CLAUDE.md`. Update directly related docs, including `DESIGN.md` when approving new shared patterns.

   ```sh
   npm run validate
   npm run test:agent-check
   npx astro check
   npx astro build
   # For site changes, against the fresh dist/:
   npx playwright test tests/visual/smoke.spec.ts
   ```

3. Add changed journeys to `tests/visual/smoke.spec.ts`; register new page types in `tests/visual/pages.ts`. Use existing Playwright fixtures; outside requests are blocked and the guest plan is seeded. Test a fresh guest separately. For pure data changes extend validation or add focused tests using existing tooling. Compare **base vs PR**, not PR vs itself. For local screenshots use `SITE_DIR` pointing at the matching base build with `npm run test:visual:baseline`, then `npm run test:visual` against the branch build. Never commit baselines. Do not weaken checks or drop pages to pass them.
4. Stage only intended files, check `git diff --cached --stat`, commit, `git push -u origin HEAD`, open a PR to `main` titled `[ID] Verb + deliverable`. Include the problem, scope, test evidence, rollback, preview and exact paths. Add its number and link to the description after creation. No direct push to `main`, direct production deploy, auto-merge or merging other tickets along the way.
5. **Cloudflare Workers & Pages:** use the actual branch build in Cloudflare for the tested SHA. This repo uses Workers previews, not an assumed separate `pages.dev` project. For `feat/u01-home`, the expected link is `https://feat-u01-home-aitoolverse.dileepkumarnie1.workers.dev/`. Lowercase the branch and replace `/` and other symbols with `-`. Check the build status and open the relevant routes; a guessed URL or HTTP 200 alone is not verification. Include any additional Pages link only if Cloudflare actually provides it. If missing, stale or failed, mark **blocked** and ask the owner to check the Cloudflare build; never substitute production.
6. Watch `gh pr checks NUMBER` and read the latest **Visual check** PR comment. Site diff and smoke must pass. Inspect the report and label **each** changed page/viewport intentional (what changed and why) or regression (fix and rerun). Markdown-only PRs are excluded by `.github/workflows/visual.yml`: record **not triggered, docs only**, not a fabricated pass. A missing comment for a site change is not approval.
7. In **both** the PR description and owner message give: `PR # + link | SHA | verified preview + deep links | CI / site diff / smoke / screenshots | phone and desktop actions | security and privacy impact | limitations | awaiting approval`. For a docs PR also link the Markdown on the branch; repository docs are not public site routes. Test the actual review links, including query strings. Ask the owner to test signed-in behavior in a real browser where applicable. Block release for a broken mobile journey, new application CSP errors, unapproved requests, exposure of private state or weaker access controls. Fix the implementation rather than relaxing policy or suppressing checks.
8. **Stop.** Only merge when the owner has reviewed that preview and explicitly says to merge that revision. Any push means repeat the gates. Owner publishes approved Firestore rules before merging dependent code. After merge, `main` deploys automatically to `https://aitoolverse.ai/`; verify Cloudflare deployment, touched routes and the `live-check.yml` run. If unhealthy, notify the owner, coordinate rollback to the previous Cloudflare deployment or a revert PR, then repair through a fresh preview. Do not mark shipped until healthy.

## Quality bar for every UI ticket

**Design intent:** give the model building the UI ticket creative ownership of the entire experience. Aim for a distinctive, modern field guide that a first-time visitor can use without instructions. The memorable moment should help someone find, compare or use a tool faster. If removing an effect improves clarity or touch usability, remove it. Make the first screen useful even with motion disabled.

- **Art direction:** retain the constellation mark, Funnel Display/Sans, dark Dusk by default, light Refract by choice, one accent per look and existing static water light. Use local logos or intentional monograms. No stock imagery, decorative gradients, autoplay, neon glows, fake ratings, promotional badges or repetitive glass panels. Keep status colors for real statuses. Do not replace the design system with a component framework.
- **Layout:** design for 320 and 390 px before expanding to tablet and desktop. No prescribed hero split, grid or section order. Reuse `container-page`, heading sizes and spacing utilities where they work. Keep reading lines around 65 characters wide. Use whitespace and hierarchy rather than nested cards. Keep a clear primary action; do not shrink text to make a desktop layout fit.
- **Interaction:** cover resting, hover, focus, pressed, selected, loading, empty, partial, error/retry, success and unavailable states as applicable. Feedback 150–250 ms, opacity or transform, no movement required to understand state. No hover-only features. Keep icons labeled, visible keyboard focus, logical tab order, native controls and escape/return focus for dialogs. Announce changed results and saves without interrupting typing.
- **Acceptance:** inspect 320, 390×844, 768, 1280×800 and 1440 px widths, both themes via `?theme=dark` / `?theme=light`, 200% zoom, keyboard only, touch and reduced motion. Target 44 px touch areas, WCAG AA text contrast (4.5:1 normal, 3:1 large), 3:1 meaningful control boundaries. No clipped copy, sideways document scroll, hidden focus or overlays covering final content. Verify usable static links and content with JS disabled. Check motion manually: CI uses reduced motion.
- **Performance:** record before/after transferred JS, images and JSON per changed route. No new framework, remote fonts, global catalog preload or per-card Firebase subscriptions. Reserve logo dimensions; lazy-load offscreen content. Aim for field p75 LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 when real data exists; label lab observations separately. Investigate regressions before approval.
- **Implementation:** classes in `src/styles/`, behavior in existing `src/scripts/` or React islands. No inline styles, new inline scripts or unapproved third-party origins. Preserve CSP, slash-terminated HTML links, existing redirects and dark no-JS behavior. Reuse `ToolAvatar`, `Logo`, `ShareButton`, `ShareLink`, `PipelineProgress` and existing theme, storage and search code. Static content first, enhance only interactions.

## Build instructions

Paths below are repo-relative. Each ticket inherits the release and quality gates. **Check** means verify the behavior, not just that the page loads. For U tickets the named routes are minimum Cloudflare deep links; include every additional touched page type. D tickets must show representative outputs on the preview or point to the tested contract if not yet visible.

### U01 — Original mobile-first homepage, isolated first preview

1. **The model building this UI ticket owns concept, code and review fixes.** Start from user tasks, not a previous mockup. Capture `/` on phone and desktop. Record where a visitor can first search, compare and see a useful example. Record baseline metrics where available and the mobile and security constraints above. Limit this PR to the homepage and its tests; shared shell changes wait for U02.
2. Explore two genuinely different ways to make three tasks obvious: "I know the tool", "I know the task" and "I am choosing between tools". Judge them at phone width on clarity, taps to first useful result and how well they work without animation. Build the stronger direction, not two versions. Explain the choice briefly in the PR.
3. Give the homepage one distinctive moment that demonstrates the directory's value using real catalog data. For example, a visitor trying "meeting notes" could immediately see how to compare suitable tools or follow a real workflow. The model building the ticket chooses the interaction and visual language. Do not fake recommendations, imply unsupported filters or make people complete an assessment before exploring.
4. In `src/pages/index.astro`, retain one clear H1, `data-search-open`, keyboard shortcut, `/tools/` fallback, real query examples and the independence promise. Keep search and a direct Compare action visible at 390×844 before scrolling. Preserve access to plans, goals, pipelines, trends, matchups, weekly issues, categories and Agent Check without making every destination compete for attention. Use live counts and handle missing data.
5. Scope new rules to the homepage in `src/styles/`. Retire obsolete automatic rotation from `src/scripts/hero-rotator.ts` if applicable. Preserve keyboard and touch access, visible focus, static links and real page destinations. No new tracking, external assets, personal storage or security exceptions. Record which choices should carry into U02 after owner review.

**Check:** `/`, `/?theme=light`, `/tools/?q=meeting%20notes`, `/compare/`, `/start/`, `/pipelines/start-a-youtube-channel/`. On a phone, search with the keyboard open, dismiss and return to the same place, reach Compare in one tap, and follow a workflow. Verify no sideways scrolling at 320 px, no moving target while reading, no offscreen focus, a useful no-JS path and unchanged inner pages. Include phone-first before/after evidence, desktop results and security impact with the Cloudflare preview. Wait for explicit visual approval before promoting any pattern site-wide.

### D01 — Evidence and pricing contract

1. Inventory `scripts/lib/catalog.mjs`, `scripts/validate-catalog.mjs`, `src/lib/{types,catalog,labels,match,markdown}.ts`, discovery/health writers and all pricing readers. Keep the existing `Pricing` enum and saved `Profile.budget` compatible. Add optional validated product facts; **do not** reinterpret every `freemium` tool as permanently free.
2. Use a strict optional `offer` object: `access` = `free | free-plan | trial | credits | paid | unknown`; `billing` = `subscription | usage | once | quote | none | unknown`; optional `plans[]` with plan name, integer amount in currency minor units, ISO currency, billing period, unit (person/team/usage), optional region and annual commitment. Include trial days, card requirement, free limits and renewal behavior where evidenced. Keep trial eligibility separate from paid terms. Require official public HTTPS source and real `checkedAt` date for published facts. Keep `reviewedAt` for actual overall reviews only.
3. Add bounded optional evidence for platforms, offline mode, account requirement, API, integrations, collaboration, file support, commercial rights and vendor data policies. Model unknown separately from explicit no; qualify plan-dependent facts. Use controlled, typed category keys for D05; reuse text and URL validators. Reject impossible dates, duplicate plan identities, negative amounts, missing units and contradictory claims.
4. Mirror schemas in `src/lib/types.ts`. Expose only compact discovery facets in `toIndexEntry` and `src/pages/data/search.json.ts`; full facts belong in `src/pages/data/tool/[slug].json.ts`. Preserve existing tuple positions; support older cached rows. Coordinate the palette reader in U03 and `src/scripts/webmcp.ts` here; keep WebMCP read-only. Ensure Markdown, `/llms-full.txt` and generated feeds retain existing content. New facts must survive refresh scripts and removals.

**Check:** old records and profiles still validate; explicit free, trial, quota, quote, annual-only, unknown and invalid-source fixtures. Inspect `/data/tools.json`, `/data/search.json`, `/data/tool/chatgpt.json` and `/tools/chatgpt.md`. Measure index size growth. No visual changes.

### U02 — Shared shell and components

1. After home approval, translate only proven reusable choices into `DESIGN.md`, `src/styles/global.css` and `motion.css`. Document surfaces, typography, spacing, focus, buttons, inputs, feedback and dark/light states. Leave unique homepage styling scoped.
2. In `src/layouts/Base.astro`, `Header.astro` and `Footer.astro` prioritize Tools, Compare and Pipelines. Group secondary destinations without deleting routes: Trending, Weekly, Agent Check, categories, methodology and settings. Keep sign-in, theme, search, dashboard and skip link. Collapse before wrapping, preserve no-JS navigation.
3. Test a compact mobile header with direct Compare entry. Default to this, not simultaneous top and bottom navigation. If the owner requests a bottom bar after testing, prototype Home / Discover / Compare / Saved in a separate U-lane PR. Account for safe areas, keyboard and U04 tray; never stack three fixed bars.

**Check:** `/`, `/tools/`, `/compare/`, `/dashboard/`, `/weekly/`, `/agent-ready/`, `/404/` or a real missing URL. Verify keyboard menu, sign-in dialog, theme persistence and search on every layout. Explain every shared-shell screenshot delta.

### D02 — Verified pilot and change history

1. Start with ChatGPT, Claude, Gemini, Otter.ai, Fireflies.ai, Fathom and Sonix. Confirm canonical slugs. Read official pricing and documentation, capture dated sources and limitations, distinguish trial from ongoing access. If blocked or unclear, leave unknown and add to the manual queue. Never bulk-stamp verification or infer a feature from a competitor. Use the existing catalog editorial rules.
2. Add reviewed facts in small, auditable batches. Next cover headline comparisons, pipeline picks, then search-demand categories. Track counts with and without current evidence. Keep source currency and region; use INR only if the vendor publishes it. Do not invent exchange rates. Preserve earlier facts as historical, not current, when superseded.
3. Add validated dated change records keyed by stable ID, slug, fact, old/new values, event type and source. Include pricing, quota, material feature, status and replacement changes. A health-page diff is a candidate, not proof. Require review before publishing, deduplicate repeated runs and allow historical removed slugs. No alerts on first import, typo corrections or rechecks with no change.
4. Define a freshness policy with the owner before labeling facts current. Until confirmed always show the check date, not a freshness guarantee. Exclude unverified or expired prices from hard budget claims and savings. Keep catalog changes in PRs; do not run a full network refresh as a test.

**Check:** validate the pilot; compare source to JSON manually, include missing/blocked examples, repeat the same event without duplicates. Review `/data/tool/sonix.json` and the pilot's other JSON outputs. Publish coverage and remaining unknowns in the PR.

### D03 — Intent and shareable search state

1. Extend `src/lib/search.ts` with pure query parsing and a shared filter/sort function. Preserve existing MiniSearch ranking, exact-name priority, spelling, stems and taxonomy matching. Resolve normalized full names/aliases before treating words in a brand as constraints. Limit to existing input lengths. No remote LLM or external query logging.
2. Detect `A vs B`, `compare A, B and C`, `alternatives to X` and task queries. Resolve only unambiguous catalog names. Rank an exact curated pair first in either order; otherwise return the existing `/compare/custom/?tools=a,b,c` for two to four unique valid picks. Use `/alternatives/x/` only if generated, else offer matching results. Never silently choose ambiguous tools or drop a fifth pick.
3. Extract explicit constraints for permanent free access, trial, open source, beginner, offline, no signup, platform, watermark and currency/price limits. Match against verified relevant facts; no trial-only, paid or unknown entry in strict free results. Exclude mismatched units/regions. Never quietly broaden hard filters. Return reasons, unsupported constraints and separately labeled related results. Only show comparisons and pipelines relevant to the task.
4. Implement URL parse/serialize round trips for `q`, `category`, `pricing`, `skill`, `sort` and new facets. Keep existing links, category defaults, theme and unrelated parameters. Validate allowlists, normalize duplicates, omit defaults and define conflict resolution: visible explicit filters win; removing an inferred filter removes its query constraint too. Preserve remaining words. Keep functions DOM-free for U03.

**Check:** `chatgpt vs claude` and reverse rank the exact page first; `otter vs fireflies` resolves aliases; `free meeting notes` excludes paid/trial-only; `open source image generator` excludes closed products; `under ₹500` excludes 500, USD and unknowns. Test misspellings, punctuation, ambiguous names, no matches, invalid parameters, four picks and legacy links. No unrelated comparison suggestions.

### D04 — Shortlist and history state

1. Reuse the `userData.ts` and `planLink.ts` patterns. Implement a pure ordered unique slug list with add, remove, replace, move, clear, catalog reconciliation and limit four. Distinguish temporary Compare from Saved. Return explicit full/duplicate/removed outcomes. A shared comparison URL is authoritative for that page; do not overwrite someone's saved list on view.
2. Add versioned browser storage for the temporary tray; scope guest and account data separately and clear account state on sign-out/deletion. Track up to ten recently viewed slugs and, only after opt-in, recent submitted searches. Never persist keystrokes. Provide clear/disable, invalid-record handling, cross-tab sync and explicit memory-only behavior if storage fails.
3. Expose one shared snapshot/subscription for the page, not one listener or account read per card. Reuse existing save actions without changing Firestore shape. Treat removed tools as unavailable, not as permission to pick a replacement.

**Check:** duplicate, fifth pick, reorder, reload, storage denied, stale slug, two tabs, guest to account, sign-out and account switch. Data from one account must not appear in another.

### U03 — Intelligent search and directory

1. In `src/scripts/palette.ts`, surface D03's direct comparison or alternative first, then grouped exact tools, relevant pipelines and "See all". Reuse current keyboard controls, focus return and search shortcuts. Add useful default recent items from D04, clear controls and suggested tasks. Do not expose saved data on a public share link.
2. In `ToolExplorer.tsx` keep desktop search and compact filters; on phone show a single search row plus **Filters (n)** and sort. Use an accessible bottom sheet with applied count, Reset and Show results; cancel restores old filters. Show removable constraints and one clear-all action. Keep the closed sticky controls plus header below 160 px at 390×844.
3. Hydrate URL state before writing it. Replace during typing; commit meaningful filter changes to history and restore Back/Forward, scroll and loaded result count. Preserve pagination and static first results. Clearly distinguish loading full index, partial results, unavailable catalog with Retry and true zero matches. Avoid silently advertising the full count when only the initial batch is available.
4. Show a short match explanation, grid/compact list switch and neutral sorting labels. Preserve relevance order for queries. Explain popularity evidence or avoid calling legacy scores live popularity. Wire D03's examples into browser smoke tests, not just pure tests.

**Check:** `/tools/`, `/tools/?q=meeting%20notes&skill=beginner`, `/categories/`, home palette. Test a copied filtered URL in a fresh tab, Back, failed index then retry, keyboard-only flow and touch dismissal. Enter on an exact versus query must open the comparison.

### U04 — Actionable cards and comparison tray

1. Refactor `ToolTile.tsx` from a whole-card anchor to semantic content with a title/detail link and **sibling** Save and Compare controls. Keep noninteractive versions usable on static pages. Use `ToolAvatar`, a short task line, verified access label, concise description and optional decision limitation. No nested interactive elements. Reuse the save state/actions in `SaveToolButton.tsx` without hydrating hundreds of isolated buttons.
2. Connect D04 across directory, tool detail, alternatives, relevant search results and dashboard. Show a selected border plus text/icon. Introduce the tray after the first pick; show logos, names, remove, clear, count, and **Compare n** at two or more. At four offer explicit replacement, never silently evict. Use `?tools=` links and preserve selection across navigation. Animate only a short acknowledgement, not layout movement.
3. On phone collapse to count and primary action, expand for edits. Reserve bottom space, handle safe areas and keyboard, hide while a modal owns focus. Show pending, saved, undo where supported and accurate errors. Do not block viewing or comparing on sign-in.

**Check:** `/tools/`, `/tools/chatgpt/`, `/alternatives/chatgpt/`, `/compare/custom/?tools=chatgpt,claude`. Select across pages, remove, reload, replace the fourth, open and share, verify saved and compared are independent. Check grid/list and non-JS links.

### U05 — Tool details and cheaper alternatives

1. Reorder `src/pages/tools/[slug].astro`: name, concise best use and limitation, **Visit**, Save and Compare together, then verified cost/free limits and check date/source. Current custom comparison links must no longer require scrolling past the guide. Keep strengths, drawbacks, getting started, copyable prompt, pipeline links, alternatives and existing share actions.
2. Replace ambiguous price labels in all user-facing consumers, including cards, palette, recommendations, pipeline picks and alternatives counts. Differentiate unknown, trial, limited credits and permanent free. Make price terms and region explicit. Align JSON-LD offers and Markdown; do not declare a zero-price permanent offer for a trial. Show "Report incorrect information" via the existing suggestion flow, with a prefilled slug and clear confirmation, not a new public write path.
3. On `src/pages/alternatives/[slug].astro`, let a user choose must-have capabilities, platform and budget. Show shared strengths, losses and source dates; only call an option cheaper when comparable D01 prices prove it. Before D06, use strict like-for-like prices only. If no verified alternative exists, say so. Show real replacement links for discontinued tools and preserve redirects.

**Check:** `/tools/sonix/`, `/tools/chatgpt/`, `/alternatives/chatgpt/`, `/suggest/`, one unverified and one removed listing. Verify labels across surfaces, pricing source, copy feedback, broken/unknown data and the exact outbound domain. Confirm no misleading structured offers.

### D05 — One evidence-based comparison engine

1. Extract a pure comparison view model shared by curated and custom routes. Inputs: ordered 2–4 `ToolCompareEntry` values, verified facts, selected priorities. Output: rows with stable key, unit, per-tool values, evidence, difference status, reasons, limitations and related links. Use the existing catalog pair helpers at build time, not the full catalog in browser JS.
2. General rows first: use case, free access and caps, cost, platforms, limitations and required account. Add relevant category rows: video duration/resolution/watermark/credits/rights; coding IDEs, repository context, agent support, models and quotas; meetings recording limits, languages, speaker labels, meeting platforms and CRM; assistants file support, context, integrations and privacy terms. Cross-category comparisons use general rows. Normalize units only when equivalent.
3. Compute a capability matrix across **all** tools, including facts shared by two out of three. Missing catalog tags are not proof of absence. Compare known values; keep unknown and plan-dependent explicit. Separate verified differences from incomplete facts. Highlight lowest comparable cost or highest comparable quota only with equivalent units, ties and complete evidence. Move pipeline counts and Hacker News attention out of the verdict.
4. Generate reason codes and evidence references for "choose if", drawbacks and ties. Prefer verified editorial use cases. No universal winner, invented rankings or generic "strengths below" fallback. If evidence is insufficient, return that state. Reconcile assessment weights in `match.ts` with the published methodology; avoid allowing legacy popularity to override hard constraints.

**Check:** pair/custom parity for identical picks; three meeting tools with a two-of-three capability; equivalent plans, tied values, missing data, unrelated tools, all identical rows, reordered columns and one failed detail load. Each decision must trace to a fact.

### U06 — Decision-first comparison experience

1. Split if needed: **U06a** hub and curated pairs, **U06b** custom builder and print. Reuse D05 and a shared presentation layer for `src/pages/compare/{index,[slug],custom}.astro` and `CompareBuilder.tsx`. Retain existing canonical routes and static pair content. Put the picker at the top of the hub with real popular pairs and searchable category groups.
2. Lead with a concise use-case verdict and biggest trade-off. Show "Choose X if..." for each tool supported by evidence. Put price and limits before long summaries. Add **Differences only**, priority selection, sticky names, source dates, pros/cons, related workflows, alternatives and add/replace/reorder. Separate unknowns from ties and explain an empty differences view. Share exact order and optional public criteria; update URL parsing before writing, without losing theme.
3. Desktop: accessible table with scoped headings and sticky tool identifiers. Phone: criterion heading then one labeled value per product, repeated with small logos. **No horizontal table scrolling required at 320 or 390 px**, even with four tools. Keep the first meaningful decision within the first 390×844 viewport after picks. Collapse the picker once populated, retain an obvious Edit action.
4. Keep loading/error state per tool, removal notices and Retry; never build a misleading verdict from an incomplete selection. Offer print styles for browser Save as PDF, excluding controls, preserving sources and page breaks. Add saved comparisons only when D07 is ready via U08.

**Check:** `/compare/`, `/compare/chatgpt-vs-claude/`, `/compare/custom/?tools=otter-ai,fireflies-ai,fathom` and one four-way URL. Test links pasted into a fresh browser, reorder, toggle, unavailable item, keyboard, print preview and no-JS pair. Read every recommendation as a first-time buyer.

### D06 — Reliable costs and customizable workflow logic

1. Create pure helpers for plan selection, quantities, monthly equivalents, upfront annual commitments, grouped currency totals and renewal dates. Use minor units, explicit rounding only for display and exact comparisons. Do not combine currencies, convert one-time or usage charges into subscriptions or treat unknown as free. Return missing-cost counts. Savings require equal region, unit, usage and feature coverage.
2. Model a stack as unique tools with plan choice, optional private actual cost and renewal date. Find capability overlap, not proof that a subscription can be canceled. Suggest alternatives only when required capabilities and constraints match; list unknowns and losses. Keep billing inputs private and optional.
3. Model workflow choices as pipeline slug plus stable step identifiers and selected slugs. Inspect `PipelineProgress.tsx` before altering step identity; preserve old progress mapping. Validate choices against `stepAlternatives` and capability membership. Deduplicate repeated subscriptions across steps. A free-only path fails visibly at an unsupported step; never substitute a paid pick. Encode only validated public selections in a versioned share URL and handle changed/removed steps.

**Check:** annual vs monthly, repeated tools, usage-only, mixed currency, missing plan, month-end renewals, removed picks, changed steps, URL round-trip and an impossible free workflow. No private cost in public links.

### U07 — Interactive workflows

1. Turn `src/pages/pipelines/[slug].astro` into a connected, numbered path with one chosen tool per step and the current outcome/time/level. Use horizontal logo flows for overviews and a readable vertical timeline on phones. Preserve static step text, alternatives and `PipelineProgress`.
2. Per step show why, one practical action, a copyable starter prompt when appropriate, Compare choices and Swap. Use D06 to update free-only availability, total and missing facts immediately. Let users reset and share a sanitized workflow without sharing personal progress. Connect durable saves in U08.
3. Preserve the next unfinished step and focus after a change. No forced registration to try, compare or share. Update `PipelineTile.tsx`, `PipelineLink.astro` and the homepage flow only where necessary for consistency.

**Check:** `/pipelines/`, `/pipelines/start-a-youtube-channel/`, `/pipelines/never-take-meeting-notes-again/`. Swap, repeat a tool, toggle free-only, mark done, reload and open the shared workflow as a new guest. Progress remains private.

### D07 — Durable private collections

1. **H01:** choose local-only first or approved account sync. Keep local-first records versioned, bounded and separate from `atv_guest_*` and per-account caches as appropriate. Add saved comparisons (ordered slugs and priorities), workflow choices, stack and watched slug preferences. Avoid storing unnecessary personal data. Provide clear/delete, import conflict handling and explicit quota/storage failures.
2. For sync, split into compatibility and writer PRs. `src/lib/userData.ts` currently treats unfamiliar fields as legacy; teach readers to preserve optional future fields before any writer ships. Retain legacy migration, guest merge, caps, account switch, sign-out cleanup and `deleteMyData`. Do not let old clients overwrite new fields. If safe coexistence is uncertain, remain local only.
3. For an approved extension, document the exact shape, caps, compatibility and rollback. Update `firestore.rules` and validation together, keep per-user access only and Spark limits. Owner publishes compatible rules and confirms before enabling writes. No new public collection, privileged browser access, billing, Cloud Functions or account-wide scans. Surface failed sync; do not report a stale cache as saved.

**Check:** fresh and existing guest, legacy data, existing account without new fields, round-trip, interrupted sync, two accounts on one device, quota failure and data deletion. Use synthetic fixtures. Owner verifies signed-in flows in a real browser before enabling them. Keep new writes off until that gate passes.

### U08 — Personal dashboard and stack

1. In `Assessment.tsx`, `SharedPlan.tsx`, `Dashboard.tsx` and `/start/`, `/plan/`, `/dashboard/` shorten the path to a useful result. Show progress, editable constraints and "Why this fits". Preserve existing plan links. Keep guest and signed-in status understandable; no nagging.
2. Put **Continue your workflow**, saved tools, comparisons and updates first. Add Save comparison and Save workflow to U06/U07, reopen, rename where supported, remove and confirm clearing. Handle empty, removed, offline and account-switch states. Provide direct links from Saved to the comparison builder.
3. Add **My AI stack** with chosen plan, private editable cost, monthly/annual view, missing totals, overlapping use cases, cheaper alternatives and upcoming renewals. Use D06 and D07. Add a simple calculator for seats and billing frequency. Distinguish potential from guaranteed savings. Share only explicitly selected public tool slugs after a preview, never amounts, dates, account data or private notes.

**Check:** `/start/`, `/plan/` with an actual generated link, `/dashboard/`, `/compare/custom/` and a saved pipeline. Verify empty and seeded guests, storage failures, account separation, switching devices only when sync enabled, renewal display and a public link in a clean profile.

### D08 — Editorial evidence, discovery feeds and SEO

1. Establish a reviewed test template: original or licensed input, task, same brief, model/plan/version, date, settings, rubric, time, cost, limitations and permission to display results. Pilot one category using the same task across competitors. Publish no fabricated scores, private samples or vendor claims presented as independent tests.
2. Produce validated, bounded change and new-this-week feeds from D02, `recentlyAdded`, weekly issues and `removed-tools.json`. Keep HN attention distinct from editorial picks and independently measured popularity. Include event source, date and stable ID. Preserve RSS and tool/pipeline Markdown. Do not call crawler traffic user popularity.
3. Select high-intent gaps from actual query demand. Start with one useful guide (e.g. meeting tools with permanent free plans); use existing `/best/`, alternatives and comparison routes before adding any. Require evidence, trade-offs and sufficient verified matches. Add rivals via `src/data/rivals.json`, not a combinatorial generator. Check canonical slugs, sitemap and redirects above wildcard rules. No indexable empty filters, private dashboards or personal URLs.

**Check:** repeatable feed ordering, dates, attribution, deleted slug handling, no duplicate pair URLs, valid internal links and data consistency among search, Markdown and detail records. Include evidence and reviewer sign-off for original tests.

### U09 — Trust, content and site-wide finish

1. Split into reviewable surfaces: **U09a** `/changes/`, `/trending/`, `/weekly/` and archive; **U09b** category, best-of and editorial pages; **U09c** remaining utility, account and informational pages. Use D08. Show meaningful "New this week", verified updates, editorial picks with author rationale and labeled Hacker News source/window. Only show site popularity if D10 establishes reliable data.
2. Add useful guide introductions, who each pick suits, methodology, source dates, actual test evidence, copyable prompts, FAQ where warranted, related workflows and comparisons. Use `src/lib/seo.ts`, meaningful unique headings/titles, accurate JSON-LD and share images. Keep canonical, sitemap, Markdown and read-only agent data consistent with visible facts.
3. Review all routes including categories, About, privacy, terms, suggestion success/error, sign-in dialog, dashboard states, removed tool, 404 and Agent Check. Reuse approved patterns without hiding important copy or changing unrelated Worker behavior. Keep Agent Check input, report, share and save usable. Verify all main destinations remain reachable on phone.

**Check:** `/changes/`, `/trending/`, `/weekly/`, `/weekly/archive/`, `/best/video-editing/`, `/categories/`, `/about/`, `/agent-ready/`, `/privacy/`, `/terms/`, `/suggest/` and missing route. Register new kinds of page, verify feeds, no-JS reading and links from search engines.

### D09 and U10 — Save & Watch, only after H02

1. **H02 before implementation:** owner selects approved provider, sender identity, sending path, cost ceiling, consent and deletion policy, delivery cadence, one-click unsubscribe and privacy wording. Monthly digest by default **only if opted in**; offer weekly instead only on approval. Do not assume the generic newsletter form is a personal alert service. If constraints cannot be met, keep public changes and dashboard updates only.
2. **D09:** begin with a local deterministic matcher between watched slugs and reviewed D02/D08 changes, including replacements. Generate a digest of relevant differences, next unfinished step and verified cheaper options. Deduplicate per event and preference, no mail on initial import, no mail on no changes. Respect pauses, unsubscribe, deleted records and retries. Never place subscription lists or personal data in Git, browser indexes, analytics or public build artifacts.
3. **D09:** separate a dry-run delivery adapter from an explicitly approved sending integration. Use synthetic recipients, send disabled by default, test suppression and duplicate prevention before any owner-only test. No browser mail secrets or unrestricted Firestore reads. Do not enable real recipients without owner approval, a compliant provider path, monitored limits and an immediate off switch. Record delivery failures without sensitive content.
4. **U10:** add optional Watch after Save, per-tool and comparison preferences, a private "What changed" panel, clear delivery status, digest selection, unsubscribe and delete actions. No prechecked boxes, pop-ups or signup walls. Design a concise accessible email with before/after, dates, official source, manage and unsubscribe. Keep `NewsletterForm.astro` RSS fallback, privacy disclosures and approved CSP origins consistent.

**Check:** `/dashboard/`, `/changes/`, saved details, comparison, `/weekly/` and `/privacy/`. Test opt-in/out, changed/unchanged, duplicate run, declined consent, missing provider, removed tool and account deletion. Provide sanitized sample output, never email real users during preview.

### D10 — Outcomes and maintenance

1. Compare matched periods before/after rollout using Cloudflare Web Analytics and Search Console where available. Report source, window, volume and limitations. Separate human traffic from automation where possible; page hits alone do not prove completed comparisons. Do not add trackers. If event measurement needs a new system or consent, seek owner approval separately.
2. Track search-to-useful-result, zero results, compare starts reaching two picks, outbound visits, saves, pipeline completion and repeat visits **only where measurable**. State numerators and denominators; otherwise mark unavailable and run a small observed usability test. Never record raw queries, private stack contents or identities. Compare phone and desktop.
3. Repeat three tasks with first-time testers: find a genuinely free meeting tool, compare three candidates and explain the trade-off, then save and resume a workflow. Record time, dead ends and whether they chose confidently. Target exact pair first, no paid leaks, no required horizontal scrolling and a reason grounded in evidence. File the highest-friction follow-up in the correct lane.
4. Review evidence freshness, pricing coverage, missing reviews, index weight, accessibility, existing dependency-update checks, backups and owner-confirmed deployment settings. Keep account and privacy reviews human-supervised. Before adding payments or sensitive data, require a separate independent security assessment.

**Check:** publish a dated summary without private metrics in public Git. Distinguish measured results from goals, list unresolved issues and next owner decisions. Do not call the project complete because it builds.

### Owner backlog added 2026-12-13

Five tickets from the owner's review of the live site and an Is Agentic audit of https://aitoolverse.ai (54/100, Ora evidence). Findings below were re-checked against production on 2026-12-13. Before starting, re-run the curl commands in each **Check** in case the site changed.

### U12 — One-line task cards on the homepage

Owner: "Explore by task has a lot of text in each tool. Can it be reduced to one line on the front page?" Each card now shows the full catalog `tagline` (`src/components/TaskPicks.astro`, `<p>{tool.tagline}</p>`), which wraps to three lines on desktop. 954 of 1,012 taglines are longer than 70 characters (max 133), so truncating with an ellipsis would cut most of them mid-sentence. Do not use truncation as the main fix.

1. Add a `line` to each pick in the `tasks` config of `TaskPicks.astro`, for example `picks: [{ slug: 'cursor', line: 'AI-first code editor' }, …]`. Write one plain, factual phrase per tool, at most about 40 characters, from the catalog's own facts. Use no marketing words and make no claims the tool page does not support. Keep the catalog schema and `tagline` unchanged; the full tagline stays on the tool page. If a pick has no `line` (for example after it is replaced), fall back to the tagline clamped to one line with CSS (`line-clamp-1`). Never produce an empty card.
2. Tighten the card in `src/styles/home.css` around the shorter text: logo and name, then one line, then price, with equal heights. Keep the whole card as one link, the arrow, the `Compare these 3 tools` and pipeline links, the no-JS radio tabs and **Coding** as the default. Keep phone at one column. Measure the default Coding panel height at 390 and 1280px before and after; it must be shorter. Explore by task must not move.
3. In `tests/visual/home.smoke.spec.ts`, check that every visible card description renders as one line (`getClientRects().length === 1`, or height under 1.5 × line height) at 320, 390 and 1280px, and that it does not overlap at 200% text.

**Check:** home screenshots, dark and light, desktop and phone; no-JS tabs; the four homepage screenshot changes explained in the PR.

### U13 — Agent Check outbound links and heading order

1. **Dead link.** In `src/pages/agent-ready/index.astro`, "Go further" → Cloudflare card, the "URL Scanner" link (`developers.cloudflare.com/changelog/post/2026-05-12-url-scanner-report-agent-readiness/`) returns **404** (checked 2026-12-13). Owner request: point it at **https://isitagentready.com/** (Cloudflare's agent-readiness scanner, HTTP 200) with matching text, for example "Its <a>Is It Agent Ready?</a> scanner checks Markdown negotiation, robots.txt, MCP and more." Keep the Markdown for Agents link (HTTP 200) and `rel="noopener"`. Re-check the Vercel card's `https://is-agentic.com/` link at the same time.
2. **Heading order.** Is Agentic reports "first content heading is H2, not H1" on the homepage. Cause: the closed sign-in dialog's `<h2 id="sign-in-title">` (`src/components/SignInDialog.tsx`, mounted by `AuthButton.tsx` in the header) comes before every page's H1 in the raw HTML. Mount one `SignInDialog` after `<main>` (for example near the end of `src/layouts/Base.astro`) instead of inside the header island. Keep `registerSignInDialog`, `aria-labelledby` and U02's focus return to the opener. Then audit the homepage and five inner pages for skipped heading levels. Pages that pass need no changes.
3. Add a `.smoke.spec.ts` check with JavaScript disabled: on each page in `tests/visual/pages.ts`, the first `h1–h6` in the document is an `H1`. Extend the existing sign-in test so open, Escape and focus return still pass on desktop and phone.

**Check:** `curl -sS https://<preview>/ | grep -oE '<h[1-6]' | head -1` prints `<h1`. Open the new link manually; browser tests block outside requests.

### D12 — OpenAPI and problem-JSON API errors (lower-cost model)

Current state (production, 2026-12-13): `/api/*` **already** returns JSON errors (`/api/nope` → 404 `{"code":"bad-request","error":"Not found."}`; a missing or local `url` → 400 `invalid-url`). `/openapi.json` returns 404. Is Agentic likely fails both checks because nothing advertises the API. Do not touch page UI.

1. **OpenAPI 3.1.** Add a prerendered endpoint `src/pages/openapi.json.ts` (same pattern as `llms.txt.ts`) that emits `/openapi.json`. Build it from one module (for example `worker/openapi.ts`) that the tests import. Include `servers: [{ url: 'https://aitoolverse.ai' }]`. Document `GET /api/agent-check` with the required `url` query (same limits as `worker/index.ts`), the 200 `ScanReport` and every error status and code the Worker can return. Also document the read-only static files `/data/tools.json`, `/data/tool/{slug}.json`, `/data/pipelines.json` and `/data/search.json`, with schemas matching their real output. Describe nothing that does not exist. No auth, no write operations.
2. **Discovery.** In `public/.well-known/api-catalog` (RFC 9727 linkset; keep the existing `item` entries), add a linkset entry anchored at `https://aitoolverse.ai/api/agent-check` with `service-desc` → `/openapi.json` (`type: application/openapi+json`) and `service-doc` → `/llms.txt`. Add one line to `src/pages/llms.txt.ts`. Worker responses do not go through `public/_headers`, so set `Link: </openapi.json>; rel="service-desc"` in the Worker's JSON helper.
3. **Problem details (RFC 9457).** Change the Worker's `json`/`fail` helpers so errors use `Content-Type: application/problem+json` with `type`, `title`, `status`, `detail` and a `hint` saying how to fix the request. **Keep `code` and `error` unchanged**: `src/components/AgentCheck.tsx` (around line 298) reads them. Point `type` at a stable documented anchor, for example an "API errors" section in `/llms.txt` that lists every code, status and hint. Add 405 with `Allow: GET, HEAD` for other methods, `Retry-After` on 429, and a catch-all so an unexpected exception returns a 500 problem, never HTML. Success responses stay `application/json`.
4. **Tests** in `scripts/agent-check-test.mjs` (already in CI): each error path returns problem JSON with all required members plus `code`/`error`; the OpenAPI document is 3.1.x, every `$ref` resolves, and its error-code enum equals the `ScanError['code']` union in `worker/types.ts`; the api-catalog is valid JSON with `service-desc`. Lint the built file once with `npx --yes @redocly/cli lint dist/openapi.json` (not a project dependency).

**Check (preview):** `curl -sSi …/openapi.json` (200, JSON); `curl -sSi …/.well-known/api-catalog`; `curl -sSi …/api/nope`; `curl -sSi '…/api/agent-check?url=localhost'`; `curl -sSi -X POST …/api/agent-check` (405). Run one real scan on `/agent-ready/` to prove the page still shows errors and results.

### H04 — Owner decision: let the Worker answer page requests?

Markdown negotiation (D13) needs code to run on page URLs. Today the Worker runs only for `/api/*` (`wrangler.jsonc` → `assets.run_worker_first`). Static asset requests are free and do not count toward Worker limits; requests the Worker handles do (Workers Free: 100,000 per day). Before choosing, the owner checks daily requests in Cloudflare → Workers & Pages → aitoolverse → Metrics.

- **A. Worker negotiation (recommended if daily page requests are well under the limit).** No new vendor or cost on the free plan; D13 builds it.
- **B. Cloudflare Markdown for Agents.** No code, but needs Pro or higher (paid). Check that it adds `Vary: Accept` and Markdown 404s before relying on it.
- **C. Neither.** Keep the `.md` URLs, `/llms.txt` and `rel="alternate"` links. Accept partial credit on those two checks.

Record the choice in this row, with the date.

**Decision (2026-12-13): A.** The owner chose Worker negotiation. D13 may start. Watch daily Worker requests in the first week after D13 ships. If they approach the free limit, raise it with the owner before changing plans.

### D13 — Markdown negotiation and Markdown 404s (lower-cost model, after H04 = A)

Production now: `Accept: text/markdown` on `/` returns `text/html` with no `Vary`; a missing page returns 404 `text/html`. `/tools/<slug>.md` and `/pipelines/<slug>.md` already return 200 `text/markdown`, and their HTML pages link them with `rel="alternate"`. Follow https://acceptmarkdown.com exactly: same URL, `Content-Type: text/markdown; charset=utf-8`, `Vary: Accept`, 406 for unsupported types, q-values honored, and Markdown wins a tie at q=1. That tie rule matters because `text/markdown, text/html, */*` is what Claude Code, Copilot CLI and Microsoft Copilot send.

1. **Homepage Markdown.** Add `src/pages/index.md.ts` emitting `/index.md`, built from the catalog with `src/lib/markdown.ts` helpers. It should contain an H1, a short purpose line, live counts, links to tools, compare, pipelines and categories, popular comparisons and pipelines, and links to `/llms.txt` and the sitemap. At least 500 characters, nothing private. Add `<link rel="alternate" type="text/markdown" href="/index.md">` to the home head only if a U ticket owns that markup change; otherwise send it as a `Link` response header from the Worker.
2. **Pure negotiation** in a new `worker/negotiate.ts`: parse `Accept` per RFC 9110 §12.5.1 (media ranges, wildcards, parameters, `q`, `q=0` exclusion, malformed input). Choose between `text/markdown` and `text/html`. A missing `Accept` or a bare `*/*` gets HTML. If neither type is acceptable, return 406 with `Vary: Accept`. Handle GET and HEAD only; pass other methods through unchanged.
3. **Routing.** *As built (December 2026): the Worker runs first only for `/api/*` and `/`, and `not_found_handling` is removed so missing addresses reach the Worker, which serves `404.html` or the Markdown 404. Tool and pipeline pages keep their `.md` URLs and `rel="alternate"` links without negotiation. Reason: on the free plan, `run_worker_first` routes answer 429 once the daily Worker limit is used up, so negotiating every page would let one busy day or bot flood take the whole site down. Widening it is an owner decision.* Original plan: change `run_worker_first` to cover page routes while excluding static files (`/_astro/*`, `/logos/*`, `/data/*`, `/og/*`, fonts, `*.md`, `*.txt`, `*.json`, `*.xml`). Check the current Cloudflare pattern syntax, including `!` exclusions, before relying on it. Map `/` → `/index.md`, `/tools/<slug>/` → `/tools/<slug>.md`, `/pipelines/<slug>/` → `/pipelines/<slug>.md`; use an allowlisted slug pattern and fetch only through `env.ASSETS`, never by a path built from raw input. Other pages answer HTML with `Vary: Accept` until they get a Markdown version. Every response on a negotiated route, HTML included, gets `Vary: Accept` appended (do not overwrite an existing `Vary`).
4. **Markdown 404.** When the asset lookup is 404 and Markdown wins, return status 404, `text/markdown`, a body of at least 20 characters explaining the page does not exist, and links to `/llms.txt`, `/sitemap-index.xml` and `/tools/`. Do not echo the requested path, so the body cannot be used for content injection. The HTML 404 page stays as it is.
5. **Keep everything else.** Verify on the preview that HTML responses passed through the Worker still carry the full CSP and every other header from `public/_headers`. Also verify that `_redirects` rules (including removed-tool redirects) and `auto-trailing-slash` still work, `/api/*` behaves as in D12, and Markdown and HTML never get served from each other's cache. If headers are lost, stop and fix before review. This is a security gate.
6. **Tests:** negotiation table tests in `scripts/agent-check-test.mjs` (or a new script added to CI) covering `text/markdown`; `text/html`; `text/markdown, text/html, */*`; `text/html, text/markdown`; `text/markdown;q=0.5, text/html`; `text/markdown;q=0`; `application/json` (406); missing; malformed. Add a Markdown probe to `scripts/live-pages.mjs` so the daily live check alerts if negotiation breaks.

**Check (preview, then production after merge):**
`curl -sS -L -i -H 'Accept: text/markdown' https://<preview>/` → 200 `text/markdown`, `Vary: Accept`, Markdown body;
`curl -sS -L -i -H 'Accept: text/html' https://<preview>/` → HTML with CSP and `Vary: Accept`;
`curl -sS -L -i -H 'Accept: text/markdown, text/html, */*' https://<preview>/` → Markdown;
`curl -sS -L -i -H 'Accept: application/json' https://<preview>/` → 406;
`curl -sS -L -i -H 'Accept: text/markdown' https://<preview>/no-such-page-xyz` → 404 `text/markdown` body with links;
the same 404 with `Accept: text/html` → the normal HTML 404. Then run https://isitagentready.com/ and https://is-agentic.com/ on production and record both scores in the PR. Do not predict a score.

### D14 — Health corrections from the 14 Dec 2026 check (lower-cost model)

The weekly check (`data/health-flagged.json`, `checkedAt` 2026-12-14) flagged no tool as gone or moved and 33 as changed. No health review was pushed for it (no `claude/health-2026-12-14` branch). An owner-requested review on 14 Dec read the changed entries against each tool's own site:

- **Two entries are now wrong** (below).
- **The other 31 stay as they are.** The changes are new marketing copy, a price or rate in the description (Wealthfront APY, LunarCrush share, Poe model list) or a broader pitch that the entry still describes correctly. Checked on their sites: Carry still saves chats and continues them in another AI (14-day trial, then a $79 licence). Frase is still an SEO and AI-search content tool, now also building sites. Docsumo's free start moved from 1,000 pages to 5,000 credits, which the entry doesn't state. Shortcut's earlier security-incident page is replaced by its normal home page.
- **DeepBI** was down once (strike 1). It answered HTTP 200 on 14 Dec, so nothing to do; the next check flags it again if it stays down.
- **75 tools block the checker** (Claude, Midjourney, Canva…). That's normal and only gets them listed for a manual check, never worked around.

**Corrections:**
1. **Elicit** (`pricing` free → freemium, and copy). The [pricing page](https://elicit.com/pricing) has a free Basic plan plus Pro ($49 a month per user, billed yearly), Scale ($229) and Enterprise. The entry said free and claimed summaries "may miss nuance from the full text", but full-text chat is now on the free plan. Effect: Elicit leaves strict "free" results and shows "Free plan" on its page, its comparisons and the *Research any topic* pipeline step.
2. **Cogram** (tagline, about, pros). The [home page](https://cogram.com/) now leads with agents that review drawing sets and answer RFIs; the entry only described email filing and minutes.

**How to apply:** use the normal health flow, so the owner approves by comment and the site guard runs. Save the review below as `data/health-review.json` and dry-run it (`node scripts/health-apply.mjs data/health-review.json --summary=/tmp/summary.md && npm run validate`; it applied 2 of 2 on 14 Dec). Undo the dry run, then push the file alone on `claude/health-2026-12-14` (see `docs/health-agent.md` §4). `health-pr.yml` makes the catalog changes and opens the PR. If the 21 Dec check has run first, set `checkedAt` to that run and re-read both sites before pushing.

```json
{
  "checkedAt": "2026-12-14",
  "items": [
    {
      "slug": "elicit",
      "finding": "changed",
      "action": "update",
      "patch": {
        "pricing": "freemium",
        "about": "Elicit finds papers for a research question, summarises them and pulls key details into a table. The free Basic plan includes unlimited search across more than 138 million papers, unlimited summaries and chat with full-text papers; paid plans add systematic reviews, research reports, more data sources and API access.",
        "pros": [
          "Finds papers without exact keyword matches.",
          "Unlimited search, summaries and chat with papers on the free plan.",
          "Systematic review workflow that screens thousands of papers on paid plans."
        ],
        "cons": [
          "Mainly covers academic papers.",
          "Research Agent and reports are limited on the free plan.",
          "Paid plans are billed per user and cost more for teams."
        ]
      },
      "reason": "Listed as free, but Elicit sells Pro ($49 a month per user, billed yearly) and Scale plans next to a free Basic plan. Full-text chat now on the free plan.",
      "evidence": [
        "https://elicit.com/pricing",
        "https://elicit.com/"
      ]
    },
    {
      "slug": "cogram",
      "finding": "changed",
      "action": "update",
      "patch": {
        "tagline": "AI agents for architecture and engineering firms that review drawings, answer RFIs and write meeting minutes.",
        "about": "Cogram works on project tasks for architecture, engineering and construction teams. Its agents review drawing sets against the model and open RFIs, answer RFIs and track submittals, file project email and write meeting minutes and field reports. It connects to Outlook, Teams, Procore, Revit, Bluebeam and common file stores.",
        "pros": [
          "Reviews drawing sets and marks up errors before they are built.",
          "Meeting minutes and field reports in your template.",
          "Files project email and tracks RFIs and submittals."
        ]
      },
      "reason": "Cogram now leads with agents that review drawing sets against the model and answer RFIs; the entry only described email filing and minutes.",
      "evidence": [
        "https://cogram.com/"
      ]
    }
  ]
}
```

### Owner backlog added 2026-12-16 — ideas from nextool.ai

The owner compared https://nextool.ai/ (an AI directory with free browser utilities). Read on 2026-12-16 as text, 5 pages. **Worth borrowing:** free utilities that bring people back weekly, a task-first homepage, saved stacks, a weekly digest. **Do not copy:** paid "Featured" slots without a clear label, generic FAQs, prices with no source or date, SEO link farms, utilities that don't say where files go. Already planned elsewhere: task-first homepage (U12), saved stacks (D07/U08), weekly digest (D09/U10 after H02). New tickets below.

### D15 — Browser toolbox logic (files never leave the device)

Pure, tested logic in `src/lib/toolbox/` for a first set of utilities: **PDF merge, split, reorder; image compress and resize (JPEG/PNG/WebP); QR code (PNG/SVG); word and character count; JSON format and validate.** Leave Word-to-PDF and video out of the first set.

1. **No upload, ever.** Every file is read with `File`/`ArrayBuffer` and processed in the browser, in a Web Worker for anything heavy. No `fetch` of user data, no analytics on file names or contents, nothing stored. This is the promise the pages will make, so a test must prove no network request happens during processing.
2. **Libraries bundled locally** (for example `pdf-lib`, a small QR encoder); check licences (MIT/Apache) and size. No CDN, no third-party origin. If a Web Worker needs a CSP change (`worker-src 'self' blob:`), make it deliberately in `astro.config.mjs` and say so in the PR.
3. **Guard rails:** check file type by content (magic bytes), not by name; size caps per tool (for example 50 MB per file, 20 files) with a plain error; refuse encrypted PDFs with a clear message; no `eval`, no HTML from file contents; strip image metadata (EXIF, GPS) by default on compress.
4. Tests (`npm run test:toolbox`, in CI) on synthetic fixtures: page order, page counts, corrupt and oversized input, a PNG named `.pdf`, a QR that decodes back to its input, JSON errors with line numbers.

**Check:** tests pass; the bundle for each tool page is reported in the PR; a run with the network blocked still works.

### U14 — Browser toolbox pages

`/toolbox/` index and one page per tool, using D15. Mobile-first drag-and-drop and file picker, page or file reorder, progress, download, clear "Start over". Each page says plainly: **"Your files stay on your device. Nothing is uploaded."** State limits up front. No sign-in, no watermark, no ads. Link each utility to related AI tools and pipelines (for example PDF tools → AI PDF readers). Must work offline after load and degrade with a short message without JavaScript. Add the pages to `tests/visual/pages.ts`, the sitemap, `/llms.txt` and the Markdown versions.

**Check:** phone and desktop, dark and light, keyboard-only use, a 40 MB PDF on a phone, network blocked during processing.

### U15 — "Suggest a correction" on tool pages (small)

A quiet link on every tool page: "Something wrong? Suggest a correction", opening `/suggest/` with the tool slug prefilled. Reuse the existing create-only, rate-limited suggestion flow in `firestore.rules`; no new collection. Maker verification stays in D11/U11.

### Owner backlog added 2026-12-16 — traffic growth report

Source: the owner's "AIToolVerse traffic growth report" (16 Dec 2026), based on Google Trends, Semrush, Ahrefs and Keyword Planner estimates, not on our own search data. Its rule holds for every ticket below: **a few useful pages and free tools, never generated pages at scale.** No combinatorial pair generator, no AI-written text per page, no indexable empty filters, no paid placement, no uploads, no new Worker routes on the main Worker while the daily limit is unsolved.

How each idea in the report maps to the plan:

| Report idea | Where it lives |
|---|---|
| 1. Browser tools pages | U14 (logic shipped in D15) |
| 2. Free and best-free lists | **D16 and U16** (new); D08 step 3 picks the first guide |
| 3. Comparisons and cheaper alternatives | D05 shipped; U06 and U05 |
| 4. Answer-first pass, unique titles, year in title | **U17** (new) |
| 5. New and latest feed, changes page | D08 step 2 shipped (`/data/feed.json`, `/feed.xml`); U09a builds `/changes/` |
| 6. "All AI tools" list page | U03, with the title from U17 |
| 7. Read-only connector in Claude and ChatGPT | **H07 and D17** (new) |
| 8. Depth in rising categories | **D18** (new); the discovery agent adds tools |
| 9. AI calculators | **D21** (new, deferred until H06 shows demand) |
| 10. Audience pages | **D20 and U18** (new); U12 covers the homepage cards |
| 11. India pages | **D20 and U18** (new); search already reads rupee budgets (D03) |
| 12. Pricing facts per tool | D02 shipped (286 tools); U05 shows them |
| 13. Prompt library | **D20 and U18** (new); start from the taxonomy's sample prompts |
| 14. Privacy and safety facts | **D19** (new); U05 shows the row |
| 15. Weekly email digest | D09 and U10, after H02 |
| Search Console numbers, Bing registration | **H06** (new) |
| Get named on other sites' lists | **H08** (new) |
| Measure visits from ChatGPT, Claude, Gemini and Perplexity | D10 step 1: count those referrers in Cloudflare Web Analytics (the beacon is live) |

### H06 — Search Console and Bing access (owner)

Share Search Console data (an export of queries and pages is enough) and register the site in Bing Webmaster Tools. The top queries decide the order inside D16, U16, U17 and D18, and whether D21 starts. No new tracker.

**Decided 2026-12-23 (owner):**
- **Verify:** a Domain property in Google Search Console (`aitoolverse.ai`, every subdomain and page), verified with Google's TXT record in Cloudflare DNS. No change to the site's code.
- **Bing:** Bing Webmaster Tools, "Import from Google Search Console". Sitemap: `https://aitoolverse.ai/sitemap-index.xml`.
- **IndexNow:** Cloudflare Crawler Hints on (Caching, Configuration), so IndexNow search engines hear about changed pages.
- **Data:** once a month the owner exports Performance (Queries and Pages, last 3 months) as CSV and uploads it to the working session. Raw queries and numbers never go into Git; only conclusions do (ticket order, whether D21 starts, D10 notes). No API key is stored.
- **Next:** the first export decides whether D21 starts and the order of SEO work in D08.

### D16 — Verified free-plan lists

A pure helper that, per category or capability, returns tools whose **current** verified offer (`FRESH_DAYS`) has `access` free or free-plan, with the free limits and the check date. Unknown or stale offers are left out, never counted as free. Rank by fit and evidence, popularity only as a tie-breaker (`match.ts`). Return "not enough verified tools" below a minimum (for example 5), so no thin page is published. Tests: stale offer, trial-only, credits, missing offer, ties.

### U16 — Free and best-free list pages

Render D16 on existing `/best/<capability>/` pages first (a "Free plans" section with dates), then add a `free` view only where D16 has enough tools. A 40–60 word answer on top, then a table: tool, free limits, paid from, checked date. Year in the title only while the content is rechecked that year. No page for a category below D16's minimum.

### U17 — Answer-first pass and unique titles

On best, compare and alternatives pages: a short answer at the top (40–60 words, from evidence only), a real table under it, a visible "last checked" date. Unique, specific titles on all tool pages through `src/lib/seo.ts`. Title `/tools/` for "AI tools list". Check: no two tool pages share a title; the answer text matches the facts and the Markdown version.

### H07 — Read-only connector and directory listings (owner)

Decide: a separate Cloudflare Worker (so the main Worker's free daily limit is not touched), its name, and whether to accept the Claude Connectors Directory and ChatGPT app directory terms. Directories ask for a docs page, a privacy policy, a support contact and an icon.

**Decided 2026-12-23 (owner):**
- **Worker:** `aitoolverse-mcp`, its own Worker on the free plan, so its code and settings stay apart from the site Worker. **Correction (D17):** the free plan's 100,000 Worker requests a day are counted per account, not per Worker, so connector traffic shares that budget with the site's `/`, missing pages and `/api/*`. The connector's per-visitor limit (60 a minute) and a Cloudflare WAF rate-limit rule on `mcp.aitoolverse.ai` keep it in check; watch Workers usage after listing.
- **Address:** `https://mcp.aitoolverse.ai/`, a custom domain the owner adds once in Cloudflare (Workers, aitoolverse-mcp, Settings, Domains).
- **Directories:** prepare listings for the **Claude Connectors Directory** and the **ChatGPT app directory**, only after D17's security review passes. The owner reads and accepts each directory's terms and submits the listing.
- **Support contact:** the contact already published in `/.well-known/security.txt`, shown on the connector's docs page and in both listings.
- **Listing kit** (built with D17): a docs page on the site, the privacy page updated for the connector, the site icon, and a short description of the three read-only tools.

### D17 — Read-only MCP connector

A small remote MCP server on its own Worker: `search_tools`, `get_tool`, `find_pipelines`, reading the static `/data/*` files with caching. Read-only, no login, no stored queries, the honest user agent, rate limits and size caps. Describe it in `/openapi.json`-style docs and `/llms.txt`. Security review before listing (CLAUDE.md: agent tools stay read-only).

### D18 — Rising categories in discovery

Update `docs/discovery-agent.md` so shortlists favour the rising categories in the report: coding tools, AI agents and video tools. Same review gate and at most 8 tools per run. No bulk imports.

### D19 — Privacy and safety facts coverage

For the headline comparison tools, read the official privacy or terms pages and record `trainsOnUserData`, `accountRequired` and `commercialUse` with source and date. Unclear facts go to `docs/manual-check-list.md`. U05 shows a "Privacy and safety" row only for checked facts.

### D20 — Audience, India and prompt data

Hand-edited data, reviewed like the catalog: about ten audience lists (marketers, sales, students, teachers, developers, small business…) that point at existing tools and pipelines; India notes that use rupee prices only where the vendor lists INR (never converted); prompts tied to tools and pipelines, starting from the taxonomy's sample prompts. Validation like `rivals.json`.

### U18 — Audience, India and prompt pages

Render D20 as a small set of hand-edited pages. Each needs real content and links to tools, pipelines and comparisons. No page per tool × audience.

### D21 — In-browser AI calculators (deferred)

A token counter and an API cost calculator that run in the browser, like the toolbox (no uploads, no model calls on our server). Start only if H06 shows real demand. Prices for models need sources and dates like D02.

### H08 — Earned mentions (owner)

Ask to be listed on other sites' lists of AI directories and free tools. Earned, never paid, no link schemes.

### D22 — Toolbox expansion, in batches (owner backlog 2026-12-17)

The owner looked at nextool.ai's toolbox (about 546 browser tools in 12 categories: Images 99, PDF 61, Data 38, Developer 134, Text 68, Design 45, Files 17, Utilities 90, Business 32, Social 33, Security 36, Media 41). Our toolbox has 9. The rule from the traffic report still holds: **a few useful pages, never pages generated at scale.** So we add the tools people search for most, a batch at a time, and stop when a batch shows no traffic (H06 data decides the order once it exists).

Candidate batches, all pure and in the browser, built on the D15 libraries where possible:

1. **PDF:** rotate pages, delete pages, add page numbers, add a text watermark, images to PDF, remove PDF metadata. (`pdf-lib`. Leave PDF-to-image, compress, protect and unlock until a bundled renderer and encryption are reviewed.)
2. **Images:** convert JPG/PNG/WebP, crop (by ratio), rotate and flip, remove metadata (EXIF, GPS), favicon and app icons, image to Base64.
3. **Data:** CSV to JSON and back, JSON validator with paths, JSON diff, YAML to JSON, CSV cleaner (trim, dedupe rows).
4. **Text:** case converter, remove duplicate lines, sort lines, text diff, find and replace (plain or regex, with a timeout), Markdown to HTML preview (sanitized, never `innerHTML` from input).
5. **Developer:** Base64 and URL encode/decode, UUID, hashes (Web Crypto: SHA-256 and friends), JWT decoder (decode only, says it does not verify), Unix timestamp converter, regex tester (with a timeout).
6. **AI-adjacent (our niche):** prompt word and token estimate (only with a stated method; D21 stays deferred for the real token counter), Markdown to PDF for AI output, "clean AI text" (smart quotes, extra spaces, invisible characters).

Rules for every batch:

- Same as D15: no upload, no network API in toolbox code (the test already fails on one), content-based file checks, size caps, plain `ToolboxError` messages, no `eval`, no HTML from input.
- Tests on synthetic fixtures for each tool; `npm run test:toolbox` stays in CI.
- No tool that needs a server, an AI API or a secret: no AI background removal, no OCR service, no "AI rewrite". No 2FA code generator that asks for someone's secret.
- One batch per PR, with its U19 pages. Each tool page needs real content (what it does, limits, privacy, related AI tools), not a template with the name swapped.

**Check:** tests pass; network blocked during processing; bundle size per page reported in the PR.

### U19 — Toolbox categories and pages

- `/toolbox/` groups tools by category; a category gets its own hub `/toolbox/<category>/` only when it has at least 4 tools (PDF, Images, Data, Text, Developer). Hubs link each tool and the related AI tools and pipelines.
- Each D22 tool gets a page like U14's: privacy line, limits up front, drop or pick, progress, download, Start over, works offline after load, short no-JavaScript note.
- Search finds toolbox tools (palette and `/tools/`), marked as "Browser tool", never ranked as an AI tool.
- Add hubs and pages to `src/lib/toolboxPages.ts` (one description feeds pages, Markdown and `/llms.txt`), the sitemap and `tests/visual/pages.ts` (one hub, one new tool).

**Check:** phone and desktop, dark and light, keyboard only, network blocked.

### U20 — Hero tiles for Agent check and browser tools (owner backlog 2026-12-18)

The owner wants two of the site's own features to be visible from the first screen, not only from the menu.

1. Add two tiles to the home hero (`src/pages/index.astro`, under the search box and examples), each with its own icon, a short name and one line:
   - **Agent check** (`/agent-ready/`): check whether a website is ready for AI agents.
   - **Free browser tools** (`/toolbox/`): PDF, image, data, text and developer tools that run in your browser, with nothing uploaded.
2. Each tile is one link, keyboard-reachable, with a visible focus ring and the same look in light and dark. Icons are inline SVG, `aria-hidden`; the link text names the destination. No new outside requests, no inline styles (CSP).
3. Keep the hero calm: the search box stays the main action. The tiles sit side by side on desktop and stack or sit in one row on phones, without pushing the search below the first screen at 390×844 or scrolling sideways at 320 px.
4. Respect `prefers-reduced-motion`; any hover motion is small and optional.

**Check:** `/` on desktop and phone, light and dark; both tiles open the right page; Tab reaches them in order after the search; the Visual check lists only the home page screenshots as changed.

### D23 / U21 / D24 — Owner backlog added 2026-12-18

**D23: prices read with a real browser.** Many pricing pages show no prices to a plain fetch, because their scripts draw them (Perplexity: `/pricing` is a 404 and `/pro` needs scripts; Microsoft Copilot: prices need scripts; Grok: not tried yet). Open them with the headless Chromium in the session, honest user agent, one page per tool, no sign-in, no forms. Record an offer only from what the page shows, with its address and date, under the same rules as D02 (H05: current for 60 days). Work through `docs/manual-check-list.md` most popular first; take a row off the list only when its fact is recorded.

**U21: say why a price is not checked.** "Not checked" alone reads like an omission. Give each manual-check row a short reason code (`needs-browser`, `needs-sign-in`, `no-public-price`, `region-only`, `page-missing`), carry it into the tool data, and show one plain phrase next to "Not checked" wherever a price appears (`priceView.ts`, `AnswerTable.astro`, compare rows), with the full note on hover or tap. Never guess a price, and never turn a missing check into "No".

**D24: toolbox PDF compress and video tools.** Left out of D15 and D22 because they need heavy libraries: a PDF renderer (several MB) to shrink images inside a PDF, and ffmpeg as WebAssembly (about 25 to 30 MB) for video. The site stays fast because each library is fetched from our own origin only on that tool's page and only when a job starts, then cached. Tools: PDF compress; video compress, convert (MP4, WebM), trim, video to GIF, audio extract. Rules as D15: no upload, content-checked types, size caps (for example 200 MB video, lower on phones), a worker with a time limit, plain errors, a test that no network request carries the file. Needs one reviewed CSP change (`'wasm-unsafe-eval'` in `script-src`), and the library licences (ffmpeg is LGPL or GPL by build) checked before shipping. Add the pages to `toolboxPages.ts`, pictures to `toolboxArt.ts`, and a video group hub.

### H03 / D11 / U11 — Deferred experiments, not launch requirements

- **Maker corrections:** D11 defines evidence, ownership verification, expiry, conflict disclosure and a moderated review queue. U11 adds "Suggest a correction" follow-up and dated verified-maker attribution. Makers never edit production directly or purchase rank. Test rejected, expired and disputed claims.
- **Community stacks:** D11 validates public slugs only and a review/removal process; U11 builds explicit publish preview, attribution and report/remove controls. Default private. No public free-text reviews or star ratings until the owner has sufficient participation and moderation capacity. Test a shared link without sign-in and removal after withdrawal.
- **Installable experience:** if repeat use justifies it, the U lane implements manifest, local icons and install affordance; D11 handles any separately approved cache policy. Start with static shell assets only. Never cache personal data, auth, changing price facts or API responses as authoritative offline results. Test offline fallback, upgrade and uninstall. Do not add push prompts or service workers by default.
- **Owner checkpoint:** choose one experiment at a time, add its own ticket and prerequisites above, establish a success measure and rollback before coding. None authorizes a new vendor, billing plan, data collection or production deployment.

### Owner decision 2026-12-31 — redesign: The Verse

**What happened.** The owner asked for a full redesign ("modern, professional, clean, with neat graphics, animations or 3D"). Five static concept boards were rejected as generic. One live prototype was then approved: **The Verse**. Every tool in the catalog is one lit 3D tile with its real logo. The tiles form a globe. Typing a job makes the matching tiles fly into the results. Scrolling re-sorts the tiles into a chart of the fourteen kinds of work, a pipeline and a comparison. The prototype is a private artifact page, not site code; its link is in the PR that added this section.

**Owner's choices, 31 Dec 2026 (H09).**

1. **Rollout: the look first, then the home.** U23 gives every page the new colours, fonts, top bar and footer. U24 adds the 3D home. The tool page (U25) and the lists (U26) follow. The site never looks half old and half new.
2. **Keep both looks.** Dark stays the default. The light look, its switch and `?theme=light` keep working. Every ticket designs and checks both.
3. **Leave Learn AI out** of the live home until Learn AI exists. The prototype's sample lesson is not shipped.

**Rules this approval replaces.** Only these lines of "Quality bar for every UI ticket" change. Everything else there, the release gate, the strict CSP and the legal safeguards still hold.

| Earlier rule | Now |
|---|---|
| Funnel Display and Funnel Sans | Zalando Sans SemiExpanded for heads, Zalando Sans for text. Both are SIL OFL and served from the site. Prompts and code keep the system mono face; a mono web font (Azeret Mono) is added only with a screen that needs it (U24) |
| The existing static water light | The tile scene on the home. Inner pages get a still, quiet ground |
| No autoplay | On the home the globe turns slowly and the search plays one example by itself. Both stop on any input. A visible Pause control stays. Neither runs under reduced motion |
| No repetitive glass panels | Glass on floating controls only: the top bar, the search box and the Compare tray. Never on cards |
| No global catalog preload | The home may load scene data (one logo atlas and one compact index) after first paint, within the U24 budget, and never before the text is readable |

**Hard limits for every ticket below.**

- No new outside request. three.js is bundled from npm and served by the site. Fonts are local files. The CSP gets no new origin and no inline style or script.
- Text first. The headline, the search and every link work before the scene loads, without WebGL, with reduced motion and without JavaScript.
- No new data is collected or stored. The scene reads only catalog facts that are already public.
- A price keeps its one wording (`priceView.ts`). The scene never shows a price label of its own.
- Phone first: 320 and 390 px before desktop, 44 px touch targets, no sideways scroll.

#### U23 — The new look on every page

**Scope.** `src/styles/global.css` tokens for both looks, local font files, the top bar, the footer and `DESIGN.md`. No change to what a page contains or where its parts sit.

1. Record phone and desktop references of the 18 key pages in both looks from `main`.
2. Map the prototype's tokens onto the site's tokens: night ground, ink, rule, one jade accent that means "checked at the source"; a light look with the same roles. Check every text and control pair for AA contrast.
3. Serve the two font families from the build through `@fontsource-variable` (local files, `font-display: swap`), preload only the two Latin files every page shows first, and remove the Funnel packages once nothing uses them.
4. Top bar: one floating bar with the wordmark, the main links, search and "Get my plan"; a labelled Menu button on phones. Footer in the same language.
5. Update `DESIGN.md`: colour, type and the glass rule. The motion rule changes with U24, when the home scene arrives.

**Check:** all 18 key pages, phone and desktop, dark and light, 200% zoom, keyboard only, no JavaScript. The Visual check will list every screenshot as changed: label each as the intended new look or fix it. Record transferred font bytes before and after.

#### D25 — Scene data for the 3D home

**Scope.** A build script and pure helpers, no layout.

1. `scripts/scene-atlas.mjs` packs `public/logos/*.webp` into one atlas (a monogram tile for a tool without a logo) and writes it with its cell map. It runs in `npm run build` and fails when a tool has no cell.
2. `/data/scene.json`: per tool only what the scene needs (slug, name, category index, popularity order, atlas cell). Prices and facts stay in `/data/search.json` and `/data/tool/<slug>.json`, which the page already loads on demand.
3. Tests: every catalog tool has exactly one cell; no removed tool appears; the files stay under budget (atlas 900 KB, index 60 KB gzipped). Add both files to `/openapi.json` only if they are meant for agents; otherwise mark them as internal in `public/_headers`.

#### U24 — The 3D home

**Scope.** `/` only. Sections, in order: hero with the globe and glass search; fourteen kinds of work; a pipeline; a comparison; the toolbox with one tool running; the machine twin for agents; the closing call. The current home's working parts (search box behaviour, hero tiles for Agent check, browser tools and the connector) keep working or get an equal place.

1. Engine as one module in `src/scripts/` built on `three` from npm, imported only by the home, started after first paint and only when WebGL is present and `Save-Data` is off. Positions are set through the CSSOM and classes, never inline style attributes.
2. The fallbacks from the prototype, each with a smoke test: no WebGL (logos as plain images, the jobs as a list), reduced motion (no turning, no flights, no self-playing search), no JavaScript (all text and links), a lost graphics context (falls back without a reload).
3. Search results in the hero come from the site's own ranking (`src/lib/search.ts`, `intent.ts`) and price wording, not from the prototype's stand-in matcher.
4. Both looks. Phone layout: the chart becomes one row for each kind of work with its eight best-known tools.
5. Budget, recorded in the PR before and after: three.js chunk at most 190 KB gzipped, loaded only on `/`; LCP element is text; no layout shift when the scene starts.

**Check:** the release gate's sizes, both looks, keyboard only, touch, reduced motion, no JavaScript, WebGL off, and one real phone and one real laptop from the owner for frame rate (U27 records the numbers).

#### U25 — Tool page in the new design

Facts first: limitation, Visit, Save and Compare, then "What it costs", "Privacy and use" and the comparison links, in the new type and spacing, tinted by the tool's logo colour (a build-time hue, no script). Same data, same JSON-LD, same Markdown twin. Check ten tools: a free one, a paid one, one with no checked offer, one with a long name, one without a logo.

#### U26 — Lists and hubs in the new design

`/tools/`, categories, best, alternatives, compare, pipelines, `/for/`, `/india/`, `/prompts/`, `/changes/`, the toolbox and Agent check: cards, tables and filters in the new language. One PR per group of page types, never all at once.

#### U27 — Motion and speed pass

Frame rate on a mid-range Android phone, an iPhone and a laptop without a separate graphics card; scene weight per route; `npm run review`. Lower the tile count or the pixel ratio on slow devices before removing any effect for everyone.

