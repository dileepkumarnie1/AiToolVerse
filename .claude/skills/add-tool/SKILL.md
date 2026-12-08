---
name: add-tool
description: How to add, list or review an AI tool in the AIToolVerse catalog so it matches the rest: slug and name, tagline, about, pros and cons, capabilities, pricing, logo, comparison groups and pipelines. Use when creating or editing anything in src/data/tools/, reviewing a discovery-bot PR, or handling a tool suggestion.
---

# Adding a tool to AIToolVerse

Every tool page, card, comparison and pipeline alternative is built from one JSON file. Get the file right and the site places the tool correctly; get it wrong and the mistake shows up on a dozen pages. Work through the steps in order. **Write only what you have checked on the tool's own site.** A shorter, true entry is better than a full, guessed one.

Related files:
- Schema: `toolSchema` in `scripts/lib/catalog.mjs` (strict: no extra keys).
- House rules for copy: `scripts/lib/copy-rules.mjs` (`BUZZWORDS`, `GENERIC_LINES`, `reviewFlags`). `npm run validate` prints these as `warn:` lines for tools added since 2026-12-04.
- Look and feel: `DESIGN.md`.

## 1. Check it belongs

- It is an AI product a non-specialist could use or buy, with its own working site over https.
- It is not already listed. Search `src/data/tools/` for the domain as well as the name: products are sometimes listed twice under different names (`grep -rl "example.com" src/data/tools`).
- Library repos, newsletters, directories, agencies and one-off demos do not belong.

## 2. Slug and name

- **File name equals slug:** `src/data/tools/<slug>.json`. Lowercase, hyphenated, from the product name: `notebooklm`, `elevenlabs`, `github-copilot`. Keep it short (under 40 characters) and never derive it from a post title. A slug is a URL; don't change it later without adding a redirect in `public/_redirects`.
- **Name as the maker writes it:** `ElevenLabs`, `NotebookLM`, `LlamaIndex`, not `llama_index` or `Elevenlabs`.
- No company suffix or brackets (`Sora`, not `Sora (OpenAI)`), unless two products would otherwise share a name.

## 3. Tagline (`tagline`, required, 10–220 characters)

Shown under the name on cards, the tool page, search and the meta description.

- **One sentence, under about 140 characters, saying what the tool does and for whom.** Start with the thing it is: "A conversational search engine that…", "Open-source automation tool for…".
- Plain words. None of the `BUZZWORDS` (AI-powered, seamless, unlock, revolutionise, cutting-edge, supercharge, effortless, 10x…). If the only thing you can say is "AI-powered X", say what X does instead.
- No product name at the start, no emoji, no exclamation marks, no call to action ("Try it free"), no "| Brand" page-title tails. End with a full stop.
- Don't copy the site's meta description unless it already meets these rules.

Good: `Open-source automation tool for building workflows and AI agents across your apps.`
Bad: `Activepieces: The AI-powered automation platform that supercharges your workflow! Start free`

## 4. About (`about`, optional but expected, up to 1500 characters)

