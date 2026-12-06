# AIToolVerse design system

The site is an **editorial field guide**: quiet, exact, one bright signal. It helps someone pick an AI tool for a goal and shows them the steps. Nothing on the page is decoration for its own sake. Tool logos are the only imagery.

The source of truth is [`src/styles/global.css`](src/styles/global.css) (tokens and utilities) and [`src/styles/motion.css`](src/styles/motion.css) (components and motion). This file explains the rules behind them. If the two disagree, fix whichever is wrong.

## Colour

Dark is the default; light is the alternative (`?theme=light`, or the theme toggle). Pages are tinted near-neutral paper with a single accent, **signal lime `#D4FF3A`**.

Use the role variables in components, not raw scale values, so both themes work:

| Variable | Dark | Light | Use |
|---|---|---|---|
| `--paper` | `#11120e` | `#f5f5ef` | page background |
| `--paper-2` | `#181a14` | `#fcfcf8` | cards, inputs, raised surfaces |
| `--paper-3` | `#1f2119` | `#ecede4` | monogram tiles, wells |
| `--rule` / `--rule-strong` | `#2c2f26` / `#3d4035` | `#dcddd2` / `#c4c6ba` | hairlines, borders |
| `--text` / `--text-strong` | `#ecede4` / `#f6f6f0` | `#24261e` / `#11120e` | body / headings |
| `--muted` | `#8f9284` | `#66695b` | secondary text |
| `--accent-ink` | `#d4ff3a` | `#4a6310` | accent text and links (lime is unreadable on light paper) |
| `--focus` | `#d4ff3a` | `#4a6310` | focus outline |
| `--scrim` | | `rgb(11 12 9 / 0.6)` | behind dialogs |

Scales for Tailwind classes: `ink-50…950` (neutrals) and `brand-50…900` (lime; `brand-300` is the signal). `white` is `#fcfcf8`, not pure white.

Rules:
- **One accent.** Lime marks the one thing to do or notice: the primary button, step numbers, the active state. No second accent colour, no gradients, no coloured words in headings.
- **Light mode inverts the primary button**: a dark button with a lime label (`btn-primary`), because lime on light paper is 1.06:1.
- Contrast must pass WCAG AA for body text in both themes. Check light mode whenever you use `--accent-ink` or `--muted` on a new surface.

## Type

- **Display: Instrument Serif** (400 and italic), for `h1`/`h2` only, via `heading-display`, `heading-xl`, `heading-lg`, `section-title`.
- **Body: Inter Variable** for everything else.
- Both are self-hosted through `@fontsource`. Never load fonts from a CDN (CSP `font-src 'self'`).
- A heading set `font-semibold`/`font-bold` is a small label (card title, sidebar head) and renders in Inter automatically.
- Eyebrows (`eyebrow`) are plain sentence case: no capitals, no letter-spacing.
- Headings `text-wrap: balance`, paragraphs `pretty`, reading width about 65ch.
- **A short type scale.** Body and UI text use only `text-xs` (0.75rem), `text-sm` (0.875rem), `text-base` (1rem), `text-lg` and `text-xl`; in `motion.css` write those rem values, not in-between ones like 0.8rem. Serif display sizes live only in the heading utilities above and in named classes (`.hero-title`, `.section-title`, `.pipe-num`, `.vs`, `.wordmark`, `.goal-name`). Need another size? Reuse one of these.
- **Weights:** body 400; serif headings 400 (never bold); small Inter labels (card titles, sidebar heads, step numbers) 500–600.
- **No italic headings.** The italic cut is only for the "vs" between two tools.
- **Letter spacing tightens as type grows:** headings -0.005em, the largest (`heading-display`, `heading-xl`, `.hero-title`) -0.012em, body text normal. Line height about 1.0–1.08 on display headings.
- **Card titles stay smaller than section headings**, and in Inter, so a page reads in one clear order.

## Restraint (what keeps pages from looking generated)

- **No decorative badges, pills or extra buttons.** A small label is fine only when it tells the reader something true (New, pricing, Last checked). One primary action per section.
- **No stock or AI-generated photos.** The real images here are tool logos, the site's own screenshots and diagrams. A monogram beats a wrong picture.
- **Generous space between sections** (`.rule-top` hairlines and roomy padding), rather than boxes, shadows or backgrounds to separate them.
- No gradients, glows, emoji in UI or coloured words in headings (see Colour).

