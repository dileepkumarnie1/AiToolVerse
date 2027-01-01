# AIToolVerse design system

The site is a **field guide in two lights**: at night, a teal-black ground with cool white ink (**Night**, the default); by day, a pale paper with near-black ink (**Day**). One jade signal marks what was checked at the source. The tools' own logos bring the colour. It helps someone pick an AI tool for a goal and shows them the steps. Nothing on the page is decoration for its own sake. Tool logos are the only imagery.

The source of truth is [`src/styles/global.css`](src/styles/global.css) (tokens and utilities) and [`src/styles/motion.css`](src/styles/motion.css) (components and motion). This file explains the rules behind them. If the two disagree, fix whichever is wrong.

## Colour

**Which look:** the visitor's own choice from the light/dark switch (remembered), or `?theme=light|dark`; otherwise dark (Night), the default. The device's light/dark setting is not used. Without JavaScript the page renders dark. The logic is `THEME_SCRIPT` in `src/lib/theme.mjs` (before first paint) and the switch in `src/scripts/ui.ts`.

Use the role variables in components, not raw scale values, so both looks work. Values are in `global.css` (`:root` is Day, `[data-theme='dark']` is Night):

| Variable | Light (Day) | Dark (Night) | Use |
|---|---|---|---|
| `--paper` | pale paper `oklch(97.3% 0.005 165)` | teal-black `oklch(14.5% 0.012 195)` | page background |
| `--paper-2` | near-white | ground +1 step | cards, inputs, raised surfaces |
| `--paper-3` | `oklch(94.2% 0.008 165)` | ground +2 steps | monogram tiles, wells |
| `--rule` / `--rule-strong` | cool grey hairlines | teal-grey hairlines | borders |
| `--control-line` | `56%` | `58%` | input and secondary button outlines, distinct from decorative dividers (3:1 against the ground) |
| `--text` / `--text-strong` | near-black teal ink | cool white `oklch(96% 0.005 195)` | body / headings |
| `--muted` | `oklch(46% 0.012 195)` | `oklch(70% 0.012 195)` | secondary text |
| `--accent` / `--accent-ink` | dark jade `oklch(44% 0.11 165)` / `40%` for text | bright jade `oklch(83% 0.14 165)` | the one signal: checked at the source, links, step numbers, active state, focus |
| `--btn`, `--btn-ink`, `--btn-*` | ink key, pale label | white key, dark label | the primary button and its depth |
| `--logo-*` | jade, lit from the top left | bright jade | the mark's shading |
| `--glass`, `--glass-strong` | paper at 78–90% | ground at 72–86% | the floating top bar and the search box behind a blur |
| `--card-shadow`, `--card-lift` | soft neutral shadows | a lit top edge and a deep drop | cards at rest and on hover |
| `--sky-1…3` | none | none | kept for older rules; no coloured sky in this look |

Scales for Tailwind classes: `ink-50…950` (neutrals) and `brand-50…900` (the signal; `brand-300` is the light tint used on dark fills, `brand-700` is signal text on paper). Night re-points both scales, so `text-brand-700`, `bg-ink-950` and friends follow the look.

Rules:
- **One signal: jade.** Dark jade by day, bright jade at night. It marks what was checked at the source, the current page and focus. No second accent, no coloured words in headings. The primary button is ink, not jade.
- **Gradients only where they mean light:** the button's sheen and the mark's shading. Never on text or as decoration.
- **A quiet light** behind the top of every page: one still picture of light through water, drawn once by a small WebGL shader (`src/scripts/water.ts`, colours `--water-shade` / `--water-light` in [`backgrounds.css`](src/styles/backgrounds.css)). It never moves, fades out before the fold and is faint behind the headline. No image file; without WebGL or JavaScript the page keeps its plain paper.
- Contrast must pass WCAG AA in both looks (computed for every role pair when this palette was set; lowest text pair is muted on `--paper-3` at 6.0:1 by day and 6.3:1 at night; `--control-line` is at least 4.3:1 against the grounds). Check both looks whenever you put `--muted` or `--accent-ink` on a new surface.

