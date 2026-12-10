// A tiny static server for a built site, used by the visual check (playwright.config.ts).
// Serves SITE_DIR (default dist) like Cloudflare does: /path/ -> /path/index.html, unknown paths -> 404.html with 404.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.env.SITE_DIR || 'dist');
const port = Number(process.env.PORT || 4400);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.webmanifest': 'application/manifest+json',
};

const fileFor = async (urlPath) => {
  const clean = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, clean);
  if (!file.startsWith(root)) return null;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    return null;
  }
};

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://x').pathname;
  // The site uses trailing slashes; send /pipelines to /pipelines/ as Cloudflare does.
  if (!extname(path) && !path.endsWith('/') && (await fileFor(path + '/'))) {
    res.writeHead(301, { location: path + '/' }).end();
    return;
  }
  const file = await fileFor(path);
  const status = file ? 200 : 404;
  const body = await readFile(file ?? join(root, '404.html')).catch(() => 'Not found');
  res.writeHead(status, { 'content-type': types[file ? extname(file) : '.html'] ?? 'application/octet-stream' }).end(body);
}).listen(port, '127.0.0.1', () => console.log(`Serving ${root} on http://127.0.0.1:${port}`));
