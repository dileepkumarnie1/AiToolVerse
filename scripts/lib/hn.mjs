// Hacker News search (hn.algolia.com) shared by the trends and weekly scripts.
//
// The API rate-limits by IP, and GitHub's runners share IPs, so requests go out one at a time with a
// short pause between them, and a refused request (403/429) or dropped connection is retried with a
// growing pause.
const API = 'https://hn.algolia.com/api/v1';
const PAUSE_MS = 250;
const RETRIES = 5;
const MAX_HITS = 1000; // the API returns at most this many hits for one query

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let lastRequest = 0;

/** One API request. Returns the parsed body, or throws after the retries are used up. */
export const request = async (endpoint, params) => {
  const url = `${API}/${endpoint}?${new URLSearchParams(params)}`;
  let reason = '';
  for (let attempt = 0; attempt <= RETRIES; attempt += 1) {
    const wait = attempt === 0 ? PAUSE_MS - (Date.now() - lastRequest) : 2000 * 2 ** (attempt - 1);
    if (wait > 0) await sleep(wait);
    lastRequest = Date.now();
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
      if (res.ok) return await res.json();
      reason = `HTTP ${res.status}`;
      // 403 and 429 are how the API says "slow down"; other 4xx answers will not change on retry.
      if (res.status < 500 && res.status !== 403 && res.status !== 429) break;
    } catch (err) {
      reason = err.name === 'TimeoutError' ? 'timeout' : String(err.cause?.code ?? err.message);
    }
  }
  throw new Error(`HN API: ${reason}`);
};

/** Stories matching a search, best match first. */
export const search = async (params) => (await request('search', { tags: 'story', ...params })).hits ?? [];

/**
 * Every story submitted after `since` (unix seconds), fetched in time slices small enough that each
 * slice fits in one response. A slice that turns out to be too big is split in half and fetched again.
 * A slice that still fails after the retries is skipped and counted in `failed`, out of `total`.
 */
export const storiesSince = async (since, { until = Math.floor(Date.now() / 1000), sliceHours = 6, onProgress } = {}) => {
  const stories = new Map();
  const slices = [];
  for (let start = since; start < until; start += sliceHours * 3600) slices.push([start, Math.min(start + sliceHours * 3600, until)]);
  let done = 0;
  let failed = 0;
  while (slices.length > 0) {
    const [from, to] = slices.shift();
    let body;
    try {
      body = await request('search_by_date', {
        tags: 'story',
        hitsPerPage: String(MAX_HITS),
        numericFilters: `created_at_i>${from},created_at_i<=${to}`,
        attributesToRetrieve: 'title,url,points',
      });
    } catch (err) {
      console.warn(`Skipped ${new Date(from * 1000).toISOString()} to ${new Date(to * 1000).toISOString()}: ${err.message}`);
      failed += 1;
      done += 1;
      continue;
    }
    if (body.nbHits > MAX_HITS && to - from > 60) {
      const mid = Math.floor((from + to) / 2);
      slices.unshift([from, mid], [mid, to]);
      continue;
    }
    for (const hit of body.hits ?? []) stories.set(hit.objectID, { id: hit.objectID, title: String(hit.title ?? '').trim(), url: hit.url ?? '', points: hit.points ?? 0 });
    done += 1;
    onProgress?.(done, done + slices.length);
  }
  return { stories: [...stories.values()], failed, total: done };
};
