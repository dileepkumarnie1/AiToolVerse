import type { APIRoute } from 'astro';
import { buildFeed, feedRss } from '../lib/feed';
import { feedInput } from '../lib/catalog';

const SITE = 'https://aitoolverse.ai';

// RSS for what changed in the catalog (D08). The weekly round-up keeps its own feed at /weekly/rss.xml.
export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  return new Response(feedRss(buildFeed(feedInput(), { today, limit: 50 }), SITE), { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } });
};
