import type { APIRoute } from 'astro';
import { openApiDocument } from '../../worker/openapi';

// The OpenAPI description of the API and the JSON files (worker/openapi.ts), linked from /.well-known/api-catalog.
export const GET: APIRoute = () =>
  new Response(JSON.stringify(openApiDocument, null, 2), { headers: { 'content-type': 'application/json' } });
