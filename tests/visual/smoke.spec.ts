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

// U03: D03's search examples, in the browser.
const fullCatalog = (page: import('@playwright/test').Page) =>
  page.waitForFunction(() => {
    // The count line is not there while a search from the address waits for the catalog.
    const count = document.querySelector('.tx-results-bar p');
    return !!count && !count.textContent?.includes('first');
  });

// Chrome reports each movement on a page as a "layout-shift"; their sum is the page's cumulative layout shift (CLS).
// Movement just after the visitor's own input does not count.
const watchMoves = (page: import('@playwright/test').Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __moved: number };
    w.__moved = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) if (!entry.hadRecentInput) w.__moved += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
const moved = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { __moved: number }).__moved);

// A first load moves nothing on the Tools page: not when its script starts, and not when the full catalog arrives.
for (const [name, path] of [
  ['no filters', '/tools/'],
  ['a shared search', '/tools/?q=meeting%20notes&skill=beginner'],
  ['the list layout', '/tools/?view=list'],
] as const) {
  // `problems` is asked for because it keeps the page on this site; it is not checked, since the fonts are stopped here.
  test(`tools page: nothing moves while it loads (${name})`, async ({ page, problems: _ }) => {
    // Without the web fonts, so the result does not depend on which fonts this machine has to stand in for them.
    await page.route('**/*.woff2', (route) => route.abort());
    // As on a slow connection: the server's HTML is on screen before the page's script starts, and the catalog
    // arrives well after that. Each step is a moment when the page used to move. The script waits more than half a
    // second because Chrome leaves out movement in the 500 ms after the viewport is sized, which is how a phone test starts.
    const late = (ms: number) => async (route: import('@playwright/test').Route) => {
      await new Promise((done) => setTimeout(done, ms));
      await route.continue();
    };
    await page.route('**/_astro/ToolExplorer.*.js', late(800));
    await page.route('**/data/tools.json', late(600));
    await watchMoves(page);
    await page.goto(path);
    await fullCatalog(page);
    await page.waitForTimeout(300);
    expect(await moved(page), 'cumulative layout shift (0.1 is the most a good page has; this page has none to speak of)').toBeLessThan(0.02);
  });
}

// The Share button has its place in the server's HTML and is switched on by the page's script. It used to appear
// only then, and pushed the facts down a tool page and the heading down a pipeline or a comparison.
for (const [name, path] of [
  ['a tool page', '/tools/chatgpt/'],
  ['a pipeline', '/pipelines/start-a-youtube-channel/'],
  ['a comparison', '/compare/chatgpt-vs-claude/'],
] as const) {
  // `problems` is asked for because it keeps the page on this site; it is not checked, since the fonts are stopped here.
  test(`${name}: nothing moves when its buttons switch on`, async ({ page, problems: _ }) => {
    await page.route('**/*.woff2', (route) => route.abort());
    // The page's scripts wait until the test has looked at the page without them.
    let release = () => {};
    const held = new Promise<void>((done) => (release = done));
    await page.route('**/_astro/*.js', async (route) => {
      await held;
      await route.continue();
    });
    await watchMoves(page);
    await page.goto(path, { waitUntil: 'commit' });
    // The whole page is read and styled, and no script has run.
    await page.waitForFunction(() => document.readyState !== 'loading' && [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].every((link) => link.sheet));
    const share = page.locator('[data-share]');
    await expect(share, 'the Share button is on the page before its script runs').toBeVisible();
    await expect(share, 'and it waits for its script').toBeDisabled();
    const place = await share.boundingBox();
    // More than half a second: Chrome leaves out movement in the 500 ms after the viewport is sized, which is how a phone test starts.
    await page.waitForTimeout(600);
    release();
    await expect(share, 'the script switches the Share button on').toBeEnabled();
    await page.waitForTimeout(300);
    expect(await share.boundingBox(), 'the Share button stays where it was').toEqual(place);
    expect(await moved(page), 'cumulative layout shift').toBeLessThan(0.02);
  });
}

test('search box: Enter on "a vs b" opens the comparison', async ({ page, problems }, info) => {
  test.skip(info.project.name === 'mobile', 'keyboard shortcut is a desktop feature');
  await openSettled(page, '/');
  await page.keyboard.press('Control+k');
  await expect(page.locator('dialog.palette')).toBeVisible();
  await page.keyboard.type('chatgpt vs claude');
  await expect(page.locator('.palette-group').first()).toHaveText('Best match');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/compare/chatgpt-vs-claude/');
  expect(problems).toEqual([]);
});

test('tools page: a shared search address, chips and Back', async ({ page, problems }) => {
  await openSettled(page, '/tools/?q=meeting%20notes&skill=beginner');
  await fullCatalog(page);
  await expect(page.locator('#tool-search')).toHaveValue('meeting notes');
  const chip = page.getByRole('button', { name: 'Remove Beginner' });
  await expect(chip).toBeVisible();
  await expect(page.locator('.tx-results-bar p').first()).toContainText('for “meeting notes”');
  await chip.click();
  await expect(page).not.toHaveURL(/skill=/);
  await page.goBack();
  await expect(page).toHaveURL(/skill=beginner/);
  await expect(page.getByRole('button', { name: 'Remove Beginner' })).toBeVisible();
  expect(problems).toEqual([]);
});

test('tools page: "free" in a search becomes a removable requirement', async ({ page, problems }) => {
  await openSettled(page, '/tools/?q=free%20image%20generator');
  await fullCatalog(page);
  await page.getByRole('button', { name: /Remove Free to use/ }).click();
  await expect(page.locator('#tool-search')).toHaveValue('image generator');
  expect(problems).toEqual([]);
});

test('tools page: a catalog that fails to load says so and can retry', async ({ page }) => {
  let fail = true;
  await page.route('**/data/tools.json', (route) => (fail ? route.abort() : route.continue()));
  await page.goto('/tools/?q=notes');
  await expect(page.locator('.tx-alert')).toBeVisible();
  await expect(page.locator('.tx-results-bar p').first()).toContainText('among the first');
  fail = false;
  await page.getByRole('button', { name: 'Retry' }).click();
  await fullCatalog(page);
  await expect(page.locator('.tx-alert')).toHaveCount(0);
});