## Type

- **One family, three cuts, in both looks:** **Zalando Sans SemiExpanded** for headings (`h1`/`h2`, `heading-display`, `heading-xl`, `heading-lg`, `section-title`, `.hero-title`, `.wordmark`, `.pipe-num`, `.vs`) and **Zalando Sans** for everything else. Switching light/dark changes colour, never type.
- Both are SIL OFL, self-hosted through `@fontsource-variable`; They are not preloaded: the styles arrive first, so the page paints at once in a stand-in font (`Zalando Sans Fallback` and its siblings in `global.css`: Arial, or Roboto on Android, scaled to Zalando's line length and height), and nothing moves when the web fonts swap in. Hashed files are cached for a year, so a second page shows the real fonts from the start. Re-measure the stand-ins' numbers if the typefaces change. Never load fonts from a CDN (CSP `font-src 'self'`; Vite is also told never to inline a font as a `data:` URL). Do not set `tabular-nums` on the display face: its tabular figures change shape. Prompts and code use the system mono stack (`font-mono`); a mono web font is added only with a screen that needs it (U24).
- A heading set `font-semibold`/`font-bold` is a small label (card title, sidebar head) and renders in Zalando Sans automatically.
- Eyebrows (`eyebrow`) are plain sentence case: no capitals, no letter-spacing.
- Headings `text-wrap: balance`, paragraphs `pretty`, reading width about 65ch.
- **A short type scale.** Body and UI text use only `text-xs` (0.75rem), `text-sm` (0.875rem), `text-base` (1rem), `text-lg` and `text-xl`; in `motion.css` write those rem values, not in-between ones like 0.8rem. Display sizes live only in the heading utilities above and in named classes. Need another size? Reuse one of these.
- **Weights:** body 400; display headings 500 (never bold); small labels (card titles, sidebar heads, step numbers) 500–600.
- **No italics in headings.**
- **Letter spacing tightens as type grows:** headings -0.03em, the largest (`heading-display`, `heading-xl`, `.hero-title`) -0.038em, body text normal. Line height about 1.0–1.08 on display headings.
- **Card titles stay smaller than section headings**, and in Zalando Sans, so a page reads in one clear order.

## Restraint (what keeps pages from looking generated)

- **No decorative badges, pills or extra buttons.** A small label is fine only when it tells the reader something true (New, pricing, Last checked). One primary action per section.
- **No stock or AI-generated photos.** The real images here are tool logos, the site's own screenshots and diagrams. A monogram beats a wrong picture.
- **Generous space between sections** (`.rule-top` hairlines and roomy padding), rather than boxes, shadows or backgrounds to separate them.
- No decorative gradients or glows, no emoji in UI, no coloured words in headings (see Colour for the few gradients that stand for light).
- **Depth is earned:** the primary button is raised (it is the one thing to press), the mark is shaded, cards cast a soft shadow. Secondary buttons, chips and inputs stay flat.

## Utilities and components

Defined in `global.css` (`@utility`): `container-page`, `card`, `card-hover`, `btn`, `btn-primary`, `btn-secondary`, `icon-btn`, `chip`, `eyebrow`, `heading-display`, `heading-xl`, `heading-lg`, `muted`, `input`.

Defined in `motion.css`:
- Layout: `.rule-top` (hairline section divider), `.fact-row` (label/value facts on tool pages), `.note` (tip box), `.glass` (a solid raised sheet; the name is historical). The real glass is the floating top bar (`.site-header`), the search box (`.palette-box`) and the Compare tray (`.ctray`), each a blur over `--glass`. Cards are solid.
- Depth: `.btn-primary` (sheen, lit top edge, a base it presses into), `.logo-mark` with `.logo-stop-*` (the shaded mark; `Logo.astro` needs a unique `id` per instance for its gradients).
- Pipelines (the signature element): `.steps` / `.step`, `.pipe-step` / `.pipe-num` (numbered steps with real tool logos), `.flow`.
- Lists: `.plus-list` / `.minus-list` (pros and cons), `.cat-index` / `.cat-link`, `.try-link`.
- Compare: `.matchup`, `.vs`, `.vs-divider`.
- Carousels: `.snap-row` / `.snap-item` with `.row-progress` (edge fade, progress bar, drag and arrow keys from `src/scripts/ui.ts`).
- Search palette: `.palette*`; `.palette-tools` holds the clear and opt-in controls for this browser's history, outside the listbox.
- Tools page explorer (`/tools/`): `.tx-bar` (sticky search row; phones get search plus **Filters (n)**, header and bar together stay under 160 px at 390×844), `.tx-chips` / `.tx-chip` (removable filters), `.tx-results-bar` (count, sort, cards or compact list), `.tx-sheet` (filters: a bottom sheet on phones, a centred panel wider; Esc, the close button or a tap outside cancels).
- Tool cards and the Compare tray (U04): `.tool-tile` (the name is the link, `.tile-link::after` stretches its hit area over the card; Save and Compare sit above it, never inside it), `.tool-acts` / `.tool-act` (small pill buttons; `aria-pressed` swaps `.act-off` for `.act-on`, a tick and **Comparing** or a filled heart and **Saved**), and a picked card gets an accent border (`:has`). `.js-only` hides controls that need a script; `THEME_SCRIPT` sets `data-js` on `<html>` before first paint, so nothing jumps. `.ctray` is the tray: fixed and centred on wide screens, a full-width bottom sheet on phones that shows only the count and **Compare n** until **Edit**; the page keeps room for it (`html[data-tray]`), and it steps aside while a dialog is open or a phone's keyboard is up. `.card-status` says what a click did, with Undo. The only motion is the count's short pop when a pick is added.
- Browser toolbox (`/toolbox/`): `.tb-drop` (file picker that also takes dropped files), `.tb-list` / `.tb-row` (sortable files and pages, with up/down buttons for touch and keyboard), `.tb-options`, `.tb-status` (one live line with a progress bar), `.tb-stats`, `.tb-qr-wrap`, `.tb-index` / `.tb-card`. Errors use `--status-fail` as a hairline, never a side stripe.
- Agent-ready check (`/agent-ready/`): `.ar-path` / `.ar-stage` (the agent's four steps, in the pipeline style), `.ar-ring` (score ring), `.ar-grid` / `.ar-tile` (fix tiles; an open tile takes the whole row), `.ar-chip` (passed checks), `.ar-file` (a copyable file), `.ar-feature` (icon tiles). Status colours `--status-pass/warn/fail` mark a check's result and nothing else. Its motion answers the visitor's own check: the steps light up in turn while it runs, then the ring and bars fill once.

Components: `ToolAvatar` (logo or monogram), `ToolTile`, `ToolActions` (Save and Compare, handled by `src/scripts/cards.ts`), `CompareTray`, `PipelineTile`, `PipelineLink`, `Header`, `Footer`, `Logo`.

Reuse these before writing new styles. A new pattern goes into `motion.css` with a comment saying what it is for.

### Shared navigation and controls

- The top bar is one floating glass bar, one row high (3.5rem inside a 4rem row), as wide as the page column. It is drawn behind the row (`::before`), so the row's container queries keep their sizes. Tools, Compare and Pipelines are primary. **More** groups categories, trending, weekly, Agent check and methodology. With less than 59rem inside the bar, keep Compare, search, account and Menu visible. The wordmark yields to the constellation mark before controls collide. Never stack another fixed bar under it.
- Use native `details` disclosures with an opaque, height-limited panel. Mark the exact page with `aria-current="page"` and descendants with `location`. An accent underline or inset edge identifies the current section without relying on colour alone. Escape returns to the trigger; Tab out, an outside click or opening search dismisses the menu. Keep the directory link and menus usable without scripting.
- Align brand and footer to the page grid. Group exploration, categories and account/site links above a separate legal row and Back to top link. On phones keep two index columns and give the last group a full row. Keep the star atlas and task panel exclusive to home.
- Use 2.75rem minimum targets in the bar, navigation panels and footer. Shared action buttons and form fields use the same minimum height and `--radius-lg` corners. Keep primary actions raised and secondary actions flat. Use `--control-line` for fields, `--focus` for the 2px keyboard outline with a 2px gap. Disabled actions retain their label and do not lift. Reserve the account slot while loading.
- Use 1rem for editable fields and 0.875rem for compact labels and selects. If filters cannot share a row with a readable query, give the input its own row and let the filters scroll with the page. Search and sign-in dialogs must keep a reachable close control on a short viewport.

The homepage has its own [stylesheet](src/styles/home.css). Its hero (U24) is the copy on the left and, where the browser has WebGL 2 on graphics hardware, **the globe**: every tool in the catalog as one lit tile with its own logo, drawn in one scene behind the page (`src/scripts/verse/`). The search field and the results under it are glass that bends the globe behind them; typing a job lifts its tools off the globe and lands the best four in the results. The copy alone sets the hero's height, so nothing moves when the scene arrives or cannot run: without it the field and results are frosted sheets in CSS and results show each tool's logo file. The scene may never slow the page: a device that draws it slowly gets fewer pixels, and then the page without it. Below 68rem the globe is a horizon along the hero's bottom edge, in room the hero keeps from its first paint; where the scene will not run the page is marked plain before it paints and keeps no room, and a page that had already painted the room keeps it, so nothing jumps. The scene's colours are tokens (`--verse-core`, `--verse-core-lit`, `--verse-grey`, `--verse-glass-shade`), set for both looks; it never shows a price or a fact. Below the hero the page has three sections on the scene's own ground (U24b), each whole as plain HTML: **the chart** (one cell for each kind of work, largest first, each a link to its category; with the scene every tool is a tile in its kind's cell, without it a cell shows the kind's eight best-known tools; on phones each kind is one row of eight), **the chain** (a pipeline as steps with one tool each, its logo seat, name and price label, and Swap to change a step's tool) and **the pair** (two tools side by side in the comparison pages' own rows and words). The chain and the pair choose between their examples with native radio controls, which work without JavaScript; keep those choices visible on phones, not in a scrolling strip. A logo seat (`VerseSeat.astro`) shows the tool's logo file until the scene lands the tool's own tile on it. Behind the chain and the pair the globe is a dimmed, still backdrop on wide screens only. The chart's section is solid ground while the hero is the active section, so the globe never shows under it. Trending and the weekly issue follow on solid ground (`.home-rest`), then the closing call. The examples in the chain and the pair are editorial picks, not a popularity ranking.

## Prices (U05)

One wording everywhere, from `priceView`: a checked label carries a small accent tick, with its date in the title and for screen readers; an unchecked catalog label stands alone. The tool page's "What it costs" panel is a quiet raised box (hairline, `--paper-2`, no side stripe). Never call a trial or credits free, and never say cheaper without `lowerStart`.

## Tool logos

- Stored locally in `public/logos/<slug>.webp` (96×96; a transparent icon is flattened onto white, or onto `#11120e` when the glyph itself is light) and listed in `src/data/logos.json`. Visitors never request a third-party image.
- `ToolAvatar` shows the logo on a light tile, or a monogram (first letter in the display face on `--paper-3`) when there is none. **A monogram is better than a wrong or blurry logo.**
- Fetch with `node scripts/fetch-logos.mjs --only=<slug>`; see `.claude/skills/add-tool/SKILL.md` for how to check the result.

## Motion

- Motion responds to the reader or the page: hover, focus, press, scroll position, and one settle of the hero heading on load. No autoplay, no looping, no decoration that moves on its own, with one exception on the home page: the globe (U24). It turns slowly, a "Pause the globe" control stops it, and once, a few seconds after it appears, the search field types one example job and clears it; any key, tap or scroll stops that at once. With `prefers-reduced-motion: reduce` the globe stands still, nothing types by itself, and tiles change place without flying.
- What exists: the hero heading settles in (700 ms, once); cards and pipeline steps rise as they scroll into view (pure CSS `animation-timeline: view()`, only where supported); `.card-hover` lifts 3px with a deeper shadow; the primary button rises 1px on hover and presses 2px into its base; the mark tilts slightly when its link is hovered.
- Feedback 150–250 ms, ease-out; transform, opacity, colour and shadow only.
- Everything works and is visible **without JavaScript**: content is never hidden waiting for a script to reveal it.
- `prefers-reduced-motion: reduce` turns every animation and transition off (see the `@media (prefers-reduced-motion: reduce)` block in `motion.css`); the scroll reveal and hero settle only exist inside `prefers-reduced-motion: no-preference`.
- Page changes use the browser's view transition cross-fade where supported.

## Hard constraints (CSP and hosting)

- **No inline `style` attributes**, in Astro or React. Widths, delays and positions go in classes (see `.heat-1…20` for bar widths).
- **No new inline scripts.** The only one is `THEME_SCRIPT` in `src/lib/theme.mjs`; its hash is in the CSP.
- **No third-party requests** from pages: fonts, logos and images are local. A new origin needs a deliberate CSP change in `astro.config.mjs`.
- Internal links end in `/` (`trailingSlash: 'always'`).

## Writing (on the site, not only tool copy)

Plain, specific, calm. Say what something does and for whom. No hype words (the list is `BUZZWORDS` in `scripts/lib/copy-rules.mjs`), no exclamation marks, no emoji in UI copy, sentence case everywhere. Ranges use an en dash (`1–2 days`).

## Social image

Share cards (1200×630) are drawn at build time by `src/lib/og.ts` (satori + sharp) for the home page (`/og.png`) and every tool, comparison, pipeline and "best" page (`/og/...`). They use the Night palette (a dark card reads best in feeds) and Zalando Sans SemiExpanded / Zalando Sans from the static `@fontsource/zalando-*` 5.x packages (the 6.x ones ship no `.woff`) (satori needs .woff, not .woff2). Change the colours or layout there and look at a few results in `dist/og/` after a build. `public/favicon.svg` carries the same shaded mark on slate.

## Design audit (Hallmark)

The design was made with the Hallmark design skill, recorded in the stamp comment at the top of `global.css` (genre, palette, fonts, signature, critique scores). Hallmark is installed locally in `.claude/skills/hallmark/` and is not committed.

Before merging a visual change, run its linter on the built pages:

```bash
npm run build
node .claude/skills/hallmark/scripts/sloplint.mjs src/styles/global.css src/styles/motion.css --genre atmospheric --render --url http://localhost:4321/
```

Known findings to ignore:
- Gate 29 (glass) is waived on purpose: the floating top bar, the search box and the Compare tray (owner decision H09, 31 Dec 2026). Never on cards.
- F7 "pill radius on non-control selectors": the floating bar and the links inside it are controls. Cards and media keep the card radius.
- Gate 41 "dark surface sets no text colour" on Night panels: they inherit `--text`, which is light in the dark look.
- Pre-existing, working as intended: the search palette width uses `min()` against the viewport.
- "missing stamp", `overflow-x` and `:active`/`:disabled` warnings: these rules live in the compiled CSS, which the linter does not read.
- En dashes in ranges such as "1–2 days": correct usage.

Anything else it reports is worth fixing or explaining in the PR. If the change is large (a new page type, a new component family), update the stamp comment and the critique line in `global.css`.
