import { expect, openSettled, test } from './pages';

// The visual check runs these against the PR build. The live dry run targets pre-merge production.
// U24: the hero's search is a real field. Its results show in the page, in the order the search box (Ctrl K) gives.
test('home: the search field is in reach and lists results in the page', async ({ page, problems }) => {
  await openSettled(page, '/');
  const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
  const compare = page.getByRole('link', { name: 'Compare tools', exact: true });
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(field).toBeInViewport({ ratio: 1 });
  await expect(compare).toBeInViewport({ ratio: 1 });
  await expect(compare).toHaveAttribute('href', '/compare/');

  await field.fill('meeting notes');
  const hits = page.locator('#verse-hits');
  await expect(hits.locator('.verse-hit')).toHaveCount(4);
  const first = await hits.locator('.verse-hit').first().getAttribute('href');
  expect(first).toMatch(/^\/tools\/[a-z0-9-]+\/$/);
  await expect(hits.getByRole('link', { name: /^See all results/ })).toHaveAttribute('href', '/tools/?q=meeting%20notes');
  await expect(page.getByRole('status').filter({ hasText: 'results shown for meeting notes' })).toHaveCount(1);
  // The results stay inside the hero, clear of the section below, and nothing scrolls sideways.
  const panel = (await hits.boundingBox())!;
  const hero = (await page.locator('.home-hero').boundingBox())!;
  expect(panel.y + panel.height).toBeLessThanOrEqual(hero.y + hero.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  // The keys and examples make way for the results, and come back when the field is cleared.
  await expect(page.locator('.hero-tiles')).toBeHidden();
  await field.press('Escape');
  await expect(hits).toBeHidden();
  await expect(page.locator('.hero-tiles')).toBeVisible();
  // The search box gives the same first tool.
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: 'Search' });
  await box.fill('meeting notes');
  await expect(page.locator('dialog [role="option"][href^="/tools/"]').first()).toHaveAttribute('href', first!);
  await page.keyboard.press('Escape');

  // An example fills the field. A query that names a comparison opens that page on Enter.
  await page.locator('.home-examples a[data-try]').first().click();
  await expect(field).toHaveValue('meeting notes');
  await expect(field).toBeFocused();
  await field.fill('chatgpt vs claude');
  await expect(hits.locator('.verse-hit-page')).toHaveAttribute('href', '/compare/chatgpt-vs-claude/');
  await field.press('Enter');
  await expect(page).toHaveURL(/\/compare\/chatgpt-vs-claude\/$/);
  expect(problems).toEqual([]);
});

// U24: the hero is whole without the 3D scene. These browsers answer as one with no WebGL 2 (tests/visual/pages.ts).
test('home: without graphics the scene stands down and the page is whole', async ({ page, problems }) => {
  await openSettled(page, '/');
  await expect(page.locator('html')).toHaveClass(/verse-off/);
  await expect(page.locator('.verse-canvas')).toBeHidden();
  await expect(page.locator('.verse-planet')).toBeHidden();
  await expect(page.locator('#verse-pause')).toBeHidden();
  // On a narrow screen the room for the globe was painted with the page, so it stays for this page: nothing jumps.
  const narrow = page.viewportSize()!.width < 1088;
  const gap = () =>
    page.evaluate(() => {
      const hero = document.querySelector('.home-hero')!.getBoundingClientRect();
      const last = document.querySelector('.home-examples')!.getBoundingClientRect();
      return hero.bottom - last.bottom;
    });
  if (narrow) expect(await gap()).toBeGreaterThan(120);
  // Results show each tool's own logo file, never an empty seat waiting for a 3D tile.
  await page.getByRole('searchbox', { name: 'Describe the job, or name a tool' }).fill('logo design');
  await expect(page.locator('#verse-hits .verse-seat').first()).toBeVisible();
  await expect(page.locator('#verse-hits [data-tile]')).toHaveCount(0);
  expect(await page.locator('#verse-hits .verse-seat :is(img, .verse-seat-letter)').count()).toBe(await page.locator('#verse-hits .verse-seat').count());
  // The same tab does not ask again: the next home page is marked plain before it paints, with no room kept for a
  // globe that is not coming.
  await openSettled(page, '/');
  await expect(page.locator('html')).toHaveClass(/verse-off/);
  await expect(page.locator('html')).not.toHaveClass(/verse-room/);
  if (narrow) expect(await gap()).toBeLessThan(80);
  expect(problems).toEqual([]);
});

