import { PAGES, expect, loadLazyImages, openSettled, test } from './pages';

// Screenshots compared with main's. A difference is not always a fault: it may be the change itself.
// CI reports them on the PR for a look; the smoke tests are the blocking part.

const MAX_HEIGHT = 4000; // Long lists are cut here: enough to catch layout breaks without huge images.

for (const p of PAGES) {
  test(`${p.name} looks the same`, async ({ page }) => {
    await openSettled(page, p.path);
    await loadLazyImages(page);
    const { width, height } = await page.evaluate(() => ({ width: window.innerWidth, height: document.documentElement.scrollHeight }));
    await expect(page).toHaveScreenshot(`${p.name}.png`, {
      fullPage: true,
      clip: { x: 0, y: 0, width, height: Math.min(height, MAX_HEIGHT) },
      timeout: 15_000,
    });
  });
}

test('light theme home looks the same', async ({ page }) => {
  await openSettled(page, '/?theme=light');
  await expect(page).toHaveScreenshot('home-light.png', { timeout: 15_000 });
});