test('tools page on a phone: short sticky controls and a filter sheet that cancels', async ({ page, problems }, info) => {
  test.skip(info.project.name !== 'mobile', 'the filter sheet is checked at phone width');
  await openSettled(page, '/tools/');
  await page.evaluate(() => window.scrollTo(0, 1200));
  const bottom = await page.locator('.tx-bar').evaluate((el) => el.getBoundingClientRect().bottom);
  expect(bottom, 'header and search controls together').toBeLessThan(160);
  const open = page.getByRole('button', { name: /^Filters/ });
  await open.click();
  await page.locator('.tx-sheet').getByLabel('Price').selectOption('paid');
  await page.keyboard.press('Escape');
  await expect(page).not.toHaveURL(/pricing=/);
  await open.click();
  await page.locator('.tx-sheet').getByLabel('Open source').check();
  await page.locator('.tx-sheet-foot .btn-primary').click();
  await expect(page).toHaveURL(/opensource=1/);
  await expect(open).toContainText('(1)');
  expect(problems).toEqual([]);
});

test('pipeline page shows its steps', async ({ page, problems }) => {
  await openSettled(page, '/pipelines/start-a-youtube-channel/');
  expect(await page.locator('main a[href^="/tools/"]').count()).toBeGreaterThan(1);
  expect(problems).toEqual([]);
});

