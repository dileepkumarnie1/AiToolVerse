// U05: filters on /alternatives/<slug>/. The list is built on the server; this only hides rows that miss a
// chosen requirement (every chosen job, any chosen platform, the budget) and says how many remain.
// Without JavaScript the form stays hidden (.js-only) and every row shows.
export function initAltFilters(): void {
  const form = document.querySelector<HTMLFormElement>('[data-alt-filters]');
  if (!form) return;
  const rows = [...document.querySelectorAll<HTMLElement>('.alt-row')];
  const count = form.querySelector<HTMLElement>('[data-alt-count]');
  const words = (s: string | undefined) => (s ? s.split(' ').filter(Boolean) : []);

  const apply = () => {
    const data = new FormData(form);
    const caps = data.getAll('cap').map(String);
    const platforms = data.getAll('platform').map(String);
    const budget = String(data.get('budget') ?? '');
    let shown = 0;
    for (const row of rows) {
      const rowCaps = words(row.dataset.caps);
      const rowPlatforms = words(row.dataset.platforms);
      const ok =
        caps.every((c) => rowCaps.includes(c)) &&
        (platforms.length === 0 || platforms.some((p) => rowPlatforms.includes(p))) &&
        (budget === '' || (budget === 'free' ? row.dataset.free === '1' : row.dataset.lower === '1'));
      row.hidden = !ok;
      if (ok) shown++;
    }
    if (count) {
      count.textContent =
        shown === rows.length
          ? `Showing all ${rows.length}.`
          : shown === 0
            ? 'No alternative matches all of these. Remove a filter to see more.'
            : `Showing ${shown} of ${rows.length}.`;
    }
  };
  form.addEventListener('change', apply);
  form.addEventListener('submit', (e) => e.preventDefault());
  apply();
}
