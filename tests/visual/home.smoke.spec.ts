import { expect, openSettled, test } from './pages';

// The visual check runs these against the PR build. The live dry run targets pre-merge production.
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

// U20: two tiles under the search lead to Agent check and the free browser tools.
test('home: hero tiles open Agent check and the browser tools', async ({ page, problems }) => {
  await openSettled(page, '/');
  const tiles = page.locator('.hero-tiles a');
  await expect(tiles).toHaveCount(2);
  await expect(tiles.nth(0)).toHaveAttribute('href', '/agent-ready/');
  await expect(tiles.nth(1)).toHaveAttribute('href', '/toolbox/');
  await expect(tiles.nth(0)).toContainText('Agent check');
  await expect(tiles.nth(1)).toContainText('Browser tools');
  // A slim key for the MCP connector sits under the tiles.
  const connect = page.locator('.hero-connect');
  await expect(connect).toHaveAttribute('href', '/connector/');
  const link = (await connect.boundingBox())!;
  const lastTile = (await tiles.nth(1).boundingBox())!;
  expect(link.y).toBeGreaterThanOrEqual(lastTile.y + lastTile.height - 1);
  expect(link.height).toBeLessThan(80);
  await expect(connect).toContainText('MCP');
  await expect(page.locator('footer a[href="/connector/"]')).toHaveCount(1);
  // The search stays the main action: the tiles sit beside it on wide screens and under it on narrow ones, never above.
  const search = (await page.locator('.hero-search').boundingBox())!;
  const first = (await tiles.nth(0).boundingBox())!;
  const second = (await tiles.nth(1).boundingBox())!;
  if (first.x >= search.x + search.width) {
    expect(second.y).toBeGreaterThan(first.y); // one column beside the search
    expect(first.y).toBeLessThan(search.y + search.height);
    expect(second.y + second.height).toBeGreaterThan(search.y);
  } else {
    expect(search.y).toBeLessThan(first.y);
  }
  await tiles.nth(1).click();
  await expect(page).toHaveURL(/\/toolbox\/$/);
  expect(problems).toEqual([]);
});