// U07: choose a tool per step, keep to free tools, mark progress; the link shares choices, never progress.
test('pipeline workflow: swap, free-only and progress survive a reload; a shared link carries choices only', async ({ page, problems, browser }) => {
  await openSettled(page, '/pipelines/start-a-youtube-channel/');
  const firstSwap = page.locator('#step-1 select.wf-select');
  await firstSwap.selectOption('claude');
  await expect(page).toHaveURL(/picks=chat-assistant%3Aclaude/);
  await expect(page.locator('.wf-flow li').first()).toContainText('Claude');
  await page.getByLabel('Free tools only').check();
  await expect(page).toHaveURL(/free=1/);
  await page.locator('#step-1').getByRole('button', { name: 'Mark as done' }).click();
  await expect(page.getByText('1 of 5 steps done')).toBeVisible();
  await expect(page.getByRole('link', { name: /^Next: step 2/ })).toBeVisible();

  await page.reload();
  await expect(page.locator('#step-1 select.wf-select')).toHaveValue('claude');
  await expect(page.getByLabel('Free tools only')).toBeChecked();
  await expect(page.getByText('1 of 5 steps done')).toBeVisible();

  // The same address in a fresh browser: the choices come along, the progress does not.
  const url = page.url();
  const guest = await browser.newContext();
  const other = await guest.newPage();
  await other.goto(url);
  await expect(other.locator('#step-1 select.wf-select')).toHaveValue('claude');
  await expect(other.getByText('Track your progress')).toBeVisible();
  await guest.close();

  await page.getByRole('button', { name: 'Reset choices' }).click();
  await expect(page.locator('#step-1 select.wf-select')).toHaveValue('chatgpt');
  expect(new URL(page.url()).search).toBe('');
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

// U25: the tool page shows the logo as a tile, takes its hue, and lists plans and comparisons as rows.
test('tool page: the tile, the plans and the comparisons', async ({ page, problems }) => {
  await openSettled(page, '/tools/otter-ai/');
  const tile = page.locator('.tool-hero .logo-tile-hero');
  await expect(tile).toBeVisible();
  await expect(tile.locator('img')).toHaveAttribute('src', '/logos/otter-ai.webp');
  // A page with a hue carries it from the build: the styles, not a script, turn it into the page's light.
  const { hue, toolHue } = await page.evaluate(() => ({
    hue: document.documentElement.dataset.hue,
    toolHue: getComputedStyle(document.documentElement).getPropertyValue('--tool-h').trim(),
  }));
  if (hue !== undefined) expect(toolHue).toBe(hue);
  // Each plan is a row: its name, then its price.
  const plans = page.locator('.price-panel .price-plans tbody tr');
  expect(await plans.count()).toBeGreaterThan(1);
  for (const row of await plans.all()) {
    await expect(row.locator('th[scope="row"]')).not.toBeEmpty();
    await expect(row.locator('td')).toHaveText(/free|\d/);
  }
  await expect(page.locator('.price-panel').first()).toContainText(/Checked on \d+ \w+ \d{4} against/);
  // Each comparison is a row with the other tool's tile, and leads to its page.
  const rows = page.locator('[data-compare-links] li a');
  expect(await rows.count()).toBeGreaterThan(0);
  for (const row of await rows.all()) {
    await expect(row).toHaveAttribute('href', /^\/compare\/[a-z0-9-]+-vs-[a-z0-9-]+\/$/);
    await expect(row.locator('.logo-tile')).toBeVisible();
    expect((await row.boundingBox())!.height, 'a comparison row is a comfortable target').toBeGreaterThanOrEqual(44);
  }
  expect(problems).toEqual([]);
});

// U25: the longest names, and the longest single word in a name, fit beside the tile on the narrowest phone.
test('tool page: long names fit on a 320px phone', async ({ page, problems }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const slug of ['presentations-ai', 'azure-ai-studio']) {
    await openSettled(page, `/tools/${slug}/`);
    const fit = await page.evaluate(() => {
      const name = document.querySelector<HTMLElement>('.tool-name')!;
      const range = document.createRange();
      range.selectNodeContents(name);
      const words = (name.textContent ?? '').trim().split(/\s+/).length;
      // One box for each line of text: more lines than words means a word was broken in two.
      const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
      return { sideways: document.documentElement.scrollWidth - window.innerWidth, lines, words, right: name.getBoundingClientRect().right };
    });
    expect(fit.sideways, `${slug}: the page scrolls sideways`).toBeLessThanOrEqual(1);
    expect(fit.lines, `${slug}: a word of the name is broken in two`).toBeLessThanOrEqual(fit.words);
    expect(fit.right, `${slug}: the name runs off the screen`).toBeLessThanOrEqual(320);
  }
  expect(problems).toEqual([]);
});

// U26: lists show logos as the globe's squared tiles; a category cell is one link with its best-known tools.
test('lists and hubs: logo tiles, category cells and the hub head', async ({ page, problems }, info) => {
  await openSettled(page, '/tools/');
  const tile = page.locator('.tx-grid .logo-tile').first();
  await expect(tile).toBeVisible();
  await expect(tile, 'a squared tile, not a circle').toHaveCSS('border-top-left-radius', '24%');
  await openSettled(page, '/categories/');
  const cell = page.locator('main a[href="/categories/video/"]');
  await expect(cell.locator('.logo-tile')).toHaveCount(5);
  await expect(cell).toHaveAccessibleName(/^Video \d+ tools$/);
  await openSettled(page, '/best/meeting-notes/');
  const shelf = page.locator('.tile-shelf');
  await expect(shelf.locator('.logo-tile')).toHaveCount(10);
  if (info.project.name === 'mobile') await expect(shelf).toBeHidden();
  else await expect(shelf).toBeVisible();
  expect(problems).toEqual([]);
});

// U26b: matchups and pipeline chains are made of logo tiles; the goal links reach their sections.
test('compare and pipeline lists: matchup tiles, full chains and goal links', async ({ page, problems }) => {
  await openSettled(page, '/compare/');
  const matchup = page.locator('.matchup').first();
  await expect(matchup.locator('.logo-tile')).toHaveCount(2);
  await expect(matchup).toHaveAccessibleName(/^\S.* vs \S/);
  await openSettled(page, '/pipelines/');
  const card = page.locator('main a[href="/pipelines/launch-a-podcast/"]');
  const chain = (await card.locator('.flow-chain').boundingBox())!;
  const last = (await card.locator('.flow-chain .logo-tile').last().boundingBox())!;
  expect(Math.abs(last.x + last.width - (chain.x + chain.width)), 'the chain ends at the card\'s edge').toBeLessThan(1.5);
  for (const href of await page.getByRole('navigation', { name: 'Goals' }).getByRole('link').evaluateAll((as) => as.map((a) => a.getAttribute('href')!)))
    await expect(page.locator(`section${href}`)).toHaveCount(1);
  expect(problems).toEqual([]);
});

// U15: a quiet link on every tool page opens the suggestion flow for that tool.
test('tool page: "Suggest a correction" opens the form for that tool', async ({ page, problems }) => {
  await openSettled(page, '/tools/chatgpt/');
  const link = page.getByRole('link', { name: 'Something wrong? Suggest a correction' });
  await expect(link).toHaveAttribute('href', '/suggest/?correct=chatgpt');
  await openSettled(page, '/suggest/?correct=chatgpt');
  // Without sign-in configured the form offers email; with it, a sign-in. Either way it names the correction.
  await expect(page.getByText(/(wrong on the ChatGPT page|Sign in to suggest a correction)/)).toBeVisible();
  expect(problems).toEqual([]);
});

// U04: Save and Compare sit beside the card's link; the tray carries picks across pages and never evicts one.
test('cards: compare picks fill the tray, survive a reload and ask before replacing', async ({ page, problems }) => {
  // Logos are not what this checks: answer them at once, so the reload never cuts one off mid-download.
  await page.route('**/logos/**', (route) => route.fulfill({ status: 204 }));
  await openSettled(page, '/tools/');
  await fullCatalog(page);
  const compare = page.locator('.tx-grid [data-compare-tool]');
  expect(await page.locator('a button, a a, button a').count(), 'no control nested in a link').toBe(0);
  const slugs: string[] = [];
  for (let i = 0; i < 4; i += 1) {
    await compare.nth(i).click();
    await expect(compare.nth(i)).toHaveAttribute('aria-pressed', 'true');
    slugs.push((await compare.nth(i).getAttribute('data-compare-tool'))!);
  }
  const tray = page.locator('aside.ctray');
  await expect(tray.getByRole('link', { name: 'Compare 4' })).toHaveAttribute('href', `/compare/custom/?tools=${slugs.join(',')}`);
  await page.reload();
  await fullCatalog(page);
  await expect(page.locator('aside.ctray .ctray-count')).toContainText('4 tools to compare');
  await page.locator('.tx-grid [data-compare-tool]').nth(4).click();
  await expect(page.locator('.ctray-replace')).toContainText('Compare holds four tools');
  await page.getByRole('button', { name: 'Keep these four' }).click();
  await expect(page.locator('.ctray-replace')).toHaveCount(0);
  // On a phone the tray is collapsed: open it to reach Clear.
  const toggle = page.locator('.ctray-toggle');
  if (await toggle.isVisible()) await toggle.click();
  await page.locator('.ctray-clear').click();
  await expect(page.locator('aside.ctray')).toHaveCount(0);
  expect(problems).toEqual([]);
});

// Audit fix: two quick saves keep both, and a browser that keeps nothing is told so instead of "Saved".
test('cards: quick saves keep both; blocked storage is said, not hidden', async ({ page, problems }) => {
  await page.route('**/logos/**', (route) => route.fulfill({ status: 204 }));
  await openSettled(page, '/tools/');
  await fullCatalog(page);
  const save = page.locator('.tx-grid [data-save-tool]');
  await save.nth(0).click();
  await save.nth(1).click();
  await expect(save.nth(0)).toHaveAttribute('aria-pressed', 'true');
  await expect(save.nth(1)).toHaveAttribute('aria-pressed', 'true');
  const slugs = [await save.nth(0).getAttribute('data-save-tool'), await save.nth(1).getAttribute('data-save-tool')];
  const kept: string[] = await page.evaluate(() => JSON.parse(localStorage.getItem('atv_guest_saved_v2') || '[]'));
  expect(kept).toEqual(expect.arrayContaining(slugs));
  expect(problems).toEqual([]);
});

test('cards: with storage blocked, Save says it lasts only for this visit', async ({ page, problems }) => {
  await page.addInitScript(() => {
    const deny = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    Storage.prototype.setItem = deny;
    Storage.prototype.getItem = deny;
    Storage.prototype.removeItem = deny;
  });
  await page.route('**/logos/**', (route) => route.fulfill({ status: 204 }));
  await openSettled(page, '/tools/');
  await fullCatalog(page);
  const save = page.locator('.tx-grid [data-save-tool]').first();
  await save.click();
  await expect(page.locator('.card-status')).toContainText('for this visit only');
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  expect(problems).toEqual([]);
});

// D22: images become a PDF in the browser, a page each, with nothing sent anywhere.
test('toolbox: images to PDF makes a file to download', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/images-to-pdf/');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await page.locator('input[type=file]').setInputFiles([
    { name: 'one.png', mimeType: 'image/png', buffer: png },
    { name: 'two.png', mimeType: 'image/png', buffer: png },
  ]);
  await expect(page.getByText('2 images,')).toBeVisible();
  await page.getByRole('button', { name: 'Make a 2-page PDF' }).click();
  const link = page.getByRole('link', { name: 'Download' });
  await expect(link).toHaveAttribute('download', 'images.pdf');
  await expect(link).toHaveAttribute('href', /^blob:/);
  expect(problems).toEqual([]);
});

