import { expect, openSettled, PAGES, test } from './pages';

test('Compare stays one tap away and the menu returns focus after search', async ({ page, problems }) => {
  await openSettled(page, '/compare/chatgpt-vs-claude/');
  const header = page.getByRole('banner');
  const compare = header.getByRole('link', { name: 'Compare', exact: true });
  await expect(compare).toBeInViewport({ ratio: 1 });
  await expect(compare).toHaveAttribute('href', '/compare/');
  await expect(compare).toHaveAttribute('aria-current', 'location');
  const menu = header.locator('summary:visible');
  await menu.focus();
  await page.keyboard.press('Enter');
  const categories = header.getByRole('link', { name: 'Categories' });
  await categories.focus();
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('combobox', { name: 'Search' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(categories).toBeHidden();
  expect(problems).toEqual([]);
});

test('the directory search field keeps room for a query at tablet width', async ({ page, problems }) => {
  await page.setViewportSize({ width: 768, height: 720 });
  await openSettled(page, '/tools/');
  const search = page.getByRole('searchbox', { name: 'Search tools' });
  expect(await search.evaluate((el) => el.clientWidth)).toBeGreaterThan(180);
  await search.fill('ChatGPT');
  await expect(search).toBeInViewport({ ratio: 1 });
  expect(problems).toEqual([]);
});

test('dismissing sign-in returns to the header button', async ({ page, problems }) => {
  await openSettled(page, '/');
  const header = page.getByRole('banner');
  test.skip(await header.getByRole('link', { name: 'My tools' }).isVisible(), 'sign-in is not configured');
  const signIn = header.getByRole('button', { name: 'Sign in' });
  await signIn.click();
  const dialog = page.getByRole('dialog', { name: 'Sign in' });
  await expect(dialog).toBeVisible();
  // U13: the dialog lives after <main>, so its heading never comes before the page's H1.
  expect(await dialog.evaluate((d) => Boolean(document.querySelector('main')!.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(signIn).toBeFocused();
  expect(problems).toEqual([]);
});

// Legal safeguards (CLAUDE.md): a visitor who has not asked to sign in never contacts Google, on phones either.
test('Google loads only after Sign in is pressed', async ({ page, problems }) => {
  const google: string[] = [];
  page.on('request', (req) => {
    if (/(^|\.)(google|googleapis|gstatic)\.com$/.test(new URL(req.url()).hostname)) google.push(req.url());
  });
  await openSettled(page, '/');
  const header = page.getByRole('banner');
  test.skip(await header.getByRole('link', { name: 'My tools' }).isVisible(), 'sign-in is not configured');
  const signIn = header.getByRole('button', { name: 'Sign in' });
  await expect(signIn).toBeVisible();
  // The old automatic sign-in started after Firebase had settled, so give a late request time to show.
  await page.waitForTimeout(1500);
  expect(google).toEqual([]);
  // The press gets the sign-in window ready, so phones don't block it as a late pop-up.
  await signIn.click();
  await expect.poll(() => google.length).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

test('creating an account asks for 18 or older', async ({ page, problems }) => {
  await openSettled(page, '/');
  const header = page.getByRole('banner');
  test.skip(await header.getByRole('link', { name: 'My tools' }).isVisible(), 'sign-in is not configured');
  await header.getByRole('button', { name: 'Sign in' }).click();
  const dialog = page.getByRole('dialog');
  const tick = dialog.getByRole('checkbox', { name: 'I am 18 or older' });
  await expect(tick).toBeHidden();
  await dialog.getByRole('button', { name: 'Create an account' }).click();
  await expect(tick).toBeVisible();
  await dialog.getByLabel('Email').fill('someone@example.com');
  await dialog.getByLabel('Password').fill('not-a-real-password');
  // Without the tick the browser stops the form, so no account is made.
  await dialog.getByRole('button', { name: 'Create account' }).click();
  await expect(dialog.getByRole('heading', { name: 'Create an account' })).toBeVisible();
  expect(await tick.evaluate((el: HTMLInputElement) => el.validity.valueMissing)).toBe(true);
  expect(problems).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('secondary links and the directory fallback remain available', async ({ page, problems }) => {
    await page.goto('/weekly/');
    const header = page.getByRole('banner');
    await header.locator('summary:visible').click();
    await expect(header.getByRole('link', { name: 'This week in AI' })).toHaveAttribute('aria-current', 'page');
    await expect(header.getByRole('link', { name: 'Agent check' })).toHaveAttribute('href', '/agent-ready/');
    await expect(header.getByRole('link', { name: 'Search' })).toHaveAttribute('href', '/tools/');
    expect(problems).toEqual([]);
  });
});

// U27: the browser can draw the bar before its last parts have arrived. Taking them away again shows the same moment:
// the links must already stand where they end up, and a half-built button group stays out of sight.
test('top bar: the links keep their place while the bar arrives', async ({ page }) => {
  await page.goto('/pipelines/', { waitUntil: 'load' });
  const spot = () => page.evaluate(() => Math.round(document.querySelector('.site-header nav[aria-label="Main"]')!.getBoundingClientRect().left));
  const place = await spot();
  await page.evaluate(() => document.querySelector('.header-end > [data-site-menu]')!.remove());
  await expect(page.locator('.header-end')).toBeHidden();
  expect(Math.abs((await spot()) - place)).toBeLessThanOrEqual(2);
  await page.evaluate(() => document.querySelector('.header-end')!.remove());
  expect(Math.abs((await spot()) - place)).toBeLessThanOrEqual(2);
});

// U13: the first heading in every key page's HTML is its H1 (a closed dialog or menu must not come first).
test.describe('first heading, without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  for (const { name, path } of PAGES) {
    test(`${name}: the first heading is an H1`, async ({ page }, info) => {
      test.skip(info.project.name === 'mobile', 'the HTML is the same on every screen');
      await page.goto(path);
      const first = await page.locator('h1, h2, h3, h4, h5, h6').first().evaluate((h) => h.tagName);
      expect(first).toBe('H1');
    });
  }
});
