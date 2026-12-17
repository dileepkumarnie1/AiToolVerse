// The browser toolbox pages (U14): one entry per utility. Pages, their Markdown versions and /llms.txt
// all read this list, so a utility is described once. The work itself is done by src/lib/toolbox/ (D15).
import { pipelinesForCapability, toolsWithCapability } from './catalog';
import { BASE64_MAX_BYTES } from './toolbox/imageFiles';
import { MAX_DIFFERENCES, MAX_PATHS, MAX_ROWS } from './toolbox/data';
import { formatBytes, LIMITS } from './toolbox/limits';
import { WORDS_PER_MINUTE } from './toolbox/text';
import { MAX_EDITS } from './toolbox/textDiff';
import { MARKDOWN_MAX_CHARS } from './toolbox/markdown';
import { MAX_MATCHES, MAX_PATTERN } from './toolbox/textTools';
import type { Pipeline, Tool } from './types';

export type ToolboxGroup = 'pdf' | 'image' | 'data' | 'text' | 'developer';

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

export const GROUP_LABEL: Record<ToolboxGroup, string> = { pdf: 'PDF', image: 'Images', data: 'Data: CSV, JSON and YAML', text: 'Text', developer: 'Developer' };
/** The group as it reads inside a sentence: "More free PDF tools". */
export const GROUP_PHRASE: Record<ToolboxGroup, string> = { pdf: 'PDF tools', image: 'image tools', data: 'data tools', text: 'text tools', developer: 'developer tools' };

const pdfLimits = [
  `Up to ${formatBytes(LIMITS.pdf.maxFileBytes)} per file and ${LIMITS.pdf.maxPages.toLocaleString('en')} pages.`,
  'Password-protected PDFs need the password removed first.',
];
const imageLimits = [
  `JPEG, PNG or WebP, up to ${formatBytes(LIMITS.image.maxFileBytes)} and ${LIMITS.image.maxPixels / 1_000_000} megapixels each.`,
  `Up to ${LIMITS.image.maxFiles} images at a time.`,
];

const dataLimits = [
  `Up to ${LIMITS.data.maxChars.toLocaleString('en')} characters and ${MAX_ROWS.toLocaleString('en')} rows.`,
  'Text only: paste it or open a .csv, .json or .yaml file.',
];

const textLimit = `Up to ${LIMITS.text.maxChars.toLocaleString('en')} characters.`;

const devLimit = `Up to ${LIMITS.dev.maxChars.toLocaleString('en')} characters.`;

