# AIToolVerse

Find the right AI tools and the step-by-step pipeline to reach your goal. Static Astro site on Cloudflare Pages; optional Firebase sign-in for syncing profiles.

**Continuing the redesign or product work?** Open the [cross-agent build plan](docs/BUILD-PLAN.md) for the next task, model assignment, acceptance tests and Cloudflare preview process.

## Develop

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # validates the catalog, then builds to dist/
```

## Content

| Path | What |
|---|---|
| `src/data/tools/*.json` | One file per tool (validated by `scripts/lib/catalog.mjs`) |
| `src/data/pipelines.json` | Step-by-step pipelines; each step names tools by slug |
| `src/data/taxonomy.json` | Categories, capabilities (with how-to steps), assessment options |
| `public/logos/*.webp` | Tool logos, stored locally so pages make no third-party requests. `src/data/logos.json` lists which tools have one |
| `src/data/trends.json` | How much each tool was discussed on Hacker News in the last 30 days |
| `src/data/weekly/*.json` | "This week in AI" issues, one file per issue |

| Command | What it does |
|---|---|
| `npm run logos` | Downloads the icon of each tool that has none yet from the tool's own website. Tools without a usable icon show a letter avatar |
| `npm run trends` | Rebuilds `trends.json`. The Trending page, the home page and the dashboard read it |
| `npm run weekly` | Drafts this week's issue from the most-discussed AI stories. Edit the file before committing |

The **Catalog health check** workflow (`npm run health`) visits every tool's site each Monday and emails a report of tools that look gone, have moved to another site or changed their home page. It changes nothing in the catalog; it records the visit in `data/site-health.json` and the flagged tools in `data/health-flagged.json`. Sites that refuse scripts are listed as "can't be checked", never worked around.

Later on Monday a scheduled Claude agent (on the owner's Claude subscription) reviews the flagged tools by following `docs/health-agent.md` and pushes one file, `data/health-review.json`, to a `claude/health-<date>` branch: keep, update or remove each tool, with a replacement for removals. **Health review pull request** (`health-pr.yml`) makes the changes from that file with `scripts/health-apply.mjs`, opens a pull request labelled `health` and emails the owner. The owner decides by comment, as for discovery (`approve all`, `approve 1 3`, `reject 2`, `reject all`); **Health decision** (`health-decision.yml`) re-applies the approved items to the latest main, validates, builds and merges. A removed tool's replacement takes its place in comparison groups and in the pipeline steps it fits; its tool, alternatives and comparison pages redirect (above the wildcard block in `public/_redirects`); `src/data/removed-tools.json` lets dashboards show "no longer listed, try X" for saved copies; and its site is kept out of discovery. Kept and skipped tools aren't flagged as gone or moved again for 8 weeks (`data/health-ignore.json`).

New tools arrive twice a month (1st and 15th) from a **scheduled Claude agent** that runs on the owner's Claude subscription and follows [`docs/discovery-agent.md`](docs/discovery-agent.md): it collects recent launches (Hacker News, Product Hunt) plus well-reviewed tools in the catalog's thinnest categories, reads each tool's own site, writes up to 8 finished entries to the rules in [`.claude/skills/add-tool/SKILL.md`](.claude/skills/add-tool/SKILL.md) (the same guide used for adding a tool by hand), and pushes a `claude/discovery-<date>` branch. The **Discovery pull request** workflow opens the pull request and emails the review. The **Discover new tools (API)** workflow does the same through the Claude API (`ANTHROPIC_API_KEY` secret, billed per use); it is kept for later and runs only by hand. Decide by commenting on the pull request: `approve all`, `approve 1 3`, `reject 2` or `reject all` (the **Discovery decision** workflow removes rejected tools, never suggests their sites again, and publishes the rest). The **Weekly issue and trending refresh** workflow opens a pull request every Monday with a drafted issue and fresh trending data; nothing is published until you approve it.

## Features

- **Search from any page:** Ctrl/⌘ K or `/` opens a search over tools, comparisons and pipelines (`src/scripts/palette.ts`, index at `/data/search.json`).
- **Compare and alternatives:** `/compare/a-vs-b/` and `/alternatives/tool/`. The matchups come from hand-picked groups of real competitors (`src/data/rivals.json`, checked by `npm run validate`); add a tool to a group to give it pages.
- **Trending:** `/trending/` ranks tools by Hacker News points. It measures attention, not quality; `/about/#trending` explains this to visitors.
- **This week in AI:** `/weekly/`, with an RSS feed at `/weekly/rss.xml`.
- **Newsletter:** set `PUBLIC_NEWSLETTER_ACTION` (your email provider's subscribe address), `PUBLIC_NEWSLETTER_FIELD` and `PUBLIC_NEWSLETTER_PROVIDER` to show the sign-up form. The form posts straight to the provider, the build adds the provider to the security policy, and the privacy page names it. Without these, visitors are offered the RSS feed.

## Design

The design system (colours, type, components, motion, the Hallmark audit) is documented in [`DESIGN.md`](DESIGN.md).

- Two looks: Refract (light) and Dusk (dark). Dark is the default on a first visit; the header button switches and the choice is saved in the browser. `?theme=light` or `?theme=dark` in a link sets it.
- Motion and component styles live in `src/styles/motion.css`; behaviour in `src/scripts/ui.ts`. Pages work without the script, and all movement is switched off for visitors whose device asks for reduced motion.
- The security policy blocks inline `style` attributes, so positions, delays and bar widths are set with classes in the stylesheet.
- The logo is `src/components/Logo.astro` (and `public/favicon.svg`): an "A" drawn as a constellation, each star a tool and each line a path between tools.

## Security model

- No API secrets in the browser. Only `PUBLIC_*` Firebase web config is shipped, and the build fails on secret-looking variable names.
- The Firebase project must stay on the **Spark (free) plan with no billing account** and must **not** enable the Gemini / Generative Language API.
- API key restricted to `aitoolverse.ai` referrers and to Identity Toolkit, Token Service, Cloud Firestore and Firebase App Check APIs.
- App Check (Google Cloud Fraud Defense, formerly reCAPTCHA Enterprise) enforced for Firestore. Do not enforce it for Authentication: sign-in runs before App Check loads, so that signed-out visitors never download reCAPTCHA.
- `firestore.rules` allows each user to access only their own document; suggestions are create-only and rate-limited.
- Strict CSP (hashed by Astro) plus security headers in `public/_headers`.
- GitHub Actions use keyless Workload Identity Federation; no service-account JSON keys.

## Setup checklist

1. **Cloudflare Pages:** connect this repo. Build command `npm run build`, output `dist`, env `NODE_VERSION=24`. Add the `PUBLIC_*` variables from `.env.example` when Firebase is ready.
2. **Firebase (new project, Spark plan):** enable Google sign-in, set authorized domains to `aitoolverse.ai` only, create Firestore, register a web app, register App Check with Fraud Defense (formerly reCAPTCHA Enterprise), then deploy `firestore.rules`.
3. **GitHub:** Settings → Actions → General → allow GitHub Actions to create pull requests. Optional secret `PRODUCTHUNT_TOKEN`. Enable secret scanning and push protection.
4. **Domain:** remove the custom domain from the old GitHub Pages repo, then add `aitoolverse.ai` in Cloudflare Pages.