// D22 batch 2: an image is cropped by the browser's canvas and turned into Base64, nothing sent anywhere.
test('toolbox: crop an image and turn one into Base64', async ({ page, problems }) => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  await openSettled(page, '/toolbox/crop-image/');
  await page.locator('input[type=file]').setInputFiles({ name: 'dot.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Crop image' }).click();
  await expect(page.getByRole('link', { name: 'Download' })).toHaveAttribute('download', 'dot-square.png');
  await openSettled(page, '/toolbox/image-to-base64/');
  await page.locator('input[type=file]').setInputFiles({ name: 'dot.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('data:image/png;base64,iVBORw0KGgo').first()).toBeVisible();
  expect(problems).toEqual([]);
});

test('toolbox: CSV to JSON, a JSON mistake with its path, and YAML', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/csv-to-json/');
  await page.getByLabel('CSV', { exact: true }).fill('name;city\nAnn;"Paris, FR"');
  await page.getByRole('button', { name: 'Convert to JSON' }).click();
  await expect(page.getByText('split by semicolons')).toBeVisible();
  await expect(page.getByText('"city": "Paris, FR"')).toBeVisible();
  await openSettled(page, '/toolbox/json-validator/');
  await page.getByLabel('JSON', { exact: true }).fill('{"users":[{"name":}]}');
  await page.getByRole('button', { name: 'Check JSON' }).click();
  await expect(page.getByText('(at $.users[0].name)')).toBeVisible();
  await openSettled(page, '/toolbox/yaml-to-json/');
  await page.getByLabel('YAML', { exact: true }).fill('name: Ann\ntags: [a, b]');
  await page.getByRole('button', { name: 'Convert to JSON' }).click();
  await expect(page.getByText('"name": "Ann"')).toBeVisible();
  expect(problems).toEqual([]);
});

test('toolbox: text diff, a regex replace, a slow regex stopped, and safe Markdown', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/text-diff/');
  await page.getByLabel('First text (before)').fill('one\ntwo\nthree');
  await page.getByLabel('Second text (after)').fill('one\n2\nthree');
  await page.getByRole('button', { name: 'Compare texts' }).click();
  await expect(page.getByText('1 line added, 1 line removed.')).toBeVisible();
  await openSettled(page, '/toolbox/find-and-replace/');
  await page.getByLabel('Text', { exact: true }).fill('2026-12-17');
  await page.getByLabel('Find', { exact: true }).fill('(\\d+)-(\\d+)-(\\d+)');
  await page.getByLabel('Replace with').fill('$3/$2/$1');
  await page.getByLabel(/Regular expression/).check();
  await page.getByRole('button', { name: 'Replace all' }).click();
  await expect(page.getByText('17/12/2026')).toBeVisible();
  await page.getByLabel('Text', { exact: true }).fill('a'.repeat(40) + '!');
  await page.getByLabel('Find', { exact: true }).fill('(a+)+b');
  await page.getByRole('button', { name: 'Replace all' }).click();
  await expect(page.getByText(/took more than 3 seconds/)).toBeVisible({ timeout: 10_000 });
  await openSettled(page, '/toolbox/markdown-to-html/');
  await page.getByLabel('Markdown', { exact: true }).fill('# Hi\n\n<img src=x onerror=alert(1)> [bad](javascript:alert(1))');
  await page.getByRole('button', { name: 'Convert to HTML' }).click();
  const preview = page.getByRole('region', { name: 'Preview' });
  await expect(preview.getByRole('heading', { name: 'Hi' })).toBeVisible();
  await expect(preview.locator('img')).toHaveCount(0);
  await expect(preview.locator('a')).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('toolbox: hash, JWT, timestamp and regex tester', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/hash-generator/');
  await page.getByLabel('Text', { exact: true }).fill('abc');
  await page.getByRole('button', { name: 'Hash text' }).click();
  await expect(page.getByText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')).toBeVisible();
  await openSettled(page, '/toolbox/jwt-decoder/');
  const b64u = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  await page.getByLabel('JWT', { exact: true }).fill(`${b64u({ alg: 'HS256' })}.${b64u({ name: 'Ann', exp: 1700000000 })}.sig`);
  await page.getByRole('button', { name: 'Decode JWT' }).click();
  await expect(page.getByText('"name": "Ann"')).toBeVisible();
  await expect(page.getByText('expired')).toBeVisible();
  await openSettled(page, '/toolbox/timestamp-converter/');
  await page.getByLabel('Unix time or date').fill('1766000000');
  await page.getByRole('button', { name: 'Convert' }).click();
  await expect(page.getByText('2025-12-17T19:33:20.000Z')).toBeVisible();
  await openSettled(page, '/toolbox/regex-tester/');
  await page.getByLabel('Regular expression').fill('(\\d+)');
  await page.getByLabel('Test text', { exact: true }).fill('a1 b22');
  await page.getByRole('button', { name: 'Test pattern' }).click();
  await expect(page.getByText('2 matches.')).toBeVisible();
  expect(problems).toEqual([]);
});

test('toolbox: token estimate, clean AI text, and Markdown to PDF prints only the page', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/token-estimator/');
  await page.getByLabel('Prompt or text', { exact: true }).fill('The quick brown fox jumps over the lazy dog.');
  await page.getByRole('button', { name: 'Estimate tokens' }).click();
  await expect(page.getByText('About 11 to 12 tokens.')).toBeVisible();
  await openSettled(page, '/toolbox/clean-ai-text/');
  await page.getByLabel('Text from an AI chat', { exact: true }).fill('it\u2019s\u200B fine');
  await page.getByRole('button', { name: 'Clean text' }).click();
  await expect(page.getByText(/Fixed 1 invisible characters?, 1 curly quotes?/)).toBeVisible();
  await page.addInitScript(() => {
    window.print = () => {
      (window as unknown as { printed: string }).printed = document.body.className;
    };
  });
  await openSettled(page, '/toolbox/markdown-to-pdf/');
  await page.getByLabel('Markdown', { exact: true }).fill('# Trip plan\n\n- one\n- two');
  await page.getByRole('button', { name: 'Show the page' }).click();
  await expect(page.getByRole('region', { name: 'Page preview' }).getByRole('heading', { name: 'Trip plan' })).toBeVisible();
  await page.getByRole('button', { name: 'Save as PDF' }).click();
  expect(await page.evaluate(() => (window as unknown as { printed: string }).printed)).toContain('is-printing-md');
  await page.emulateMedia({ media: 'print' });
  const shown = await page.evaluate(() => Array.from(document.body.children).filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.className));
  expect(shown).toEqual(['tb-print-root']);
  expect(problems).toEqual([]);
});

