import type { APIRoute } from 'astro';
import { feedInput } from '../../lib/catalog';
import { buildFeed, FEED_LIMIT } from '../../lib/feed';

// What changed in the catalog, newest first (D08): additions, reviewed fact changes, removals, weekly issues.
// Built with the site, so "today" is the build day.
export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const events = buildFeed(feedInput(), { today, limit: FEED_LIMIT });
  return new Response(JSON.stringify({ generated: today, limit: FEED_LIMIT, events }), { headers: { 'content-type': 'application/json' } });
};
