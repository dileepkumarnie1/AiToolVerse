// Copies Firebase's sign-in helper pages into public/__/auth/, so Google's account chooser says
// "to continue to aitoolverse.ai" instead of "<project>.firebaseapp.com".
// This is the "self-host the helper code" option in Firebase's guide to custom auth domains:
// https://firebase.google.com/docs/auth/web/redirect-best-practices
// The site then sets PUBLIC_FIREBASE_AUTH_DOMAIN=aitoolverse.ai (see .env.example).
//
// Re-run now and then to pick up Firebase's updates:
//   node scripts/auth-helper.mjs <firebase-project-id>   (defaults to PUBLIC_FIREBASE_PROJECT_ID)
// handler and iframe are saved as .html; Cloudflare serves /__/auth/handler from handler.html
// without a redirect, which matters because the pages load their scripts by relative path.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/catalog.mjs';

const project = process.argv[2] ?? process.env.PUBLIC_FIREBASE_PROJECT_ID;
if (!project) {
  console.error('Usage: node scripts/auth-helper.mjs <firebase-project-id>');
  process.exit(1);
}
const files = { handler: 'handler.html', 'handler.js': 'handler.js', 'experiments.js': 'experiments.js', iframe: 'iframe.html', 'iframe.js': 'iframe.js' };
const dir = join(ROOT, 'public/__/auth');
mkdirSync(dir, { recursive: true });
for (const [remote, local] of Object.entries(files)) {
  const res = await fetch(`https://${project}.firebaseapp.com/__/auth/${remote}`);
  if (!res.ok) throw new Error(`${remote}: HTTP ${res.status}`);
  writeFileSync(join(dir, local), Buffer.from(await res.arrayBuffer()));
  console.log(`public/__/auth/${local}`);
}