test('compare: short answer first, differences only, and the hub search', async ({ page, problems }) => {
  await openSettled(page, '/compare/fathom-vs-otter-ai/');
  await expect(page.locator('.cmp-headline')).toBeInViewport();
  const rows = page.locator('.cmp-table tbody tr');
  const all = await rows.count();
  await page.getByLabel('Differences only').check();
  await expect(page.locator('.cmp-hidden-note')).toBeVisible();
  const visible = await page.locator('.cmp-table tbody tr:visible').count();
  expect(visible).toBeGreaterThan(0);
  expect(visible).toBeLessThan(all);
  // Every value has its tool's name on phones, and nothing scrolls sideways with the table.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('.cmp-table')).toBeVisible();
  await page.emulateMedia({ media: 'screen' });

  await openSettled(page, '/compare/');
  const search = page.getByLabel('Find a comparison');
  await search.fill('otter');
  await expect(page.locator('[data-cmp-item]:visible').first()).toBeVisible();
  expect(await page.locator('[data-cmp-item]:visible').count()).toBeLessThan(await page.locator('[data-cmp-item]').count());
  await search.fill('no such tool here');
  await expect(page.locator('[data-cmp-none]')).toBeVisible();
  expect(problems).toEqual([]);
});

test('search: browser tools show in their own group, apart from AI tools', async ({ page, problems }, info) => {
  await openSettled(page, '/tools/?q=merge+pdf');
  const block = page.locator('.tx-browser');
  await expect(block).toBeVisible();
  await expect(block.getByRole('link', { name: /Merge PDF/ })).toHaveAttribute('href', '/toolbox/merge-pdf/');
  await expect(page.locator('.tx-grid [href="/toolbox/merge-pdf/"]')).toHaveCount(0);
  if (info.project.name !== 'mobile') {
    await page.keyboard.press('Control+k');
    const palette = page.locator('dialog.palette');
    await expect(palette).toBeVisible();
    await page.keyboard.type('compress image');
    await expect(palette.locator('.palette-group', { hasText: 'Browser tools' })).toBeVisible();
    await expect(palette.getByRole('option', { name: /Compress image.*Browser tool/ })).toHaveAttribute('href', '/toolbox/compress-image/');
  }
  expect(problems).toEqual([]);
});

test('custom compare: link order and theme kept, reorder, priorities, a missing tool named, Retry', async ({ page, problems }) => {
  await openSettled(page, '/compare/custom/?tools=otter-ai,not-a-real-tool,fathom&theme=light');
  await expect(page.getByText('not-a-real-tool is not in our catalog now')).toBeVisible();
  await expect(page.locator('.cmp-headline')).toBeInViewport();
  const picks = page.getByRole('list', { name: 'Picked tools' }).getByRole('listitem');
  await expect(picks).toHaveCount(2);
  await expect.poll(() => new URL(page.url()).search).toBe('?tools=otter-ai,fathom&theme=light');

  await page.getByRole('button', { name: /^Edit/ }).click();
  await page.getByRole('button', { name: 'Move Fathom left' }).click();
  await page.getByRole('checkbox', { name: 'Level' }).check();
  await expect.poll(() => new URL(page.url()).search).toBe('?tools=fathom,otter-ai&care=skill&theme=light');
  await page.getByRole('button', { name: 'Done' }).click();
  await expect(page.locator('.cmp-table tbody tr').first().locator('th')).toContainText('Level');
  await expect(page.locator('.cmp-table thead th').first()).toContainText('Fathom');

  // A pick that fails to load blocks the verdict until Retry brings it in.
  let fail = true;
  await page.route('**/data/tool/fireflies-ai.json', (route) => (fail ? route.fulfill({ status: 500, body: '' }) : route.continue()));
  await openSettled(page, '/compare/custom/?tools=otter-ai,fireflies-ai');
  await expect(page.getByText('Couldn’t load')).toBeVisible();
  await expect(page.locator('.cmp-headline')).toContainText("didn't load");
  await expect(page.getByRole('heading', { name: 'Which should you choose?' })).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Retry Fireflies' }).click();
  await expect(page.getByText('Couldn’t load')).toHaveCount(0);
  await expect(page.locator('.cmp-headline')).not.toContainText("didn't load");
  expect(problems.filter((p) => !p.includes('/data/tool/fireflies-ai.json'))).toEqual([]);
});

