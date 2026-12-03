// Draws the image shown when a page is shared (Open Graph / social cards): public/og.png, 1200×630.
// Run after changing the wording or design:  node scripts/og-image.mjs
// Tool and pipeline counts are rounded down so the image stays true as the catalog changes.
import sharp from 'sharp';
import { join } from 'node:path';
import { ROOT, readTools } from './lib/catalog.mjs';
import { readFileSync } from 'node:fs';

const tools = readTools().length;
const pipelines = JSON.parse(readFileSync(join(ROOT, 'src/data/pipelines.json'), 'utf8')).length;
const roundDown = (n, step) => Math.floor(n / step) * step;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="mark" x1="5" y1="4" x2="27" y2="28" gradientUnits="userSpaceOnUse">
      <stop stop-color="#8b6bff"/><stop offset="0.55" stop-color="#e052f0"/><stop offset="1" stop-color="#22c8e6"/>
    </linearGradient>
    <linearGradient id="text" x1="0" y1="0" x2="1" y2="0">
      <stop stop-color="#a48bff"/><stop offset="0.55" stop-color="#e86bf5"/><stop offset="1" stop-color="#3ddcf3"/>
    </linearGradient>
    <radialGradient id="glow1" cx="0.15" cy="0.1" r="0.7"><stop stop-color="#8b6bff" stop-opacity="0.35"/><stop offset="1" stop-color="#8b6bff" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2" cx="0.95" cy="0.95" r="0.6"><stop stop-color="#22c8e6" stop-opacity="0.25"/><stop offset="1" stop-color="#22c8e6" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#0b0b14"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  <g transform="translate(80 80) scale(3.4)" fill="none">
    <path d="M16 5.5 6.2 26M16 5.5 25.8 26M10.4 17.2h11.2" stroke="url(#mark)" stroke-width="2.1" stroke-linecap="round"/>
    <circle cx="16" cy="5.5" r="3.2" fill="url(#mark)"/><circle cx="6.2" cy="26" r="2.6" fill="url(#mark)"/>
    <circle cx="25.8" cy="26" r="2.6" fill="url(#mark)"/><circle cx="10.4" cy="17.2" r="1.9" fill="url(#mark)"/>
    <circle cx="21.6" cy="17.2" r="1.9" fill="url(#mark)"/>
  </g>
  <text x="200" y="152" font-family="DejaVu Sans, Arial, sans-serif" font-size="56" font-weight="700" fill="#ffffff">AI<tspan fill="url(#text)">ToolVerse</tspan></text>
  <text x="80" y="330" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="700" fill="#ffffff">Find the right AI tool,</text>
  <text x="80" y="415" font-family="DejaVu Sans, Arial, sans-serif" font-size="68" font-weight="700" fill="url(#text)">and the steps to use it.</text>
  <text x="80" y="520" font-family="DejaVu Sans, Arial, sans-serif" font-size="32" fill="#b8b8cc">${roundDown(tools, 100)}+ tools · ${pipelines} step-by-step pipelines · side-by-side comparisons</text>
  <text x="80" y="575" font-family="DejaVu Sans, Arial, sans-serif" font-size="28" fill="#8a8aa3">aitoolverse.ai</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(join(ROOT, 'public/og.png'));
console.log(`Wrote public/og.png (${roundDown(tools, 100)}+ tools, ${pipelines} pipelines)`);