// Where the browser asks to save data, the page is plain from its first paint: no room for the globe, nothing moves.
test('home: with Save-Data the page starts plain', async ({ page, problems }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } }));
  await openSettled(page, '/');
  const html = page.locator('html');
  await expect(html).toHaveClass(/verse-off/);
  await expect(html).not.toHaveClass(/verse-room/);
  if (page.viewportSize()!.width < 1088) {
    const gap = await page.evaluate(() => document.querySelector('.home-hero')!.getBoundingClientRect().bottom - document.querySelector('.home-examples')!.getBoundingClientRect().bottom);
    expect(gap).toBeLessThan(80);
  }
  await page.getByRole('searchbox', { name: 'Describe the job, or name a tool' }).fill('logo design');
  await expect(page.locator('#verse-hits .verse-hit')).toHaveCount(4);
  expect(problems).toEqual([]);
});

test.describe('home without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the headline, the keys and the search form work', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.verse-canvas')).toBeHidden();
    await expect(page.locator('.verse-planet')).toBeHidden();
    await expect(page.locator('.hero-tiles a')).toHaveCount(3);
    const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
    await field.fill('meeting notes');
    await field.press('Enter');
    await expect(page).toHaveURL(/\/tools\/\?q=meeting\+notes$/);
  });
});

test('a task changes the shortlist, comparison and workflow together', async ({ page, problems }) => {
  await openSettled(page, '/');
  await expect(page.getByRole('radio', { name: 'Coding' })).toBeChecked();
  await expect(page.getByRole('group', { name: 'Coding tools' })).toBeVisible();
  await page.locator('label', { hasText: 'Meetings' }).click();
  const picks = page.getByRole('group', { name: 'Meetings tools' });
  const tools = await picks.locator('a[href^="/tools/"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')?.split('/')[2]),
  );
  expect(tools.length).toBeGreaterThanOrEqual(2);
  await expect(picks.locator('a[href^="/pipelines/"]')).toHaveAttribute('href', '/pipelines/never-take-meeting-notes-again/');
  const comparison = `/compare/custom/?tools=${tools.join(',')}`;
  await expect(picks.getByRole('link', { name: /Compare these/ })).toHaveAttribute('href', comparison);
  // Open the copied link independently of the homepage's selected radio.
  await openSettled(page, comparison);
  await expect(page.getByRole('list', { name: 'Picked tools' }).getByRole('listitem')).toHaveCount(tools.length);
  expect(new URL(page.url()).searchParams.get('tools')).toBe(tools.join(','));
  expect(problems).toEqual([]);
});

// U12: every task card says one short line, at phone and desktop widths, and nothing overlaps at 200% text.
test('task cards: one line per card, no overlap at 200% text', async ({ page, problems }) => {
  await openSettled(page, '/');
  const labels = await page.locator('.home-tasks label').allTextContents();
  const check = (full = true) =>
    page.locator('.home-picks:visible .home-tool').evaluateAll((cards, full) =>
      cards.flatMap((card) => {
        const p = card.querySelector('p')!;
        const line = parseFloat(getComputedStyle(p).lineHeight);
        const text = p.getBoundingClientRect();
        const issues: string[] = [];
        if (p.getClientRects().length !== 1 || text.height - parseFloat(getComputedStyle(p).paddingTop) > line * 1.5) issues.push(`${p.textContent} wraps`);
        if (!p.textContent?.trim()) issues.push('empty line');
        // The written lines fit whole; only a fallback tagline (or 200% text) may end in an ellipsis.
        if (full && p.scrollWidth > p.clientWidth + 1) issues.push(`${p.textContent} is cut off`);
        for (const other of card.querySelectorAll('h3, .home-price')) {
          const r = other.getBoundingClientRect();
          const overlap = r.left < text.right && text.left < r.right && r.top < text.bottom - 1 && text.top + 1 < r.bottom;
          if (overlap) issues.push(`${p.textContent} overlaps ${other.textContent}`);
        }
        return issues;
      }), full);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const label of labels) {
      await page.locator('.home-tasks label', { hasText: label.trim() }).click();
      expect(await check(), `${label} at ${width}px`).toEqual([]);
    }
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await check(false), '200% text').toEqual([]);
  expect(problems).toEqual([]);
});

