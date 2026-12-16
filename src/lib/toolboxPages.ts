// The browser toolbox pages (U14): one entry per utility. Pages, their Markdown versions and /llms.txt
// all read this list, so a utility is described once. The work itself is done by src/lib/toolbox/ (D15).
import { pipelinesForCapability, toolsWithCapability } from './catalog';
import { formatBytes, LIMITS } from './toolbox/limits';
import { WORDS_PER_MINUTE } from './toolbox/text';
import type { Pipeline, Tool } from './types';

export type ToolboxGroup = 'pdf' | 'image' | 'text';

export interface ToolboxPage {
  slug: string;
  group: ToolboxGroup;
  /** Short name, used in lists and the page eyebrow. */
  name: string;
  /** The page heading. */
  heading: string;
  /** Browser tab title (the brand is added by the layout). */
  title: string;
  description: string;
  /** One line under the heading. */
  intro: string;
  /** Numbered steps, plain and short. */
  steps: string[];
  /** Limits stated before anyone picks a file. */
  limits: string[];
  /** Capabilities whose AI tools do more than this utility; the first one leads. */
  related: string[];
  /** What the AI tools add, in one line. */
  relatedLine: string;
  /** Line icon (24×24 path). */
  icon: string;
}

export const GROUP_LABEL: Record<ToolboxGroup, string> = { pdf: 'PDF', image: 'Images', text: 'Text and code' };
/** The group as it reads inside a sentence: "More free PDF tools". */
export const GROUP_PHRASE: Record<ToolboxGroup, string> = { pdf: 'PDF tools', image: 'image tools', text: 'text and code tools' };

const pdfLimits = [
  `Up to ${formatBytes(LIMITS.pdf.maxFileBytes)} per file and ${LIMITS.pdf.maxPages.toLocaleString('en')} pages.`,
  'Password-protected PDFs need the password removed first.',
];
const imageLimits = [
  `JPEG, PNG or WebP, up to ${formatBytes(LIMITS.image.maxFileBytes)} and ${LIMITS.image.maxPixels / 1_000_000} megapixels each.`,
  `Up to ${LIMITS.image.maxFiles} images at a time.`,
];

const ICON = {
  merge: 'M6 3h7l4 4v6M6 3v18h6M13 3v4h4M15 17h6m-3-3 3 3-3 3',
  split: 'M6 3h7l4 4v14H6zM13 3v4h4M3 12h18',
  extract: 'M6 3h7l4 4v14H6zM13 3v4h4M9 12h5m-2-2 2 2-2 2',
  reorder: 'M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3',
  compress: 'M4 4h16v16H4zM9 9l6 6m0-4v4h-4M15 9 9 15',
  resize: 'M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  words: 'M4 6h16M4 10h16M4 14h10M4 18h7',
  json: 'M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1m8-16h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1',
};

