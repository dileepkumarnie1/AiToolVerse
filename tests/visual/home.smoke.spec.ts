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
    // Below the hero: every kind of work with its logos, one pipeline and one pair, switched by plain radio buttons.
    expect(await page.locator('.verse-chart a[href^="/categories/"]').count()).toBeGreaterThanOrEqual(10);
    await page.locator('.verse-chart .verse-cell-tiles > *').first().scrollIntoViewIfNeeded();
    await expect(page.locator('.verse-chart .verse-cell-tiles > *').first()).toBeVisible();
    const chain = page.locator('.verse-chain');
    await expect(chain.locator('.verse-panel:visible .verse-step')).toHaveCount(5);
    await expect(chain.locator('.verse-panel:visible .verse-choice:visible .verse-seat :is(img, .verse-seat-letter)')).toHaveCount(5);
    await expect(chain.locator('button[data-swap]:visible')).toHaveCount(0);
    await chain.locator('label', { hasText: 'Meeting notes' }).click();
    await expect(chain.locator('.verse-panel:visible a[data-open]')).toHaveAttribute('href', '/pipelines/never-take-meeting-notes-again/');
    await expect(page.locator('.verse-pair .verse-panel:visible tbody tr').first()).toBeVisible();
    const field = page.getByRole('searchbox', { name: 'Describe the job, or name a tool' });
    await field.fill('meeting notes');
    await field.press('Enter');
    await expect(page).toHaveURL(/\/tools\/\?q=meeting\+notes$/);
  });
});

// U24b: below the hero the page is plain HTML first. The chart is a list of links, the chain's and the pair's tabs
// are radio buttons, and every seat shows a logo file. These browsers have no WebGL 2, so this is the page without
// the scene.
test('home: the chart lists every kind of work with its best-known tools', async ({ page, problems }) => {
  await openSettled(page, '/');
  const cells = page.locator('.verse-chart .verse-cell');
  const count = await cells.count();
  expect(count).toBeGreaterThanOrEqual(10);
  await expect(page.getByRole('heading', { level: 2, name: `${count} kinds of work, one view.` })).toBeVisible();
  // Every cell names its kind, counts its tools and links to its page. The largest kind comes first.
  const rows = await cells.evaluateAll((items) =>
    items.map((item) => ({
      href: item.querySelector('a')?.getAttribute('href') ?? '',
      tools: Number(item.querySelector('.verse-cell-count')?.textContent?.replace(/\D/g, '')),
      logos: item.querySelectorAll('.verse-cell-tiles > *').length,
    })),
  );
  for (const row of rows) {
    expect(row.href).toMatch(/^\/categories\/[a-z-]+\/$/);
    expect(row.tools).toBeGreaterThan(0);
    expect(row.logos).toBe(Math.min(8, row.tools));
  }
  expect(rows.map((row) => row.tools)).toEqual([...rows.map((row) => row.tools)].sort((x, y) => y - x));
  // Without the scene the logo files show, and the chart keeps no empty room for tiles that are not coming.
  await cells.first().scrollIntoViewIfNeeded();
  await expect(cells.first().locator('.verse-cell-tiles > *').first()).toBeVisible();
  const chart = (await page.locator('.verse-chart').boundingBox())!;
  const narrow = page.viewportSize()!.width <= 640;
  if (!narrow) expect(chart.height).toBeLessThan(420);
  await cells.first().getByRole('link').click();
  await expect(page).toHaveURL(new RegExp(`${rows[0].href}$`));
  expect(problems).toEqual([]);
});