// U20: three tiles in one row under the search, as wide as it (owner, 30 Dec 2026): Agent check, the free browser
// tools and the MCP connector.
test('home: hero tiles open Agent check, the browser tools and the connector', async ({ page, problems }) => {
  await openSettled(page, '/');
  const tiles = page.locator('.hero-tiles a');
  await expect(tiles).toHaveCount(3);
  await expect(tiles.nth(0)).toHaveAttribute('href', '/agent-ready/');
  await expect(tiles.nth(1)).toHaveAttribute('href', '/toolbox/');
  await expect(tiles.nth(2)).toHaveAttribute('href', '/connector/');
  await expect(tiles.nth(0)).toContainText('Agent check');
  await expect(tiles.nth(1)).toContainText('Browser tools');
  await expect(tiles.nth(2)).toContainText('MCP');
  await expect(page.locator('footer a[href="/connector/"]')).toHaveCount(1);
  // The search stays the main action: the row sits under it, above the examples, with the same left and right edges,
  // and every tile is the same size.
  const search = (await page.locator('.hero-search').boundingBox())!;
  const examples = (await page.locator('.home-examples').boundingBox())!;
  const boxes = [];
  for (let i = 0; i < 3; i++) boxes.push((await tiles.nth(i).boundingBox())!);
  for (const box of boxes) {
    expect(box.y).toBeGreaterThan(search.y + search.height);
    expect(box.y + box.height).toBeLessThan(examples.y + 1);
    expect(Math.abs(box.y - boxes[0].y)).toBeLessThan(1);
    expect(Math.abs(box.width - boxes[0].width)).toBeLessThan(1);
    expect(Math.abs(box.height - boxes[0].height)).toBeLessThan(1);
  }
  expect(Math.abs(boxes[0].x - search.x)).toBeLessThan(2);
  expect(Math.abs(boxes[2].x + boxes[2].width - (search.x + search.width))).toBeLessThan(2);
  await tiles.nth(1).click();
  await expect(page).toHaveURL(/\/toolbox\/$/);
  expect(problems).toEqual([]);
});

