# Project notes: decisions and lessons

What earlier Claude sessions learned while working with the owner, carried into the repo so every session (local or cloud) starts with it. `CLAUDE.md` has the rules and `docs/HANDOFF.md` the automation state; this file has the reasons behind past choices, so they aren't asked again. Add a line when the owner decides something that isn't obvious from the code.

## Working with the owner

- **Every site change ships as a PR with a preview.** The reply always gives the PR number and link and the preview URL `https://<branch-slug>-aitoolverse.dileepkumarnie1.workers.dev/`, links the changed pages and says what to check on a phone. Merge only after the owner says "merge". The owner complained once when the link was missing.
- **No branch protection on `main`:** the owner dropped the ruleset on 3 December 2026. Don't suggest it again.
- **Quality over quantity in the catalog.** Bot-found and hand-added tools follow the same standard (`.claude/skills/add-tool/SKILL.md`). Set `reviewedAt` only after actually reading the tool's site, never in bulk.
- **Honest user agent only** (`AIToolVerse-catalog-check/1.0 (+https://aitoolverse.ai/about/)`). Sites that block it are listed for a manual check, never worked around.
- **Audits from other AIs:** check each claim against the live site first. A Gemini audit in December 2026 was mostly outdated; the real points were fixed in #57 and #60.

## Design

