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

test('home search and compare are in reach on first load', async ({ page, problems }) => {
  await openSettled(page, '/');
  const search = page.locator('main [data-search-open]');
  const compare = page.getByRole('link', { name: 'Compare tools', exact: true });
  await expect(search).toBeInViewport({ ratio: 1 });
  await expect(compare).toBeInViewport({ ratio: 1 });
  await search.click();
  await expect(page.getByRole('combobox', { name: 'Search' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
  await expect(compare).toHaveAttribute('href', '/compare/');
  expect(problems).toEqual([]);
});

test('a task changes the shortlist, comparison and workflow together', async ({ page, problems }) => {
  await openSettled(page, '/');
  await page.locator('label', { hasText: 'Meetings' }).click();
  const picks = page.getByRole('group', { name: 'Meetings tools' });
  const tools = await picks.locator('a[href^="/tools/"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')?.split('/')[2]),
  );
  expect(tools.length).toBeGreaterThanOrEqual(2);
  await expect(picks.locator('a[href^="/pipelines/"]')).toHaveAttribute('href', '/pipelines/never-take-meeting-notes-again/');
  const comparison = await picks.getByRole('link', { name: /Compare these/ }).getAttribute('href');
  expect(comparison).toBe(`/compare/custom/?tools=${tools.join(',')}`);
  // Open the copied link independently of the homepage's selected radio.
  await openSettled(page, comparison!);
  await expect(page.getByRole('list', { name: 'Picked tools' }).getByRole('listitem')).toHaveCount(tools.length);
  expect(new URL(page.url()).searchParams.get('tools')).toBe(tools.join(','));
  expect(problems).toEqual([]);
});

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

test('mobile menu opens', async ({ page, problems }, info) => {
  test.skip(info.project.name !== 'mobile', 'the menu button only shows on small screens');
  await openSettled(page, '/');
  await page.locator('[data-site-menu] > summary').click();
  await expect(page.locator('.site-menu-panel')).toBeVisible();
  await expect(page.locator('.site-menu-panel a').first()).toBeVisible();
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
