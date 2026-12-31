import { test as base, expect, type Page } from '@playwright/test';

/** The pages every change is checked on. Add a page here when a new kind of page ships. */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'tools', path: '/tools/' },
  { name: 'tools-search', path: '/tools/?q=meeting%20notes&skill=beginner' },
  { name: 'tool', path: '/tools/chatgpt/' },
  { name: 'alternatives', path: '/alternatives/chatgpt/' },
  { name: 'best', path: '/best/video-editing/' },
  { name: 'best-free', path: '/best/chat-assistant/free/' },
  { name: 'categories', path: '/categories/' },
  { name: 'category', path: '/categories/video/' },
  { name: 'compare', path: '/compare/' },
  { name: 'compare-pair', path: '/compare/chatgpt-vs-claude/' },
  { name: 'compare-custom', path: '/compare/custom/' },
  { name: 'pipelines', path: '/pipelines/' },
  { name: 'pipeline', path: '/pipelines/start-a-youtube-channel/' },
  { name: 'trending', path: '/trending/' },
  { name: 'changes', path: '/changes/' },
  { name: 'weekly', path: '/weekly/' },
  { name: 'weekly-archive', path: '/weekly/archive/' },
  { name: 'assessment', path: '/start/' },
  { name: 'dashboard', path: '/dashboard/' },
  { name: 'about', path: '/about/' },
  { name: 'connector', path: '/connector/' },
  { name: 'audience', path: '/for/students/' },
  { name: 'india', path: '/india/' },
  { name: 'prompts', path: '/prompts/' },
  { name: 'agent-ready', path: '/agent-ready/' },
  { name: 'toolbox', path: '/toolbox/' },
  { name: 'toolbox-pdf', path: '/toolbox/merge-pdf/' },
  { name: 'toolbox-pdf-hub', path: '/toolbox/pdf/' },
  { name: 'toolbox-images-to-pdf', path: '/toolbox/images-to-pdf/' },
  { name: 'toolbox-image-hub', path: '/toolbox/image/' },
  { name: 'toolbox-crop-image', path: '/toolbox/crop-image/' },
  { name: 'toolbox-json', path: '/toolbox/json-formatter/' },
  { name: 'toolbox-data-hub', path: '/toolbox/data/' },
  { name: 'toolbox-csv-to-json', path: '/toolbox/csv-to-json/' },
  { name: 'toolbox-text-hub', path: '/toolbox/text/' },
  { name: 'toolbox-text-diff', path: '/toolbox/text-diff/' },
  { name: 'toolbox-developer-hub', path: '/toolbox/developer/' },
  { name: 'toolbox-jwt-decoder', path: '/toolbox/jwt-decoder/' },
  { name: 'toolbox-clean-ai-text', path: '/toolbox/clean-ai-text/' },
  { name: 'not-found', path: '/no-such-page/', status: 404 },
] as const;

/** A saved plan, so the dashboard shows top tools and proven paths without signing in. */
const GUEST_PROFILE = { goals: ['create', 'work'], tasks: ['video', 'audio', 'code'], interests: ['youtube', 'music'], skill: 'beginner', budget: 'freemium' };

// The site under test: the local server, or the live site when BASE_URL is set (the live check).
const SITE = process.env.BASE_URL ? new URL(process.env.BASE_URL).origin : null;
const isLocal = (url: string) =>
  (SITE !== null && url.startsWith(SITE + '/')) || /^(https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/|data:|blob:|about:)/.test(url);
// On the live site Cloudflare injects its own bot-detection script, which the site's strict CSP refuses
// (a known console message, see docs/HANDOFF.md). It is not the site's code, so the live check ignores it.
const cloudflareNoise = (text: string) =>
  SITE !== null && /Content Security Policy|cdn-cgi\/challenge-platform/i.test(text) && /inline|cdn-cgi/i.test(text);

/**
 * Every test gets a page that never leaves the local server (no Google sign-in, no analytics), with a saved plan,
 * and that records its own errors: uncaught exceptions, console errors and failed local requests.
 */