// U16: a free list answers first, then lists only checked free plans with a date linked to the source.
test('best free: answer, table and links to the source', async ({ page, problems }) => {
  await openSettled(page, '/best/chat-assistant/free/');
  const words = (await page.locator('.free-answer').innerText()).split(/\s+/).filter(Boolean).length;
  expect(words).toBeGreaterThanOrEqual(40);
  expect(words).toBeLessThanOrEqual(60);
  const rows = page.locator('.free-table tbody tr');
  expect(await rows.count()).toBeGreaterThanOrEqual(5);
  await expect(rows.first().locator('a.free-source')).toHaveAttribute('href', /^https:\/\//);
  await page.goto('/best/chat-assistant/');
  await expect(page.locator('#free-plans')).toBeVisible();
  await expect(page.locator('a[href="/best/chat-assistant/free/"]')).toBeVisible();
  expect(problems).toEqual([]);
});

// U21: a tool whose pricing page we could not read says why, and still says "not checked".
test('price not checked: the reason is shown, never a guessed price', async ({ page, problems }) => {
  await openSettled(page, '/tools/perplexity-ai/');
  const panel = page.locator('.price-panel');
  await expect(panel).toContainText('We have not checked prices yet. We tried on');
  await expect(panel).not.toContainText('Checked on');
  await page.goto('/alternatives/chatgpt/');
  await expect(page.locator('.free-table').first()).toContainText('Not checked: ');
  expect(problems).toEqual([]);
});

// D24: a PDF's photos are made smaller by the browser's canvas, and a short clip becomes a GIF with WebCodecs.
test('toolbox: compress a PDF and turn a clip into a GIF', async ({ page, problems }) => {
  const { PDFDocument } = await import('pdf-lib');
  await openSettled(page, '/toolbox/compress-pdf/');
  const jpeg = await page.evaluate(async () => {
    const c = document.createElement('canvas');
    c.width = 2400;
    c.height = 1600;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = `hsl(${(i * 37) % 360} 70% 50%)`;
      g.fillRect((i * 97) % 2400, (i * 61) % 1600, 40, 40);
    }
    const b: Blob = await new Promise((r) => c.toBlob((x) => r(x!), 'image/jpeg', 0.97));
    return Array.from(new Uint8Array(await b.arrayBuffer()));
  });
  const doc = await PDFDocument.create();
  const img = await doc.embedJpg(Uint8Array.from(jpeg));
  doc.addPage([600, 400]).drawImage(img, { x: 0, y: 0, width: 600, height: 400 });
  const pdf = Buffer.from(await doc.save());
  await page.locator('input[type=file]').setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: pdf });
  const link = page.getByRole('link', { name: 'Download' });
  await expect(link).toHaveAttribute('download', 'scan-compressed.pdf');
  await expect(link).toHaveAttribute('href', /^blob:/);

  await openSettled(page, '/toolbox/video-to-gif/');
  const webm = Buffer.from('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', 'base64');
  await page.locator('input[type=file]').setInputFiles({ name: 'clip.webm', mimeType: 'video/webm', buffer: webm });
  await page.getByRole('button', { name: 'Make GIF' }).click();
  await expect(page.getByRole('link', { name: 'Download' })).toHaveAttribute('download', 'clip.gif', { timeout: 30_000 });
  expect(problems).toEqual([]);
});

// D19: checked privacy and use facts show on the tool page with their source; unchecked tools show no panel.
test('tool page: privacy and use facts come with a source', async ({ page, problems }) => {
  await openSettled(page, '/tools/chatgpt/');
  const panel = page.getByRole('region', { name: 'Privacy and use' });
  await expect(panel).toContainText('Trains its AI on what you put in');
  await expect(panel).toContainText('Yes, by default');
  await expect(panel.getByRole('link', { name: 'openai.com' })).toBeVisible();
  await openSettled(page, '/tools/elevenlabs/');
  await expect(page.getByRole('region', { name: 'Privacy and use' })).toContainText('Allowed on Starter');
  expect(problems).toEqual([]);
});

// U18: audience pages list hand-picked tools with prompts to copy; the India page shows rupee prices with a source.
test('audience, prompts and India pages', async ({ page, context, problems }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openSettled(page, '/for/students/');
  await expect(page.getByRole('heading', { name: 'The picks', exact: true })).toBeVisible();
  const copy = page.locator('button[data-copy-prompt]').first();
  await copy.click();
  await expect(copy).toHaveText(/Copied|Select the text/);

  await openSettled(page, '/india/');
  // U26c: a card per tool. Every card with rupee plans names its source; one without says so.
  const cards = page.locator('.rupee-card');
  const priced = cards.filter({ has: page.locator('.rupee-plans') });
  expect(await priced.count()).toBeGreaterThan(0);
  for (const card of await priced.all()) {
    await expect(card.locator('dd').first()).toContainText('₹');
    await expect(card.locator('a.free-source')).toHaveAttribute('href', /^https:\/\//);
  }
  expect((await priced.count()) + (await cards.filter({ hasText: 'No rupee price read' }).count())).toBe(await cards.count());

  await openSettled(page, '/prompts/');
  expect(await page.locator('article pre.prompt-text').count()).toBeGreaterThan(10);
  // The words to fill in are marked; the text on the page is still exactly what the button copies.
  const card = page.locator('article').filter({ has: page.locator('mark') }).first();
  expect(await card.locator('pre').textContent()).toBe(await card.locator('button').getAttribute('data-prompt'));
  expect(problems).toEqual([]);
});

// U26d: the toolbox lists every group, a hub still describes the other groups' tools, a tool page puts the tool
// before its notes, and no picture is announced to a screen reader.
test('toolbox and Agent check pages', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/');
  const jumps = page.getByRole('navigation', { name: 'Kinds of tool' }).getByRole('link');
  expect(await jumps.count()).toBe(8);
  for (const link of await jumps.all()) await expect(page.locator((await link.getAttribute('href'))!)).toHaveCount(1);
  expect(await page.locator('.tb-key').count()).toBeGreaterThan(60);
  expect(await page.locator('.tb-key-art:not([aria-hidden="true"])').count()).toBe(0);

  await openSettled(page, '/toolbox/pdf/');
  const others = page.locator('.tb-others-list a');
  expect(await others.count()).toBeGreaterThan(50);
  await expect(others.first().locator('.muted')).not.toBeEmpty();

  await openSettled(page, '/toolbox/merge-pdf/');
  const [tool, notes] = [await page.locator('.tb-drop').boundingBox(), await page.getByRole('heading', { name: 'How it works' }).boundingBox()];
  const wide = (page.viewportSize()?.width ?? 0) >= 1088;
  expect(wide ? notes!.x > tool!.x + tool!.width : notes!.y > tool!.y + tool!.height).toBe(true);

  await openSettled(page, '/agent-ready/');
  await expect(page.getByLabel('Website address')).toBeVisible();
  await expect(page.locator('.ar-sight')).toHaveAttribute('aria-hidden', 'true');
  expect(problems).toEqual([]);
});