test('home: a pipeline is a chain of tools, Swap changes a step, and the link carries the choice', async ({ page, problems }) => {
  await openSettled(page, '/');
  const chain = page.locator('.verse-chain');
  await chain.scrollIntoViewIfNeeded();
  await expect(chain.getByRole('radio', { name: 'YouTube channel' })).toBeChecked();
  const panel = chain.locator('.verse-panel:visible');
  await expect(panel).toHaveCount(1);
  await expect(panel.locator('.verse-step')).toHaveCount(5);
  // Every step shows one tool with its logo and the catalog's own price words.
  await expect(panel.locator('.verse-choice:visible')).toHaveCount(5);
  expect(await panel.locator('.verse-choice:visible .verse-seat :is(img, .verse-seat-letter)').count()).toBe(5);
  const first = panel.locator('.verse-step').first();
  await expect(first.locator('.verse-step-tool:visible')).toHaveText('ChatGPT');
  await expect(first.locator('.verse-step-price:visible')).not.toBeEmpty();
  const open = panel.locator('a[data-open]');
  await expect(open).toHaveAttribute('href', '/pipelines/start-a-youtube-channel/');

  const swap = first.getByRole('button', { name: 'Swap ChatGPT for Claude' });
  await expect(swap).toBeEnabled();
  await swap.click();
  await expect(first.locator('.verse-step-tool:visible')).toHaveText('Claude');
  await expect(first.locator('.verse-step-tool:visible')).toHaveAttribute('href', '/tools/claude/');
  await expect(page.getByRole('status').filter({ hasText: 'Claude is now the tool for this step.' })).toHaveCount(1);
  await expect(open).toHaveAttribute('href', '/pipelines/start-a-youtube-channel/?v=1&picks=chat-assistant:claude');
  // Swapping again comes back to the first tool, which the link need not mention.
  await first.getByRole('button', { name: 'Swap Claude for ChatGPT' }).click();
  await expect(open).toHaveAttribute('href', '/pipelines/start-a-youtube-channel/');
  await first.getByRole('button', { name: 'Swap ChatGPT for Claude' }).click();

  // Another pipeline: its own steps, and nothing scrolls sideways.
  await chain.locator('label', { hasText: 'Meeting notes' }).click();
  await expect(chain.locator('.verse-panel:visible a[data-open]')).toHaveAttribute('href', '/pipelines/never-take-meeting-notes-again/');
  await expect(chain.locator('.verse-panel:visible .verse-step')).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  // The pipeline page opens with the choice made here.
  await chain.locator('label', { hasText: 'YouTube channel' }).click();
  await open.click();
  await expect(page).toHaveURL(/\/pipelines\/start-a-youtube-channel\/\?v=1&picks=chat-assistant(:|%3A)claude$/);
  await expect(page.locator('#step-1 select.wf-select')).toHaveValue('claude');
  expect(problems).toEqual([]);
});

