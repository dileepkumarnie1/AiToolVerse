/**
 * Build-time social preview images (1200×630 PNG), one per shareable page. Rendered with satori (layout → SVG)
 * and sharp (SVG → PNG). Only used by the endpoints under src/pages/og/, so nothing here reaches the browser.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const font = (pkg: string) => readFileSync(require.resolve(pkg));

const FONTS = [
  { name: 'Serif', data: font('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff'), weight: 400 as const },
  { name: 'Serif', data: font('@fontsource/instrument-serif/files/instrument-serif-latin-ext-400-normal.woff'), weight: 400 as const },
  { name: 'Sans', data: font('@fontsource/inter/files/inter-latin-400-normal.woff'), weight: 400 as const },
  { name: 'Sans', data: font('@fontsource/inter/files/inter-latin-ext-400-normal.woff'), weight: 400 as const },
  { name: 'Sans', data: font('@fontsource/inter/files/inter-latin-600-normal.woff'), weight: 600 as const },
];

const INK = '#11120e';
const TEXT = '#f2f2ea';
const MUTED = '#a3a698';
const RULE = '#2c2e25';
const LIME = '#d4ff3a';

const MARK = `data:image/svg+xml;base64,${Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 3 24 25" fill="none"><path d="M16 7.5 8.4 24.5M16 7.5l7.6 17M11.6 17.3h8.8" stroke="#d4ff3a" stroke-width="2.3" stroke-linecap="round"/><circle cx="16" cy="7.5" r="3" fill="#d4ff3a"/><circle cx="8.4" cy="24.5" r="2.5" fill="#d4ff3a"/><circle cx="23.6" cy="24.5" r="2.5" fill="#d4ff3a"/></svg>',
).toString('base64')}`;

type Node = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): Node => ({
  type,
  props: { style, children, ...extra },
});

/** A tool's stored logo as a PNG data URI (satori can't read WebP), or null when the tool has none. */
const logoCache = new Map<string, Promise<string | null>>();
const logoData = (slug: string) => {
  if (!logoCache.has(slug)) {
    const file = `public/logos/${slug}.webp`;
    logoCache.set(
      slug,
      existsSync(file)
        ? sharp(file)
            .resize(96, 96)
            .png()
            .toBuffer()
            .then((b) => `data:image/png;base64,${b.toString('base64')}`)
            .catch(() => null)
        : Promise.resolve(null),
    );
  }
  return logoCache.get(slug)!;
};

const monogram = (name: string) =>
  h(
    'div',
    {
      width: 96,
      height: 96,
      borderRadius: 22,
      background: '#1f2119',
      border: `2px solid ${RULE}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'Serif',
      fontSize: 60,
      color: TEXT,
    },
    name.slice(0, 1).toUpperCase(),
  );

const logoNode = async (tool: { slug: string; name: string }) => {
  const src = await logoData(tool.slug);
  return src
    ? h(
        'div',
        { width: 96, height: 96, borderRadius: 22, background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
        h('img', { width: 96, height: 96 }, undefined, { src, width: 96, height: 96 }),
      )
    : monogram(tool.name);
};

export interface OgCard {
  /** Small label above the title, e.g. "Compare" or a category. */
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** Tools whose logos lead the card (one for a tool page, two for a comparison). */
  logos?: { slug: string; name: string }[];
  /** Text at the bottom left. */
  footer?: string;
}

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

export async function renderOg(card: OgCard): Promise<Buffer> {
  const title = clip(card.title, 70);
  const titleSize = title.length > 44 ? 72 : title.length > 26 ? 88 : 104;
  const logos = card.logos?.length ? await Promise.all(card.logos.map(logoNode)) : [];

  // satori sizes boxes without their padding, so the outer box is the canvas minus its padding.
  const tree = h(
    'div',
    {
      width: 1200 - 2 * 80,
      height: 630 - 2 * 64,
      display: 'flex',
      flexDirection: 'column',
      background: INK,
      padding: '64px 80px',
      fontFamily: 'Sans',
      color: TEXT,
    },
    [
      h('div', { display: 'flex', alignItems: 'center', gap: 16 }, [
        h('img', { width: 40, height: 42 }, undefined, { src: MARK, width: 40, height: 42 }),
        h('div', { display: 'flex', fontFamily: 'Serif', fontSize: 38 }, [h('span', { color: TEXT }, 'AI'), h('span', { color: MUTED }, 'ToolVerse')]),
        h(
          'div',
          { display: 'flex', marginLeft: 'auto', fontSize: 24, fontWeight: 600, color: LIME, textTransform: 'uppercase', letterSpacing: 2 },
          clip(card.eyebrow, 40),
        ),
      ]),
      h('div', { display: 'flex', flexDirection: 'column', justifyContent: 'center', flexGrow: 1, gap: 22 }, [
        ...(logos.length
          ? [
              h(
                'div',
                { display: 'flex', alignItems: 'center', gap: 20 },
                logos.length === 2 ? [logos[0], h('span', { fontFamily: 'Serif', fontSize: 44, color: MUTED }, 'vs'), logos[1]] : logos,
              ),
            ]
          : []),
        h('div', { display: 'flex', fontFamily: 'Serif', fontSize: titleSize, lineHeight: 1.02, color: TEXT }, title),
        ...(card.subtitle ? [h('div', { display: 'flex', fontSize: 30, lineHeight: 1.35, color: MUTED, maxWidth: 1000 }, clip(card.subtitle, 150))] : []),
      ]),
      h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${RULE}`, paddingTop: 28 }, [
        h('div', { display: 'flex', fontSize: 26, color: MUTED }, card.footer ?? ''),
        h('div', { display: 'flex', background: LIME, color: INK, fontSize: 26, fontWeight: 600, padding: '12px 24px', borderRadius: 12 }, 'aitoolverse.ai'),
      ]),
    ],
  );

  const svg = await satori(tree as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts: FONTS });
  return sharp(Buffer.from(svg)).png({ compressionLevel: 6 }).toBuffer();
}

/** Response for an Astro endpoint that serves one of these images. */
export const pngResponse = (png: Buffer) => new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