// U09a: /changes/ lists dated events, each labelled with its kind, and links to the feeds.
test('changes page lists dated, labelled events', async ({ page, problems }) => {
  await openSettled(page, '/changes/');
  await expect(page.locator('h1')).toHaveText('What changed');
  expect(await page.locator('ol time[datetime]').count()).toBeGreaterThan(0);
  await expect(page.locator('.change-kind').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', '/feed.xml');
  expect(problems).toEqual([]);
});

// U09b: best pages say who each pick suits and how picks are made; category pages link each task.
test('best and category pages explain their picks', async ({ page, problems }) => {
  await openSettled(page, '/best/video-editing/');
  await expect(page.getByRole('heading', { name: 'Who each pick suits' })).toBeVisible();
  expect(await page.locator('#who-suits ~ div table tbody tr, section[aria-labelledby="who-suits"] tbody tr').count()).toBeGreaterThan(0);
  await expect(page.getByRole('heading', { name: 'How we pick' })).toBeVisible();
  await openSettled(page, '/categories/video/');
  await expect(page.locator('nav[aria-label="Tasks"] a').first()).toHaveAttribute('href', /^#/);
  expect(problems).toEqual([]);
});

// U09c: hidden pages carry no canonical link, and About explains how prices and facts are checked.
test('about explains checks; hidden pages have no canonical', async ({ page, problems }) => {
  await openSettled(page, '/about/');
  await expect(page.locator('h2#checks')).toBeVisible();
  await expect(page.locator('a[href="/changes/"]').first()).toBeVisible();
  await openSettled(page, '/dashboard/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  expect(await page.locator('link[rel="canonical"]').count()).toBe(0);
  expect(problems).toEqual([]);
});

// Audit fixes (U22): a failed search load stays said while typing, focus comes back, wrong files are named at once.
test('search box: a failed load stays said while typing, and focus returns on close', async ({ page, problems }, info) => {
  test.skip(info.project.name === 'mobile', 'keyboard shortcut is a desktop feature');
  await page.route('**/data/search.json', (route) => route.fulfill({ status: 503, body: '' }));
  await openSettled(page, '/');
  const start = page.locator('main a').first();
  await start.focus();
  await page.keyboard.press('Control+k');
  const palette = page.locator('dialog.palette');
  await expect(palette.getByText('Search could not load.')).toBeVisible();
  await page.keyboard.type('chat');
  await expect(palette.getByText('Search could not load.')).toBeVisible();
  await expect(palette.getByRole('button', { name: 'Try again' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(start).toBeFocused();
  // The refused data file is this test's doing, not a site fault.
  expect(problems.filter((p) => !p.includes('/data/search.json'))).toEqual([]);
});

test('toolbox: an empty or wrong file is named when picked, before any work', async ({ page, problems }) => {
  await openSettled(page, '/toolbox/compress-image/');
  await page.locator('input[type=file]').setInputFiles({ name: 'notes.png', mimeType: 'image/png', buffer: Buffer.from('just some text, not a picture') });
  await expect(page.locator('.tb-status')).toContainText('"notes.png" is not a JPEG, PNG or WebP image.');
  await expect(page.getByRole('button', { name: /Compress/ })).toHaveCount(0);
  await openSettled(page, '/toolbox/crop-image/');
  await page.locator('input[type=file]').setInputFiles({ name: 'empty.png', mimeType: 'image/png', buffer: Buffer.alloc(0) });
  await expect(page.locator('.tb-status')).toContainText('"empty.png" is empty.');
  expect(problems).toEqual([]);
});

test('without JavaScript, pages that need it say so and hide dead buttons', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/start/');
  // Chromium's test mode keeps parsing <noscript> as text, so its content is checked rather than its look.
  expect(await page.locator('main noscript').first().textContent()).toContain('These two steps need JavaScript.');
  await expect(page.locator('main .js-only').first()).toBeHidden();
  await page.goto('/tools/chatgpt/');
  await expect(page.locator('button[aria-pressed]').filter({ hasText: /^Save/ })).toBeHidden();
  await expect(page.locator('[data-theme-toggle]').first()).toBeHidden();
  await context.close();
});

// U08: a comparison, a workflow's choices and a stack tool are saved, listed on the dashboard, reopen and remove.
test('saved collections: save on three pages, open and remove on the dashboard', async ({ page, problems }) => {
  await openSettled(page, '/compare/custom/?tools=otter-ai,fathom&care=cost');
  await page.getByRole('button', { name: /^Save comparison/ }).click();
  await expect(page.getByText('Saved to your dashboard.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Saved/ })).toHaveAttribute('aria-pressed', 'true');

  await openSettled(page, '/pipelines/start-a-youtube-channel/');
  await page.locator('#step-1 select.wf-select').selectOption('claude');
  await page.getByRole('button', { name: /^Save my choices/ }).click();
  await expect(page.getByText('Saved to your dashboard.')).toBeVisible();

  await openSettled(page, '/tools/chatgpt/');
  await page.getByRole('button', { name: /^I use this/ }).click();
  await expect(page.getByRole('button', { name: /^In my stack/ })).toHaveAttribute('aria-pressed', 'true');

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('atv_guest_collections_v1') || 'null'));
  expect(stored).toEqual({ compares: ['otter-ai,fathom|cost'], workflows: ['start-a-youtube-channel|chat-assistant:claude'], stack: ['chatgpt'], watched: [] });

  await openSettled(page, '/dashboard/');
  const compares = page.locator('section[aria-labelledby="saved-compares"]');
  await expect(compares.getByRole('link', { name: /^Open/ })).toHaveAttribute('href', '/compare/custom/?tools=otter-ai,fathom&care=cost');
  await expect(page.locator('section[aria-labelledby="saved-workflows"]').getByRole('link', { name: /^Open/ })).toHaveAttribute('href', /picks=chat-assistant%3Aclaude/);
  await expect(page.locator('section[aria-labelledby="stack"]')).toContainText('ChatGPT');

  await compares.getByRole('button', { name: /^Remove/ }).click();
  await expect(compares).toHaveCount(0);
  await page.reload();
  await expect(page.locator('section[aria-labelledby="saved-compares"]')).toHaveCount(0);
  await expect(page.locator('section[aria-labelledby="stack"]')).toBeVisible();
  expect(problems).toEqual([]);
});

// U08: a full list refuses a new item and says so; nothing is pushed out to make room.
test('saved collections: a full list refuses and says so', async ({ page, problems }) => {
  await page.addInitScript(() => {
    const compares = Array.from({ length: 20 }, (_, i) => `tool-${i},other`);
    localStorage.setItem('atv_guest_collections_v1', JSON.stringify({ compares, workflows: [], stack: [], watched: [] }));
  });
  await openSettled(page, '/compare/custom/?tools=otter-ai,fathom');
  await page.getByRole('button', { name: /^Save comparison/ }).click();
  await expect(page.getByText('Your saved comparisons are full (20).')).toBeVisible();
  const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('atv_guest_collections_v1')!).compares.length);
  expect(kept).toBe(20);
  expect(problems).toEqual([]);
});

// U08b: the stack's cost comes from the plan chosen, per currency, and never counts an unchosen plan as free.
test('my stack: choose a plan and seats, monthly and yearly, private details stay in this browser', async ({ page, problems }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('atv_guest_collections_v1', JSON.stringify({ compares: [], workflows: [], stack: ['chatgpt', 'claude'], watched: [] }));
      sessionStorage.setItem('seeded', '1');
    }
  });
  await openSettled(page, '/dashboard/');
  const panel = page.locator('section[aria-labelledby="stack"]');
  await expect(panel.getByText(/Not counted until you choose a plan: ChatGPT, Claude/)).toBeVisible();
  const chatgpt = panel.locator('[data-stack-item="chatgpt"]');
  await chatgpt.getByLabel('Plan').selectOption({ label: 'Plus: $20/month per person' });
  await expect(panel.locator('.stack-total')).toHaveText(/\$20\s+a month/);
  await chatgpt.getByLabel('Seats').fill('2');
  await expect(panel.locator('.stack-total')).toHaveText(/\$40\s+a month/);
  await panel.getByRole('button', { name: 'Yearly' }).click();
  await expect(panel.locator('.stack-total')).toHaveText(/\$480\s+a year/);
  await expect(panel.getByText(/Not counted until you choose a plan: Claude\./)).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('atv_stack_private_v1:guest') || 'null'));
  expect(stored.chatgpt).toEqual({ plan: 'Plus|USD|', seats: 2 });
  const synced = await page.evaluate(() => localStorage.getItem('atv_guest_collections_v1') || '');
  expect(synced, 'the private details are not in the synced lists').not.toContain('Plus');

  await page.reload();
  await expect(page.locator('section[aria-labelledby="stack"] .stack-total')).toHaveText(/\$40\s+a month/);
  expect(problems).toEqual([]);
});