export const test = base.extend<{ problems: string[]; scene: boolean | 'slow' }>({
  // The home page's 3D scene (U24) is off unless a test asks for it, so every machine draws the same page, with or
  // without graphics hardware. Off, the browser answers as one with no WebGL 2. On, software graphics are allowed:
  // the page itself refuses them (they would stutter for a real visitor), so the renderer's name is kept from it.
  // The scene also judges its own speed by the time between frames, and stands down when they run long. Software
  // graphics are slow, so it is given a steady clock here: 60 frames a second, or 5 with 'slow' to test that guard.
  scene: [false, { option: true }],
  page: async ({ page, scene }, use) => {
    await page.addInitScript((on) => {
      const get = HTMLCanvasElement.prototype.getContext as (this: HTMLCanvasElement, type: string, options?: object) => unknown;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: object) {
        if (type !== 'webgl2') return get.call(this, type, options);
        if (!on) return null;
        const context = get.call(this, type, { ...options, failIfMajorPerformanceCaveat: false }) as WebGL2RenderingContext | null;
        if (context) {
          const extension = context.getExtension.bind(context);
          context.getExtension = ((name: string) => (name === 'WEBGL_debug_renderer_info' ? null : extension(name))) as WebGL2RenderingContext['getExtension'];
        }
        return context;
      } as HTMLCanvasElement['getContext'];
      if (!on) return;
      const gap = on === 'slow' ? 200 : 1000 / 60;
      const nextFrame = window.requestAnimationFrame.bind(window);
      let real = -1;
      let clock = 0;
      window.requestAnimationFrame = (callback) =>
        nextFrame((now) => {
          if (now !== real) {
            real = now;
            clock += gap;
          }
          callback(clock);
        });
    }, scene);
    await use(page);
  },
  problems: async ({ page }, use) => {
    const problems: string[] = [];
    await page.route('**/*', (route) => (isLocal(route.request().url()) ? route.continue() : route.abort('blockedbyclient')));
    await page.addInitScript((profile) => {
      try {
        localStorage.setItem('atv_guest_profile_v2', JSON.stringify(profile));
        localStorage.setItem('atv_guest_saved_v2', JSON.stringify(['chatgpt', 'canva']));
      } catch {}
    }, GUEST_PROFILE);
    // A cancelled page fade ("Transition was aborted") is handled by the site itself (THEME_SCRIPT in src/lib/theme.mjs),
    // so it is no longer ignored here: if it shows again, that is a real error, locally and on the live site.
    page.on('pageerror', (err) => problems.push(`Uncaught error: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const where = msg.location().url;
      // Blocked outside requests (Google sign-in, Firebase) are expected here, not a site fault. "Failed to load
      // resource" is skipped too: failed local files are caught below with their address (and a 404 page's own 404 is fine).
      if ((where && !isLocal(where)) || /ERR_BLOCKED_BY_CLIENT|blockedbyclient|net::ERR_FAILED|^Failed to load resource/i.test(msg.text())) return;
      if (cloudflareNoise(msg.text()) || (SITE !== null && where.includes('/cdn-cgi/'))) return;
      problems.push(`Console error: ${msg.text()}`);
    });
    // A file still loading when the page navigates away is cancelled by the browser (net::ERR_ABORTED). That is
    // the navigation, not a broken file. A request belongs to the document that was showing when it started (counted
    // by main-frame commits); if a navigation away from that document was asked for at any time, its aborted requests
    // are left behind, even ones a lazy image started after the navigation began but before the new page replaced it.
    let commits = 0;
    const navigatedAway = new Set<number>();
    const startedIn = new WeakMap<object, number>();
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) commits++;
    });
    page.on('request', (req) => {
      if (req.isNavigationRequest() && req.frame() === page.mainFrame()) navigatedAway.add(commits);
      else startedIn.set(req, commits);
    });
    page.on('requestfailed', (req) => {
      const leftBehind = req.failure()?.errorText === 'net::ERR_ABORTED' && navigatedAway.has(startedIn.get(req) ?? -1);
      if (isLocal(req.url()) && !req.url().includes('/cdn-cgi/') && !leftBehind) problems.push(`Request failed: ${req.url()} (${req.failure()?.errorText})`);
    });
    page.on('response', (res) => {
      const url = res.url();
      if (isLocal(url) && !url.includes('/cdn-cgi/') && res.status() >= 400 && res.request().resourceType() !== 'document') problems.push(`HTTP ${res.status()}: ${url}`);
    });
    await use(problems);
  },
});

/** Open a page and wait until it has settled: scripts loaded, islands rendered, fonts in, lazy images loaded. */
export const openSettled = async (page: Page, path: string) => {
  const response = await page.goto(path, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  return response;
};

/** Scroll through the page so lazy images load, then return to the top. */
export const loadLazyImages = async (page: Page) => {
  await page.evaluate(async () => {
    const step = window.innerHeight;
    const end = Math.min(document.documentElement.scrollHeight, 6000);
    for (let y = 0; y < end; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState('networkidle');
};

export { expect };