One to three plain sentences: what it is, how it works, who it suits. Different from the tagline (don't repeat it). Facts you can see on the site, such as self-hostable, desktop app or API only. No pricing numbers (they go stale).

## 5. Pros and cons (`pros`, `cons`: 2–4 each, max 6, 2–200 characters per line)

Rendered as the "Strengths" and "Watch out for" lists on the tool page and side by side on comparison pages.

- **Specific to this tool**, about something a user would notice: "Visual flow builder with many app connectors.", "Self-hosting needs maintenance.", "Fewer integrations than Zapier."
- Never the generic lines in `GENERIC_LINES` ("Easy to use", "Learning curve", "Quality varies", "Subscription required", "Free tier available"…). They were once pasted across hundreds of tools and tell a reader nothing.
- A comparison with a named, better-known rival is often the most useful con.
- Only state what you are sure of. Soften when unsure ("Most features need a paid plan." rather than an exact price). If you can't find two real cons, write one, or leave both lists empty and say so in the PR. Don't invent lines.
- Short sentences ending in a full stop.

## 6. Capabilities (`capabilities`: 1–5 ids from `src/data/taxonomy.json`)

- **The first capability sets the category**, and with it the tool's category page, "best" page, alternatives and comparison suggestions. Choose the job people come to it for, not a side feature.
- Then add up to four more that the tool genuinely does. Don't pad: every extra capability puts the tool into more lists and pipeline steps.
- The ids and their categories: `node -e "const t=require('./src/data/taxonomy.json');console.log(t.capabilities.map(c=>c.id+' → '+c.category).join('\n'))"`.
- Beware keyword false friends when checking the bot's guesses: a product that is *designed* for X isn't `graphic-design`; *machine learning* isn't `education-tutor`; a gateway with *budgets* isn't `finance`.

## 7. Facts

| Field | Rule |
|---|---|
| `url` | The product's own https home page, not a blog post, app store or GitHub page (unless GitHub is its only home). |
| `pricing` | `free` (no paid plan), `freemium` (useful free plan or trial plus paid), `paid` (must pay to use it seriously). |
| `openSource` | `true` only if the code is published under an open-source licence. "Open weights" or a public SDK alone is not. |
| `skillLevel` | `beginner` (sign up and use it), `intermediate` (some setup or domain knowledge), `advanced` (code, API keys, self-hosting). |
| `popularity` | 0–100; orders every list. Well-known leaders 85–98, established tools 65–84, niche or new 45–64. New tools from discovery start at 50–64 by community score. Compare with similar tools before going high: a new tool shouldn't outrank its category's leaders. |
| `addedAt` | Today, `YYYY-MM-DD`. Drives "Just added" on the trending page and new-tool suggestions on the dashboard. |
| `reviewedAt` | Required for tools added since 2026-12-04 (older entries may lack it). The date (`YYYY-MM-DD`) you checked the entry against the tool's own site. The tool page shows it as "Last checked…". Set or update it only after an actual check, never in bulk. |
| `source` | `manual` when you add it by hand; the bot uses `hackernews` / `producthunt`, or `research` for a tool it found by searching a thin category; `suggestion` for user suggestions. `sourceUrl` is optional (the post or suggestion). |

Text fields can't contain `<` or `>`.

## 8. Logo

```bash
node scripts/fetch-logos.mjs --only=<slug>
```

The script tries the icons the page declares, its web app manifest, `.ico` files, common icon paths and, last, Google's favicon service. It saves `public/logos/<slug>.webp` (96×96) and records it in `src/data/logos.json`. It skips shared hosts (GitHub, Medium…) where the icon would be the host's.

**Look at the result** (open the `.webp`, or the tool page in `npm run dev`). Delete the file and its `logos.json` entry, keeping the serif monogram, if it is:
- the host's or a generic icon (a globe, a default avatar, a Vercel/Framer/WordPress mark), or the parent company's icon where the product has its own;
- blurry, cropped or unreadable at 32 px;
- a full wordmark that becomes illegible in a square.

Never hotlink a logo or add one from an external URL. Everything is served from `public/logos/` (CSP).

## 9. Comparisons (`src/data/rivals.json`)

Comparison pages (`/compare/a-vs-b/`) and the "Compare with" links come only from hand-curated groups, so a new tool gets none until you place it.

- If the tool is a real, like-for-like rival in an existing group, add its slug to that group's `tools`. **Order matters:** the first `comparedPerGroup` (5) tools of each group are compared pairwise; later ones are listed as rivals on each other's pages but get no head-to-head pages. Put it in the first five only if people would actually weigh it against those.
- Make a new group only for a clear market with at least three listed tools (`{"label": "AI meeting note-takers", "tools": [...]}`, label plural and plain).
- `headline` pairs (home and compare index) must both be within the first five of one group. The validator checks every slug and pair.
- One product, one entry: tools on the same site are collapsed automatically, so don't add two listings of one product.

## 10. Pipelines (`src/data/pipelines.json`)

Each pipeline step has a `capability` and its hand-picked `tools`. The step page also shows the **4 most popular other tools with that capability** as alternatives, so a new tool appears there automatically if its popularity is high enough. Nothing to do in most cases.

Add the slug to a step's `tools` only when it is a top pick for exactly that step, better than or as good as the tools already there, and keep that list to 2–3. Don't change a pipeline's wording to fit a tool.

## 11. Check and ship

```bash
npm run validate     # schema, slugs, rivals and the house rules: tools added since 2026-12-04 fail on any rule break, including a missing reviewedAt
npm run check
npm run build
npm run dev          # look at /tools/<slug>/, its category page and any comparison page you created
```

Then branch, commit (one tool or one batch per PR) and open a PR. The Cloudflare preview is the place to check the page on a phone. The discovery bot's PRs are drafts: they carry a checklist per tool and CI fails until every entry meets these rules, so finish each file to this guide (about, pros and cons, plain tagline, capabilities, a check on its own site and `reviewedAt`) or delete it, then merge.

## Template

```json
{
  "slug": "activepieces",
  "name": "Activepieces",
  "url": "https://www.activepieces.com/",
  "tagline": "Open-source automation tool for building workflows and AI agents across your apps.",
  "about": "Activepieces is an open-source automation platform. You build workflows that connect apps and include AI steps or agents, using a visual builder; it can be self-hosted or used in the cloud.",
  "pros": ["Open source and self-hostable.", "Visual flow builder with many app connectors.", "AI steps and agents inside workflows."],
  "cons": ["Fewer integrations than Zapier.", "Self-hosting needs maintenance."],
  "capabilities": ["automation", "agents", "developer-api"],
  "pricing": "free",
  "openSource": true,
  "skillLevel": "advanced",
  "popularity": 50,
  "addedAt": "2026-12-04",
  "source": "manual"
}
```

(Repo files use the formatting `JSON.stringify(data, null, 2)` gives, one array item per line; either form validates.)