// U08c: two steps to a plan, "Why this fits" on each pick, and level and budget changed on the plan itself.
test('assessment: two steps to a plan, why each pick fits, budget changed in place', async ({ page, problems }) => {
  // The fixture seeds a saved plan on every load: start empty, and keep the answers this test gives across pages.
  await page.addInitScript(() => {
    const key = 'atv_guest_profile_v2';
    const set = Storage.prototype.setItem;
    const mine = sessionStorage.getItem('mine');
    if (mine) set.call(localStorage, key, mine);
    else localStorage.removeItem(key);
    Storage.prototype.setItem = function (k: string, v: string) {
      set.call(this, k, v);
      if (this === localStorage && k === key) set.call(sessionStorage, 'mine', v);
    };
  });
  await openSettled(page, '/start/');
  await expect(page.getByText('Step 1 of 2')).toBeVisible();
  await page.getByRole('button', { name: /^Write & communicate/ }).click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('Step 2 of 2')).toBeVisible();
  await page.getByRole('radio', { name: /^Free only/ }).click();
  await page.getByRole('button', { name: /^(See my plan|Continue without account)$/ }).click();
  await page.waitForURL('**/dashboard/');
  const picks = page.locator('section[aria-labelledby="picks"]');
  await expect(page.getByRole('heading', { name: 'Your top tools, and why they fit' })).toBeVisible();
  await expect(picks.getByText(/For Write & communicate/).first()).toBeVisible();
  await page.getByLabel('Budget').selectOption({ label: 'Paid is fine' });
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('atv_guest_profile_v2') || '{}').budget)).toBe('paid');
  expect(problems).toEqual([]);
});

// U08c: sharing a stack shows the names first; only ticked tools go in the link, and the shared page reads only those.
test('my stack: share shows a preview of names only, and the shared page lists them', async ({ page, problems }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('atv_guest_collections_v1', JSON.stringify({ compares: [], workflows: [], stack: ['chatgpt', 'claude'], watched: [] }));
      sessionStorage.setItem('seeded', '1');
    }
  });
  await openSettled(page, '/dashboard/');
  const panel = page.locator('section[aria-labelledby="stack"]');
  await panel.getByRole('button', { name: 'Share my stack' }).click();
  await expect(panel.getByText(/Never plans, prices, seats, dates/)).toBeVisible();
  await panel.getByRole('checkbox', { name: 'Claude' }).uncheck();
  await expect(panel.getByRole('button', { name: 'Share 1 tool' })).toBeVisible();
  await panel.getByRole('checkbox', { name: 'ChatGPT' }).uncheck();
  await expect(panel.getByText('Tick at least one tool to make a link.')).toBeVisible();

  await openSettled(page, '/stack/?tools=chatgpt,claude,not-a-tool');
  await expect(page.getByRole('heading', { name: 'A shared AI stack' })).toBeVisible();
  await expect(page.getByText(/1 more was left out/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Compare them' })).toHaveAttribute('href', '/compare/custom/?tools=chatgpt,claude');
  expect(problems).toEqual([]);
});