test('home: two tools side by side in the comparison pages\' own words', async ({ page, problems }) => {
  await openSettled(page, '/');
  const pair = page.locator('.verse-pair');
  await pair.scrollIntoViewIfNeeded();
  const table = pair.locator('.verse-panel:visible table');
  await expect(table).toHaveCount(1);
  await expect(table.locator('thead th')).toHaveCount(2);
  await expect(table.locator('thead a').first()).toHaveAttribute('href', /^\/tools\/[a-z0-9-]+\/$/);
  expect(await table.locator('tbody tr').count()).toBeGreaterThanOrEqual(3);
  await expect(table.locator('tbody th').first()).toHaveText('Lowest regular price');
  // Every cell says something: a fact nobody has read says "Not checked", never nothing and never "No".
  const cells = await table.locator('tbody td').allTextContents();
  expect(cells.every((text) => text.trim().length > 0)).toBe(true);
  const quiet = await table.locator('tbody td.is-unknown').allTextContents();
  for (const text of quiet) expect(text.trim()).toBe('Not checked');
  const full = pair.locator('.verse-panel:visible .verse-more a');
  await expect(full).toHaveAttribute('href', /^\/compare\/[a-z0-9-]+-vs-[a-z0-9-]+\/$/);
  const firstHref = await full.getAttribute('href');

  // The second pair has its own table and page.
  await pair.locator('.verse-tabs > label').nth(1).click();
  await expect(pair.locator('.verse-panel:visible table')).toHaveCount(1);
  await expect(pair.locator('.verse-panel:visible .verse-more a')).not.toHaveAttribute('href', firstHref!);
  await expect(pair.getByRole('link', { name: 'All comparisons' })).toHaveAttribute('href', '/compare/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);

  // At the narrowest phone and at 200% text nothing overlaps its neighbour or runs off the page.
  await page.setViewportSize({ width: 320, height: 800 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  await pair.locator('.verse-panel:visible .verse-more a').click();
  await expect(page).toHaveURL(/\/compare\/[a-z0-9-]+-vs-[a-z0-9-]+\/$/);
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

  sceneTest('/?speed shows frame rates on the screen; the plain address shows nothing', async ({ page, problems }) => {
    await page.goto('/?speed', { waitUntil: 'load' });
    const box = page.getByRole('region', { name: 'Speed readout' });
    await expect(box).toContainText(/3D scene: (on|off)/);
    await expect(box).toContainText(/(Globe|Plain page) +\d+ +\d+ ms/, { timeout: 30_000 });
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForTimeout(500);
    await expect(box).toHaveCount(0);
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

  sceneTest('scrolling hands the tiles to the chart, the chain and the pair, and back', async ({ page, problems }) => {
    await openScene(page);
    const html = page.locator('html');
    const toTop = (selector: string) => page.evaluate((s) => window.scrollTo(0, document.querySelector(s)!.getBoundingClientRect().top + window.scrollY - 80), selector);
    await expect(html).toHaveAttribute('data-verse-stage', 'hero');
    // The chart: the page's cells get their kind of work from the scene's index, and the logo files stay out.
    await toTop('.verse-jobs');
    await expect(html).toHaveAttribute('data-verse-stage', 'jobs');
    const cells = page.locator('.verse-chart .verse-cell-tiles');
    expect(await page.locator('.verse-chart .verse-cell-tiles[data-cell]').count()).toBe(await cells.count());
    await expect(cells.first().locator('> *').first()).toBeHidden();
    // The chain: every seat on show has a tile, so its logo file makes way; Swap seats another tile.
    await toTop('.verse-chain');
    await expect(html).toHaveAttribute('data-verse-stage', 'chain');
    const panel = page.locator('.verse-chain .verse-panel:visible');
    await expect(panel.locator('.verse-choice:visible .verse-seat[data-tile]')).toHaveCount(5);
    await expect(panel.locator('.verse-choice:visible .verse-seat img').first()).toBeHidden();
    const first = panel.locator('.verse-step').first();
    const before = await first.locator('.verse-choice:visible .verse-seat').getAttribute('data-tile');
    await first.getByRole('button', { name: /^Swap / }).click();
    expect(await first.locator('.verse-choice:visible .verse-seat').getAttribute('data-tile')).not.toBe(before);
    // The pair, then all the way back to the globe.
    await toTop('.verse-pair');
    await expect(html).toHaveAttribute('data-verse-stage', 'compare');
    await expect(page.locator('.verse-pair .verse-panel:visible .verse-seat[data-tile]')).toHaveCount(2);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(html).toHaveAttribute('data-verse-stage', 'hero');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    expect(problems).toEqual([]);
  });

  sceneTest('in the chart a tile names its tool and opens it', async ({ page, problems }) => {
    await openScene(page);
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.verse-jobs')!.getBoundingClientRect().top + window.scrollY - 80));
    await expect(page.locator('html')).toHaveAttribute('data-verse-stage', 'jobs');
    // The first cell's first tile sits in its bottom left corner.
    const cell = page.locator('.verse-chart .verse-cell-tiles').first();
    await cell.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    const box = (await cell.boundingBox())!;
    const at = { x: box.x + 9, y: box.y + box.height - 9 };
    await page.mouse.move(at.x - 4, at.y + 2);
    await page.mouse.move(at.x, at.y);
    const tip = page.locator('#verse-tip');
    await expect(tip).toBeVisible();
    const name = (await tip.locator('b').textContent())!;
    expect(name.trim().length).toBeGreaterThan(0);
    await page.mouse.click(at.x, at.y);
    // Software graphics on a shared runner are slow: the scene stops drawing for the page it opens, and the
    // page still gets the time the other scene tests allow.
    await expect(page).toHaveURL(/\/tools\/[a-z0-9-]+\/$/, { timeout: 20_000 });
    await expect(page.getByRole('heading', { level: 1 })).toContainText(name.trim().split(' ')[0], { timeout: 20_000 });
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
    // Below the hero the seats show their logo files again, and the page no longer names a section of the scene.
    await expect(page.locator('html')).not.toHaveAttribute('data-verse-stage', /./);
    await page.locator('.verse-chain').scrollIntoViewIfNeeded();
    await expect(page.locator('.verse-chain .verse-panel:visible .verse-choice:visible .verse-seat :is(img, .verse-seat-letter)').first()).toBeVisible();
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