## Utilities and components

Defined in `global.css` (`@utility`): `container-page`, `card`, `card-hover`, `btn`, `btn-primary`, `btn-secondary`, `icon-btn`, `chip`, `eyebrow`, `heading-display`, `heading-xl`, `heading-lg`, `muted`, `input`.

Defined in `motion.css`:
- Layout: `.rule-top` (hairline section divider), `.fact-row` (label/value facts on tool pages), `.note` (tip box), `.glass` (solid header surface; the name is historical, there is no blur).
- Pipelines (the signature element): `.steps` / `.step`, `.pipe-step` / `.pipe-num` (numbered steps with real tool logos), `.flow`.
- Lists: `.plus-list` / `.minus-list` (pros and cons), `.cat-index` / `.cat-link`, `.try-link`.
- Compare: `.matchup`, `.vs`, `.vs-divider`.
- Carousels: `.snap-row` / `.snap-item` with `.row-progress` (edge fade, progress bar, drag and arrow keys from `src/scripts/ui.ts`).
- Search palette: `.palette*`.

Components: `ToolAvatar` (logo or monogram), `ToolTile`, `PipelineTile`, `PipelineLink`, `Header`, `Footer`, `Logo`.

Reuse these before writing new styles. A new pattern goes into `motion.css` with a comment saying what it is for.

## Tool logos

- Stored locally in `public/logos/<slug>.webp` (96×96; a transparent icon is flattened onto white, or onto `#11120e` when the glyph itself is light) and listed in `src/data/logos.json`. Visitors never request a third-party image.
- `ToolAvatar` shows the logo on a light tile, or a serif monogram (first letter on `--paper-3`) when there is none. **A monogram is better than a wrong or blurry logo.**
- Fetch with `node scripts/fetch-logos.mjs --only=<slug>`; see `.claude/skills/add-tool/SKILL.md` for how to check the result.

## Motion

- Motion responds to the reader (hover, focus, press, scroll position). Nothing animates on its own: no autoplay, no looping, no decorative entrance effects.
- 150–250 ms, ease-out, colour/border/opacity/small transforms only.
- Everything works and is visible **without JavaScript**: content is never hidden waiting for a script to reveal it.
- `prefers-reduced-motion: reduce` turns transitions and smooth scrolling off (see the `@media (prefers-reduced-motion: reduce)` block in `motion.css`).
- Page changes use the browser's view transition cross-fade where supported.

## Hard constraints (CSP and hosting)

- **No inline `style` attributes**, in Astro or React. Widths, delays and positions go in classes (see `.heat-1…20` for bar widths).
- **No new inline scripts.** The only one is `THEME_SCRIPT` in `src/lib/theme.mjs`; its hash is in the CSP.
- **No third-party requests** from pages: fonts, logos and images are local. A new origin needs a deliberate CSP change in `astro.config.mjs`.
- Internal links end in `/` (`trailingSlash: 'always'`).

## Writing (on the site, not only tool copy)

Plain, specific, calm. Say what something does and for whom. No hype words (the list is `BUZZWORDS` in `scripts/lib/copy-rules.mjs`), no exclamation marks, no emoji in UI copy, sentence case everywhere. Ranges use an en dash (`1–2 days`).

## Social image

`public/og.png` (1200×630) is the card shown when a page is shared. It was drawn as an HTML page in the site's own fonts and colours and captured with Playwright at 1200×630. To change it, do the same: build the card as HTML with the tokens above, screenshot it, and check it at small size. There is no script for it; the old `scripts/og-image.mjs` drew the previous design and was removed.

## Design audit (Hallmark)

The design was made with the Hallmark design skill, recorded in the stamp comment at the top of `global.css` (genre, palette, fonts, signature, critique scores). Hallmark is installed locally in `.claude/skills/hallmark/` and is not committed.

Before merging a visual change, run its linter on the built pages:

```bash
npm run build
node .claude/skills/hallmark/scripts/sloplint.mjs dist --genre editorial
```

Known false positives to ignore:
- "missing stamp", `overflow-x` and `:active`/`:disabled` warnings: these rules live in the compiled CSS, which the linter does not read.
- En dashes in ranges such as "1–2 days": correct usage.

Anything else it reports is worth fixing or explaining in the PR. If the change is large (a new page type, a new component family), update the stamp comment and the critique line in `global.css`.