- Editorial field-guide look (#27–#29), then Refract (light) and Dusk (dark) in Funnel Display/Sans (#81). **Dark is the default for everyone**, not the OS setting (#84). Rules are in `DESIGN.md`.
- The owner favours usefulness on phones over decoration. Declined so far: hover-run cards, goal-tile fan-out and hero autoplay. Rejected for a catalog site: stock or AI photos.
- The Hallmark design skill is in `.claude/skills/hallmark/`. Use it only when the owner names it or asks for a new design.
- **Redesign, 31 Dec 2026.** Five static concept boards were rejected in one message ("average website designed by AI"). A live, working prototype with real 3D and real catalog data was approved the same day. Lesson: for a look-and-feel decision show a working page, never boards. The approval replaces the earlier "no hero autoplay" for the home only: the globe turns and the search plays one example, and both stop on any input. The approved direction, the owner's three choices and the tickets are in `docs/BUILD-PLAN.md` ("Owner decision 2026-12-31").

## Sign-in and Firebase

- Google (with One Tap), GitHub and email + password (#38–#42). Microsoft is deferred by the owner. Email-link sign-in was rejected: the Spark plan allows only 5 link emails a day.
- One Tap is off and new accounts confirm they are 18 or over since 23 December 2026 (`CLAUDE.md`, Legal safeguards). Firebase's own popup helper also loaded Google's script on every page on phones and in Safari; it now waits for a press on "Sign in".
- Public Firebase settings live in the committed `.env.production`, because Cloudflare preview builds never received dashboard variables.
- The owner publishes `firestore.rules` by hand in the Firebase console. A PR that changes the rules needs them published **before** merging.
- Headless browsers fail App Check, so signed-in dashboard features must be checked by the owner in a real browser. Repeated test sign-ups hit Firebase's `TOO_MANY_ATTEMPTS_TRY_LATER`.
- Guest data is kept under `atv_guest_*_v2` and per-account caches under `atv_account_cache_v1:<uid>`, cleared on sign-out. This fixed a shared-browser leak where a child account got the parent's plan (#42).

## Cloudflare

- **Worker routes cost availability, not just requests:** on the free plan, once the daily Worker limit (100,000) is used up, every `run_worker_first` route answers 429 instead of falling back to the static files (Cloudflare's static-assets billing docs). Unmatched addresses then 429 too. So the Worker runs first only where it must (`/api/*`, `/`); don't widen it to every page without the owner weighing that (D13, December 2026).
- **Redirect limit:** every `_redirects` rule after the first wildcard counts as dynamic, and Cloudflare allows 100. New rules go **above** the "Wildcard rules stay at the very end" block; `validate-catalog.mjs` enforces it (#64). If a Workers build fails while CI passes, ask the owner for the Cloudflare build log early: GitHub shows only "failure".
- The live site's "inline script" CSP console errors come from Cloudflare's bot JavaScript Detections. On the owner's plan this can't be turned off (Bot Fight Mode is already off), so don't raise it again. Google One Tap adds one blocked inline style, also harmless.
- **Analytics:** Cloudflare Web Analytics is wired in but off until the owner sends the 32-character site token for `PUBLIC_CF_ANALYTICS_SITE` (manual JavaScript snippet option). Our own checks carry `AIToolVerse-catalog-check` in their user agent so they can be filtered out of the traffic charts (#102).

## Automation

- Bot PRs (trending, weekly, discovery, health) send review emails through `scripts/notify-review.sh` (Gmail SMTP secrets). Sent from the owner's Gmail to itself, they arrive already read, which once looked like "no mail".
- The scheduled agents run on the owner's Pro subscription, not the API, until the site earns money. The cloud environment "Default" needs **Full** network access, or the agents can't reach tool sites.
- A `gh` token in a session usually can't start workflows (403): ask the owner to press "Run workflow".
- `npm audit --omit=dev` lists 8 advisories (4 high, 4 moderate), checked 30 Dec 2026. None reaches visitors or the live site, so leave them:
  - `domutils`, `css-select`, `svgo` (and `astro`, `@astrojs/react` above them): astro's optional SVG optimiser, only loaded when `svgoOptimizer` is turned on in `astro.config.mjs`. It isn't, so this code never runs, not even at build.
  - `minimatch`, `glob`, `editorconfig` (and `js-beautify` above them): only js-beautify's command-line tool uses them. The code beautifier page bundles the formatter alone.
  - npm's suggested fix downgrades astro and js-beautify a major version. The patched versions are majors svgo and js-beautify don't support yet. The real fix arrives through Dependabot when they update. Look again only if the list grows, or if the site turns on `svgoOptimizer` or uses js-beautify outside the browser.

## Catalog history

- First full review pass of every tool: #49–#55. Second pass to house standard: #62–#68. 128 tools whose sites block scripts remain for a manual browser check (`docs/manual-check-list.md`).
- Big additions: 113 tools (#56), content gaps (#72) and gap research (#73–#75). Skipped as blocked: TurboScribe, Gauth, Clio, Mindtrip, Tripo, Teal, Jobscan, Copyleaks, Scribbr, Zety, PandaDoc, BandLab, MyHeritage, Lightroom, Samsung Food, Quizlet. Retry these first in a future "find new tools" request.
- Removed tools get a status page at `/tools/<slug>/` built from `src/data/removed-tools.json` (#104). Their alternatives and comparison pages redirect.
- Legacy popularity scores (`source: "legacy"`, often 90–93) are unreliable.
- Open question for the owner: trial-only tools show "Free plan", because a trial counts as freemium.
- Freshness of verified offers (owner decision H05, 16 Dec 2026): a checked price, access or trial counts as current for **60 days**. After that the check date is still shown, but search treats the fact as unknown, WebMCP stops reporting it and it backs no budget claim or saving. `npm run validate` lists offers due for a recheck. Constant: `FRESH_DAYS` in `src/lib/offer.ts` (and `scripts/lib/catalog.mjs`).

## Research

- `docs/research/Features for repeat visits and revenue.md` (December 2026) is the plan for growth. Its top five: Save & watch with real price data, compare rebuilt as a decision tool, a personal weekly email, "My AI stack", and free maker claim-and-verify. It also covers design changes and trust-safe revenue. Suggested order: the analytics key, then step one of Save & watch.
- `docs/research/AI tools to fill catalog gaps.md` was used for #73–#75.
- `docs/research/Missing AI tools, December 2026.md`: which major tools are still missing, ordered by audience and thin category, plus closed tools not to add and listed tools hit by shutdowns or takeovers.
- The notes behind each report are in `docs/research/notes/`.
