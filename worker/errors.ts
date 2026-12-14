// Every error the site's API can return, in one place: the Worker answers with it (RFC 9457 problem details),
// /openapi.json documents it and /llms.txt lists it, so the three cannot drift apart.

export const SITE = 'https://aitoolverse.ai';

export const API_ERRORS = {
  'invalid-url': {
    status: 400,
    title: 'Invalid website address',
    hint: 'Pass a public website in the url query parameter, for example /api/agent-check?url=example.com. IP addresses, local names, ports and credentials are refused.',
  },
  'not-found': {
    status: 404,
    title: 'No such API endpoint',
    hint: `The API has one endpoint, GET /api/agent-check. Its description is at ${SITE}/openapi.json.`,
  },
  'method-not-allowed': {
    status: 405,
    title: 'Method not allowed',
    hint: 'Use GET. The Allow response header lists the methods this endpoint accepts.',
  },
  'rate-limited': {
    status: 429,
    title: 'Too many checks',
    hint: 'Wait for the number of seconds in the Retry-After header, then try again. Each visitor can run 5 checks a minute.',
  },
  internal: {
    status: 500,
    title: 'Unexpected error',
    hint: 'Try again in a moment. If it keeps failing, the checker may be down; nothing about the request needs to change.',
  },
  unreachable: {
    status: 502,
    title: 'Website could not be checked',
    hint: 'The address was valid, but the website did not answer with a readable page. Check that it loads in a browser, then try again.',
  },
} as const satisfies Record<string, { status: number; title: string; hint: string }>;

export type ApiErrorCode = keyof typeof API_ERRORS;

/** The URI that names one kind of problem (RFC 9457 `type`). It loads /llms.txt, whose "API errors" list explains every code. */
export const problemType = (code: ApiErrorCode) => `${SITE}/llms.txt#api-error-${code}`;

/** Requests per minute allowed for each visitor (wrangler.jsonc: ratelimits[SCAN_LIMIT]). */
export const RATE_LIMIT_PERIOD_SECONDS = 60;
