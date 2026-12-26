// Tests for D15: the browser toolbox logic in src/lib/toolbox/ (PDF, image, QR, text count, JSON).
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:toolbox`.
// Fixtures are made here, synthetic; no real documents or photos.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';
import jsQR from 'jsqr';
import { PDFArray, PDFDict, PDFDocument, PDFName, PDFRawStream, PDFString } from 'pdf-lib';
import { isToolboxError } from '../src/lib/toolbox/errors.ts';
import { canvasTransform, compressImage, clampQuality, cropBox, editImage, fitWithin, checkPixels, ICON_SIZES, makeIcons } from '../src/lib/toolbox/image.ts';
import { BASE64_MAX_BYTES, packIco, stripImageMetadata, toDataUri, webManifest } from '../src/lib/toolbox/imageFiles.ts';
import { checkJson, formatJson, minifyJson } from '../src/lib/toolbox/json.ts';
import { cleanCsv, csvToJson, detectDelimiter, headerNames, jsonDiff, jsonPaths, jsonToCsv, parseCsv } from '../src/lib/toolbox/data.ts';
import { jsonToYaml, yamlToJson } from '../src/lib/toolbox/yaml.ts';
import { checkFiles, formatBytes, LIMITS } from '../src/lib/toolbox/limits.ts';
import {
  addPageNumbers,
  addWatermark,
  compressPdf,
  fitSide,
  deletePages,
  everyNPages,
  extractPages,
  imagesToPdf,
  jpegOrientation,
  mergePdfs,
  orientMatrix,
  pageCount,
  pageLabel,
  parsePageRanges,
  placeOnPage,
  removeMetadata,
  reorderPages,
  rotatePages,
  splitPdf,
} from '../src/lib/toolbox/pdf.ts';
import { makeQr, qrPixels, qrSvg } from '../src/lib/toolbox/qr.ts';
import { addBusinessDays, ageOn, allZones, between, convertUnits, currentZone, dayNumber, UNIT_KINDS, isoDay, longDay, momentIn, parseDay, percent, readNumber, readZones, shiftDay, showNumber, spanText, zoneOffset } from '../src/lib/toolbox/everyday.ts';
import { sniff } from '../src/lib/toolbox/sniff.ts';
import { checkVideo, clock, parseTime, planGif, scaledSize, trimRange } from '../src/lib/toolbox/video.ts';
import { AUDIO_FORMATS, checkAudio, checkAudioDuration, checkMerge, checkPageCount, clampVolume, mergeSize, pageFileName, pageRenderSize, pickRecorderType, soundStarts } from '../src/lib/toolbox/media.ts';
import { crc32 as zipCrc32, makeZip } from '../src/lib/toolbox/zip.ts';
import { countText } from '../src/lib/toolbox/text.ts';
import { convertCase, dedupeLines, findReplace, searchPattern, sortLines, testRegex } from '../src/lib/toolbox/textTools.ts';
import { cleanAiText, estimateTokens } from '../src/lib/toolbox/aiText.ts';
import { base64ToBytes, decodeBase64, decodeJwt, decodeUrl, encodeBase64, encodeUrl, hashBytes, hashText, makeUuids, readTime, relativeTime } from '../src/lib/toolbox/dev.ts';
import { diffAsText, textDiff } from '../src/lib/toolbox/textDiff.ts';
import { matchBrowserTools } from '../src/lib/browserTools.ts';
import { decodeEntities, markdownToHtml, safeHref } from '../src/lib/toolbox/markdown.ts';
import { formatXml } from '../src/lib/toolbox/xml.ts';
import { configToJson, guessConfigFormat } from '../src/lib/toolbox/config.ts';
import { convertBase, groupDigits, BASE_MAX_CHARS } from '../src/lib/toolbox/dev.ts';
import { describeCron, nextCronRuns, parseCron } from '../src/lib/toolbox/cron.ts';
import { formatSql } from '../src/lib/toolbox/sql.ts';
import { guessLanguage } from '../src/lib/toolbox/code.ts';
import { beautifyCode } from '../src/lib/toolbox/codeFormat.ts';
import { minifyCode } from '../src/lib/toolbox/codeMinify.ts';
import { htmlToMarkdown } from '../src/lib/toolbox/htmlMarkdown.ts';
import {
  AMBIGUOUS,
  contrast,
  listItems,
  makeLorem,
  makePassword,
  makePasswords,
  paletteOf,
  parseColor,
  passwordStrength,
  PASSWORD_SETS,
  pickFromList,
  pixelAt,
  randomBelow,
  randomIntegers,
  readableOn,
  readQrPayload,
  rgbToHsl,
  shuffle,
  slugify,
  slugifyLines,
  toHex,
  toHslString,
  toRgbString,
} from '../src/lib/toolbox/utility.ts';

// --- Network guard: every browser way to send data out counts as a failure. ---
let outbound = 0;
const deny = (what) => () => {
  outbound++;
  throw new Error(`toolbox tried to use ${what}`);
};
globalThis.fetch = deny('fetch');
globalThis.XMLHttpRequest = deny('XMLHttpRequest');
globalThis.WebSocket = deny('WebSocket');
globalThis.EventSource = deny('EventSource');
globalThis.importScripts = deny('importScripts');
Object.defineProperty(globalThis, 'navigator', { value: { sendBeacon: deny('sendBeacon') }, configurable: true });

let passed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const rejects = async (promise, code) => {
  try {
    await promise;
  } catch (e) {
    assert.ok(isToolboxError(e), `expected a ToolboxError, got ${e}`);
    assert.equal(e.code, code, e.message);
    return e;
  }
  assert.fail(`expected error "${code}"`);
};
const throwsCode = (fn, code) => {
  try {
    fn();
  } catch (e) {
    assert.ok(isToolboxError(e), `expected a ToolboxError, got ${e}`);
    assert.equal(e.code, code, e.message);
    return e;
  }
  assert.fail(`expected error "${code}"`);
};

// A PDF whose page widths spell its identity: doc 1 has pages 101, 102, …; doc 2 has 201, 202, ….
const makePdf = async (doc, pages) => {
  const pdf = await PDFDocument.create();
  for (let p = 1; p <= pages; p++) pdf.addPage([doc * 100 + p, 300]);
  return { name: `doc${doc}.pdf`, bytes: await pdf.save() };
};
const widths = async (bytes) => (await PDFDocument.load(bytes)).getPages().map((p) => Math.round(p.getWidth()));
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
// A real PDF with an /Encrypt entry in its trailer, which is how readers spot a password.
const encryptedPdf = async () => {
  const pdf = await PDFDocument.create();
  pdf.addPage([100, 100]);
  const ctx = pdf.context;
  ctx.trailerInfo.Encrypt = ctx.register(ctx.obj({ Filter: 'Standard', V: 1, R: 2, P: -4 }));
  return { name: 'locked.pdf', bytes: await pdf.save({ useObjectStreams: false }) };
};

// --- File types and limits ---
test('sniff reads content, not names', () => {
  assert.equal(sniff(PNG), 'png');
  assert.equal(sniff(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), 'jpeg');
  assert.equal(sniff(new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ')), 'webp');
  assert.equal(sniff(new TextEncoder().encode('GIF89a')), 'gif');
  assert.equal(sniff(new TextEncoder().encode('junk\n%PDF-1.4')), 'pdf');
  assert.equal(sniff(new TextEncoder().encode('hello')), 'unknown');
  assert.equal(sniff(new Uint8Array()), 'unknown');
});
test('caps: empty, too many, too large per file and in total', () => {
  throwsCode(() => checkFiles([], 'pdf'), 'empty');
  throwsCode(() => checkFiles([{ name: 'a.pdf', size: 10 }], 'pdf', 2), 'too-few');
  throwsCode(() => checkFiles([{ name: 'a.pdf', size: 0 }], 'pdf'), 'empty');
  throwsCode(() => checkFiles(Array.from({ length: 21 }, (_, i) => ({ name: `${i}.pdf`, size: 10 })), 'pdf'), 'too-many');
  const big = throwsCode(() => checkFiles([{ name: 'big.pdf', size: LIMITS.pdf.maxFileBytes + 1 }], 'pdf'), 'too-large');
  assert.match(big.message, /"big\.pdf" is just over 50 MB\. The limit is 50 MB per file\./);
  throwsCode(() => checkFiles(Array.from({ length: 5 }, (_, i) => ({ name: `${i}.pdf`, size: 45 * 1024 * 1024 })), 'pdf'), 'too-large');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2 KB');
});

// --- PDF ---
test('merge keeps file order and page order', async () => {
  const out = await mergePdfs([await makePdf(2, 2), await makePdf(1, 3)]);
  assert.deepEqual(await widths(out), [201, 202, 101, 102, 103]);
  assert.equal(sniff(out), 'pdf');
});
test('merge needs two files and rejects a PNG named .pdf', async () => {
  await rejects(mergePdfs([await makePdf(1, 1)]), 'too-few');
  const e = await rejects(mergePdfs([await makePdf(1, 1), { name: 'photo.pdf', bytes: PNG }]), 'wrong-type');
  assert.equal(e.message, '"photo.pdf" is a PNG image, not a PDF.');
});
test('encrypted and damaged PDFs get plain messages', async () => {
  const e = await rejects(pageCount(await encryptedPdf()), 'encrypted');
  assert.match(e.message, /password-protected/);
  await rejects(pageCount({ name: 'broken.pdf', bytes: new TextEncoder().encode('%PDF-1.7\nthis is not a pdf body') }), 'unreadable');
  const half = (await makePdf(1, 3)).bytes;
  await rejects(pageCount({ name: 'cut.pdf', bytes: half.subarray(0, 200) }), 'unreadable');
  const bare = '%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n';
  await rejects(pageCount({ name: 'odd.pdf', bytes: new TextEncoder().encode(bare) }), 'unreadable');
});
test('page ranges read like people write them', () => {
  assert.deepEqual(parsePageRanges('1-3, 5', 10), [[0, 1, 2], [4]]);
  assert.deepEqual(parsePageRanges(' 8- ', 10), [[7, 8, 9]]);
  assert.deepEqual(parsePageRanges('-2', 10), [[0, 1]]);
  assert.deepEqual(parsePageRanges('4,4', 10), [[3], [3]]);
  for (const bad of ['', 'abc', '0', '3-1', '11', '2-12', '1--2', '-']) throwsCode(() => parsePageRanges(bad, 10), 'bad-range');
  assert.match(throwsCode(() => parsePageRanges('3-1', 10), 'bad-range').message, /Write it as 1-3/);
  assert.deepEqual(everyNPages(10, 4), [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9]]);
  throwsCode(() => everyNPages(10, 0), 'bad-range');
});
test('extract, split and reorder', async () => {
  const doc = await makePdf(1, 5);
  assert.deepEqual(await widths(await extractPages(doc, [4, 0])), [105, 101]);
  const parts = await splitPdf(doc, parsePageRanges('1-2, 3-5', 5));
  assert.equal(parts.length, 2);
  assert.deepEqual(await widths(parts[0]), [101, 102]);
  assert.deepEqual(await widths(parts[1]), [103, 104, 105]);
  assert.deepEqual(await widths(await reorderPages(doc, [4, 3, 2, 1, 0])), [105, 104, 103, 102, 101]);
  await rejects(reorderPages(doc, [0, 1, 2, 3]), 'bad-range');
  await rejects(reorderPages(doc, [0, 0, 1, 2, 3]), 'bad-range');
  await rejects(extractPages(doc, [5]), 'bad-range');
  await rejects(extractPages(doc, []), 'bad-range');
});
test('output carries no producer or creator tag', async () => {
  const out = await mergePdfs([await makePdf(1, 1), await makePdf(2, 1)]);
  const doc = await PDFDocument.load(out, { updateMetadata: false });
  assert.equal(doc.getProducer(), undefined);
  assert.equal(doc.getCreator(), undefined);
});

// --- PDF editing (D22 batch 1) ---
// The text a page draws: pdf-lib writes each string as <hex> Tj in a (usually compressed) content stream.
const pageTexts = async (bytes) => {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((page) => {
    const contents = page.node.Contents();
    const refs = contents instanceof PDFArray ? contents.asArray() : [contents];
    const texts = [];
    for (const r of refs) {
      const stream = doc.context.lookup(r);
      if (!(stream instanceof PDFRawStream)) continue;
      const raw = stream.dict.has(PDFName.of('Filter')) ? inflateSync(stream.contents) : stream.contents;
      for (const m of Buffer.from(raw).toString('latin1').matchAll(/<([0-9A-Fa-f]*)> Tj/g)) texts.push(Buffer.from(m[1], 'hex').toString('latin1'));
    }
    return texts;
  });
};
const rotations = async (bytes) => (await PDFDocument.load(bytes)).getPages().map((p) => p.getRotation().angle);

test('rotate turns the chosen pages clockwise, on top of their own turn', async () => {
  const doc = await makePdf(1, 3);
  assert.deepEqual(await rotations(await rotatePages(doc, 90)), [90, 90, 90]);
  const once = { name: 'r.pdf', bytes: await rotatePages(doc, 270, [1]) };
  assert.deepEqual(await rotations(once.bytes), [0, 270, 0]);
  assert.deepEqual(await rotations(await rotatePages(once, 180, [1, 1, 2])), [0, 90, 180]);
  assert.deepEqual(await widths(await rotatePages(doc, 90)), [101, 102, 103]);
  await rejects(rotatePages(doc, 45), 'bad-range');
  await rejects(rotatePages(doc, 90, [3]), 'bad-range');
});
test('delete keeps the other pages in order and never deletes them all', async () => {
  const doc = await makePdf(1, 5);
  assert.deepEqual(await widths(await deletePages(doc, [1, 3, 3])), [101, 103, 105]);
  const e = await rejects(deletePages(doc, [0, 1, 2, 3, 4]), 'bad-range');
  assert.match(e.message, /Keep at least one/);
  await rejects(deletePages(doc, []), 'bad-range');
  await rejects(deletePages(doc, [5]), 'bad-range');
});
test('a point on the page as people see it, for every page turn', () => {
  const box = { x: 10, y: 20, width: 100, height: 200 };
  assert.deepEqual(placeOnPage(box, 0, 5, 7), { x: 15, y: 27, angle: 0 });
  // Turned 90° clockwise the page shows 200 wide and 100 high; its bottom left is the box's bottom right.
  assert.deepEqual(placeOnPage(box, 90, 0, 0), { x: 110, y: 20, angle: 90 });
  assert.deepEqual(placeOnPage(box, 90, 200, 100), { x: 10, y: 220, angle: 90 });
  assert.deepEqual(placeOnPage(box, 180, 0, 0), { x: 110, y: 220, angle: 180 });
  assert.deepEqual(placeOnPage(box, 270, 0, 0), { x: 10, y: 220, angle: 270 });
  assert.deepEqual(placeOnPage(box, -90, 200, 0), { x: 10, y: 20, angle: 270 });
});
test('page numbers: formats, start, cover page and limits', async () => {
  assert.equal(pageLabel('n', 3, 12), '3');
  assert.equal(pageLabel('page-n', 3, 12), 'Page 3');
  assert.equal(pageLabel('n-of-total', 3, 12), '3 of 12');
  assert.equal(pageLabel('page-n-of-total', 3, 12), 'Page 3 of 12');
  const doc = await makePdf(1, 3);
  assert.deepEqual(await pageTexts(await addPageNumbers(doc, { format: 'page-n-of-total' })), [['Page 1 of 3'], ['Page 2 of 3'], ['Page 3 of 3']]);
  assert.deepEqual(await pageTexts(await addPageNumbers(doc, { skipFirst: true, start: 5, position: 'top-right' })), [[], ['5'], ['6']]);
  const turned = { name: 't.pdf', bytes: await rotatePages(doc, 90) };
  assert.deepEqual(await pageTexts(await addPageNumbers(turned)), [['1'], ['2'], ['3']]);
  await rejects(addPageNumbers(doc, { start: 1.5 }), 'bad-range');
  await rejects(addPageNumbers(await makePdf(1, 1), { skipFirst: true }), 'bad-range');
  assert.deepEqual(await widths(await addPageNumbers(doc)), [101, 102, 103]);
});
test('watermark: on every page, faint, one line of Western text', async () => {
  const doc = await makePdf(1, 2);
  const out = await addWatermark(doc, '  DRAFT  ', { opacity: 0.3 });
  assert.deepEqual(await pageTexts(out), [['DRAFT'], ['DRAFT']]);
  const page = (await PDFDocument.load(out)).getPages()[0];
  const gs = page.node.Resources().lookup(PDFName.of('ExtGState'), PDFDict);
  const states = gs.keys().map((k) => gs.lookup(k, PDFDict));
  assert.ok(states.some((d) => d.get(PDFName.of('ca'))?.asNumber() === 0.3), 'text is drawn see-through');
  assert.deepEqual(await pageTexts(await addWatermark(doc, 'Café confidentiel', { layout: 'straight' })), [['Caf\u00e9 confidentiel'], ['Caf\u00e9 confidentiel']]);
  await rejects(addWatermark(doc, '   '), 'empty');
  await rejects(addWatermark(doc, 'x'.repeat(51)), 'too-long');
  await rejects(addWatermark(doc, 'two\nlines'), 'unsupported');
  const e = await rejects(addWatermark(doc, '機密'), 'unsupported');
  assert.match(e.message, /"機" cannot be used/);
});

// Tiny but real images: a PNG pdf-lib can decode, and a JPEG header with an optional EXIF orientation.
const crc32 = (buf) => {
  let c = ~0;
  for (const b of buf) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
};
const pngChunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, 'latin1'), data]);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
const makePng = (w, h, name = 'pic.png') => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  const rows = Buffer.concat(Array.from({ length: h }, () => Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 200)])));
  const bytes = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), pngChunk('IHDR', ihdr), pngChunk('IDAT', deflateSync(rows)), pngChunk('IEND', Buffer.alloc(0))]);
  return { name, bytes: new Uint8Array(bytes) };
};
const exifApp1 = (orientation, little = false) => {
  const tiff = Buffer.alloc(8 + 2 + 12 + 4);
  if (little) {
    tiff.write('II', 0, 'latin1');
    tiff.writeUInt16LE(42, 2);
    tiff.writeUInt32LE(8, 4);
    tiff.writeUInt16LE(1, 8);
    tiff.writeUInt16LE(0x0112, 10);
    tiff.writeUInt16LE(3, 12);
    tiff.writeUInt32LE(1, 14);
    tiff.writeUInt16LE(orientation, 18);
  } else {
    tiff.write('MM', 0, 'latin1');
    tiff.writeUInt16BE(42, 2);
    tiff.writeUInt32BE(8, 4);
    tiff.writeUInt16BE(1, 8);
    tiff.writeUInt16BE(0x0112, 10);
    tiff.writeUInt16BE(3, 12);
    tiff.writeUInt32BE(1, 14);
    tiff.writeUInt16BE(orientation, 18);
  }
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), tiff]);
  const head = Buffer.from([0xff, 0xe1, 0, 0]);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([head, body]);
};
const makeJpeg = (w, h, { orientation, little, name = 'photo.jpg' } = {}) => {
  const sof = Buffer.from([0xff, 0xc0, 0, 17, 8, h >> 8, h & 255, w >> 8, w & 255, 3, 1, 0x22, 0, 2, 0x11, 1, 3, 0x11, 1]);
  const parts = [Buffer.from([0xff, 0xd8]), Buffer.from([0xff, 0xe0, 0, 4, 0, 0])];
  if (orientation) parts.push(exifApp1(orientation, little));
  parts.push(sof, Buffer.from([0xff, 0xd9]));
  return { name, bytes: new Uint8Array(Buffer.concat(parts)) };
};
const pageSizes = async (bytes) => (await PDFDocument.load(bytes)).getPages().map((p) => [Math.round(p.getWidth()), Math.round(p.getHeight())]);
const apply = ([a, b, c, d, e, f], u, v) => [a * u + c * v + e, b * u + d * v + f];


// --- PDF compress (D24) ---
const bigJpeg = (w, h, pad = 60000) => {
  const base = makeJpeg(w, h).bytes;
  const com = Buffer.alloc(4 + Math.min(pad, 65000));
  com.writeUInt16BE(0xfffe, 0);
  com.writeUInt16BE(com.length - 2, 2);
  return { name: 'big.jpg', bytes: new Uint8Array(Buffer.concat([Buffer.from(base.subarray(0, 2)), com, Buffer.from(base.subarray(2))])) };
};
const imagesIn = async (bytes) => {
  const doc = await PDFDocument.load(bytes);
  const out = [];
  for (const [, o] of doc.context.enumerateIndirectObjects()) if (o instanceof PDFRawStream && o.dict.get(PDFName.of('Subtype')) === PDFName.of('Image')) out.push([o.dict.get(PDFName.of('Width')).asNumber(), o.getContents().length]);
  return out;
};

test('fitSide caps the longest side and never enlarges', () => {
  assert.deepEqual(fitSide(4000, 2000, 1600), { width: 1600, height: 800 });
  assert.deepEqual(fitSide(800, 600, 1600), { width: 800, height: 600 });
});

test('compress PDF replaces a JPEG with a smaller copy and keeps the pages', async () => {
  const src = { name: 'scan.pdf', bytes: await imagesToPdf([bigJpeg(3000, 2000), bigJpeg(2000, 3000)]) };
  const small = makeJpeg(1600, 1067).bytes;
  const calls = [];
  const r = await compressPdf(src, 'medium', async (jpeg, opts) => { calls.push(opts); return { bytes: small, width: 1600, height: 1067 }; });
  assert.equal(r.images, 2);
  assert.equal(r.replaced, 2);
  assert.ok(!r.unchanged && r.after < r.before / 10, `${r.before} -> ${r.after}`);
  assert.deepEqual(calls[0], { maxSide: 1600, quality: 0.68 });
  assert.deepEqual(await pageSizes(r.bytes), await pageSizes(src.bytes));
  assert.deepEqual((await imagesIn(r.bytes)).map(([w, n]) => [w, n]), [[1600, small.length], [1600, small.length]]);
});

test('compress PDF keeps the original when nothing gets smaller', async () => {
  const src = { name: 'a.pdf', bytes: await imagesToPdf([makeJpeg(40, 20)]) };
  const r = await compressPdf(src, 'strong', async (jpeg) => ({ bytes: jpeg, width: 40, height: 20 }));
  assert.equal(r.replaced, 0);
  if (r.unchanged) assert.equal(r.bytes, src.bytes);
  const failing = await compressPdf(src, 'light', async () => { throw new Error('decode failed'); });
  assert.equal(failing.replaced, 0, 'an image the browser cannot decode is left as it is');
});

test('compress PDF refuses a file that is not a PDF', async () => {
  await assert.rejects(compressPdf(makeJpeg(4, 2), 'light', async () => null), (e) => isToolboxError(e) && e.code === 'wrong-type');
});


// --- Video (D24) ---
const ftyp = (brand) => new Uint8Array([0, 0, 0, 0x20, ...Buffer.from('ftyp'), ...Buffer.from(brand)]);
test('video files are recognised by their bytes, not their names', () => {
  assert.equal(sniff(ftyp('isom')), 'mp4');
  assert.equal(sniff(ftyp('qt  ')), 'mov');
  assert.equal(sniff(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1])), 'webm');
  assert.equal(checkVideo('a.mp4', 1000, ftyp('mp42')), 'mp4');
  assert.throws(() => checkVideo('a.mp4', 1000, new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])), (e) => e.code === 'wrong-type' && /is a PDF, not an MP4/.test(e.message));
  assert.throws(() => checkVideo('big.mp4', LIMITS.video.maxFileBytes + 1, ftyp('isom')), (e) => e.code === 'too-large');
  assert.throws(() => checkVideo('e.mp4', 0, ftyp('isom')), (e) => e.code === 'empty');
});

test('times read as people type them', () => {
  assert.equal(parseTime('65'), 65);
  assert.equal(parseTime('1:05'), 65);
  assert.equal(parseTime('1:02:03.5'), 3723.5);
  assert.equal(parseTime(' 0:07.25 '), 7.25);
  for (const bad of ['1:75', 'abc', '-3', '1::2', '']) assert.throws(() => parseTime(bad), (e) => e.code === 'bad-range', bad);
  assert.equal(clock(65.5), '1:05.5');
  assert.equal(clock(3725), '1:02:05');
});

test('a trim stays inside the video, and an empty end means the end', () => {
  assert.deepEqual(trimRange('0:10', '', 60), { start: 10, end: 60 });
  assert.deepEqual(trimRange('', '2:00', 60), { start: 0, end: 60 });
  assert.throws(() => trimRange('0:30', '0:10', 60), (e) => e.code === 'bad-range');
  assert.throws(() => trimRange('1:30', '', 60), (e) => e.code === 'bad-range');
});

test('compress keeps proportions, even sizes, and never enlarges', () => {
  assert.deepEqual(scaledSize(1920, 1080, 720), { width: 1280, height: 720 });
  assert.deepEqual(scaledSize(1080, 1920, 720), { width: 406, height: 720 });
  assert.deepEqual(scaledSize(641, 359, 720), { width: 642, height: 360 });
});

test('a GIF plan caps length, width and frame rate', () => {
  const p = planGif(2, 4, 1920, 1080, 10, 360);
  assert.deepEqual([p.width, p.height, p.fps, p.delay, p.times.length], [360, 203, 10, 100, 20]);
  assert.deepEqual(p.times.slice(0, 3), [2, 2.1, 2.2]);
  assert.equal(planGif(0, 1, 1920, 1080, 60, 2000).fps, LIMITS.video.gifMaxFps);
  assert.equal(planGif(0, 1, 1920, 1080, 10, 2000).width, LIMITS.video.gifMaxWidth);
  assert.throws(() => planGif(0, LIMITS.video.gifMaxSeconds + 1, 640, 360, 10, 360), (e) => e.code === 'too-long');
});

test('JPEG orientation is read from EXIF in either byte order', () => {
  assert.equal(jpegOrientation(makeJpeg(4, 2).bytes), 1);
  assert.equal(jpegOrientation(makeJpeg(4, 2, { orientation: 6 }).bytes), 6);
  assert.equal(jpegOrientation(makeJpeg(4, 2, { orientation: 8, little: true }).bytes), 8);
  assert.equal(jpegOrientation(makeJpeg(4, 2, { orientation: 42 }).bytes), 1);
  assert.equal(jpegOrientation(makePng(1, 1).bytes), 1);
  assert.equal(jpegOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0, 40, 0x45])), 1);
});
test('each orientation puts the top-left of the photo where people expect it', () => {
  // A box at (10, 20), 40 wide and 30 high. In PDF image space the photo's top left is (0, 1).
  const at = (o) => apply(orientMatrix(o, 10, 20, 40, 30), 0, 1);
  assert.deepEqual(at(1), [10, 50]); // top left
  assert.deepEqual(at(2), [50, 50]); // mirrored: top right
  assert.deepEqual(at(3), [50, 20]); // half turn: bottom right
  assert.deepEqual(at(4), [10, 20]); // flipped: bottom left
  assert.deepEqual(at(6), [50, 50]); // turned clockwise: top right
  assert.deepEqual(at(8), [10, 20]); // turned anticlockwise: bottom left
  assert.deepEqual(at(5), [10, 50]);
  assert.deepEqual(at(7), [50, 20]);
  // Every orientation fills the box exactly.
  for (let o = 1; o <= 8; o++) {
    const xs = [];
    const ys = [];
    for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const [x, y] = apply(orientMatrix(o, 10, 20, 40, 30), u, v);
      xs.push(x);
      ys.push(y);
    }
    assert.deepEqual([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], [10, 50, 20, 50], `orientation ${o}`);
  }
});
test('images to PDF: one page each, in order, upright, on the paper chosen', async () => {
  const wide = makeJpeg(400, 200);
  const tall = makePng(20, 40);
  const phone = makeJpeg(400, 300, { orientation: 6 });
  assert.deepEqual(await pageSizes(await imagesToPdf([wide, tall, phone])), [[842, 595], [595, 842], [595, 842]]);
  assert.deepEqual(await pageSizes(await imagesToPdf([tall], 'letter')), [[612, 792]]);
  assert.deepEqual(await pageSizes(await imagesToPdf([wide, phone], 'image')), [[400, 200], [300, 400]]);
  const out = await imagesToPdf([tall]);
  assert.equal(sniff(out), 'pdf');
  const e = await rejects(imagesToPdf([wide, { name: 'x.webp', bytes: new TextEncoder().encode('RIFF\0\0\0\0WEBPVP8 ') }]), 'wrong-type');
  assert.match(e.message, /Use JPEG or PNG/);
  await rejects(imagesToPdf([{ name: 'doc.png', bytes: (await makePdf(1, 1)).bytes }]), 'wrong-type');
  await rejects(imagesToPdf([{ name: 'bad.png', bytes: PNG }]), 'unreadable');
  await rejects(imagesToPdf([]), 'empty');
});
test('remove metadata clears information, XMP and old copies, and keeps bookmarks', async () => {
  const pdf = await PDFDocument.create();
  pdf.addPage([100, 100]);
  pdf.addPage([200, 100]);
  pdf.setTitle('Secret plan');
  pdf.setAuthor('Jane Example');
  pdf.setKeywords(['budget']);
  const ctx = pdf.context;
  const xmp = ctx.flateStream('<x:xmpmeta><dc:creator>Jane Example</dc:creator></x:xmpmeta>', { Type: 'Metadata', Subtype: 'XML' });
  pdf.catalog.set(PDFName.of('Metadata'), ctx.register(xmp));
  // A bookmark has a Title too, and must stay.
  const outlines = ctx.register(ctx.obj({ Type: 'Outlines', Count: 1 }));
  const item = ctx.register(ctx.obj({ Title: PDFString.of('Chapter 1'), Parent: outlines, Dest: [pdf.getPage(0).ref, 'Fit'] }));
  ctx.lookup(outlines, PDFDict).set(PDFName.of('First'), item);
  ctx.lookup(outlines, PDFDict).set(PDFName.of('Last'), item);
  pdf.catalog.set(PDFName.of('Outlines'), outlines);
  // An information dictionary an earlier save left behind, no longer linked.
  ctx.register(ctx.obj({ Author: PDFString.of('Old Author'), Producer: PDFString.of('Old app') }));
  const { bytes, removed } = await removeMetadata({ name: 'm.pdf', bytes: await pdf.save() });
  for (const k of ['Author', 'Title', 'Keywords', 'Producer', 'Creator', 'CreationDate', 'ModDate', 'XMP metadata']) assert.ok(removed.includes(k), `reports ${k}`);
  const out = await PDFDocument.load(bytes, { updateMetadata: false });
  assert.equal(out.getAuthor(), undefined);
  assert.equal(out.getTitle(), undefined);
  assert.equal(out.getProducer(), undefined);
  assert.equal(out.catalog.get(PDFName.of('Metadata')), undefined);
  assert.deepEqual(await widths(bytes), [100, 200]);
  const dicts = out.context.enumerateIndirectObjects().map(([, o]) => (o instanceof PDFRawStream ? o.dict : o)).filter((o) => o instanceof PDFDict);
  assert.ok(!dicts.some((d) => d.has(PDFName.of('Author')) || d.get(PDFName.of('Type')) === PDFName.of('Metadata')), 'no information left in any object');
  assert.ok(dicts.some((d) => d.lookup(PDFName.of('Title'))?.decodeText?.() === 'Chapter 1'), 'bookmark kept');
  const clean = await removeMetadata({ name: 'c.pdf', bytes });
  assert.deepEqual(clean.removed, []);
});

// --- Image (the browser parts are faked; U14 checks them in a real browser) ---
const fakeEnv = (w, h, { outType, outBytes = 100 } = {}) => {
  const calls = { closed: 0, encoded: null };
  return {
    calls,
    env: {
      decode: async () => ({ width: w, height: h, source: 'bitmap', close: () => calls.closed++ }),
      encode: async (src, size, type, quality, plan) => {
        calls.encoded = { src, size, type, quality, plan };
        calls.all = [...(calls.all ?? []), { size, plan }];
        return new Blob([new Uint8Array(outBytes)], { type: outType ?? type });
      },
    },
  };
};
const imageFile = (head, size = 5000, name = 'photo.jpg') => Object.assign(new Blob([head, new Uint8Array(size - head.length)]), { name });
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
test('fit within a box keeps shape and never enlarges', () => {
  assert.deepEqual(fitWithin(4000, 3000, 1600, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(fitWithin(800, 600, 1600, 1600), { width: 800, height: 600 });
  assert.deepEqual(fitWithin(3000, 4000, 1000), { width: 1000, height: 1333 });
  assert.deepEqual(fitWithin(10000, 1, 100, 100), { width: 100, height: 1 });
  assert.equal(clampQuality(undefined), 0.8);
  assert.equal(clampQuality(5), 1);
  assert.equal(clampQuality(0), 0.1);
  throwsCode(() => checkPixels(10000, 10000), 'too-large');
});
test('compress resizes, keeps the type and reports sizes', async () => {
  const { env, calls } = fakeEnv(4000, 3000);
  const r = await compressImage(imageFile(JPEG), { maxWidth: 2000, quality: 0.7 }, env);
  assert.deepEqual(calls.encoded.size, { width: 2000, height: 1500 });
  assert.equal(calls.encoded.type, 'image/jpeg');
  assert.equal(calls.encoded.quality, 0.7);
  assert.equal(r.outputBytes, 100);
  assert.equal(r.notSmaller, false);
  assert.equal(calls.closed, 1);
});
test('compress goes by content and refuses GIF and unknown files', async () => {
  const { env, calls } = fakeEnv(10, 10);
  await compressImage(imageFile(PNG, 5000, 'misnamed.jpg'), {}, env);
  assert.equal(calls.encoded.type, 'image/png');
  assert.match((await rejects(compressImage(imageFile(new TextEncoder().encode('GIF89a')), {}, env), 'wrong-type')).message, /is a GIF/);
  await rejects(compressImage(imageFile(new TextEncoder().encode('hello')), {}, env), 'wrong-type');
});
test('compress reports a browser that cannot write the format', async () => {
  const { env } = fakeEnv(10, 10, { outType: 'image/png' });
  await rejects(compressImage(imageFile(JPEG), { type: 'image/webp' }, env), 'unsupported');
});
test('compress flags a result that is not smaller, and closes the bitmap on errors', async () => {
  const a = fakeEnv(10, 10, { outBytes: 9000 });
  assert.equal((await compressImage(imageFile(JPEG), {}, a.env)).notSmaller, true);
  const b = fakeEnv(20000, 20000);
  await rejects(compressImage(imageFile(JPEG), {}, b.env), 'too-large');
  assert.equal(b.calls.closed, 1);
  const c = { decode: async () => Promise.reject(new Error('bad')), encode: async () => new Blob() };
  await rejects(compressImage(imageFile(JPEG), {}, c), 'unreadable');
});

// --- Image editing (D22 batch 2) ---
const at = ([a, b, c, d, e, f], x, y) => [a * x + c * y + e, b * x + d * y + f];
test('canvas transform: mirror first, then turn clockwise', () => {
  // A 40 × 30 source turned a quarter makes a 30 × 40 canvas; its top left lands top right.
  const q = canvasTransform({ turn: 90, flipH: false, flipV: false }, 30, 40);
  assert.deepEqual([q.drawWidth, q.drawHeight], [40, 30]);
  assert.deepEqual(at(q.matrix, 0, 0), [30, 0]);
  assert.deepEqual(at(q.matrix, 40, 30), [0, 40]);
  assert.deepEqual(at(canvasTransform({ turn: 180, flipH: false, flipV: false }, 40, 30).matrix, 0, 0), [40, 30]);
  assert.deepEqual(at(canvasTransform({ turn: 270, flipH: false, flipV: false }, 30, 40).matrix, 0, 0), [0, 40]);
  assert.deepEqual(at(canvasTransform({ turn: 0, flipH: true, flipV: false }, 40, 30).matrix, 0, 0), [40, 0]);
  assert.deepEqual(at(canvasTransform({ turn: 0, flipH: false, flipV: true }, 40, 30).matrix, 0, 0), [0, 30]);
  // Mirrored then turned: the top left goes to the top right by the mirror, then to the bottom right by the turn.
  assert.deepEqual(at(canvasTransform({ turn: 90, flipH: true, flipV: false }, 30, 40).matrix, 0, 0), [30, 40]);
});
test('crop box: the largest box of the shape, kept where asked', () => {
  assert.deepEqual(cropBox(4000, 3000, 'square'), { sx: 500, sy: 0, sw: 3000, sh: 3000 });
  assert.deepEqual(cropBox(1000, 1000, '16:9'), { sx: 0, sy: 218, sw: 1000, sh: 563 });
  assert.deepEqual(cropBox(1000, 1000, '16:9', 'start'), { sx: 0, sy: 0, sw: 1000, sh: 563 });
  assert.deepEqual(cropBox(1000, 1000, '16:9', 'end'), { sx: 0, sy: 437, sw: 1000, sh: 563 });
  assert.deepEqual(cropBox(1200, 800, '9:16'), { sx: 375, sy: 0, sw: 450, sh: 800 });
  throwsCode(() => cropBox(0, 10, 'square'), 'unreadable');
});
test('edit image: crop, turn, mirror and convert in one pass', async () => {
  const { env, calls } = fakeEnv(4000, 3000);
  const r = await editImage(imageFile(JPEG), { crop: { ratio: 'square' }, turn: 90, flipH: true, type: 'image/png' }, env);
  assert.deepEqual([r.width, r.height, r.type], [3000, 3000, 'image/png']);
  assert.deepEqual(calls.encoded.plan, { sx: 500, sy: 0, sw: 3000, sh: 3000, turn: 90, flipH: true, flipV: false });
  const wide = fakeEnv(400, 300);
  const t = await editImage(imageFile(JPEG), { turn: 270 }, wide.env);
  assert.deepEqual([t.width, t.height, t.type], [300, 400, 'image/jpeg']);
  assert.equal(wide.calls.closed, 1);
  await rejects(editImage(imageFile(new TextEncoder().encode('GIF89a')), {}, fakeEnv(1, 1).env), 'wrong-type');
  await rejects(editImage(imageFile(JPEG), { turn: 45 }, fakeEnv(10, 10).env), 'bad-range');
  await rejects(editImage(imageFile(JPEG), { type: 'image/webp' }, fakeEnv(10, 10, { outType: 'image/png' }).env), 'unsupported');
});
test('icons: six square PNGs from the middle of the image', async () => {
  const { env, calls } = fakeEnv(800, 600);
  const icons = await makeIcons(imageFile(PNG), env);
  assert.deepEqual(icons.map((i) => i.size), [16, 32, 48, 180, 192, 512]);
  assert.deepEqual(icons.map((i) => i.file), ICON_SIZES.map((i) => i.file));
  assert.ok(calls.all.every((c) => c.size.width === c.size.height && c.plan.sw === 600 && c.plan.sx === 100));
  assert.equal(calls.closed, 1);
});

// Builds a JPEG from segments: [marker, payload] pairs, then image data and anything after it.
const seg = (marker, payload) => {
  const len = payload.length + 2;
  return Buffer.concat([Buffer.from([0xff, marker, len >> 8, len & 255]), Buffer.from(payload)]);
};
const exifTiff = (tags) => {
  const t = Buffer.alloc(8 + 2 + 12 * tags.length + 4);
  t.write('MM', 0, 'latin1');
  t.writeUInt16BE(42, 2);
  t.writeUInt32BE(8, 4);
  t.writeUInt16BE(tags.length, 8);
  tags.forEach(([tag, value], k) => {
    const e = 10 + 12 * k;
    t.writeUInt16BE(tag, e);
    t.writeUInt16BE(3, e + 2);
    t.writeUInt32BE(1, e + 4);
    t.writeUInt16BE(value, e + 8);
  });
  return t;
};
const SCAN = Buffer.from([0xff, 0xda, 0, 8, 1, 1, 0, 0, 63, 0, 0x12, 0xff, 0x00, 0x34, 0xff, 0xd0, 0x56, 0xff, 0xd9]);
const photo = Buffer.concat([
  Buffer.from([0xff, 0xd8]),
  seg(0xe0, Buffer.from('JFIF\0\x01\x01\0\0\x01\0\x01\0\0', 'latin1')),
  seg(0xe1, Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), exifTiff([[0x010f, 7], [0x0112, 6], [0x8825, 99]])])),
  seg(0xe1, Buffer.from('http://ns.adobe.com/xap/1.0/\0<x:xmpmeta>Jane</x:xmpmeta>', 'latin1')),
  seg(0xe2, Buffer.from('ICC_PROFILE\0\x01\x01profile', 'latin1')),
  seg(0xfe, Buffer.from('shot by Jane', 'latin1')),
  seg(0xdb, Buffer.alloc(65, 1)),
  SCAN,
  Buffer.from('MPF second image after the photo', 'latin1'),
]);

test('strip metadata: JPEG loses EXIF, GPS, XMP, comments and extra images, keeps colour and orientation', () => {
  const { bytes, removed } = stripImageMetadata({ name: 'p.jpg', bytes: new Uint8Array(photo) });
  assert.deepEqual(removed, ['Camera make and model', 'Comments', 'EXIF data (date, settings)', 'Extra images stored after the photo', 'GPS location', 'XMP data']);
  const text = Buffer.from(bytes).toString('latin1');
  for (const gone of ['Jane', 'xmpmeta', 'MPF second']) assert.ok(!text.includes(gone), `${gone} removed`);
  assert.ok(text.includes('ICC_PROFILE') && text.includes('JFIF'), 'colour profile and JFIF kept');
  assert.equal(jpegOrientation(bytes), 6, 'still shows upright');
  assert.ok(Buffer.from(bytes).subarray(-SCAN.length).equals(SCAN), 'image data unchanged, ends at the end marker');
  const plain = Buffer.concat([Buffer.from([0xff, 0xd8]), seg(0xdb, Buffer.alloc(65, 1)), SCAN]);
  const clean = stripImageMetadata({ name: 'c.jpg', bytes: new Uint8Array(plain) });
  assert.deepEqual(clean.removed, []);
  assert.ok(Buffer.from(clean.bytes).equals(plain), 'a clean file comes back byte for byte');
  throwsCode(() => stripImageMetadata({ name: 'cut.jpg', bytes: new Uint8Array(photo.subarray(0, 60)) }), 'unreadable');
  throwsCode(() => stripImageMetadata({ name: 'x.pdf', bytes: new TextEncoder().encode('%PDF-1.7') }), 'wrong-type');
});
test('strip metadata: PNG text and EXIF chunks, WebP EXIF and XMP with its flags', () => {
  const png = makePng(2, 2).bytes;
  const withText = Buffer.concat([Buffer.from(png.subarray(0, png.length - 12)), pngChunk('tEXt', Buffer.from('Author\0Jane', 'latin1')), pngChunk('eXIf', exifTiff([[0x8825, 1]])), Buffer.from(png.subarray(png.length - 12))]);
  const p = stripImageMetadata({ name: 'p.png', bytes: new Uint8Array(withText) });
  assert.deepEqual(p.removed, ['EXIF data (date, settings)', 'GPS location', 'Text notes']);
  assert.ok(Buffer.from(p.bytes).equals(Buffer.from(png)), 'back to the plain PNG');

  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.write(type, 0, 'latin1');
    head.writeUInt32LE(data.length, 4);
    return Buffer.concat([head, data, data.length & 1 ? Buffer.alloc(1) : Buffer.alloc(0)]);
  };
  const vp8x = Buffer.alloc(10);
  vp8x[0] = 0x2c; // ICC + EXIF + XMP
  const body = Buffer.concat([chunk('VP8X', vp8x), chunk('ICCP', Buffer.from('icc')), chunk('VP8 ', Buffer.from('frame-data')), chunk('EXIF', exifTiff([[0x010f, 1]])), chunk('XMP ', Buffer.from('<x:xmpmeta/>'))]);
  const riff = Buffer.alloc(12);
  riff.write('RIFF', 0, 'latin1');
  riff.writeUInt32LE(body.length + 4, 4);
  riff.write('WEBP', 8, 'latin1');
  const w = stripImageMetadata({ name: 'w.webp', bytes: new Uint8Array(Buffer.concat([riff, body])) });
  assert.deepEqual(w.removed, ['Camera make and model', 'EXIF data (date, settings)', 'XMP data']);
  const out = Buffer.from(w.bytes);
  assert.equal(out.readUInt32LE(4), out.length - 8, 'RIFF size updated');
  assert.equal(out[20], 0x20, 'only the ICC flag stays');
  assert.ok(out.toString('latin1').includes('frame-data') && !out.toString('latin1').includes('xmpmeta'));
});
test('icon file: PNGs packed smallest first, with sizes and offsets', () => {
  const a = makePng(32, 32).bytes;
  const b = makePng(16, 16).bytes;
  const ico = Buffer.from(packIco([{ size: 32, png: a }, { size: 16, png: b }]));
  assert.deepEqual([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)], [0, 1, 2]);
  assert.deepEqual([ico[6], ico[22]], [16, 32]);
  const off = ico.readUInt32LE(6 + 12);
  assert.equal(off, 6 + 32);
  assert.ok(ico.subarray(off, off + b.length).equals(Buffer.from(b)));
  assert.equal(ico.readUInt32LE(22 + 12), off + b.length);
  assert.equal(packIco([{ size: 256, png: a }])[6], 0, '256 is written as 0');
  throwsCode(() => packIco([]), 'bad-range');
  throwsCode(() => packIco([{ size: 300, png: a }]), 'bad-range');
  throwsCode(() => packIco([{ size: 16, png: JPEG }]), 'wrong-type');
  const m = JSON.parse(webManifest('  My\nSite  '));
  assert.equal(m.name, 'MySite');
  assert.equal(m.icons.length, 2);
});
test('data URI: type from content, small files only', () => {
  const png = makePng(1, 1);
  const { uri, mime } = toDataUri({ name: 'logo.jpg', bytes: png.bytes });
  assert.equal(mime, 'image/png');
  assert.ok(uri.startsWith('data:image/png;base64,iVBORw0KGgo'));
  assert.ok(Buffer.from(uri.split(',')[1], 'base64').equals(Buffer.from(png.bytes)));
  throwsCode(() => toDataUri({ name: 'big.png', bytes: new Uint8Array(BASE64_MAX_BYTES + 1).fill(1) }), 'too-large');
  throwsCode(() => toDataUri({ name: 'a.txt', bytes: new TextEncoder().encode('hello') }), 'wrong-type');
  throwsCode(() => toDataUri({ name: 'e.png', bytes: new Uint8Array() }), 'empty');
});

// --- QR ---
const decode = (qr) => {
  const img = qrPixels(qr, 8);
  const r = jsQR(img.data, img.width, img.height);
  assert.ok(r, 'the QR code could not be read back');
  return new TextDecoder().decode(new Uint8Array(r.binaryData));
};
test('QR codes decode back to their text', () => {
  for (const text of ['https://aitoolverse.ai/tools/claude/', 'héllo wörld 👋', 'WIFI:T:WPA;S:Home;P:pass word;;', 'x'.repeat(300)]) {
    assert.equal(decode(makeQr(text)), text);
  }
  assert.equal(decode(makeQr('HIGH', { ecc: 'H', border: 4 })), 'HIGH');
});
test('QR limits and SVG safety', () => {
  throwsCode(() => makeQr(''), 'empty');
  throwsCode(() => makeQr('x'.repeat(LIMITS.qr.maxChars + 1)), 'too-long');
  const svg = qrSvg(makeQr('<script>alert(1)</script>"&'));
  assert.ok(!/script|alert|&(?!#)/.test(svg), 'the SVG must not contain the input text');
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+"/);
  const qr = makeQr('a', { border: 4 });
  assert.equal(qr.modules[0].every((m) => !m), true, 'quiet zone is light');
});

// --- Text count ---
test('counts words, characters, sentences, paragraphs and lines', () => {
  const t = countText('Hello world. How are you?\n\nSecond paragraph here.');
  assert.equal(t.words, 8);
  assert.equal(t.sentences, 3);
  assert.equal(t.paragraphs, 2);
  assert.equal(t.lines, 3);
  assert.equal(t.characters, 49);
  assert.equal(t.charactersNoSpaces, 41);
  assert.equal(t.readingMinutes, 1);
});
test('emoji and accents count as one character; empty text is all zeros', () => {
  assert.equal(countText('👍🏽').characters, 1);
  assert.equal(countText('é').characters, 1);
  assert.equal(countText("don't stop").words, 2);
  assert.deepEqual(countText(''), { words: 0, characters: 0, charactersNoSpaces: 0, sentences: 0, paragraphs: 0, lines: 0, readingMinutes: 0 });
  assert.equal(countText('word '.repeat(201)).readingMinutes, 2);
  assert.ok(countText('私は学生です').words > 1, 'Japanese is split into words');
  throwsCode(() => countText('x'.repeat(LIMITS.text.maxChars + 1)), 'too-long');
});

// --- JSON ---
test('format keeps numbers exactly, key order and repeated keys', () => {
  const r = formatJson('{"b":12345678901234567890,"a":[1,2.50,-0e3],"a":{}, "s":"tab\\t\\u00e9"}');
  assert.equal(r.ok, true);
  assert.equal(
    r.text,
    '{\n  "b": 12345678901234567890,\n  "a": [\n    1,\n    2.50,\n    -0e3\n  ],\n  "a": {},\n  "s": "tab\\t\\u00e9"\n}\n',
  );
  assert.equal(formatJson('[1,[]]', 'tab').text, '[\n\t1,\n\t[]\n]\n');
  assert.equal(formatJson('{"x":1}', 4).text, '{\n    "x": 1\n}\n');
  assert.equal(minifyJson('{ "a" : [ 1 , 2 ] ,\n "b" : "x y" }').text, '{"a":[1,2],"b":"x y"}');
  assert.equal(minifyJson('﻿[true,false,null]').text, '[true,false,null]');
});
test('mistakes come with line, column and a plain message', () => {
  const at = (text) => {
    const r = checkJson(text);
    assert.equal(r.ok, false);
    return [r.line, r.column, r.message];
  };
  assert.deepEqual(at('{\n  "a": 1,\n}').slice(0, 2), [3, 1]);
  assert.match(at('{\n  "a": 1,\n}')[2], /Remove the comma/);
  assert.match(at("{'a': 1}")[2], /double quotes/);
  assert.deepEqual(at('[1, 2').slice(0, 2), [1, 6]);
  assert.match(at('[1, 2')[2], /not closed/);
  assert.match(at('{"a": 01}')[2], /not a valid number/);
  assert.match(at('{"a": "x\ny"}')[2], /closing "/);
  assert.match(at('{"a": "\\x"}')[2], /not a valid escape/);
  assert.match(at('{"a": 1} x')[2], /after the end/);
  assert.match(at('   ')[2], /Paste some JSON/);
  assert.match(at('[NaN]')[2], /Expected a value/);
  assert.match(at('['.repeat(LIMITS.json.maxDepth + 2))[2], /Nested more than/);
});
test('checkJson names the top-level kind', () => {
  assert.deepEqual(checkJson('{}'), { ok: true, kind: 'object' });
  assert.deepEqual(checkJson(' [1] '), { ok: true, kind: 'array' });
  assert.deepEqual(checkJson('"x"'), { ok: true, kind: 'string' });
  assert.deepEqual(checkJson('-1.5e3'), { ok: true, kind: 'number' });
  assert.deepEqual(checkJson('false'), { ok: true, kind: 'boolean' });
  assert.deepEqual(checkJson('null'), { ok: true, kind: 'null' });
});

// --- Data (D22 batch 3) ---
test('CSV: quotes, separators inside quotes, line breaks and either line ending', () => {
  const { rows, delimiter } = parseCsv('name,note\r\n"Smith, Jo","said ""hi""\nthen left"\nAnn,\n');
  assert.equal(delimiter, ',');
  assert.deepEqual(rows, [['name', 'note'], ['Smith, Jo', 'said "hi"\nthen left'], ['Ann', '']]);
  assert.equal(detectDelimiter('a;b;c\n1;2;3\n"x;y";2;3'), ';');
  assert.equal(detectDelimiter('a\tb\n1\t2'), '\t');
  assert.equal(detectDelimiter('just one column\nvalue'), ',');
  assert.match(throwsCode(() => parseCsv('a,b\n"open,2\n'), 'unreadable').message, /line 2 is never closed/);
  assert.match(throwsCode(() => parseCsv('a,b\nx"y,2'), 'unreadable').message, /Line 2: a quote in the middle/);
  throwsCode(() => parseCsv('   '), 'empty');
  assert.deepEqual(headerNames(['', 'name', 'name', ' ']), ['column 1', 'name', 'name 2', 'column 4']);
});
test('CSV to JSON: objects by header, text by default, plain numbers only when asked', () => {
  const csv = 'id,zip,ok,price\n1,02134,true,9.50\n2,10001,false,12';
  const asText = JSON.parse(csvToJson(csv).text);
  assert.deepEqual(asText[0], { id: '1', zip: '02134', ok: 'true', price: '9.50' });
  const typed = JSON.parse(csvToJson(csv, { detectTypes: true }).text);
  assert.deepEqual(typed[0], { id: 1, zip: '02134', ok: true, price: 9.5 }, 'a leading zero stays text');
  const r = csvToJson(csv, { header: false });
  assert.equal(r.rows, 3);
  assert.deepEqual(JSON.parse(r.text)[0], ['id', 'zip', 'ok', 'price']);
  assert.deepEqual(JSON.parse(csvToJson('a,b\n1').text), [{ a: '1', b: '' }], 'short rows get empty cells');
  assert.equal(csvToJson('a,b\n\n1,2\n\n').rows, 1, 'blank lines are skipped');
});
test('JSON to CSV: columns from every object, nested values as JSON, formulas made harmless', () => {
  const json = '[{"name":"Ann","tags":["a","b"],"n":12345678901234567890},{"name":"=HYPERLINK(\\"x\\")","city":"Paris, FR","n":null}]';
  const r = jsonToCsv(json);
  assert.ok(r.text, r.message);
  assert.equal(r.text, 'name,tags,n,city\r\nAnn,"[""a"",""b""]",12345678901234567890,\r\n"\'=HYPERLINK(""x"")",,,"Paris, FR"\r\n');
  assert.deepEqual([r.rows, r.columns, r.protectedCells], [2, 4, 1]);
  assert.equal(jsonToCsv('[{"n":-5,"s":"-5"}]').text, "n,s\r\n-5,'-5\r\n", 'a number is never changed; text that starts with - is');
  assert.equal(jsonToCsv('[{"s":"=1+1"}]', { protectFormulas: false }).text, 's\r\n=1+1\r\n');
  assert.equal(jsonToCsv('[[1,"a;b"],[2]]', { delimiter: ';' }).text, '1;"a;b"\r\n2\r\n');
  assert.equal(jsonToCsv('{"a":1}').text, 'a\r\n1\r\n', 'one object is one row');
  throwsCode(() => jsonToCsv('[]'), 'empty');
  throwsCode(() => jsonToCsv('[{"a":1},[1]]'), 'unsupported');
  assert.equal(jsonToCsv('[{"a":1,}]').ok, false);
});
test('CSV cleaner: trims, drops empty rows and repeated rows, keeps the header', () => {
  const r = cleanCsv('name , city\n Ann , Paris\n\nann,paris\nAnn,Paris\nname,city\n,,\n');
  assert.equal(r.text, 'name,city\r\nAnn,Paris\r\nann,paris\r\n');
  assert.deepEqual([r.rows, r.trimmed, r.emptyRows, r.duplicates], [3, 4, 2, 2]);
  assert.equal(cleanCsv('a\nX\nx\n', { ignoreCase: true }).rows, 2);
  assert.equal(cleanCsv('a\na\n', { header: false }).rows, 1);
  assert.equal(cleanCsv(' a \n', { trim: false }).text, '" a "\r\n', 'kept spaces are quoted so they survive');
});
test('JSON paths: every value with its path, and where a mistake is', () => {
  const r = jsonPaths('{"users":[{"name":"Ann","first name":"A"}],"ok":true}');
  assert.ok(r.ok);
  assert.deepEqual(r.rows.map((x) => `${x.path} ${x.type} ${x.preview}`), [
    '$ object 2 keys',
    '$.users array 1 item',
    '$.users[0] object 2 keys',
    '$.users[0].name string "Ann"',
    '$.users[0]["first name"] string "A"',
    '$.ok boolean true',
  ]);
  const bad = jsonPaths('{"users":[{"name":"Ann"},{"name" "Bo"}]}');
  assert.equal(bad.ok, false);
  assert.equal(bad.path, '$.users[1].name');
  assert.equal(checkJson('{"a":[1,2,}').path, '$.a[2]');
});
test('JSON diff: added, removed and changed by path; key order and 1 vs 1.0 do not count', () => {
  const r = jsonDiff('{"a":1,"b":{"c":"x","d":[1,2,3]},"e":true}', '{"b":{"d":[1,5],"c":"x"},"a":1.0,"f":null,"e":"true"}');
  assert.ok(r.ok);
  assert.deepEqual(r.differences, [
    { path: '$.b.d[1]', change: 'changed', before: '2', after: '5' },
    { path: '$.b.d[2]', change: 'removed', before: '3' },
    { path: '$.e', change: 'changed', before: 'true', after: '"true"' },
    { path: '$.f', change: 'added', after: 'null' },
  ]);
  assert.deepEqual(jsonDiff('{"a":"\\u0041"}', '{"a":"A"}').differences, [], 'the same text, written two ways');
  const bad = jsonDiff('{}', '{"a":}');
  assert.equal(bad.ok, false);
  assert.equal(bad.side, 'after');
});
test('YAML to JSON and back, safely', () => {
  assert.deepEqual(JSON.parse(yamlToJson('name: Ann\ntags: [a, b]\nnested:\n  n: 3\n  on: yes\n# a comment\n').text), { name: 'Ann', tags: ['a', 'b'], nested: { n: 3, on: 'yes' } });
  assert.match(throwsCode(() => yamlToJson('a: 1\na: 2\n'), 'unreadable').message, /Line 2/);
  throwsCode(() => yamlToJson('a: 1\n---\nb: 2\n'), 'unsupported');
  // Each alias doubles the size: the classic "billion laughs" stops at the alias limit.
  const laughs = ['a: &a ["lol","lol"]', ...Array.from({ length: 12 }, (_, i) => `${String.fromCharCode(98 + i)}: &${String.fromCharCode(98 + i)} [${Array(10).fill('*' + String.fromCharCode(97 + i)).join(',')}]`)].join('\n');
  throwsCode(() => yamlToJson(laughs), 'unsupported');
  assert.equal(JSON.parse(yamlToJson('when: 2026-12-17\n').text).when, '2026-12-17', 'dates stay text');
  assert.deepEqual(JSON.parse(yamlToJson('x: !!js/function "f"\n').text), { x: 'f' }, 'an unknown tag is plain text, never code');
  assert.equal(jsonToYaml('{"name":"Ann","tags":["a"]}').text, 'name: Ann\ntags:\n  - a\n');
  assert.equal(jsonToYaml('{"a":}').ok, false);
});

// --- Text tools (D22 batch 4) ---
test('case converter: prose and code styles', () => {
  assert.equal(convertCase('hello wORLD', 'upper'), 'HELLO WORLD');
  assert.equal(convertCase("the cat's HAT", 'title'), "The Cat's Hat");
  assert.equal(convertCase('first ONE. second one!\nthird', 'sentence'), 'First one. Second one!\nThird');
  assert.equal(convertCase('myHTTPServer\nuser id\n\nFirst-name', 'snake'), 'my_http_server\nuser_id\n\nfirst_name');
  assert.equal(convertCase('user id', 'camel'), 'userId');
  assert.equal(convertCase('user_id', 'pascal'), 'UserId');
  assert.equal(convertCase('User Id', 'kebab'), 'user-id');
  assert.equal(convertCase('max size', 'constant'), 'MAX_SIZE');
  assert.equal(convertCase('été déjà', 'title'), 'Été Déjà', 'accented letters');
  assert.equal(convertCase('a\r\nb c', 'snake'), 'a\r\nb_c', 'Windows line breaks kept');
  throwsCode(() => convertCase('', 'upper'), 'empty');
});

test('remove duplicate lines keeps the first and the order', () => {
  const r = dedupeLines('b\na\n b \nA\n\n\na');
  assert.equal(r.text, 'b\na\nA\n');
  assert.equal(r.removed, 3);
  assert.equal(dedupeLines('b\na\nA', { ignoreCase: true }).text, 'b\na');
  const e = dedupeLines('x\n\ny\n\n', { dropEmpty: true });
  assert.equal(e.text, 'x\ny');
  assert.equal(e.emptyRemoved, 3);
});

test('sort lines: A to Z, numbers, length, reverse, shuffle', () => {
  assert.equal(sortLines('b\nA\nc').text, 'A\nb\nc');
  assert.equal(sortLines('b\nA\nc', { order: 'za' }).text, 'c\nb\nA');
  assert.equal(sortLines('item 10\nitem 2\nitem 1', { order: 'natural' }).text, 'item 1\nitem 2\nitem 10');
  assert.equal(sortLines('ccc\na\nbb', { order: 'length' }).text, 'a\nbb\nccc');
  assert.equal(sortLines('1\n2\n3', { order: 'reverse' }).text, '3\n2\n1');
  const shuffled = sortLines('1\n2\n3\n4', { order: 'shuffle', random: (n) => Uint32Array.from({ length: n }, () => 0) }).text;
  assert.deepEqual(shuffled.split('\n').sort(), ['1', '2', '3', '4'], 'shuffle keeps every line');
  assert.equal(sortLines('b\n\na', { dropEmpty: true }).text, 'a\nb');
});

test('find and replace: plain text is literal, regex groups work, bad patterns explained', () => {
  assert.deepEqual(findReplace('a.b a.b axb', 'a.b', '$1'), { text: '$1 $1 axb', count: 2 }, 'plain: dot and $ are literal');
  assert.deepEqual(findReplace('Cat cat CAT', 'cat', 'dog', { matchCase: true }), { text: 'Cat dog CAT', count: 1 });
  assert.equal(findReplace('cat concat cat.', 'cat', 'dog', { wholeWord: true }).text, 'dog concat dog.');
  assert.equal(findReplace('2026-12-17', '(\\d+)-(\\d+)-(\\d+)', '$3/$2/$1', { regex: true }).text, '17/12/2026');
  assert.equal(findReplace('ab', '(?<x>a)', '[$<x>]', { regex: true }).text, '[a]b');
  assert.equal(findReplace('a\nb', '^', '> ', { regex: true, multiline: true }).text, '> a\n> b');
  assert.equal(findReplace('abc', 'z', 'y', { regex: true }).count, 0);
  assert.match(throwsCode(() => searchPattern('(a', { regex: true }), 'bad-pattern').message, /not valid/);
  throwsCode(() => searchPattern(''), 'empty');
  throwsCode(() => searchPattern('x'.repeat(1001)), 'too-long');
});

test('text diff by lines and words, and too different gives up', () => {
  const r = textDiff('one\ntwo\nthree\n', 'one\n2\nthree\nfour\n');
  assert.equal(r.added, 2);
  assert.equal(r.removed, 1);
  assert.equal(diffAsText(r), '  one\n- two\n+ 2\n  three\n+ four\n');
  assert.equal(textDiff('A\n', 'a\n', { ignoreCase: true }).added, 0);
  const end = textDiff('one\nthree', 'one\nthree\nfour');
  assert.deepEqual([end.added, end.removed], [1, 0], 'a missing last line break is not a change');
  const w = textDiff('the quick fox', 'the slow fox', { by: 'words' });
  assert.deepEqual(w.parts.filter((p) => p.kind !== 'same').map((p) => [p.kind, p.value]), [['removed', 'quick'], ['added', 'slow']]);
  const a = Array.from({ length: 30000 }, (_, i) => `a${i}`).join('\n');
  const b = Array.from({ length: 30000 }, (_, i) => `b${i}`).join('\n');
  throwsCode(() => textDiff(a, b), 'too-different');
  throwsCode(() => textDiff('', ''), 'empty');
});

test('Markdown to HTML escapes everything and keeps only safe links', () => {
  const { html } = markdownToHtml('# Hi *you*\n\nA [link](https://example.org "T") and **bold** `x<y`\n\n- [x] done\n- todo\n\n| a | b |\n|:-|-:|\n| 1 | 2 |\n\n```js\nif (a < b) {}\n```\n');
  assert.match(html, /<h1>Hi <em>you<\/em><\/h1>/);
  assert.match(html, /<a href="https:\/\/example\.org" title="T">link<\/a>/);
  assert.match(html, /<code>x&lt;y<\/code>/);
  assert.match(html, /<li><input type="checkbox" disabled checked> done<\/li>/);
  assert.match(html, /<th style="text-align:left">a<\/th>/);
  assert.match(html, /<pre><code class="language-js">if \(a &lt; b\) \{\}<\/code><\/pre>/);
  const bad = markdownToHtml('<script>alert(1)</script>\n\n[x](javascript:alert(1)) <img src=x onerror=alert(1)> ![p](data:image/png;base64,AA) [m](mailto:a@b.c)').html;
  assert.ok(!/<script|<img src=x|javascript:|data:image|onerror=alert/.test(bad.replace(/&lt;[^&]*&gt;/g, '')), bad);
  assert.match(bad, /&lt;script&gt;/);
  assert.match(bad, /<a href="mailto:a@b\.c">m<\/a>/);
  assert.equal(safeHref('JAVASCRIPT:alert(1)'), null);
  assert.equal(safeHref('&#106;avascript:alert(1)'), null);
  assert.equal(safeHref('#top'), '#top');
  assert.equal(decodeEntities('&amp; &#x41; &copy; &bogus;'), '& A © &bogus;');
  throwsCode(() => markdownToHtml('   '), 'empty');
});

// --- Developer tools (D22 batch 5) ---
test('Base64 both ways, UTF-8 and URL-safe, with plain errors', () => {
  assert.equal(encodeBase64('héllo 👋'), 'aMOpbGxvIPCfkYs=');
  assert.equal(encodeBase64('héllo 👋', { urlSafe: true }), 'aMOpbGxvIPCfkYs');
  assert.equal(decodeBase64('aMOpbGxvIPCfkYs=').text, 'héllo 👋');
  assert.equal(decodeBase64('aMOp bGxv\nIPCfkYs').text, 'héllo 👋', 'spaces, line breaks and missing padding are fine');
  assert.deepEqual([...base64ToBytes('-_8')], [0xfb, 0xff], 'URL-safe letters');
  throwsCode(() => decodeBase64('abc$'), 'unreadable');
  throwsCode(() => decodeBase64('/w=='), 'unsupported');
  assert.deepEqual([...base64ToBytes('AAEC')], [0, 1, 2]);
});

test('URL encode and decode', () => {
  assert.equal(encodeUrl('a b&c=d/é'), 'a%20b%26c%3Dd%2F%C3%A9');
  assert.equal(encodeUrl('https://x.org/a b?q=1&r=é', 'full').replace('https://', ''), 'x.org/a%20b?q=1&r=%C3%A9');
  assert.equal(decodeUrl('a%20b%26c'), 'a b&c');
  assert.equal(decodeUrl('a+b', { plusAsSpace: true }), 'a b');
  assert.match(throwsCode(() => decodeUrl('100%zz'), 'unreadable').message, /near "%zz"/);
});

test('UUIDs: v4 and v7 shapes, v7 sorts by time, counts capped', () => {
  const [v4] = makeUuids(1, 'v4');
  assert.match(v4, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  const zero = (n) => new Uint8Array(n);
  const [a] = makeUuids(1, 'v7', {}, 1766000000000, zero);
  const [b] = makeUuids(1, 'v7', {}, 1766000000001, zero);
  assert.match(a, /^019b2[0-9a-f]{3}-[0-9a-f]{4}-7000-8000-000000000000$/);
  assert.ok(a < b, 'v7 sorts by creation time');
  assert.equal(makeUuids(3, 'v4', { upper: true, noHyphens: true }).every((u) => /^[0-9A-F]{32}$/.test(u)), true);
  throwsCode(() => makeUuids(0), 'bad-range');
  throwsCode(() => makeUuids(1001), 'bad-range');
});

test('hashes match known values', async () => {
  const r = await hashText('abc');
  assert.equal(r.find((h) => h.name === 'SHA-256').hex, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(r.find((h) => h.name === 'SHA-1').hex, 'a9993e364706816aba3e25717850c26c9cd0d89d');
  const empty = await hashBytes(new Uint8Array(0), ['SHA-256']);
  assert.equal(empty[0].base64, '47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=');
});

test('JWT decoder reads but never verifies, and flags expired tokens', () => {
  const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const tok = `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({ sub: '42', name: 'Ann', iat: 1700000000, exp: 1700003600 })}.sig`;
  const d = decodeJwt('Bearer ' + tok, 1766000000000);
  assert.equal(d.algorithm, 'HS256');
  assert.equal(JSON.parse(d.payload).name, 'Ann');
  assert.deepEqual(d.times.map((t) => [t.claim, t.state]), [['iat', ''], ['exp', 'expired']]);
  assert.equal(d.signed, true);
  throwsCode(() => decodeJwt('a.b'), 'unreadable');
  throwsCode(() => decodeJwt('a.b.c.d.e'), 'unsupported');
  throwsCode(() => decodeJwt(`${b64u({ alg: 'none' })}.bm90IGpzb24.`), 'unreadable');
});

test('Unix time: seconds, milliseconds and dates', () => {
  assert.deepEqual(readTime('1766000000'), { seconds: 1766000000, milliseconds: 1766000000000, iso: '2025-12-17T19:33:20.000Z', unit: 'seconds' });
  assert.equal(readTime('1766000000123').unit, 'milliseconds');
  assert.equal(readTime('2026-12-17T10:30:00Z').seconds, 1797503400);
  assert.equal(readTime('2026-12-17').iso, '2026-12-17T00:00:00.000Z', 'a bare date is midnight UTC');
  assert.equal(readTime('2026-12-17 10:30').iso, '2026-12-17T10:30:00.000Z', 'no zone means UTC');
  assert.equal(readTime('2026-12-17T10:30:00+05:30').iso, '2026-12-17T05:00:00.000Z');
  throwsCode(() => readTime('next tuesday'), 'unreadable');
  throwsCode(() => readTime(''), 'empty');
  assert.equal(relativeTime(0, 3 * 86_400_000), '3 days ago');
  assert.equal(relativeTime(7_200_000, 0), 'in 2 hours');
});

test('regex tester lists matches and groups, capped', () => {
  const r = testRegex('a1 b22 c333', '([a-z])(?<n>\\d+)', '');
  assert.equal(r.total, 3);
  assert.deepEqual(r.matches[1], { index: 3, text: 'b22', groups: ['b', '22'], named: { n: '22' } });
  assert.equal(testRegex('A a', 'a', 'i').total, 2);
  assert.equal(testRegex('x'.repeat(1500), 'x', '').matches.length, 1000);
  throwsCode(() => testRegex('a', 'a', 'gg'), 'bad-pattern');
  throwsCode(() => testRegex('a', '(', ''), 'bad-pattern');
});

// --- AI text (D22 batch 6) ---
test('token estimate states both rules and counts CJK as one each', () => {
  const e = estimateTokens('The quick brown fox jumps over the lazy dog.');
  assert.equal(e.words, 9);
  assert.equal(e.byCharacters, 11, '44 characters / 4');
  assert.equal(e.byWords, 12, '9 words × 4/3');
  assert.deepEqual([e.low, e.high], [11, 12]);
  const c = estimateTokens('你好世界');
  assert.equal(c.cjk, 4);
  assert.equal(c.byCharacters, 4);
  assert.equal(c.byWords, 4);
  throwsCode(() => estimateTokens('  '), 'empty');
});

test('clean AI text: invisible characters, odd spaces, quotes, spacing; emoji kept whole', () => {
  const dirty = 'Hello\u200B world\u00A0\u2014 it\u2019s \u201Cfine\u201D\u2026   ok  \n\n\n\nNext\u00AD line\u2060 \n';
  const r = cleanAiText(dirty);
  assert.equal(r.text, 'Hello world \u2014 it\'s "fine"\u2026 ok\n\nNext line');
  assert.equal(r.changes.invisible, 3);
  assert.equal(r.changes.oddSpaces, 1);
  assert.equal(r.changes.quotes, 3);
  const family = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}';
  assert.equal(cleanAiText(`a${family}b\u200Dc`).text, `a${family}bc`, 'joiners inside emoji stay');
  assert.equal(cleanAiText('pages 1\u20135 \u2014 done', { dashes: true }).text, 'pages 1-5 - done');
  assert.equal(cleanAiText('wait\u2026', { ellipsis: true }).text, 'wait...');
  assert.equal(cleanAiText('a\u00A0b', { oddSpaces: false }).text, 'a\u00A0b');
});

test('clean AI text can strip Markdown marks', () => {
  const md = '## Plan\n\n**Bold** and *italic* and _this_ and `code`.\n> quoted\n- [x] done\nSee [the docs](https://example.org).\n---\nsnake_case_name stays';
  assert.equal(cleanAiText(md, { markdown: true }).text, 'Plan\n\nBold and italic and this and code.\nquoted\n- done\nSee the docs.\n\nsnake_case_name stays');
});


// --- D22 batch 7: everyday utilities ---
// A fixed "random" source for repeatable tests: counts up from a seed.
const counting = (seed = 0) => {
  let v = seed;
  return (n) => Uint32Array.from({ length: n }, () => (v = (v + 2654435761) >>> 0));
};

test('randomBelow has no bias: values past the last full block are drawn again', () => {
  const seq = [2 ** 32 - 1, 5];
  let i = 0;
  const rand = (n) => Uint32Array.from({ length: n }, () => seq[i++]);
  // 2^32 - 1 lies past the last full block of 3, so it is drawn again and 5 % 3 = 2 is used.
  assert.equal(randomBelow(3, rand), 2);
  assert.equal(i, 2);
  for (let k = 0; k < 200; k++) {
    const v = randomBelow(7);
    assert.ok(Number.isInteger(v) && v >= 0 && v < 7);
  }
  assert.throws(() => randomBelow(0), isToolboxError);
});

test('shuffle keeps every item exactly once', () => {
  const list = Array.from({ length: 50 }, (_, i) => i);
  const out = shuffle(list, counting(3));
  assert.deepEqual([...out].sort((a, b) => a - b), list);
  assert.notDeepEqual(out, list);
});

test('passwords: length, one of each kind, ambiguous characters left out', () => {
  for (let k = 0; k < 50; k++) {
    const pw = makePassword({ length: 12, sets: ['lower', 'upper', 'digits', 'symbols'], avoidAmbiguous: true });
    assert.equal(pw.length, 12);
    for (const set of ['lower', 'upper', 'digits', 'symbols']) assert.ok([...pw].some((c) => PASSWORD_SETS[set].includes(c)), `${pw} lacks ${set}`);
    assert.ok(![...pw].some((c) => AMBIGUOUS.includes(c)), pw);
  }
  assert.match(makePassword({ length: 20, sets: ['digits'] }), /^\d{20}$/);
  assert.equal(makePasswords({ length: 16, sets: ['lower'] }, 5).length, 5);
  assert.equal(new Set(makePasswords({ length: 32, sets: ['lower', 'upper', 'digits'] }, 20)).size, 20);
  assert.throws(() => makePassword({ length: 7, sets: ['lower'] }), isToolboxError);
  assert.throws(() => makePassword({ length: 129, sets: ['lower'] }), isToolboxError);
  assert.throws(() => makePassword({ length: 12, sets: [] }), isToolboxError);
  assert.throws(() => makePasswords({ length: 12, sets: ['lower'] }, 21), isToolboxError);
});

test('password strength measures the settings in bits', () => {
  const s = passwordStrength({ length: 16, sets: ['lower', 'upper', 'digits', 'symbols'] });
  assert.equal(s.pool, 87);
  assert.equal(s.bits, Math.round(16 * Math.log2(87)));
  assert.equal(s.strength, 'very-strong');
  assert.equal(passwordStrength({ length: 8, sets: ['digits'] }).strength, 'weak');
  assert.equal(passwordStrength({ length: 12, sets: ['lower', 'upper'] }).strength, 'fair');
  assert.equal(passwordStrength({ length: 14, sets: ['lower', 'upper', 'digits'] }).strength, 'strong');
});

test('colours: hex, rgb and hsl read and write the same colour', () => {
  const blue = { r: 30, g: 144, b: 255, a: 1 };
  for (const input of ['#1e90ff', '1E90FF', 'rgb(30, 144, 255)', 'rgb(30 144 255)', 'rgba(30,144,255,1)', 'hsl(210 100% 56%)', 'hsl(210, 100%, 56%)']) {
    const c = parseColor(input);
    assert.ok(Math.abs(c.r - blue.r) <= 1 && Math.abs(c.g - blue.g) <= 2 && Math.abs(c.b - blue.b) <= 1, `${input} → ${JSON.stringify(c)}`);
  }
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255, a: 1 });
  assert.equal(parseColor('#ff000080').a, 0.502);
  assert.equal(parseColor('rgb(255 0 0 / 50%)').a, 0.5);
  assert.equal(toHex(blue), '#1e90ff');
  assert.equal(toHex({ r: 255, g: 0, b: 0, a: 0.5 }), '#ff000080');
  assert.equal(toRgbString(blue), 'rgb(30 144 255)');
  assert.equal(toHslString(blue), 'hsl(210 100% 56%)');
  assert.deepEqual(rgbToHsl({ r: 128, g: 128, b: 128, a: 1 }), { h: 0, s: 0, l: 50, a: 1 });
  for (const badInput of ['', 'blue-ish', '#12', 'rgb(1,2)', 'hsl(x 1% 1%)', 'x'.repeat(100)]) assert.throws(() => parseColor(badInput), isToolboxError, badInput);
});

test('contrast follows WCAG 2 and never overstates a pass', () => {
  const black = parseColor('#000');
  const white = parseColor('#fff');
  assert.equal(contrast(black, white).ratio, 21);
  assert.equal(contrast(white, white).ratio, 1);
  const grey = contrast(parseColor('#767676'), white);
  assert.equal(grey.ratio, 4.54);
  assert.ok(grey.aa && !grey.aaa);
  const lighter = contrast(parseColor('#777777'), white);
  assert.equal(lighter.ratio, 4.47);
  assert.ok(!lighter.aa && lighter.aaLarge);
  // Half see-through black on white reads as mid grey.
  assert.ok(contrast(parseColor('rgb(0 0 0 / 50%)'), white).ratio < 5);
  assert.equal(readableOn(parseColor('#ffeb3b')), '#000000');
  assert.equal(readableOn(parseColor('#1a237e')), '#ffffff');
});

test('image colours: a pixel, and the main colours with their shares', () => {
  const w = 10;
  const data = new Uint8ClampedArray(w * 10 * 4);
  for (let p = 0; p < 100; p++) {
    const red = p < 70;
    data.set(red ? [220, 20, 30, 255] : [20, 40, 200, 255], p * 4);
  }
  data.set([0, 0, 0, 0], 99 * 4); // one clear pixel is skipped
  assert.deepEqual(pixelAt(data, w, 0, 0), { r: 220, g: 20, b: 30, a: 1 });
  assert.throws(() => pixelAt(data, w, 0, 10), isToolboxError);
  const pal = paletteOf(data);
  assert.equal(pal.length, 2);
  assert.deepEqual(pal[0].color, { r: 220, g: 20, b: 30, a: 1 });
  assert.equal(pal[0].share, 71);
  assert.deepEqual(paletteOf(new Uint8ClampedArray(16)), []);
});

test('QR contents: links, Wi-Fi and the rest are told apart; only web links get an address', () => {
  const link = readQrPayload(' https://example.org/a?b=1 ');
  assert.equal(link.kind, 'link');
  assert.equal(link.host, 'example.org');
  assert.equal(link.url, 'https://example.org/a?b=1');
  const wifi = readQrPayload('WIFI:T:WPA;S:Home\\;Net;P:pa\\:ss;H:true;;');
  assert.deepEqual(wifi.wifi, { ssid: 'Home;Net', security: 'WPA', password: 'pa:ss', hidden: true });
  assert.equal(readQrPayload('mailto:a@example.org').kind, 'email');
  assert.equal(readQrPayload('tel:+911234').kind, 'phone');
  assert.equal(readQrPayload('BEGIN:VCARD\nFN:A\nEND:VCARD').kind, 'contact');
  for (const t of ['javascript:alert(1)', 'data:text/html,hi', 'ftp://example.org/x', 'hello world', 'example.org']) {
    const r = readQrPayload(t);
    assert.equal(r.kind, 'text', t);
    assert.equal(r.url, undefined, t);
  }
});

test('lorem ipsum: counts, the classic start, and caps', () => {
  const p = makeLorem('paragraphs', 3);
  assert.equal(p.split('\n\n').length, 3);
  assert.ok(p.startsWith('Lorem ipsum dolor sit amet, consectetur adipiscing elit.'));
  const s = makeLorem('sentences', 5, false, counting(1));
  assert.equal((s.match(/\./g) ?? []).length, 5);
  assert.ok(!s.startsWith('Lorem ipsum dolor'));
  const w = makeLorem('words', 30);
  assert.equal(w.split(' ').length, 30);
  assert.ok(w.startsWith('Lorem ipsum dolor sit amet consectetur adipiscing elit'));
  assert.equal(makeLorem('words', 2), 'Lorem ipsum.');
  assert.throws(() => makeLorem('paragraphs', 51), isToolboxError);
  assert.throws(() => makeLorem('words', 0), isToolboxError);
});

test('random numbers stay in range, unique ones never repeat', () => {
  const nums = randomIntegers(1, 6, 1000);
  assert.ok(nums.every((n) => n >= 1 && n <= 6));
  assert.equal(new Set(nums).size, 6);
  const draw = randomIntegers(1, 49, 6, true);
  assert.equal(new Set(draw).size, 6);
  assert.deepEqual(randomIntegers(1, 10, 10, true).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.deepEqual(randomIntegers(-5, -5, 3), [-5, -5, -5]);
  assert.throws(() => randomIntegers(1, 5, 6, true), isToolboxError);
  assert.throws(() => randomIntegers(5, 1, 1), isToolboxError);
  assert.throws(() => randomIntegers(0, 2 ** 40, 1), isToolboxError);
  assert.throws(() => randomIntegers(1.5, 3, 1), isToolboxError);
  assert.throws(() => randomIntegers(1, 3, 1001), isToolboxError);
});

test('list picks: trimmed items, a fair draw without repeats', () => {
  assert.deepEqual(listItems(' Asha \n\n Ben\r\nChen \n'), ['Asha', 'Ben', 'Chen']);
  const picked = pickFromList('Asha\nBen\nChen\nDev', 4);
  assert.deepEqual([...picked].sort(), ['Asha', 'Ben', 'Chen', 'Dev']);
  assert.equal(pickFromList('a\nb', 5, false).length, 5);
  assert.throws(() => pickFromList('a\nb', 3), isToolboxError);
  assert.throws(() => pickFromList(' \n ', 1), isToolboxError);
  assert.throws(() => listItems(Array.from({ length: 10_001 }, (_, i) => `x${i}`).join('\n')), isToolboxError);
});

test('slugs: accents, &, apostrophes, separators, length and other scripts', () => {
  assert.equal(slugify('  Héllo, Wörld! Café & Bar  '), 'hello-world-cafe-and-bar');
  assert.equal(slugify("Don't Stop — Believin'"), 'dont-stop-believin');
  assert.equal(slugify('Best AI tools 2026', { separator: '_' }), 'best_ai_tools_2026');
  assert.equal(slugify('Keep Case', { lowercase: false }), 'Keep-Case');
  assert.equal(slugify('the quick brown fox jumps', { maxLength: 16 }), 'the-quick-brown');
  assert.equal(slugify('supercalifragilistic', { maxLength: 5 }), 'super');
  assert.equal(slugify('नमस्ते दुनिया'), '');
  assert.ok(slugify('नमस्ते दुनिया', { keepUnicode: true }).includes('-'));
  assert.deepEqual(slugifyLines('One Two\nThree'), ['one-two', 'three']);
});

// --- Nothing leaves the device ---
// --- Media and PDF to image (D22 batch 8) ---
test('sound files are recognised by their bytes, and an M4A is not taken for a video', () => {
  const b = (...xs) => new Uint8Array(xs.flatMap((x) => (typeof x === 'string' ? [...Buffer.from(x)] : [x])));
  assert.equal(sniff(b('ID3', 4, 0)), 'mp3');
  assert.equal(sniff(b(0xff, 0xfb, 0x90)), 'mp3');
  assert.equal(sniff(b(0xff, 0xf1, 0x50)), 'aac');
  assert.equal(sniff(b('RIFF', 0, 0, 0, 0, 'WAVE')), 'wav');
  assert.equal(sniff(b('RIFF', 0, 0, 0, 0, 'WEBP')), 'webp');
  assert.equal(sniff(b('OggS', 0)), 'ogg');
  assert.equal(sniff(b('fLaC', 0)), 'flac');
  assert.equal(sniff(ftyp('M4A ')), 'm4a');
  assert.equal(sniff(b(0xff, 0xd8, 0xff, 0xe0)), 'jpeg', 'a JPEG is not an MP3 frame');
  assert.equal(checkAudio('song.mp3', 1000, b('ID3', 4)), 'mp3');
  assert.equal(checkAudio('memo.m4a', 1000, ftyp('M4A ')), 'm4a');
  assert.equal(checkAudio('clip.mp4', 1000, ftyp('isom')), 'mp4', 'the sound of a video is accepted');
  throwsCode(() => checkVideo('memo.m4a', 1000, ftyp('M4A ')), 'wrong-type');
  const e = throwsCode(() => checkAudio('x.mp3', 1000, PNG), 'wrong-type');
  assert.match(e.message, /is a PNG image, not a sound file/);
  throwsCode(() => checkAudio('big.wav', LIMITS.media.audioMaxBytes + 1, b('RIFF', 0, 0, 0, 0, 'WAVE')), 'too-large');
  throwsCode(() => checkAudio('e.mp3', 0, b('ID3')), 'empty');
  throwsCode(() => checkAudioDuration(LIMITS.media.audioMaxSeconds + 1), 'too-long');
  assert.deepEqual(Object.keys(AUDIO_FORMATS), ['m4a', 'ogg', 'wav'], 'MP3 is never offered: browsers cannot encode it');
});

test('merging checks the clips and keeps the first video’s shape in even numbers', () => {
  const v = (name, duration, width = 1280, height = 720) => ({ name, duration, width, height });
  throwsCode(() => checkMerge([v('a', 10)]), 'too-few');
  throwsCode(() => checkMerge(Array.from({ length: LIMITS.media.mergeMaxFiles + 1 }, (_, i) => v(`v${i}`, 1))), 'too-many');
  throwsCode(() => checkMerge([v('a', 10), v('song', 10, 0, 0)]), 'unsupported');
  throwsCode(() => checkMerge([v('a', LIMITS.media.mergeMaxSeconds), v('b', 1)]), 'too-long');
  checkMerge([v('a', 10), v('b', 20, 1080, 1920)]);
  assert.deepEqual(mergeSize({ width: 1280, height: 720 }), { width: 1280, height: 720 });
  assert.deepEqual(mergeSize({ width: 3840, height: 2160 }), { width: 1920, height: 1080 });
  assert.deepEqual(mergeSize({ width: 1080, height: 1920 }), { width: 608, height: 1080 }, 'a phone video stays upright');
  assert.deepEqual(mergeSize({ width: 641, height: 361 }), { width: 642, height: 362 });
});

test('added sound is placed once or repeated to cover the video, and volume stays in range', () => {
  assert.deepEqual(soundStarts(10, 4, false), [0]);
  assert.deepEqual(soundStarts(10, 4, true), [0, 4, 8]);
  assert.deepEqual(soundStarts(10, 12, true), [0]);
  assert.deepEqual(soundStarts(10, 0, true), []);
  assert.ok(soundStarts(3600, 0.001, true).length <= 10_000, 'a tiny sound cannot make millions of copies');
  assert.equal(clampVolume(1.5), 1);
  assert.equal(clampVolume(-1), 0);
  assert.equal(clampVolume(Number.NaN), 1);
});

test('the screen recorder prefers MP4, falls back to WebM and says when it cannot record', () => {
  assert.deepEqual(pickRecorderType((m) => m.startsWith('video/webm')), { mime: 'video/webm;codecs=vp9,opus', ext: 'webm' });
  assert.equal(pickRecorderType(() => true).ext, 'mp4');
  assert.equal(pickRecorderType(() => false), null);
});

test('PDF pages are sized by resolution, capped in pixels, limited in number and named in page order', () => {
  const a4 = pageRenderSize(595, 842, 150);
  assert.deepEqual([a4.width, a4.height, a4.reduced], [1239, 1754, false]);
  const poster = pageRenderSize(2384, 3370, 300);
  assert.ok(poster.reduced && poster.width * poster.height <= LIMITS.pdfImage.maxPixels, 'a poster at 300 dpi is drawn smaller');
  checkPageCount(Array.from({ length: LIMITS.pdfImage.maxPages }, (_, i) => i));
  throwsCode(() => checkPageCount(Array.from({ length: LIMITS.pdfImage.maxPages + 1 }, (_, i) => i)), 'too-many');
  assert.equal(pageFileName('report.pdf', 3, 120, 'png'), 'report-page-003.png');
  assert.equal(pageFileName('a:b?.pdf', 1, 9, 'jpg'), 'a-b--page-1.jpg');
});

test('the ZIP writer makes a valid stored archive with UTF-8 names', () => {
  assert.equal(zipCrc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const files = [
    { name: 'page-1.png', data: new Uint8Array([1, 2, 3]) },
    { name: 'café.jpg', data: new Uint8Array(1000).fill(7) },
  ];
  const zip = makeZip(files, new Date(2026, 11, 24, 10, 30, 0));
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const endAt = zip.length - 22;
  assert.equal(view.getUint32(endAt, true), 0x06054b50);
  assert.equal(view.getUint16(endAt + 10, true), 2);
  let at = view.getUint32(endAt + 16, true);
  for (const f of files) {
    assert.equal(view.getUint32(at, true), 0x02014b50);
    assert.equal(view.getUint16(at + 8, true) & 0x0800, 0x0800, 'UTF-8 flag');
    assert.equal(view.getUint32(at + 16, true), zipCrc32(f.data));
    const nameLength = view.getUint16(at + 28, true);
    assert.equal(new TextDecoder().decode(zip.subarray(at + 46, at + 46 + nameLength)), f.name);
    const local = view.getUint32(at + 42, true);
    assert.equal(view.getUint32(local, true), 0x04034b50);
    const dataAt = local + 30 + view.getUint16(local + 26, true);
    assert.deepEqual([...zip.subarray(dataAt, dataAt + f.data.length)], [...f.data]);
    at += 46 + nameLength;
  }
});

test('toolbox source and its page islands use no network API and load no remote code', () => {
  // The logic (D15) and the page islands (U14) alike: files are processed in the tab and never sent anywhere.
  for (const path of ['../src/lib/toolbox/', '../src/components/toolbox/']) {
    const dir = new URL(path, import.meta.url);
    for (const f of readdirSync(dir)) {
      const src = readFileSync(new URL(f, dir), 'utf8').replaceAll('http://www.w3.org/2000/svg', '');
      for (const bad of [/\bfetch\s*\(/, /XMLHttpRequest/, /WebSocket/, /EventSource/, /sendBeacon/, /importScripts/, /\bimport\s*\(/, /https?:\/\//, /\beval\s*\(/, /new Function/, /localStorage|indexedDB|document\.cookie/, /dangerouslySetInnerHTML|innerHTML/]) {
        assert.ok(!bad.test(src), `${f} matches ${bad}`);
      }
    }
  }
});

// --- U19: browser tools in search ---
const BT = [
  { slug: 'merge-pdf', name: 'Merge PDF', group: 'PDF', intro: 'Join PDFs into one file, in the order you choose.', words: 'Merge PDF files' },
  { slug: 'compress-image', name: 'Compress image', group: 'Images', intro: 'Make JPEG, PNG and WebP images smaller.', words: 'Compress images' },
  { slug: 'resize-image', name: 'Resize image', group: 'Images', intro: 'Make images fit a width or height.', words: 'Resize images' },
  { slug: 'favicon', name: 'Favicon generator', group: 'Images', intro: 'Turn a logo into favicon.ico and app icons.', words: 'Make a favicon and app icons' },
  { slug: 'json-formatter', name: 'JSON formatter', group: 'Data', intro: 'Check JSON for mistakes, then format it.', words: 'Format and check JSON' },
  { slug: 'csv-to-json', name: 'CSV to JSON', group: 'Data', intro: 'Turn CSV into JSON.', words: 'Convert CSV to JSON' },
  { slug: 'token-estimator', name: 'Token estimator', group: 'For AI text', intro: 'Estimate the tokens in a prompt.', words: 'Estimate tokens in a prompt' },
];
const names = (q) => matchBrowserTools(q, BT).map((t) => t.name);

test('browser tools: a search finds the tool, in either word order', () => {
  assert.deepEqual(names('merge pdf'), ['Merge PDF']);
  assert.deepEqual(names('PDF merge'), ['Merge PDF']);
  assert.deepEqual(names('comp'), ['Compress image']);
});

test('browser tools: everyday words reach the toolbox name', () => {
  assert.deepEqual(names('combine pdfs'), ['Merge PDF']);
  assert.deepEqual(names('resize photo'), ['Resize image']);
  assert.deepEqual(names('token count'), ['Token estimator']);
});

test('browser tools: word order and the tool’s own words break ties (D22 batch 8)', () => {
  const list = [
    { slug: 'images-to-pdf', name: 'Images to PDF', group: 'PDF', intro: 'Put JPEG and PNG images into one PDF, a page each, in the order you choose.', words: 'Turn images into a PDF' },
    { slug: 'convert-image', name: 'Convert image', group: 'Images', intro: 'Change an image to JPEG, PNG or WebP.', words: 'Convert images between JPG, PNG and WebP' },
    { slug: 'extract-audio', name: 'Extract audio', group: 'Video', intro: 'Save the sound of a video as an M4A audio file.', words: 'Extract the audio' },
    { slug: 'convert-audio', name: 'Convert audio', group: 'Video', intro: 'Change MP3, WAV, FLAC and other sound files to M4A, Ogg or WAV.', words: 'Convert a sound file' },
    { slug: 'trim-audio', name: 'Trim audio', group: 'Video', intro: 'Keep only the part of a song you need.', words: 'Trim a sound file' },
    { slug: 'pdf-to-image', name: 'PDF to image', group: 'PDF', intro: 'Save each page of a PDF as a JPG or PNG image.', words: 'Turn PDF pages into JPG or PNG images' },
  ];
  const first = (q) => matchBrowserTools(q, list)[0]?.name;
  assert.equal(first('pdf to image'), 'PDF to image');
  assert.equal(first('pdf to png'), 'PDF to image');
  assert.equal(first('image to pdf'), 'Images to PDF');
  assert.equal(first('png to jpg'), 'Convert image', 'a list-order tie still goes to the image tool');
  assert.equal(first('mp3 to wav'), 'Convert audio', 'the tool that names MP3 and WAV beats one that only says audio');
  assert.equal(first('mp3 cutter'), 'Trim audio');
});

test('browser tools: name matches come first, and at most three', () => {
  assert.deepEqual(names('json'), ['JSON formatter', 'CSV to JSON']);
  const many = Array.from({ length: 6 }, (_, i) => ({ ...BT[0], slug: `p${i}`, name: `PDF tool ${i}` }));
  assert.equal(matchBrowserTools('pdf', many).length, 3);
});

test('browser tools: colour, checker and reader reach the toolbox words', () => {
  const extra = [
    ...BT,
    { slug: 'color-converter', name: 'Color converter', group: 'Developer', intro: 'Convert a color between HEX, RGB and HSL, and check whether text on it is easy to read.', words: 'Convert colors and check contrast' },
    { slug: 'qr-code-scanner', name: 'QR code scanner', group: 'Images', intro: 'Read a QR code from a photo or screenshot.', words: 'Read a QR code from a picture' },
  ];
  const find = (q) => matchBrowserTools(q, extra).map((t) => t.slug);
  assert.deepEqual(find('colour converter'), ['color-converter']);
  assert.deepEqual(find('contrast checker'), ['color-converter']);
  assert.deepEqual(find('qr code reader'), ['qr-code-scanner']);
});

test('browser tools: AI and filler searches bring up none', () => {
  for (const q of ['free image generator', 'meeting notes', 'chatgpt', 'free tools', 'best ai tool', '', '   ']) assert.deepEqual(names(q), [], q);
});

// The toolbox cards draw one generated duotone picture per page (scripts/toolbox-art.mjs).
test('every toolbox page has a picture', async () => {
  const { TOOLBOX_ART } = await import('../src/lib/toolboxArt.ts');
  const slugs = [...readFileSync('src/lib/toolboxPages.ts', 'utf8').matchAll(/^    slug: '([a-z0-9-]+)',$/gm)].map((m) => m[1]);
  assert.ok(slugs.length >= 40, `found ${slugs.length} toolbox pages`);
  for (const slug of slugs) {
    const art = TOOLBOX_ART[slug];
    assert.ok(art && art.front.length > 0, `no picture for ${slug}: add it to scripts/toolbox-art.mjs and run it`);
    for (const d of [...art.back, ...art.front]) assert.match(d, /^[MmLlHhVvCcSsQqTtAaZz0-9.,\s-]+$/);
  }
});


// ---- D22 batch 9: developer and data tools ----

const xmlOpts = { indent: 2, minify: false, removeComments: false };
test('xml: formats one tag a line and keeps text and mixed content exactly', () => {
  const r = formatXml('<?xml version="1.0"?><r a="1"><i>Tom &amp; Ann</i><p>Mixed <b>bold</b>  text</p><!-- c --><e/><l><x>1</x></l></r>', xmlOpts);
  assert.ok(r.ok);
  assert.equal(r.text, '<?xml version="1.0"?>\n<r a="1">\n  <i>Tom &amp; Ann</i>\n  <p>Mixed <b>bold</b>  text</p>\n  <!-- c -->\n  <e/>\n  <l>\n    <x>1</x>\n  </l>\n</r>\n');
  const min = formatXml('<r>\n  <!-- c -->\n  <x> keep </x>\n  <y xml:space="preserve">  <z/>  </y>\n</r>', { indent: 2, minify: true, removeComments: true });
  assert.equal(min.text, '<r><x> keep </x><y xml:space="preserve">  <z/>  </y></r>');
  assert.equal(formatXml('<a>\n<b/>\n</a>', { ...xmlOpts, indent: 'tab' }).text, '<a>\n\t<b/>\n</a>\n');
});

test('xml: finds mistakes with their line and column', () => {
  const cases = [
    ['<a>\n  <b></a>', 2, 6, /does not match <b>/],
    ['<a x=1/>', 1, 6, /in quotes/],
    ['<a>&bad</a>', 1, 4, /entity/],
    ['<a/><b/>', 1, 5, /second root/],
    ['<a x="1" x="2"/>', 1, 10, /twice/],
    ['<a>', 1, 1, /never closed/],
    ['<a><!-- x -- y --></a>', 1, 4, /"--"/],
    ['<a>1 < 2</a>', 1, 6, /&lt;/],
    ['<a x="<"/>', 1, 7, /not allowed/],
    ['  <?xml version="1.0"?><a/>', 1, 3, /must come first/],
    ['', 1, 1, /no root/],
  ];
  for (const [text, line, column, msg] of cases) {
    const r = formatXml(text, xmlOpts);
    assert.equal(r.ok, false, text);
    assert.equal(r.line, line, text);
    assert.equal(r.column, column, text);
    assert.match(r.message, msg, text);
  }
  // A DOCTYPE with an internal subset is kept, never read.
  assert.ok(formatXml('<!DOCTYPE r [<!ENTITY e "x">]><r>&e;</r>', xmlOpts).ok);
});

test('xml: deep nesting is refused cleanly, and a long flat file is fast', () => {
  const deep = '<a>'.repeat(LIMITS.json.maxDepth + 1) + '</a>'.repeat(LIMITS.json.maxDepth + 1);
  const r = formatXml(deep, xmlOpts);
  assert.equal(r.ok, false);
  assert.match(r.message, /nested more than/);
  const flat = '<r>' + '<i n="1">x</i>'.repeat(100_000) + '</r>';
  const t = performance.now();
  assert.ok(formatXml(flat, xmlOpts).ok);
  assert.ok(performance.now() - t < 3000);
});

test('config: .env follows dotenv, notes skipped lines and repeated keys', () => {
  const r = configToJson('# top\nexport A=1\nB="line\\none"\nC=\'raw $X\' \nD=plain # note\nE="two\nlines"\nURL=a=b\nA=2\nnot a setting\n9X=bad\n', 'auto', { typed: false });
  assert.equal(r.format, 'env');
  assert.deepEqual(JSON.parse(r.json), { A: '2', B: 'line\none', C: 'raw $X', D: 'plain', E: 'two\nlines', URL: 'a=b' });
  assert.equal(r.keys, 6);
  assert.equal(r.warnings.length, 3);
  assert.match(r.warnings[0], /Line 9: A was already set on line 2/);
  assert.match(r.warnings[1], /Line 10: no "="/);
  assert.match(r.warnings[2], /Line 11: "9X" is not a usable name/);
  assert.deepEqual(JSON.parse(configToJson('N=5\nT=true\nQ="5"\nZ=null\nF=1.50\nBIG=12345678901234567890\n', 'env', { typed: true }).json), { N: 5, T: true, Q: '5', Z: null, F: 1.5, BIG: '12345678901234567890' });
});

test('config: INI sections, lists, quotes and comments', () => {
  const text = 'name = top\n; comment\n# also\n[db]\nhost = "localhost"\nport: 5432\nhosts[] = a\nhosts[] = b\n[db]\nuser=me\nport = 6543\n[empty]\n';
  assert.equal(guessConfigFormat(text), 'ini');
  const r = configToJson(text, 'auto', { typed: true });
  assert.deepEqual(JSON.parse(r.json), { name: 'top', db: { host: 'localhost', port: 6543, hosts: ['a', 'b'], user: 'me' }, empty: {} });
  assert.match(r.warnings.join(' '), /port was already set on line 6 in \[db\]/);
  assert.throws(() => configToJson('   \n', 'auto', { typed: false }), /Paste/);
  assert.throws(() => configToJson('just words\n', 'env', { typed: false }), /No settings/);
});

test('number bases: exact for any length, prefixes, separators and clear errors', () => {
  const r = convertBase('0xFF_FF', 'auto', [2, 8, 10, 16, 36]);
  assert.equal(r.from, 16);
  assert.deepEqual(r.out.map((o) => o.text), ['1111111111111111', '177777', '65535', 'ffff', '1ekf']);
  assert.equal(convertBase('0b1010', 'auto', [10]).out[0].text, '10');
  assert.equal(convertBase('0o17', 'auto', [10]).out[0].text, '15');
  assert.equal(convertBase('-ff', 16, [10]).out[0].text, '-255');
  assert.equal(convertBase('1 000 000', 10, [16]).out[0].text, 'f4240');
  const big = '9'.repeat(200);
  assert.equal(convertBase(convertBase(big, 10, [36]).out[0].text, 36, [10]).out[0].text, big, 'round trip is exact');
  assert.throws(() => convertBase('0x10', 10, [10]), /"x" is not a digit in base 10/, 'a 0x prefix is only read when the base allows it');
  for (const [input, base, msg] of [['1.5', 10, /Whole numbers/], ['8', 8, /not a digit in base 8/], ['g', 16, /not a digit in base 16/], ['', 10, /Type a number/], ['0x', 'auto', /after the prefix/], ['1', 40, /2 to 36/]]) {
    assert.throws(() => convertBase(input, base, [10]), msg, `${input} in ${base}`);
  }
  assert.throws(() => convertBase('1'.repeat(BASE_MAX_CHARS + 1), 2, [10]), /more than/);
  assert.equal(groupDigits('-11111111', 4), '-1111 1111');
  assert.equal(groupDigits('1234567', 3, ','), '1,234,567');
});

test('cron: reads fields as Vixie cron does, and refuses what it cannot run', () => {
  const s = parseCron('0 9 * * MON-FRI');
  assert.deepEqual([...s.weekdays].sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual([...parseCron('* * * * 7').weekdays], [0], '7 is Sunday');
  assert.deepEqual([...parseCron('* * * * mon-sun').weekdays].sort(), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual([...parseCron('5/20 * * * *').minutes], [5, 25, 45]);
  assert.deepEqual([...parseCron('0 0 1-10/3 * *').days], [1, 4, 7, 10]);
  assert.deepEqual([...parseCron('0 0 * JAN,jul *').months], [1, 7]);
  assert.deepEqual(parseCron('@weekly').fields, ['0', '0', '*', '*', '0']);
  for (const [expr, msg] of [['* * *', /5 fields/], ['0 0 * * * *', /6 fields/], ['60 * * * *', /out of range/], ['* * * * FRI-MON', /backwards/], ['*/0 * * * *', /above 0/], ['@reboot', /no times/], ['@often', /not a cron shortcut/], ['1,,2 * * * *', /empty item/], ['', /Type a cron/]]) {
    assert.throws(() => parseCron(expr), msg, expr);
  }
  assert.equal(describeCron('*/15 * * * *'), 'Every 15 minutes');
  assert.equal(describeCron('0 9 * * 1-5'), 'At 09:00, Monday through Friday');
});

test('cron: next runs in UTC, with the either-day rule and impossible dates', () => {
  const from = new Date(Date.UTC(2026, 11, 25, 3, 0)); // a Friday
  const iso = (expr, n = 3) => nextCronRuns(parseCron(expr), from, n, 'utc').map((d) => d.toISOString().slice(0, 16));
  assert.deepEqual(iso('*/15 * * * *'), ['2026-12-25T03:15', '2026-12-25T03:30', '2026-12-25T03:45'], 'strictly after now');
  assert.deepEqual(iso('0 9 * * MON-FRI'), ['2026-12-25T09:00', '2026-12-28T09:00', '2026-12-29T09:00']);
  assert.deepEqual(iso('0 12 13 * 5', 2), ['2026-12-25T12:00', '2027-01-01T12:00'], 'day 13 or any Friday');
  assert.deepEqual(iso('0 0 */2 * 5', 2), ['2027-01-01T00:00', '2027-01-08T00:00'], 'a day field starting with * does not widen the days');
  assert.deepEqual(iso('0 0 29 2 *', 1), ['2028-02-29T00:00']);
  assert.deepEqual(iso('0 0 30 2 *'), [], '30 February never comes');
});

test('sql: lays out queries per dialect and explains what it cannot read', () => {
  const out = formatSql("select a, b from t where x = 1 and y in (select id from u) order by a; insert into t values (1,'select')", { dialect: 'postgresql', indent: 2, keywordCase: 'upper' });
  assert.match(out, /^SELECT\n  a,\n  b\nFROM\n  t\nWHERE\n  x = 1\n  AND y IN \(/);
  assert.match(out, /'select'/, 'strings stay as written');
  assert.match(out, /;\n\nINSERT INTO/);
  assert.match(formatSql('SELECT a FROM t', { dialect: 'mysql', indent: 'tab', keywordCase: 'lower' }), /^select\n\ta\nfrom\n\tt\n$/);
  assert.throws(() => formatSql('select from where (', { dialect: 'sql', indent: 2, keywordCase: 'upper' }), /could not read this near line 1/);
  assert.throws(() => formatSql('  ', { dialect: 'sql', indent: 2, keywordCase: 'upper' }), /Paste some SQL/);
});

test('code: guesses the language and beautifies HTML, CSS and JavaScript', () => {
  assert.deepEqual(['<div>', '.a { color: red }', 'function f(){}', '@media (x) {}', 'body,html{margin:0}', 'const a = {b: 1}'].map(guessLanguage), ['html', 'css', 'js', 'css', 'css', 'js']);
  assert.equal(beautifyCode('function f(a){if(a){return 1}}', 'js', 2), 'function f(a) {\n  if (a) {\n    return 1\n  }\n}\n');
  assert.equal(beautifyCode('a{color:red}', 'css', 4), 'a {\n    color: red\n}\n');
  assert.equal(beautifyCode('<ul><li>a</li></ul>', 'html', 'tab'), '<ul>\n\t<li>a</li>\n</ul>\n');
  assert.equal(beautifyCode('var s = "\\x41";', 'js', 2), 'var s = "\\x41";\n', 'escapes are not unpacked');
});

test('code: minifies JavaScript, CSS and HTML safely', async () => {
  const js = await minifyCode('function add(first, second) {\n  // sum\n  return first + second;\n}\nconsole.log(add(1, 2));\n', 'js');
  assert.equal(js.text, 'function add(d,n){return d+n}console.log(add(1,2));');
  assert.ok(js.after < js.before);
  assert.match((await minifyCode('import x from "./x.js";\nexport const y = x;\n', 'js')).text, /^import/);
  await assert.rejects(minifyCode('function (', 'js'), /Line 1, column 10/);
  assert.equal((await minifyCode('a {\n  color: #ff0000;\n}\n/* c */\nb { }\n', 'css')).text, 'a{color:red}');
  const html = await minifyCode('<!-- drop -->\n<p  class="a"   >Hello\n  world&nbsp; \u00a0x</p>\n<!--[if IE]>old<![endif]-->\n<pre>  keep\n  me </pre><textarea> a  b </textarea>\n<style> a { color: red } </style><script> var a = 1 ; </script><script type="text/x-template"> <b> </script><script>not ( js</script><br />\n', 'html');
  assert.equal(html.text, '<p class="a">Hello world&nbsp; \u00a0x</p> <!--[if IE]>old<![endif]--> <pre>  keep\n  me </pre><textarea> a  b </textarea> <style>a{color:red}</style><script>var a=1;</script><script type="text/x-template"> <b> </script><script>not ( js</script><br/>\n');
  assert.equal(html.notes.length, 1);
});

test('html to markdown: headings, links, lists, tables and code; scripts and styles dropped', () => {
  const md = htmlToMarkdown('<head><title>T</title><script>alert(1)</script></head><h1>Title</h1><p>Some <strong>bold</strong>, <em>it</em> and <a href="/x/">a link</a>.</p><ul><li>one</li><li>two</li></ul><ol start="3"><li>c</li></ol><table><tr><th>A</th></tr><tr><td>1</td></tr></table><pre><code>x = 1</code></pre><style>p{}</style><form><input value="secret"></form><p><del>gone</del></p>', { headings: 'atx', bullet: '-' });
  assert.equal(md, '# Title\n\nSome **bold**, _it_ and [a link](/x/).\n\n- one\n- two\n\n3. c\n\n| A |\n| --- |\n| 1 |\n\n```\nx = 1\n```\n\n~~gone~~\n');
  assert.match(htmlToMarkdown('<h2>Hi</h2>', { headings: 'setext', bullet: '*' }), /^Hi\n-+\n$/);
  assert.throws(() => htmlToMarkdown('<script>x</script>', { headings: 'atx', bullet: '-' }), /no text/);
});

test('browser tools: a two-letter word matches whole words only, so "js" never finds JSON (D22 batch 9)', () => {
  const list = [
    { slug: 'json-formatter', name: 'JSON formatter', group: 'Data', intro: 'Format, check and minify JSON.', words: 'Format and minify JSON' },
    { slug: 'code-minifier', name: 'Code minifier', group: 'Developer', intro: 'Make HTML, CSS and JavaScript smaller.', words: 'Minify HTML, CSS and JavaScript' },
    { slug: 'code-beautifier', name: 'Code beautifier', group: 'Developer', intro: 'Re-indent HTML, CSS and JavaScript.', words: 'Beautify HTML, CSS and JavaScript' },
    { slug: 'qr-code-generator', name: 'QR code generator', group: 'Images', intro: 'Make a QR code.', words: 'Make a QR code' },
  ];
  const names = (q) => matchBrowserTools(q, list).map((t) => t.name);
  assert.deepEqual(names('minify js'), ['Code minifier']);
  assert.deepEqual(names('js beautifier'), ['Code beautifier']);
  assert.deepEqual(names('qr'), ['QR code generator']);
  assert.deepEqual(names('json'), ['JSON formatter']);
});

// --- D22 batch 10: everyday calculators ---

test('dates: month ends, leap years, both directions and working days', () => {
  const D = (t) => parseDay(t);
  assert.equal(spanText(between(D('2024-01-31'), D('2024-02-29'))), '1 month');
  assert.equal(spanText(between(D('2023-01-31'), D('2023-03-01'))), '1 month and 1 day');
  assert.equal(spanText(between(D('2026-01-01'), D('2026-01-01'))), '0 days');
  const back = between(D('2026-12-25'), D('2026-12-18'));
  assert.equal(back.backwards, true);
  assert.equal(back.totalDays, 7);
  assert.equal(between(D('2026-12-21'), D('2026-12-28')).workingDays, 5);
  assert.equal(between(D('2026-01-01'), D('2026-12-31'), true).totalDays, 365);
  assert.equal(longDay(D('2026-12-25')), 'Friday, 25 December 2026');
  assert.equal(longDay(D('0001-01-01')), 'Monday, 1 January 1');
  assert.equal(dayNumber(D('1970-01-01')), 0);
  assert.throws(() => parseDay('2026-02-29'), /does not exist/);
  assert.throws(() => parseDay(''), /missing/);
});

test('age: years, months and days; 29 February birthdays fall on 28 February', () => {
  const a = ageOn(parseDay('1990-06-15'), parseDay('2026-12-25'));
  assert.equal(spanText(a), '36 years, 6 months and 10 days');
  assert.equal(isoDay(a.nextBirthday), '2027-06-15');
  assert.equal(a.daysToBirthday, 172);
  assert.equal(a.turns, 37);
  const leap = ageOn(parseDay('2000-02-29'), parseDay('2001-02-28'));
  assert.equal(spanText(leap), '1 year');
  assert.equal(leap.daysToBirthday, 0);
  assert.throws(() => ageOn(parseDay('2030-01-01'), parseDay('2026-01-01')), /after/);
});

test('date calculator: months clamp to the month end; working days skip weekends', () => {
  const none = { years: 0, months: 0, weeks: 0, days: 0, workingDays: false };
  assert.equal(isoDay(shiftDay(parseDay('2026-01-31'), { ...none, months: 1 }, 1)), '2026-02-28');
  assert.equal(isoDay(shiftDay(parseDay('2026-03-31'), { ...none, months: 1 }, -1)), '2026-02-28');
  assert.equal(isoDay(shiftDay(parseDay('2026-12-25'), { ...none, days: 5, workingDays: true }, 1)), '2027-01-01');
  assert.equal(isoDay(addBusinessDays(parseDay('2026-12-28'), -1)), '2026-12-25');
  assert.equal(isoDay(shiftDay(parseDay('2026-12-25'), { ...none, years: 1, weeks: 2 }, 1)), '2028-01-08');
  assert.throws(() => shiftDay(parseDay('2026-01-01'), { ...none, days: 1.5 }, 1), /whole number/);
  assert.throws(() => shiftDay(parseDay('9999-12-01'), { ...none, months: 1 }, 1), /outside/);
});

test('percentages: five questions, the working shown, no division by 0', () => {
  assert.equal(percent('of', 15, 200).sentence, '15% of 200 is 30.');
  assert.equal(percent('what', 30, 120).value, 25);
  assert.equal(percent('change', 80, 100).sentence, 'From 80 to 100 is an increase of 25%.');
  assert.equal(percent('change', 100, 80).sentence, 'From 100 to 80 is a decrease of 20%.');
  assert.equal(percent('increase', 10, 50).value, 55);
  assert.equal(percent('decrease', 20, 50).value, 40);
  assert.throws(() => percent('what', 1, 0), /cannot be 0/);
  assert.throws(() => percent('change', 0, 5), /from 0/);
  assert.equal(readNumber('1,234.5'), 1234.5);
  assert.equal(readNumber(' 12% '), 12);
  assert.throws(() => readNumber('12abc'), /not a number/);
  assert.equal(showNumber(0.1 + 0.2), '0.3');
  assert.equal(showNumber(123456789.123), '123,456,789.1');
});

test('units: exact definitions, temperature offsets, absolute zero refused', () => {
  const at = (kind, v, from, to) => convertUnits(kind, v, from).find((r) => r.unit.id === to).value;
  assert.equal(showNumber(at('length', 1, 'mi', 'km')), '1.609344');
  assert.equal(showNumber(at('length', 1, 'ft', 'in')), '12');
  assert.equal(showNumber(at('mass', 1, 'kg', 'lb')), '2.204622622');
  assert.equal(showNumber(at('volume', 1, 'gal', 'l')), '3.785411784');
  assert.equal(showNumber(at('volume', 1, 'cup', 'tbsp')), '16');
  assert.equal(showNumber(at('area', 1, 'acre', 'm2')), '4,046.856422');
  assert.equal(showNumber(at('temperature', 100, 'c', 'f')), '212');
  assert.equal(showNumber(at('temperature', 32, 'f', 'k')), '273.15');
  assert.equal(showNumber(at('data', 1, 'gib', 'mb')), '1,073.741824');
  assert.throws(() => convertUnits('temperature', -300, 'c'), /absolute zero/);
  for (const k of UNIT_KINDS) assert.ok(k.pair.every((id) => k.units.some((u) => u.id === id)), k.id);
});

test('time zones: offsets, the day before, skipped and repeated clock times', () => {
  const m = momentIn('Asia/Kolkata', { y: 2026, m: 12, d: 25, h: 9, mi: 0 });
  assert.equal(new Date(m.ms).toISOString(), '2026-12-25T03:30:00.000Z');
  const [utc, ny, adl] = readZones(m.ms, ['UTC', 'America/New_York', 'Australia/Adelaide'], { y: 2026, m: 12, d: 25 });
  assert.deepEqual([utc.time, utc.offset], ['03:30', 'UTC']);
  assert.deepEqual([ny.time, ny.offset, ny.dayShift], ['22:30', 'UTC−5', -1]);
  assert.deepEqual([adl.time, adl.offset], ['14:00', 'UTC+10:30']);
  assert.equal(zoneOffset('America/New_York', Date.UTC(2026, 6, 1)), -240);
  assert.throws(() => momentIn('America/New_York', { y: 2026, m: 3, d: 8, h: 2, mi: 30 }), /does not exist/);
  const twice = momentIn('America/New_York', { y: 2026, m: 11, d: 1, h: 1, mi: 30 });
  assert.equal(twice.repeated, true);
  assert.equal(new Date(twice.ms).toISOString(), '2026-11-01T05:30:00.000Z');
  assert.throws(() => momentIn('Mars/Olympus', { y: 2026, m: 1, d: 1, h: 0, mi: 0 }), /does not know/);
  assert.equal(currentZone('Asia/Calcutta'), 'Asia/Kolkata');
  assert.equal(currentZone('Europe/Paris'), 'Europe/Paris');
  const zones = allZones();
  assert.ok(zones.length > 300 && !zones.includes('Asia/Calcutta') && !zones.includes('Asia/Kolkata') && new Set(zones).size === zones.length);
});

test('browser tools: everyday questions find the calculators (D22 batch 10)', () => {
  const list = [
    { slug: 'time-zone-converter', name: 'Time zone converter', group: 'Everyday', intro: 'See a date and time from one city in other time zones, daylight saving included.', words: 'Convert a time between time zones' },
    { slug: 'unit-converter', name: 'Unit converter', group: 'Everyday', intro: 'Convert length, weight, temperature, volume, area, speed, file size and time.', words: 'Convert units: length, weight, temperature and more' },
    { slug: 'percentage-calculator', name: 'Percentage calculator', group: 'Everyday', intro: 'Find a percentage of a number, a percentage change, or add and take off a percentage.', words: 'Work out percentages' },
    { slug: 'date-difference-calculator', name: 'Days between dates', group: 'Everyday', intro: 'Count the days, weeks, months and working days between two dates.', words: 'Count the days between two dates' },
    { slug: 'age-calculator', name: 'Age calculator', group: 'Everyday', intro: 'Find an age in years, months and days, and the days to the next birthday.', words: 'Work out an age' },
    { slug: 'timestamp-converter', name: 'Unix timestamp converter', group: 'Developer', intro: 'Turn a Unix timestamp into a date, or a date into a timestamp.', words: 'Convert a Unix timestamp' },
  ];
  const first = (q) => matchBrowserTools(q, list)[0]?.slug;
  assert.equal(first('timezone converter'), 'time-zone-converter');
  assert.equal(first('kg to lbs'), 'unit-converter');
  assert.equal(first('celsius to fahrenheit'), 'unit-converter');
  assert.equal(first('percent'), 'percentage-calculator');
  assert.equal(first('how many days between dates'), 'date-difference-calculator');
  assert.equal(first('how old am i'), 'age-calculator');
  assert.equal(first('calculate age'), 'age-calculator');
  assert.equal(first('unix timestamp'), 'timestamp-converter');
});

for (const [name, fn] of tests) {
  try {
    await fn();
    passed++;
  } catch (err) {
    console.error(`✗ ${name}\n  ${err.message}`);
    process.exitCode = 1;
  }
}
if (outbound > 0) {
  console.error(`✗ ${outbound} outbound network attempt(s) during the tests`);
  process.exitCode = 1;
}
console.log(`${passed} tests passed.${process.exitCode ? ` ${tests.length - passed} failed.` : ''}`);