export const TOOLBOX_PAGES: ToolboxPage[] = [
  {
    slug: 'merge-pdf',
    group: 'pdf',
    name: 'Merge PDF',
    heading: 'Merge PDF files',
    title: 'Merge PDF files in your browser, free',
    description: 'Join two or more PDFs into one file, in the order you choose. Free, no sign-in, no watermark. Your files never leave your device.',
    intro: 'Join PDFs into one file, in the order you choose.',
    steps: ['Choose two or more PDFs.', 'Put them in order.', 'Merge and download.'],
    limits: [...pdfLimits, `Up to ${LIMITS.pdf.maxFiles} files and ${formatBytes(LIMITS.pdf.maxTotalBytes)} in total.`],
    related: ['pdf-documents', 'summarization'],
    relatedLine: 'AI PDF readers can summarise, search and answer questions about the merged file.',
    icon: ICON.merge,
  },
  {
    slug: 'split-pdf',
    group: 'pdf',
    name: 'Split PDF',
    heading: 'Split a PDF',
    title: 'Split a PDF into separate files, free',
    description: 'Cut a PDF into separate files by page ranges or every few pages. Free, no sign-in, no watermark. Your file never leaves your device.',
    intro: 'Cut a PDF into separate files by page ranges, or every few pages.',
    steps: ['Choose a PDF.', 'Type page ranges, or split every few pages.', 'Download each new file.'],
    limits: [...pdfLimits, 'Up to 500 new files at a time.'],
    related: ['pdf-documents', 'summarization'],
    relatedLine: 'AI PDF readers can summarise each part or answer questions about it.',
    icon: ICON.split,
  },
  {
    slug: 'extract-pdf-pages',
    group: 'pdf',
    name: 'Extract PDF pages',
    heading: 'Extract pages from a PDF',
    title: 'Extract pages from a PDF, free',
    description: 'Save the pages you choose from a PDF as a new file. Free, no sign-in, no watermark. Your file never leaves your device.',
    intro: 'Save the pages you choose as a new PDF.',
    steps: ['Choose a PDF.', 'Type the pages you want, for example 1-3, 7.', 'Download the new PDF.'],
    limits: pdfLimits,
    related: ['pdf-documents', 'research-search'],
    relatedLine: 'AI PDF readers can pull facts, tables and quotes out of the pages you keep.',
    icon: ICON.extract,
  },
  {
    slug: 'reorder-pdf-pages',
    group: 'pdf',
    name: 'Reorder PDF pages',
    heading: 'Reorder PDF pages',
    title: 'Reorder the pages of a PDF, free',
    description: 'Move the pages of a PDF into a new order and save it. Free, no sign-in, no watermark. Your file never leaves your device.',
    intro: 'Move pages into a new order and save the PDF.',
    steps: ['Choose a PDF.', 'Move pages up or down, or reverse them.', 'Save and download.'],
    limits: pdfLimits,
    related: ['pdf-documents', 'presentations'],
    relatedLine: 'AI document tools can rewrite, summarise or turn the PDF into slides.',
    icon: ICON.reorder,
  },
  {
    slug: 'compress-image',
    group: 'image',
    name: 'Compress image',
    heading: 'Compress images',
    title: 'Compress JPEG, PNG and WebP images, free',
    description: 'Make JPEG, PNG and WebP images smaller in your browser. Camera location data is removed. Free, no sign-in, no watermark, nothing uploaded.',
    intro: 'Make JPEG, PNG and WebP images smaller. Camera and location data is left out.',
    steps: ['Choose one or more images.', 'Pick a quality and a format.', 'Download the smaller files.'],
    limits: [...imageLimits, 'PNG stays lossless: for a much smaller file, choose JPEG or WebP.'],
    related: ['photo-editing', 'graphic-design'],
    relatedLine: 'AI photo editors can remove backgrounds, fix lighting and upscale.',
    icon: ICON.compress,
  },
  {
    slug: 'resize-image',
    group: 'image',
    name: 'Resize image',
    heading: 'Resize images',
    title: 'Resize images in your browser, free',
    description: 'Make images fit a width or height without stretching them. JPEG, PNG and WebP. Free, no sign-in, no watermark, nothing uploaded.',
    intro: 'Make images fit a width or height. The shape is kept, and images are never enlarged.',
    steps: ['Choose one or more images.', 'Type the largest width or height.', 'Download the resized files.'],
    limits: imageLimits,
    related: ['photo-editing', 'social-media'],
    relatedLine: 'AI photo editors can upscale, crop for each social network and remove backgrounds.',
    icon: ICON.resize,
  },
  {
    slug: 'qr-code-generator',
    group: 'text',
    name: 'QR code generator',
    heading: 'Make a QR code',
    title: 'QR code generator, free, no sign-up',
    description: 'Turn a link or text into a QR code and save it as PNG or SVG. It never expires and has no tracking. Free, no sign-in, made in your browser.',
    intro: 'Turn a link or text into a QR code. It never expires and does not track scans.',
    steps: ['Type a link or text.', 'Check the preview.', 'Save it as PNG or SVG.'],
    limits: [`Up to ${LIMITS.qr.maxChars.toLocaleString('en')} characters, so phones can still scan it.`],
    related: ['graphic-design', 'marketing-seo'],
    relatedLine: 'AI design tools can put the code on a poster, flyer or menu.',
    icon: ICON.qr,
  },
  {
    slug: 'word-counter',
    group: 'text',
    name: 'Word counter',
    heading: 'Count words and characters',
    title: 'Word and character counter, free',
    description: 'Count words, characters, sentences and paragraphs, with reading time. Works for every language. Free, and your text stays in your browser.',
    intro: 'Count words, characters, sentences and paragraphs as you type.',
    steps: ['Paste or type your text.', 'Read the counts as you type.'],
    limits: [`Up to ${LIMITS.text.maxChars.toLocaleString('en')} characters.`, `Reading time assumes ${WORDS_PER_MINUTE} words a minute.`],
    related: ['writing', 'summarization'],
    relatedLine: 'AI writing tools can shorten, expand or rewrite the text to fit a limit.',
    icon: ICON.words,
  },
  {
    slug: 'json-formatter',
    group: 'text',
    name: 'JSON formatter',
    heading: 'Format and check JSON',
    title: 'JSON formatter and validator, free',
    description: 'Check JSON for mistakes with the exact line and column, then format or minify it. Numbers and key order are kept. Free, and nothing is uploaded.',
    intro: 'Check JSON for mistakes, then format or minify it. Numbers and key order stay exactly as typed.',
    steps: ['Paste your JSON.', 'Check it, then format or minify.', 'Copy or download the result.'],
    limits: [`Up to ${LIMITS.json.maxChars.toLocaleString('en')} characters and ${LIMITS.json.maxDepth} levels deep.`],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can explain, transform or write code for the data.',
    icon: ICON.json,
  },
];

export const toolboxPageBySlug = new Map(TOOLBOX_PAGES.map((p) => [p.slug, p]));

export const PRIVACY_LINE = 'Your files stay on your device. Nothing is uploaded.';

/** AI tools for the utility's first related capability, then the next, without repeats. */
export function relatedTools(page: ToolboxPage, limit = 4): Tool[] {
  const out: Tool[] = [];
  for (const cap of page.related) {
    for (const t of toolsWithCapability(cap)) {
      if (out.length >= limit) return out;
      if (!out.includes(t)) out.push(t);
    }
  }
  return out;
}

export function relatedPipelines(page: ToolboxPage, limit = 2): Pipeline[] {
  const out: Pipeline[] = [];
  for (const cap of page.related) {
    for (const p of pipelinesForCapability(cap)) {
      if (out.length >= limit) return out;
      if (!out.includes(p)) out.push(p);
    }
  }
  return out;
}
