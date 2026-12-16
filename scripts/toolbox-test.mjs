// Tests for D15: the browser toolbox logic in src/lib/toolbox/ (PDF, image, QR, text count, JSON).
// Needs Node 22.18+ (runs TypeScript directly). `npm run test:toolbox`.
// Fixtures are made here, synthetic; no real documents or photos.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import jsQR from 'jsqr';
import { PDFDocument } from 'pdf-lib';
import { isToolboxError } from '../src/lib/toolbox/errors.ts';
import { compressImage, clampQuality, fitWithin, checkPixels } from '../src/lib/toolbox/image.ts';
import { checkJson, formatJson, minifyJson } from '../src/lib/toolbox/json.ts';
import { checkFiles, formatBytes, LIMITS } from '../src/lib/toolbox/limits.ts';
import { everyNPages, extractPages, mergePdfs, pageCount, parsePageRanges, reorderPages, splitPdf } from '../src/lib/toolbox/pdf.ts';
import { makeQr, qrPixels, qrSvg } from '../src/lib/toolbox/qr.ts';
import { sniff } from '../src/lib/toolbox/sniff.ts';
import { countText } from '../src/lib/toolbox/text.ts';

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
  assert.match(big.message, /"big\.pdf" is 50 MB\. The limit is 50 MB per file\./);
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

// --- Image (the browser parts are faked; U14 checks them in a real browser) ---
const fakeEnv = (w, h, { outType, outBytes = 100 } = {}) => {
  const calls = { closed: 0, encoded: null };
  return {
    calls,
    env: {
      decode: async () => ({ width: w, height: h, source: 'bitmap', close: () => calls.closed++ }),
      encode: async (src, size, type, quality) => {
        calls.encoded = { src, size, type, quality };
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

// --- Nothing leaves the device ---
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