// U24: the 3D scene itself, on software graphics. A browser that cannot give those is skipped, not failed: the
// tests above already prove the page without the scene.
const SOFTWARE_GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'];
const sceneTest = test.extend({
  launchOptions: [
    async ({ launchOptions }, use) => {
      await use({ ...launchOptions, args: [...(launchOptions.args ?? []), ...SOFTWARE_GL] });
    },
    { scope: 'worker' },
  ],
});
sceneTest.describe('home: the 3D scene', () => {
  sceneTest.use({ scene: true });
  sceneTest.slow();

  /** Opens the home page and waits for the scene. Skips the test where the browser has no WebGL 2 at all. */
  const openScene = async (page: Parameters<typeof openSettled>[0]) => {
    await page.goto('/', { waitUntil: 'load' });
    const html = page.locator('html');
    await expect(html).toHaveClass(/verse-(on|off)/, { timeout: 30_000 });
    sceneTest.skip(!(await html.evaluate((node) => node.classList.contains('verse-on'))), 'This browser has no WebGL 2, even in software.');
  };

  sceneTest('starts, keeps still for reduced motion, and gives results their tiles', async ({ page, problems }) => {
    await openScene(page);
    await expect(page.locator('.verse-canvas')).toBeVisible();
    await expect(page.getByRole('img', { name: /^A globe of tiles/ })).toBeVisible();
    // Reduced motion (set for every test): nothing turns, so there is nothing to pause, and the field never types by itself.
    await expect(page.locator('#verse-pause')).toBeHidden();
    const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
    await page.waitForTimeout(4500);
    await expect(field).toHaveValue('');
    await field.fill('meeting notes');
    const seats = page.locator('#verse-hits .verse-seat');
    await expect(seats).toHaveCount(4);
    await expect(page.locator('#verse-hits .verse-seat[data-tile]')).toHaveCount(4);
    await expect(page.locator('#verse-hits .verse-seat img')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(problems).toEqual([]);
  });

  sceneTest('with motion allowed: the globe can be paused, and the demo hands the field back', async ({ page, problems }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await openScene(page);
    const pause = page.getByRole('button', { name: 'Pause the globe' });
    await expect(pause).toBeVisible();
    // A few seconds in, the field types a job by itself, once. Any key hands it back empty.
    const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
    await expect(field).toHaveValue('meeting notes', { timeout: 20_000 });
    await expect(page.locator('#verse-hits .verse-hit')).toHaveCount(4);
    await expect(field).not.toBeFocused();
    await page.keyboard.press('Shift');
    await expect(field).toHaveValue('');
    await expect(page.locator('#verse-hits')).toBeHidden();
    await pause.click();
    await expect(page.getByRole('button', { name: 'Play the globe' })).toHaveAttribute('aria-pressed', 'true');
    expect(problems).toEqual([]);
  });

  sceneTest('a lost graphics context leaves the plain page', async ({ page }) => {
    await openScene(page);
    const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
    await field.fill('meeting notes');
    await expect(page.locator('#verse-hits .verse-seat[data-tile]')).toHaveCount(4);
    await page.locator('.verse-canvas').evaluate((canvas: HTMLCanvasElement) => canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext());
    await expect(page.locator('html')).toHaveClass(/verse-off/);
    await expect(page.locator('.verse-canvas')).toBeHidden();
    // The results on screen swap their 3D tiles for logo files, and the search still answers.
    await expect(page.locator('#verse-hits [data-tile]')).toHaveCount(0);
    await field.fill('logo design');
    await expect(page.locator('#verse-hits .verse-hit')).toHaveCount(4);
  });
});

sceneTest.describe('home: a device too slow for the 3D scene', () => {
  // The scene sees five frames a second, whatever this machine can draw.
  sceneTest.use({ scene: 'slow' });
  sceneTest.slow();

  sceneTest('the scene stands down, the plain page works, and the next visit starts plain', async ({ page, problems }) => {
    await page.goto('/', { waitUntil: 'load' });
    const html = page.locator('html');
    await expect(html).toHaveClass(/verse-(on|off)/, { timeout: 30_000 });
    sceneTest.skip(!(await html.evaluate((node) => node.classList.contains('verse-on'))), 'This browser has no WebGL 2, even in software.');
    // It first draws fewer pixels, then gives the page back: a few dozen frames in all.
    await expect(html).toHaveClass(/verse-off/, { timeout: 90_000 });
    await expect(html).not.toHaveClass(/verse-on/);
    await expect(page.locator('.verse-canvas')).toBeHidden();
    await expect(page.locator('#verse-pause')).toBeHidden();
    const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
    await field.fill('meeting notes');
    await expect(page.locator('#verse-hits .verse-hit')).toHaveCount(4);
    await expect(page.locator('#verse-hits [data-tile]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    // The same tab does not try again: the home page opens plain, with no wait.
    await page.reload({ waitUntil: 'load' });
    await expect(html).toHaveClass(/verse-off/);
    await page.waitForTimeout(3000);
    await expect(html).not.toHaveClass(/verse-on/);
    expect(problems).toEqual([]);
  });
});
