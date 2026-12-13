import { PAGES, expect, openSettled, test } from './pages';

// Blocking checks: a page that fails one of these is broken, whatever it looks like.

for (const p of PAGES) {
  test(`${p.name} loads cleanly`, async ({ page, problems }) => {
    const response = await openSettled(page, p.path);
    expect(response?.status(), 'HTTP status').toBe('status' in p ? p.status : 200);
    await expect(page.locator('h1').first(), 'page has a visible heading').toBeVisible();
    await expect(page.locator('header').first(), 'site header').toBeVisible();
    await expect(page.locator('footer').first(), 'site footer').toBeAttached();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, 'page scrolls sideways (something is wider than the screen)').toBeLessThanOrEqual(1);

    const brokenImages = await page.evaluate(() =>
      [...document.images].filter((img) => img.complete && img.naturalWidth === 0 && img.src.startsWith(location.origin)).map((img) => img.src),
    );
    expect(brokenImages, 'broken images').toEqual([]);
    expect(problems, 'errors on the page').toEqual([]);
  });
}

test('search palette finds tools', async ({ page, problems }, info) => {
  test.skip(info.project.name === 'mobile', 'keyboard shortcut is a desktop feature');
  await openSettled(page, '/');
  await page.keyboard.press('Control+k');
  const palette = page.locator('dialog.palette');
  await expect(palette).toBeVisible();
  await page.keyboard.type('chat');
  await expect(palette.getByRole('option').first()).toBeVisible();
  expect(problems).toEqual([]);
});

test('mobile menu opens and Escape restores focus', async ({ page, problems }, info) => {
  test.skip(info.project.name !== 'mobile', 'the menu button only shows on small screens');
  await openSettled(page, '/');
  const menu = page.locator('[data-site-menu] > summary');
  const panel = page.locator('[data-site-menu] .site-menu-panel');
  await menu.click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('a').first()).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(menu).toBeFocused();
  expect(problems).toEqual([]);
});

test('dashboard shows a saved plan', async ({ page, problems }) => {
  await openSettled(page, '/dashboard/');
  await expect(page.locator('section[aria-labelledby="picks"] a').first()).toBeVisible();
  await expect(page.locator('section[aria-labelledby="paths"] a').first()).toBeVisible();
  expect(problems).toEqual([]);
});

test('tool explorer lists tools', async ({ page, problems }) => {
  await openSettled(page, '/tools/');
  expect(await page.locator('main a[href^="/tools/"]').count()).toBeGreaterThan(10);
  expect(problems).toEqual([]);
});

test('pipeline page shows its steps', async ({ page, problems }) => {
  await openSettled(page, '/pipelines/start-a-youtube-channel/');
  expect(await page.locator('main a[href^="/tools/"]').count()).toBeGreaterThan(1);
  expect(problems).toEqual([]);
});

test('live check identifies itself', async ({ page }) => {
  test.skip(!process.env.BASE_URL, 'only on the live site');
  // Our own traffic must be easy to filter out of Cloudflare's analytics (see playwright.config.ts).
  const request = page.waitForRequest((r) => r.isNavigationRequest());
  await page.goto('/');
  // The user agent the site actually received with the page request.
  expect((await request).headers()['user-agent']).toContain('AIToolVerse-catalog-check');
});
