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