const ICON = {
  b64: 'M4 7h16v10H4zM8 10v4m0-4h1.5a1 1 0 0 1 0 2H8m4-2v4m3-4h2l-1.5 4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  uuid: 'M4 8h4M4 12h7M4 16h4M13 8h7M15 12h5M13 16h7',
  hash: 'M9 4 7 20M17 4l-2 16M4 9h16M3 15h16',
  key: 'M14 10a4 4 0 1 0-3.8 3H12v2h2v2h3v-3.2A4 4 0 0 0 14 10zM15 9h.01',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  regex: 'M17 3v8m-3.5-6 7 4m0-4-7 4M5 17h3v3H5zM11 20l2-9',
  caseIcon: 'M3 18 7 6l4 12M4.5 14h5M14 18v-6.5a2.5 2.5 0 0 1 5 0V18m-5-3h5',
  dedupe: 'M4 6h10M4 10h10M4 14h6M4 18h6M16 13l5 5m0-5-5 5',
  sort: 'M4 6h9M4 12h6M4 18h3M17 4v16m0 0-3-3m3 3 3-3',
  textDiff: 'M4 6h7M4 10h5M4 14h7M14 6h6M14 10h6M14 14h4M12 3v18',
  replace: 'M10.5 10.5a4 4 0 1 1-1.2-2.8M3 21l4-4M14 15h7m-3-3 3 3-3 3',
  markdown: 'M3 6h18v12H3zM6 15V9l2.5 3L11 9v6M15 9v6m0 0-2-2m2 2 2-2',
  table: 'M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14',
  csvJson: 'M4 5h7v14H4zM4 10h7M4 14.5h7M15 8l-2 4 2 4m4-8 2 4-2 4',
  jsonCsv: 'M5 8l-2 4 2 4m4-8 2 4-2 4M14 5h7v14h-7zM14 10h7M14 14.5h7',
  cleanCsv: 'M4 5h16v14H4zM4 10h16M4 14.5h9M15 15l2 2 4-4',
  tree: 'M5 4v16M5 8h5M5 14h5M10 6h9v4h-9zM10 12h9v4h-9z',
  diff: 'M8 4v10m-3-3 3 3 3-3M16 20V10m-3 3 3-3 3 3M4 20h6M14 4h6',
  yaml: 'M4 5l3 5 3-5M7 10v4M13 5h7M13 9h5M13 13h7M4 19h16',
  merge: 'M6 3h7l4 4v6M6 3v18h6M13 3v4h4M15 17h6m-3-3 3 3-3 3',
  split: 'M6 3h7l4 4v14H6zM13 3v4h4M3 12h18',
  extract: 'M6 3h7l4 4v14H6zM13 3v4h4M9 12h5m-2-2 2 2-2 2',
  reorder: 'M7 4v16m0 0-3-3m3 3 3-3M17 20V4m0 0-3 3m3-3 3 3',
  compress: 'M4 4h16v16H4zM9 9l6 6m0-4v4h-4M15 9 9 15',
  resize: 'M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  words: 'M4 6h16M4 10h16M4 14h10M4 18h7',
  json: 'M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1m8-16h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1',
  rotate: 'M6 3h7l4 4v4M6 3v18h5M13 3v4h4M14 18a4 4 0 1 0 1.2-2.8M14 13v3h3',
  remove: 'M6 3h7l4 4v14H6zM13 3v4h4M9.5 12.5l5 5m0-5-5 5',
  numbers: 'M6 3h7l4 4v14H6zM13 3v4h4M10 17h4M12 15v-3l-1 1',
  watermark: 'M6 3h7l4 4v14H6zM13 3v4h4M8.5 17.5l7-7',
  images: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15.5 9.5h.01',
  clean: 'M6 3h7l4 4v14H6zM13 3v4h4M9 13l2 2 4-4',
  convert: 'M4 7h12m0 0-3-3m3 3-3 3M20 17H8m0 0 3-3m-3 3 3 3',
  crop: 'M6 2v16h16M2 6h16v16',
  turn: 'M4 4h10v10H4zM18 8a6 6 0 0 1-6 12M18 8l-2 3m2-3 3 2',
  pin: 'M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10zM12 9h.01M4 4l16 16',
  favicon: 'M4 4h16v16H4zM8 8h8v8H8z',
  base64: 'M7 8l-4 4 4 4M17 8l4 4-4 4M14 5l-4 14',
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
    slug: 'rotate-pdf',
    group: 'pdf',
    name: 'Rotate PDF',
    heading: 'Rotate PDF pages',
    title: 'Rotate PDF pages and save them, free',
    description: 'Turn every page of a PDF, or only the pages you choose, and save the result. Free, no sign-in, no watermark. Your file never leaves your device.',
    intro: 'Turn every page, or only the pages you choose, and save the PDF.',
    steps: ['Choose a PDF.', 'Pick how far to turn, and which pages.', 'Save and download.'],
    limits: [...pdfLimits, 'Pages turn by a quarter, a half or three quarters.'],
    related: ['pdf-documents', 'summarization'],
    relatedLine: 'AI PDF readers can read scanned pages, summarise them and answer questions.',
    icon: ICON.rotate,
  },
  {
    slug: 'delete-pdf-pages',
    group: 'pdf',
    name: 'Delete PDF pages',
    heading: 'Delete pages from a PDF',
    title: 'Delete pages from a PDF, free',
    description: 'Remove the pages you do not need from a PDF and save the rest. Free, no sign-in, no watermark. Your file never leaves your device.',
    intro: 'Remove the pages you do not need and save the rest.',
    steps: ['Choose a PDF.', 'Type the pages to delete, for example 2, 5-7.', 'Download the new PDF.'],
    limits: [...pdfLimits, 'At least one page must stay.', 'Bookmarks and form fields are not kept in the new file.'],
    related: ['pdf-documents', 'research-search'],
    relatedLine: 'AI PDF readers can find the pages that matter in a long document.',
    icon: ICON.remove,
  },
  {
    slug: 'add-page-numbers-to-pdf',
    group: 'pdf',
    name: 'Add page numbers',
    heading: 'Add page numbers to a PDF',
    title: 'Add page numbers to a PDF, free',
    description: 'Number the pages of a PDF: choose the corner, the style and the first number, and skip a cover page. Free, no sign-in, no watermark, nothing uploaded.',
    intro: 'Number the pages: choose where, the style and the first number.',
    steps: ['Choose a PDF.', 'Pick the position, the style and the first number.', 'Download the numbered PDF.'],
    limits: [...pdfLimits, 'Numbers use a plain sans-serif font at 10 points.'],
    related: ['pdf-documents', 'writing'],
    relatedLine: 'AI writing tools can draft the report or thesis the numbers go on.',
    icon: ICON.numbers,
  },
  {
    slug: 'watermark-pdf',
    group: 'pdf',
    name: 'Watermark PDF',
    heading: 'Add a watermark to a PDF',
    title: 'Add a text watermark to a PDF, free',
    description: 'Write a faint word such as DRAFT or CONFIDENTIAL across every page of a PDF. Free, no sign-in, nothing uploaded. Your file never leaves your device.',
    intro: 'Write a faint word such as DRAFT across every page.',
    steps: ['Choose a PDF.', 'Type the text and pick how strong it shows.', 'Download the watermarked PDF.'],
    limits: [...pdfLimits, 'One line, up to 50 characters, in Western European letters.', 'A watermark marks a copy. It does not stop anyone copying the text.'],
    related: ['pdf-documents', 'legal'],
    relatedLine: 'AI document tools can review contracts and reports before you share them.',
    icon: ICON.watermark,
  },
  {
    slug: 'images-to-pdf',
    group: 'pdf',
    name: 'Images to PDF',
    heading: 'Turn images into a PDF',
    title: 'Convert JPG and PNG images to one PDF, free',
    description: 'Put JPEG and PNG images into one PDF, a page each, in the order you choose. Phone photos stay upright. Free, no sign-in, no watermark, nothing uploaded.',
    intro: 'Put JPEG and PNG images into one PDF, a page each, in the order you choose.',
    steps: ['Choose your images.', 'Put them in order and pick a page size.', 'Make the PDF and download it.'],
    limits: [`JPEG or PNG, up to ${formatBytes(LIMITS.image.maxFileBytes)} and ${LIMITS.image.maxPixels / 1_000_000} megapixels each.`, `Up to ${LIMITS.image.maxFiles} images at a time.`, 'For WebP or HEIC photos, save them as JPEG first.'],
    related: ['pdf-documents', 'photo-editing'],
    relatedLine: 'AI PDF readers can read the text in scanned pages; AI photo editors can clean up the photos first.',
    icon: ICON.images,
  },
  {
    slug: 'remove-pdf-metadata',
    group: 'pdf',
    name: 'Remove PDF metadata',
    heading: 'Remove hidden details from a PDF',
    title: 'Remove PDF metadata: author, title and software, free',
    description: 'Strip the author, title, software, dates and XMP data hidden in a PDF before you share it. Pages and bookmarks stay. Free, and nothing is uploaded.',
    intro: 'Strip the author, title, software and dates hidden in a PDF before you share it.',
    steps: ['Choose a PDF.', 'Remove the details.', 'Download the clean copy and see what was removed.'],
    limits: [...pdfLimits, 'Text, images and comments on the pages are not changed. Read them before you share.'],
    related: ['pdf-documents', 'cybersecurity'],
    relatedLine: 'Security and privacy tools can check files and accounts more deeply.',
    icon: ICON.clean,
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
    slug: 'convert-image',
    group: 'image',
    name: 'Convert image',
    heading: 'Convert images between JPG, PNG and WebP',
    title: 'Convert JPG, PNG and WebP images, free',
    description: 'Change an image to JPEG, PNG or WebP in your browser, with the quality you choose. Camera data is left out. Free, no sign-in, nothing uploaded.',
    intro: 'Change an image to JPEG, PNG or WebP, with the quality you choose.',
    steps: ['Choose an image.', 'Pick the new format and the quality.', 'Download the converted image.'],
    limits: [...imageLimits, 'JPEG has no transparency, so clear areas turn white.', 'For HEIC photos from an iPhone, share them as JPEG first.'],
    related: ['photo-editing', 'graphic-design'],
    relatedLine: 'AI photo editors can upscale, retouch and change backgrounds.',
    icon: ICON.convert,
  },
  {
    slug: 'crop-image',
    group: 'image',
    name: 'Crop image',
    heading: 'Crop an image to a shape',
    title: 'Crop images to square, 16:9, 4:5 or 9:16, free',
    description: 'Crop a photo to a square, a portrait post, a story or a widescreen shape, keeping the part you choose. Free, no sign-in, nothing uploaded.',
    intro: 'Crop a photo to a square, a story or a widescreen shape, keeping the part you choose.',
    steps: ['Choose an image.', 'Pick a shape and the part to keep.', 'Download the cropped image.'],
    limits: [...imageLimits, 'Crops to the largest box of that shape; the image is never stretched.'],
    related: ['photo-editing', 'social-media'],
    relatedLine: 'AI tools for social media can resize one picture for every network and write the post.',
    icon: ICON.crop,
  },
  {
    slug: 'rotate-image',
    group: 'image',
    name: 'Rotate or flip image',
    heading: 'Rotate or flip an image',
    title: 'Rotate and flip images in your browser, free',
    description: 'Turn an image a quarter at a time or mirror it, see the result first, and save it. Free, no sign-in, no watermark, nothing uploaded.',
    intro: 'Turn an image a quarter at a time, or mirror it, and save it.',
    steps: ['Choose an image.', 'Turn it or flip it, and check the preview.', 'Save and download.'],
    limits: imageLimits,
    related: ['photo-editing', 'graphic-design'],
    relatedLine: 'AI photo editors can straighten, retouch and expand a picture.',
    icon: ICON.turn,
  },
  {
    slug: 'remove-image-metadata',
    group: 'image',
    name: 'Remove photo metadata',
    heading: 'Remove location and camera data from photos',
    title: 'Remove EXIF and GPS location from photos, free',
    description: 'Strip the GPS location, camera details and other hidden data from JPEG, PNG and WebP photos. The picture stays exactly the same. Free, nothing uploaded.',
    intro: 'Strip the GPS location, camera details and other hidden data. The picture stays exactly the same.',
    steps: ['Choose one or more photos.', 'See what hidden data each one had.', 'Download the clean copies.'],
    limits: [...imageLimits, 'The picture is not redrawn, so its quality does not change.', 'A JPEG keeps its orientation, so it still shows the right way up.'],
    related: ['photo-editing', 'cybersecurity'],
    relatedLine: 'Security and privacy tools can check what else your files and accounts share.',
    icon: ICON.pin,
  },
  {
    slug: 'favicon-generator',
    group: 'image',
    name: 'Favicon generator',
    heading: 'Make a favicon and app icons',
    title: 'Favicon generator: ICO, Apple and Android icons, free',
    description: 'Turn a logo into favicon.ico, an Apple touch icon, Android icons and a web app manifest, with the HTML to paste. Free, no sign-in, nothing uploaded.',
    intro: 'Turn a logo into favicon.ico, Apple and Android icons and a manifest, with the HTML to paste.',
    steps: ['Choose a square logo.', 'Add your site name if you like.', 'Download the files and paste the HTML.'],
    limits: [...imageLimits.slice(0, 1), 'A non-square image is cropped to its middle square.', 'Six PNG sizes from 16 to 512 pixels, plus favicon.ico with 16, 32 and 48.'],
    related: ['logo-branding', 'graphic-design'],
    relatedLine: 'AI logo makers can design the logo before you turn it into icons.',
    icon: ICON.favicon,
  },
  {
    slug: 'image-to-base64',
    group: 'image',
    name: 'Image to Base64',
    heading: 'Turn an image into Base64',
    title: 'Image to Base64 data URI, with HTML and CSS, free',
    description: 'Turn a small image into a Base64 data URI, with HTML and CSS ready to paste. Free, no sign-in. Your image never leaves your device.',
    intro: 'Turn a small image into a Base64 data URI, with HTML and CSS ready to paste.',
    steps: ['Choose an image.', 'Copy the data URI, the HTML or the CSS.'],
    limits: [`JPEG, PNG, WebP or GIF, up to ${formatBytes(BASE64_MAX_BYTES)}.`, 'Base64 is about a third larger than the file. It suits icons and small images, not photos.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can build the page or email the image goes into.',
    icon: ICON.base64,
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
    slug: 'case-converter',
    group: 'text',
    name: 'Case converter',
    heading: 'Change text case',
    title: 'Case converter: upper, lower, title, camelCase and more, free',
    description: 'Change text to UPPER CASE, lower case, Title Case or Sentence case, or to camelCase, snake_case and kebab-case for code. Free, and your text stays in your browser.',
    intro: 'Change text to upper, lower, title or sentence case, or to a code style such as camelCase or snake_case.',
    steps: ['Paste or type your text.', 'Pick the case.', 'Copy or download the result.'],
    limits: [textLimit, 'Title Case capitalises every word, small words too.', 'Code styles change each line on its own, so a list of names stays a list.'],
    related: ['writing', 'code-assistant'],
    relatedLine: 'AI writing tools can rewrite the text itself, not only its case.',
    icon: ICON.caseIcon,
  },
  {
    slug: 'remove-duplicate-lines',
    group: 'text',
    name: 'Remove duplicate lines',
    heading: 'Remove duplicate lines',
    title: 'Remove duplicate lines from a list, free',
    description: 'Remove repeated lines from a list and keep the first of each, in order. Optionally ignore case and spaces, or drop empty lines. Free, and nothing is uploaded.',
    intro: 'Remove repeated lines from a list. The first of each stays, in its place.',
    steps: ['Paste your list, one item per line.', 'Choose how lines are compared.', 'Copy or download the result.'],
    limits: [textLimit],
    related: ['data-analysis', 'writing'],
    relatedLine: 'AI data tools can also merge near-duplicates and tidy messy lists.',
    icon: ICON.dedupe,
  },
  {
    slug: 'sort-lines',
    group: 'text',
    name: 'Sort lines',
    heading: 'Sort lines of text',
    title: 'Sort lines alphabetically, by number or length, free',
    description: 'Sort lines A to Z or Z to A, in number order (2 before 10), by length, reversed or shuffled. Free, and your text stays in your browser.',
    intro: 'Sort lines A to Z, by number, by length, in reverse, or shuffle them.',
    steps: ['Paste your lines.', 'Pick the order.', 'Copy or download the result.'],
    limits: [textLimit, "Sorting follows your browser's language rules, so accented letters sort with their base letter."],
    related: ['data-analysis', 'writing'],
    relatedLine: 'AI data tools can group, count and label the lines too.',
    icon: ICON.sort,
  },
  {
    slug: 'text-diff',
    group: 'text',
    name: 'Text diff',
    heading: 'Compare two texts',
    title: 'Text diff: compare two texts and see the changes, free',
    description: 'Compare two versions of a text line by line or word by word, and see what was added or removed. Free, and nothing is uploaded.',
    intro: 'Compare two versions of a text. Added parts are green and removed parts are red, line by line or word by word.',
    steps: ['Paste or open the first text.', 'Paste or open the second.', 'Compare and read the changes.'],
    limits: [`Up to ${LIMITS.text.maxChars.toLocaleString('en')} characters each.`, `Very different texts (over ${MAX_EDITS.toLocaleString('en')} changes) are not compared; compare smaller parts.`],
    related: ['writing', 'code-assistant'],
    relatedLine: 'AI writing tools can explain what changed between two drafts.',
    icon: ICON.textDiff,
  },
  {
    slug: 'find-and-replace',
    group: 'text',
    name: 'Find and replace',
    heading: 'Find and replace text',
    title: 'Find and replace text, with regex, free',
    description: 'Find and replace in any text: plain words, whole words, or a regular expression with groups. Free, and your text stays in your browser.',
    intro: 'Find and replace in any text, with plain words or a regular expression.',
    steps: ['Paste your text.', 'Type what to find and what to put instead.', 'Replace all, then copy or download.'],
    limits: [textLimit, `A search of up to ${MAX_PATTERN.toLocaleString('en')} characters.`, 'A regular expression that runs longer than 3 seconds is stopped, so the page never freezes.'],
    related: ['writing', 'code-assistant'],
    relatedLine: 'AI coding assistants can write the regular expression for you.',
    icon: ICON.replace,
  },
  {
    slug: 'markdown-to-html',
    group: 'text',
    name: 'Markdown to HTML',
    heading: 'Convert Markdown to HTML',
    title: 'Markdown to HTML converter with preview, free',
    description: 'Convert Markdown to clean HTML with a live preview: headings, lists, tables, task lists and code. Raw HTML and unsafe links are never run. Free, and nothing is uploaded.',
    intro: 'Convert Markdown to clean HTML and preview it. Tables, task lists and code blocks work.',
    steps: ['Paste Markdown or open a .md file.', 'Convert.', 'Check the preview, then copy or download the HTML.'],
    limits: [
      `Up to ${MARKDOWN_MAX_CHARS.toLocaleString('en')} characters.`,
      'Raw HTML in the Markdown is shown as text. Only web, email and #anchor links are kept.',
      'The preview shows images as their description; the HTML keeps them.',
    ],
    related: ['writing', 'code-assistant'],
    relatedLine: 'AI writing tools can draft the Markdown, and AI coding assistants can style the page.',
    icon: ICON.markdown,
  },
  {
    slug: 'base64-encode-decode',
    group: 'developer',
    name: 'Base64 encode and decode',
    heading: 'Base64 encode and decode',
    title: 'Base64 encoder and decoder, free',
    description: 'Encode text to Base64 or decode Base64 to text, with UTF-8 and URL-safe Base64. Free, and nothing leaves your browser.',
    intro: 'Encode text to Base64, or decode Base64 back to text. Emoji and accents work.',
    steps: ['Pick encode or decode.', 'Paste the text.', 'Copy or download the result.'],
    limits: [devLimit, 'Text is read as UTF-8. For an image, use Image to Base64.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can write the encoding step into your code.',
    icon: ICON.b64,
  },
  {
    slug: 'url-encode-decode',
    group: 'developer',
    name: 'URL encode and decode',
    heading: 'URL encode and decode',
    title: 'URL encoder and decoder (percent-encoding), free',
    description: 'Percent-encode text for a URL or decode %20-style URLs back to text. One value or a whole address. Free, and nothing leaves your browser.',
    intro: 'Percent-encode text for a URL, or decode an encoded URL back to text.',
    steps: ['Pick encode or decode.', 'Paste the text or URL.', 'Copy the result.'],
    limits: [devLimit],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can build and parse URLs in your code.',
    icon: ICON.link,
  },
  {
    slug: 'uuid-generator',
    group: 'developer',
    name: 'UUID generator',
    heading: 'Generate UUIDs',
    title: 'UUID generator: v4 and v7, free',
    description: "Make random UUIDs (version 4) or time-ordered UUIDs (version 7), up to 1,000 at a time. Made with your browser's secure random numbers.",
    intro: "Make version 4 or version 7 UUIDs with your browser's secure random numbers.",
    steps: ['Choose how many and the version.', 'Make them.', 'Copy or download the list.'],
    limits: [`Up to ${LIMITS.dev.maxUuids.toLocaleString('en')} at a time.`, 'Version 7 begins with the current time, so the IDs sort in the order they were made.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can add ID generation to your app.',
    icon: ICON.uuid,
  },
  {
    slug: 'hash-generator',
    group: 'developer',
    name: 'Hash generator',
    heading: 'Make a SHA-256 hash',
    title: 'Hash generator: SHA-256, SHA-512 and SHA-1 for text and files, free',
    description: 'Make SHA-256, SHA-384, SHA-512 or SHA-1 hashes of text or a file, to check a download. Your file is never uploaded.',
    intro: 'Make SHA-256 and other hashes of text or of a file, for example to check a download.',
    steps: ['Paste text, or pick a file.', 'Choose the hashes.', 'Compare or copy the result.'],
    limits: [devLimit, `Files up to ${formatBytes(LIMITS.dev.maxHashBytes)}.`, 'MD5 is not offered: browsers do not provide it, and it is no longer safe.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can add checksums to your build or upload code.',
    icon: ICON.hash,
  },
  {
    slug: 'jwt-decoder',
    group: 'developer',
    name: 'JWT decoder',
    heading: 'Decode a JWT',
    title: 'JWT decoder: read the header and payload, free',
    description: 'Read the header and payload of a JSON Web Token, with its times in plain dates. It does not verify the signature. Nothing leaves your browser.',
    intro: 'Read what a JSON Web Token says: its header, payload and times. The signature is not checked.',
    steps: ['Paste the token.', 'Decode it.', 'Read the header, payload and dates.'],
    limits: [devLimit, 'Decoding is not verifying: anyone can make a token that says anything. Your server must check the signature.', 'Encrypted tokens (JWE) cannot be read without their key.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can write the code that verifies tokens on your server.',
    icon: ICON.key,
  },
  {
    slug: 'timestamp-converter',
    group: 'developer',
    name: 'Unix timestamp converter',
    heading: 'Convert a Unix timestamp',
    title: 'Unix timestamp converter: epoch to date and back, free',
    description: 'Turn a Unix timestamp (seconds or milliseconds) into a date in UTC and your own time zone, or a date into a timestamp. Free.',
    intro: 'Turn a Unix timestamp into a date, or a date into a timestamp.',
    steps: ['Type a timestamp or a date, or press Now.', 'Convert.', 'Read it in UTC and in your time.'],
    limits: ['Numbers with 13 or more digits are read as milliseconds; shorter ones as seconds.', 'A date without a time zone is read as UTC.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can handle dates and time zones in your code.',
    icon: ICON.clock,
  },
  {
    slug: 'regex-tester',
    group: 'developer',
    name: 'Regex tester',
    heading: 'Test a regular expression',
    title: 'Regex tester: see every match and group, free',
    description: 'Test a JavaScript regular expression and see every match and capture group. Slow patterns are stopped after 3 seconds. Free, and nothing is uploaded.',
    intro: 'Test a JavaScript regular expression and see every match and group.',
    steps: ['Type the pattern and pick flags.', 'Paste the test text.', 'Read the matches and groups.'],
    limits: [textLimit, `The first ${MAX_MATCHES.toLocaleString('en')} matches are listed.`, 'A pattern that runs longer than 3 seconds is stopped, so the page never freezes.'],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can write and explain regular expressions for you.',
    icon: ICON.regex,
  },
  {
    slug: 'json-formatter',
    group: 'data',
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
  {
    slug: 'csv-to-json',
    group: 'data',
    name: 'CSV to JSON',
    heading: 'Convert CSV to JSON',
    title: 'CSV to JSON converter, free',
    description: 'Turn a CSV or spreadsheet export into JSON. Finds the separator, keeps quoted cells whole and can turn plain numbers into numbers. Free, and nothing is uploaded.',
    intro: 'Turn CSV into JSON. The separator is found for you, and quoted cells stay whole.',
    steps: ['Paste CSV or open a file.', 'Say whether the first row names the columns.', 'Convert, then copy or download the JSON.'],
    limits: [...dataLimits, 'Cells stay text unless you ask for numbers. Long numbers such as phone or card numbers always stay text.'],
    related: ['data-analysis', 'code-assistant'],
    relatedLine: 'AI data tools can clean, join and chart the data, or explain what it shows.',
    icon: ICON.csvJson,
  },
  {
    slug: 'json-to-csv',
    group: 'data',
    name: 'JSON to CSV',
    heading: 'Convert JSON to CSV',
    title: 'JSON to CSV converter, free',
    description: 'Turn a JSON list into a CSV that opens in Excel or Google Sheets. Cells that start like a formula are made safe. Free, and nothing is uploaded.',
    intro: 'Turn a JSON list of objects into CSV for a spreadsheet. Nested values are kept as JSON text.',
    steps: ['Paste JSON or open a file.', 'Pick the separator.', 'Convert, then copy or download the CSV.'],
    limits: [...dataLimits, 'Text that starts with = + - or @ gets a \' in front, so a spreadsheet shows it and never runs it as a formula. You can turn this off.'],
    related: ['data-analysis', 'code-assistant'],
    relatedLine: 'AI data tools can sort, sum and chart the data, or explain what it shows.',
    icon: ICON.jsonCsv,
  },
  {
    slug: 'csv-cleaner',
    group: 'data',
    name: 'CSV cleaner',
    heading: 'Clean a CSV file',
    title: 'CSV cleaner: remove duplicates and empty rows, free',
    description: 'Remove repeated and empty rows and stray spaces from a CSV file. The header row is kept. Free, and your data stays in your browser.',
    intro: 'Remove repeated rows, empty rows and stray spaces. The header row stays first.',
    steps: ['Paste CSV or open a file.', 'Choose what to remove.', 'Clean, then copy or download the result.'],
    limits: dataLimits,
    related: ['data-analysis', 'code-assistant'],
    relatedLine: 'AI data tools can also fix spelling, split columns and find odd values.',
    icon: ICON.cleanCsv,
  },
  {
    slug: 'json-validator',
    group: 'data',
    name: 'JSON validator',
    heading: 'Validate JSON and list every path',
    title: 'JSON validator with paths, free',
    description: 'Check JSON and see the line, column and path of any mistake, or list every path and value type in it. Free, and nothing is uploaded.',
    intro: 'Check JSON, see exactly where a mistake is, and list every path such as $.users[0].name.',
    steps: ['Paste JSON or open a file.', 'Check it.', 'Read the mistake, or search the list of paths.'],
    limits: [`Up to ${LIMITS.data.maxChars.toLocaleString('en')} characters and ${LIMITS.json.maxDepth} levels deep.`, `The first ${MAX_PATHS.toLocaleString('en')} paths are listed.`],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can write code that reads these paths, or a schema that checks them.',
    icon: ICON.tree,
  },
  {
    slug: 'json-diff',
    group: 'data',
    name: 'JSON diff',
    heading: 'Compare two JSON files',
    title: 'JSON diff: compare two JSON documents, free',
    description: 'See what was added, removed or changed between two JSON documents, path by path. Key order is ignored. Free, and nothing is uploaded.',
    intro: 'Compare two JSON documents. Each difference shows its path and both values; key order is ignored.',
    steps: ['Paste or open the first JSON.', 'Paste or open the second.', 'Compare and read the list.'],
    limits: [`Up to ${LIMITS.data.maxChars.toLocaleString('en')} characters each.`, `The first ${MAX_DIFFERENCES.toLocaleString('en')} differences are listed. 1 and 1.0 count as the same.`],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can explain a change or write a migration for it.',
    icon: ICON.diff,
  },
  {
    slug: 'yaml-to-json',
    group: 'data',
    name: 'YAML to JSON',
    heading: 'Convert YAML to JSON and back',
    title: 'YAML to JSON converter (and JSON to YAML), free',
    description: 'Convert YAML config files to JSON, or JSON to YAML. Errors show the line and column. Free, and your files stay in your browser.',
    intro: 'Convert YAML to JSON, or JSON to YAML. Only plain data is read: custom tags never run as code.',
    steps: ['Pick the direction.', 'Paste text or open a file.', 'Convert, then copy or download.'],
    limits: [
      `Up to ${LIMITS.data.maxChars.toLocaleString('en')} characters, one YAML document at a time.`,
      'Comments are dropped. Very long numbers may round, so quote them in the YAML to keep them exact.',
    ],
    related: ['code-assistant', 'developer-api'],
    relatedLine: 'AI coding assistants can explain a config file or write one for you.',
    icon: ICON.yaml,
  },
];

export const toolboxPageBySlug = new Map(TOOLBOX_PAGES.map((p) => [p.slug, p]));

/** A group gets its own page, /toolbox/<group>/, once it has this many tools (U19). */
export const HUB_MIN = 4;
export interface ToolboxHub {
  group: ToolboxGroup;
  heading: string;
  title: string;
  description: string;
  intro: string;
  /** The capability whose AI tools go further than the browser tools. */
  related: string;
}
const HUB_TEXT: Record<ToolboxGroup, Omit<ToolboxHub, 'group'>> = {
  pdf: {
    heading: 'Free PDF tools',
    title: 'Free PDF tools: merge, split, rotate, number and more',
    description: 'Merge, split, rotate, number, watermark and clean PDFs, or turn images into one. Free, no sign-in, no watermark. Your files never leave your device.',
    intro: 'Merge, split, rotate, number and clean PDFs, or turn images into one. Every tool runs in your browser.',
    related: 'pdf-documents',
  },
  image: {
    heading: 'Free image tools',
    title: 'Free image tools: compress, convert, crop, favicon and more',
    description: 'Compress, resize, convert, crop and rotate images, remove photo location data and make favicons. Free, no sign-in. Your files never leave your device.',
    intro: 'Compress, convert, crop and turn images, remove hidden photo data and make favicons. Every tool runs in your browser.',
    related: 'photo-editing',
  },
  data: {
    heading: 'Free data tools: CSV, JSON and YAML',
    title: 'Free CSV, JSON and YAML tools: convert, clean, validate, compare',
    description: 'Convert CSV to JSON and back, clean CSV files, validate and compare JSON, and turn YAML into JSON. Free, no sign-in. Your data never leaves your device.',
    intro: 'Convert, clean, check and compare CSV, JSON and YAML. Every tool runs in your browser.',
    related: 'data-analysis',
  },
  developer: {
    heading: 'Free developer tools',
    title: 'Free developer tools: Base64, URL encode, UUID, hash, JWT, regex',
    description: 'Base64 and URL encoding, UUIDs, SHA-256 hashes, a JWT decoder, Unix time and a regex tester. Free, no sign-in. Nothing leaves your browser.',
    intro: 'Encode, decode, hash, make IDs, read tokens and test patterns. Every tool runs in your browser.',
    related: 'code-assistant',
  },
  text: {
    heading: 'Free text tools',
    title: 'Free text tools: case converter, text diff, sort, find and replace',
    description: 'Change case, remove duplicate lines, sort, compare, find and replace, convert Markdown, count words and make QR codes. Free, no sign-in. Your text never leaves your device.',
    intro: 'Change case, sort, compare, find and replace, convert Markdown and more. Every tool runs in your browser.',
    related: 'writing',
  },
};
export const TOOLBOX_HUBS: ToolboxHub[] = (Object.keys(GROUP_LABEL) as ToolboxGroup[])
  .filter((g) => TOOLBOX_PAGES.filter((p) => p.group === g).length >= HUB_MIN)
  .map((g) => ({ group: g, ...HUB_TEXT[g] }));
export const hubFor = (g: ToolboxGroup) => TOOLBOX_HUBS.find((h) => h.group === g);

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
