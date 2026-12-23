import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { THEME_SCRIPT } from './src/lib/theme.mjs';

// Sitemap "last modified" dates, only where the site knows one: a tool page's last check (or the day it
// was added) and a weekly issue's date. Other pages carry none rather than a made-up date.
const readJsonDir = (dir) => readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')));
const lastmodByPath = new Map([
  ...readJsonDir('./src/data/tools').map((t) => [`/tools/${t.slug}/`, t.reviewedAt ?? t.addedAt]),
  ...readJsonDir('./src/data/weekly').map((w) => [`/weekly/${w.slug}/`, w.date]),
]);

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');
const authDomain = env.PUBLIC_FIREBASE_AUTH_DOMAIN || '';
// Google One Tap (src/lib/auth.ts) loads Google's sign-in script, frame and stylesheet; only allowed when it is on.
const oneTap = Boolean(env.PUBLIC_GOOGLE_CLIENT_ID);
const gsi = 'https://accounts.google.com/gsi/';
// The newsletter sign-up form posts straight to the provider, so its address must be allowed.
const newsletterOrigin = env.PUBLIC_NEWSLETTER_ACTION ? new URL(env.PUBLIC_NEWSLETTER_ACTION).origin : '';
if (newsletterOrigin && !newsletterOrigin.startsWith('https://')) throw new Error('PUBLIC_NEWSLETTER_ACTION must be an https address');
// Cloudflare Web Analytics (cookie-free page counts): its script and the address it reports to, only when a site key is set.
const analytics = Boolean(env.PUBLIC_CF_ANALYTICS_SITE);
if (analytics && !/^[a-f0-9]{32}$/.test(env.PUBLIC_CF_ANALYTICS_SITE)) throw new Error('PUBLIC_CF_ANALYTICS_SITE must be the 32-character site key from Cloudflare Web Analytics');

// Only public, domain-restricted values may use the PUBLIC_ prefix; they ship to every browser.
const leaked = Object.keys(env).filter((k) => /SECRET|PRIVATE|SERVICE_ACCOUNT|GEMINI|OPENAI|ANTHROPIC|TOKEN/i.test(k));
if (leaked.length) throw new Error(`Refusing to expose secret-looking env vars to the browser: ${leaked.join(', ')}`);

export default defineConfig({
  site: 'https://aitoolverse.ai',
  trailingSlash: 'always',
  markdown: { syntaxHighlight: false },
  // Render pages in parallel; the social preview images (src/pages/og/) make the build CPU-bound.
  build: { concurrency: 4 },
  integrations: [react(), sitemap({
      filter: (page) => !/\/(dashboard|suggest|plan|stack)\//.test(page),
      serialize: (item) => {
        const lastmod = lastmodByPath.get(new URL(item.url).pathname);
        return lastmod ? { ...item, lastmod: new Date(`${lastmod}T00:00:00Z`).toISOString() } : item;
      },
    })],
  vite: {
    plugins: [tailwindcss()],
    // Never inline a font as a data: URL: the CSP only allows fonts from 'self'.
    build: { assetsInlineLimit: (file) => (/\.(woff2?|ttf|otf)$/.test(file) ? false : undefined) },
  },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "base-uri 'self'",
        "object-src 'none'",
        `form-action 'self'${newsletterOrigin ? ` ${newsletterOrigin}` : ''}`,
        "font-src 'self'",
        // Profile photos: Google (lh3) and GitHub (avatars) sign-ins. blob: shows images the toolbox makes on the device.
        "img-src 'self' data: blob: https://lh3.googleusercontent.com https://avatars.githubusercontent.com",
        [
          "connect-src 'self'",
          'https://identitytoolkit.googleapis.com',
          'https://securetoken.googleapis.com',
          'https://firestore.googleapis.com',
          'https://firebaseinstallations.googleapis.com',
          'https://content-firebaseappcheck.googleapis.com',
          'https://www.google.com',
          ...(oneTap ? [gsi] : []),
          ...(analytics ? ['https://cloudflareinsights.com'] : []),
        ].join(' '),
        `frame-src https://www.google.com https://recaptcha.google.com${authDomain ? ` https://${authDomain}` : ''}${oneTap ? ` ${gsi}` : ''}`,
      ],
      scriptDirective: {
        resources: ["'self'", 'https://apis.google.com', 'https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/', ...(oneTap ? [`${gsi}client`] : []), ...(analytics ? ['https://static.cloudflareinsights.com/beacon.min.js'] : [])],
        // The one hand-written inline script: it sets the light or dark look before first paint (see Base.astro).
        hashes: [`sha256-${createHash('sha256').update(THEME_SCRIPT).digest('base64')}`],
      },
      ...(oneTap ? { styleDirective: { resources: ["'self'", `${gsi}style`] } } : {}),
    },
  },
});
