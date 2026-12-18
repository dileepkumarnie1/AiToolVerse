// The OpenAPI 3.1 description of everything an agent can call on aitoolverse.ai: the agent-ready checker
// (GET /api/agent-check, served by this Worker) and the read-only JSON files built from the catalog.
// Published at /openapi.json (src/pages/openapi.json.ts) and listed in /.well-known/api-catalog.
// Keep it in step with worker/types.ts, worker/errors.ts and src/pages/data/*; npm run test:agent-check checks it.
import { API_ERRORS, SITE } from './errors.ts';

const problem = (description: string, headers?: Record<string, unknown>) => ({
  description,
  ...(headers ? { headers } : {}),
  content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/Problem' } } },
});

const json = (description: string, schema: Record<string, unknown>) => ({ description, content: { 'application/json': { schema } } });
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const strings = { type: 'array', items: { type: 'string' } };
const pricing = { type: 'string', enum: ['free', 'freemium', 'paid'], description: 'free; freemium (a free plan or a free trial); paid.' };
const skill = { type: 'string', enum: ['beginner', 'intermediate', 'advanced'] };
const slug = { type: 'string', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' };
const access = { type: 'string', enum: ['free', 'free-plan', 'trial', 'credits', 'paid', 'unknown'] };
const platform = { type: 'string', enum: ['web', 'windows', 'macos', 'linux', 'ios', 'android', 'browser-extension', 'cli', 'api'] };
const date = { type: 'string', format: 'date' };
const evidence = { source: { type: 'string', format: 'uri', description: 'The official page the fact was read on.' }, checkedAt: { ...date, description: 'The day it was read there.' } };
const fact = (value: Record<string, unknown>, description: string) => ({
  type: 'object',
  description,
  required: ['value', 'source', 'checkedAt'],
  properties: { value, plans: { ...strings, description: 'Plan names it applies to, when it does not hold on every plan.' }, note: { type: 'string' }, ...evidence },
});
const yesNo = { type: 'string', enum: ['yes', 'no'] };

export const openApiDocument = {
  openapi: '3.1.0',
  info: {
    title: 'AIToolVerse',
    version: '1.0.0',
    summary: 'An independent catalog of AI tools and step-by-step pipelines, plus an agent-readiness checker.',
    description:
      'Read-only. No sign-in or API key. The catalog is published as static JSON files built from the same data as the pages. ' +
      'The agent-ready checker scans one public website per request and stores nothing. ' +
      `Every API error is an RFC 9457 problem document with a \`code\`, a \`detail\` and a \`hint\`; the codes are listed at ${SITE}/llms.txt.`,
    contact: { name: 'AIToolVerse', url: `${SITE}/about/` },
  },
  servers: [{ url: SITE }],
  // No sign-in or API key anywhere: an explicit empty list says so.
  security: [],
  externalDocs: { description: 'Guide for AI agents', url: `${SITE}/llms.txt` },
  tags: [
    { name: 'Catalog', description: 'Static JSON files, rebuilt whenever the catalog changes. Cached for up to an hour.' },
    { name: 'Agent check', description: 'Scores how ready a website is for AI agents. The same check runs on /agent-ready/.' },
  ],
  paths: {
    '/api/agent-check': {
      get: {
        tags: ['Agent check'],
        operationId: 'checkAgentReadiness',
        summary: 'Check how ready a website is for AI agents',
        description:
          'Reads the website\'s robots.txt, home page, llms.txt and sitemap with the user agent `AIToolVerse-catalog-check`, respecting robots.txt, and returns the checks and a 0–100 score. ' +
          'Only public domain names are accepted; redirects are re-checked, bodies are size-capped and requests time out. ' +
          'Results are cached for an hour per address. Each visitor can run 5 checks a minute. Other methods answer 405 with an Allow header.',
        parameters: [
          {
            name: 'url',
            in: 'query',
            required: true,
            description: 'The website to check: a domain or an http(s) address on the standard port, with no user name or password. https:// is added when missing.',
            schema: { type: 'string', minLength: 1, maxLength: 500 },
            example: 'example.com',
          },
        ],
        responses: {
          '200': {
            ...json('The report.', ref('ScanReport')),
            headers: { 'X-Agent-Check-Cache': { description: 'Present, with the value `hit`, when the report came from the one-hour cache.', schema: { type: 'string', enum: ['hit'] } } },
          },
          '400': problem('The address is missing, malformed or not a public website (`invalid-url`).'),
          '405': problem('A method other than GET (`method-not-allowed`).', { Allow: { description: 'The accepted methods.', schema: { type: 'string', const: 'GET' } } }),
          '429': problem('Too many checks from this visitor in a minute (`rate-limited`).', { 'Retry-After': { description: 'Seconds to wait before trying again.', schema: { type: 'integer', minimum: 1 } } }),
          '500': problem('An unexpected failure (`internal`).'),
          '502': problem('The website did not answer with a readable page (`unreachable`).'),
        },
      },
    },
    '/data/tools.json': {
      get: {
        tags: ['Catalog'],
        operationId: 'listTools',
        summary: 'All tools, most popular first',
        responses: { '200': json('Every tool in the catalog.', { type: 'array', items: ref('ToolIndexEntry') }) },
      },
    },
    '/data/tool/{slug}.json': {
      get: {
        tags: ['Catalog'],
        operationId: 'getTool',
        summary: 'One tool, with its website, pros, cons and open-source status',
        parameters: [{ name: 'slug', in: 'path', required: true, description: 'The tool\'s slug, as in /data/tools.json.', schema: slug, example: 'chatgpt' }],
        responses: {
          '200': json('The tool.', ref('ToolCompareEntry')),
          '404': { description: 'No tool has that slug. The body is the site\'s "page not found" page: HTML, or Markdown when the request prefers text/markdown.' },
        },
      },
    },
    '/data/pipelines.json': {
      get: {
        tags: ['Catalog'],
        operationId: 'listPipelines',
        summary: 'All step-by-step pipelines',
        description: `Each pipeline is also readable as Markdown at ${SITE}/pipelines/{slug}.md.`,
        responses: { '200': json('Every pipeline.', { type: 'array', items: ref('PipelineIndexEntry') }) },
      },
    },
    '/data/search.json': {
      get: {
        tags: ['Catalog'],
        operationId: 'getSearchIndex',
        summary: 'Compact search index',
        description: 'The index behind the site\'s search box. Rows are arrays (tuples) to keep the file small; see the schema for the meaning of each position.',
        responses: { '200': json('The index.', ref('SearchIndex')) },
      },
    },
    '/data/feed.json': {
      get: {
        tags: ['Catalog'],
        operationId: 'getFeed',
        summary: 'What changed in the catalog, newest first',
        description: `Tools added after review, reviewed changes to verified prices and plans, removals with their replacements, and the weekly round-up (ranked by Hacker News attention, not quality or usage). At most 100 events; ids are stable. Also as RSS at ${SITE}/feed.xml.`,
        responses: { '200': json('The feed.', ref('Feed')) },
      },
    },
  },
  components: {
    schemas: {
      Problem: {
        type: 'object',
        description: 'An RFC 9457 problem document. `code` and `error` are kept for older clients.',
        required: ['type', 'title', 'status', 'detail', 'hint', 'code', 'error'],
        properties: {
          type: { type: 'string', format: 'uri', description: 'Names the kind of problem; it loads the list of error codes.' },
          title: { type: 'string', description: 'Short summary of the kind of problem.' },
          status: { type: 'integer', description: 'The HTTP status code.' },
          detail: { type: 'string', description: 'What went wrong with this request.' },
          hint: { type: 'string', description: 'How to fix the request.' },
          code: { type: 'string', enum: Object.keys(API_ERRORS), description: 'Stable machine-readable error code.' },
          error: { type: 'string', description: 'The same text as `detail`.' },
        },
      },
      ScanReport: {
        type: 'object',
        required: ['url', 'finalUrl', 'host', 'checkedAt', 'score', 'sections', 'security', 'checks', 'site'],
        properties: {
          url: { type: 'string', format: 'uri', description: 'The address that was checked.' },
          finalUrl: { type: 'string', format: 'uri', description: 'Where the home page ended up after redirects.' },
          host: { type: 'string' },
          checkedAt: { type: 'string', format: 'date-time' },
          score: { type: 'integer', minimum: 0, maximum: 100, description: 'Agent-readiness score from the access, readable and usable sections.' },
          sections: {
            type: 'object',
            required: ['access', 'readable', 'usable'],
            properties: Object.fromEntries(['access', 'readable', 'usable'].map((s) => [s, { type: 'integer', minimum: 0, maximum: 100 }])),
          },
          security: {
            type: 'object',
            description: 'Security headers and settings; not part of the score.',
            required: ['passed', 'total'],
            properties: { passed: { type: 'integer', minimum: 0 }, total: { type: 'integer', minimum: 0 } },
          },
          checks: { type: 'array', items: ref('CheckResult') },
          site: ref('SiteFacts'),
          partial: { type: 'string', description: 'Present when the page itself could not be read: why. The score then rests on site files only.' },
        },
      },
      CheckResult: {
        type: 'object',
        required: ['id', 'section', 'status', 'title', 'detail', 'weight'],
        properties: {
          id: { type: 'string' },
          section: { type: 'string', enum: ['access', 'readable', 'usable', 'security'] },
          status: { type: 'string', enum: ['pass', 'warn', 'fail', 'info'] },
          title: { type: 'string' },
          detail: { type: 'string', description: 'What was found, as plain text (never HTML).' },
          weight: { type: 'number', minimum: 0, description: 'How much the check counts in its section; 0 for info results and missing emerging checks.' },
          emerging: { type: 'boolean', description: 'A new standard few sites use yet: credit when present, no points lost when missing.' },
        },
      },
      SiteFacts: {
        type: 'object',
        required: ['name', 'description', 'navLinks', 'sitemapUrls', 'blockedAgents'],
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          lang: { type: 'string' },
          navLinks: {
            type: 'array',
            description: 'Main pages from the page\'s navigation, same site only.',
            items: { type: 'object', required: ['text', 'url'], properties: { text: { type: 'string' }, url: { type: 'string', format: 'uri' } } },
          },
          sitemapUrls: { ...strings, description: 'Page addresses from the sitemap, same site only.' },
          blockedAgents: { ...strings, description: 'AI agents that robots.txt blocks from the home page.' },
          platform: { type: 'string', description: 'What the site is built with, when it can be told.' },
          hosting: { type: 'string', description: 'Who serves the site, from response headers.' },
          docsHost: { type: 'string', description: 'A docs. or developer(s). host of the same site that the menu links to. It is not scanned.' },
        },
      },
      ToolIndexEntry: {
        type: 'object',
        required: ['slug', 'name', 'tagline', 'capabilities', 'category', 'pricing', 'skillLevel', 'popularity', 'addedAt'],
        properties: {
          slug,
          name: { type: 'string' },
          tagline: { type: 'string' },
          capabilities: { ...strings, minItems: 1, maxItems: 5, description: 'Capability ids; the first decides the category.' },
          category: { type: 'string', description: 'Category id.' },
          pricing,
          skillLevel: skill,
          popularity: { type: 'integer', minimum: 0, maximum: 100 },
          addedAt: { type: 'string', format: 'date' },
          logo: { type: 'boolean', const: true, description: `Present when ${SITE}/logos/{slug}.webp exists.` },
          trend: { type: 'integer', minimum: 0, description: 'Hacker News points in the last 30 days, when the tool was discussed.' },
          facets: ref('ToolFacets'),
          openSource: { type: 'boolean', const: true, description: 'Present for open-source tools.' },
        },
      },
      ToolFacets: {
        type: 'object',
        description: 'Verified facets for search, present only for tools with checked facts. Each key appears only when it holds for the whole product.',
        properties: {
          access: { ...access, not: { const: 'unknown' } },
          trialDays: { type: 'integer', minimum: 1 },
          from: {
            type: 'array',
            description: 'Lowest regular price: [amount in currency minor units, ISO 4217 currency, period].',
            prefixItems: [{ type: 'integer', minimum: 0 }, { type: 'string', pattern: '^[A-Z]{3}$' }, { type: 'string', enum: ['month', 'year'] }],
            minItems: 3,
            maxItems: 3,
          },
          prices: {
            type: 'array',
            description: 'Lowest per-person price in each currency and billing period, regional plans included: [amount in minor units, ISO 4217 currency, period]. Never converted.',
            items: {
              type: 'array',
              prefixItems: [{ type: 'integer', minimum: 1 }, { type: 'string', pattern: '^[A-Z]{3}$' }, { type: 'string', enum: ['month', 'year'] }],
              minItems: 3,
              maxItems: 3,
            },
          },
          checked: { type: 'string', format: 'date', description: 'When access, trial and prices were checked. The site treats them as current for 60 days.' },
          platforms: { type: 'array', items: platform },
          offline: { type: 'boolean', const: true },
          noAccount: { type: 'boolean', const: true, description: 'Usable without an account.' },
        },
      },
      Offer: {
        type: 'object',
        description: 'What the tool costs, from its official pricing page. Trial terms are kept apart from paid plans.',
        required: ['access', 'billing', 'source', 'checkedAt'],
        properties: {
          access,
          billing: { type: 'string', enum: ['subscription', 'usage', 'once', 'quote', 'none', 'unknown'] },
          plans: { type: 'array', items: ref('Plan') },
          trial: {
            type: 'object',
            required: ['days'],
            properties: { days: { type: 'integer', minimum: 1, maximum: 365 }, cardRequired: { type: 'boolean' } },
          },
          freeLimits: { type: 'string' },
          renewal: { type: 'string', enum: ['automatic', 'manual'] },
          ...evidence,
        },
      },
      Plan: {
        type: 'object',
        required: ['name', 'amount', 'currency', 'period', 'unit'],
        properties: {
          name: { type: 'string' },
          amount: { type: 'integer', minimum: 0, description: 'In the currency\'s minor units (cents for USD).' },
          currency: { type: 'string', pattern: '^[A-Z]{3}$' },
          period: { type: 'string', enum: ['month', 'year', 'once', 'usage'] },
          unit: { type: 'string', enum: ['person', 'team', 'usage'] },
          usageUnit: { type: 'string', description: 'What one unit of usage is, when unit is usage.' },
          region: { type: 'string', pattern: '^[A-Z]{2}$' },
          annualCommitment: { type: 'boolean' },
          source: { type: 'string', format: 'uri', description: 'The official page this price was read on, when it differs from the offer source.' },
        },
      },
      ToolFacts: {
        type: 'object',
        description: 'Checked product facts, each with its source. A missing fact has not been checked; it does not mean "no".',
        properties: {
          platforms: fact({ type: 'array', items: platform }, 'Where it runs.'),
          offline: fact(yesNo, 'Works without an internet connection.'),
          accountRequired: fact(yesNo, 'Needs an account to use.'),
          api: fact(yesNo, 'Has a public API.'),
          integrations: fact(strings, 'Named integrations.'),
          collaboration: fact(yesNo, 'Supports working together in a team.'),
          fileTypes: fact(strings, 'File extensions it opens or produces.'),
          commercialUse: fact(yesNo, 'Output may be used commercially.'),
          trainsOnUserData: fact(yesNo, 'The vendor trains on user input by default.'),
        },
      },
      ToolCompareEntry: {
        allOf: [
          ref('ToolIndexEntry'),
          {
            type: 'object',
            required: ['url', 'pros', 'cons', 'openSource', 'pipelines', 'alternatives'],
            properties: {
              url: { type: 'string', format: 'uri', description: 'The tool\'s own website.' },
              pros: strings,
              cons: strings,
              openSource: { type: 'boolean' },
              pipelines: { type: 'integer', minimum: 0, description: 'Number of pipelines that use the tool.' },
              trendPoints: { type: 'integer', minimum: 0 },
              alternatives: { type: 'boolean', description: `True when ${SITE}/alternatives/{slug}/ exists.` },
              offer: ref('Offer'),
              facts: ref('ToolFacts'),
            },
          },
        ],
      },
      PipelineIndexEntry: {
        type: 'object',
        required: ['slug', 'title', 'outcome', 'goals', 'interests', 'difficulty', 'timeToResult', 'capabilities', 'stepCount', 'flow'],
        properties: {
          slug,
          title: { type: 'string' },
          outcome: { type: 'string' },
          goals: strings,
          interests: strings,
          difficulty: skill,
          timeToResult: { type: 'string', example: '1–2 days' },
          capabilities: strings,
          stepCount: { type: 'integer', minimum: 1 },
          flow: {
            type: 'array',
            description: 'The first tool of each step, in order.',
            items: { type: 'object', required: ['slug', 'name'], properties: { slug, name: { type: 'string' }, logo: { type: 'boolean', const: true } } },
          },
        },
      },
      Feed: {
        type: 'object',
        required: ['generated', 'limit', 'events'],
        properties: {
          generated: { type: 'string', format: 'date', description: 'The build day.' },
          limit: { type: 'integer', description: 'The most events the feed holds.' },
          events: { type: 'array', items: ref('FeedEvent') },
        },
      },
      FeedEvent: {
        type: 'object',
        required: ['id', 'source', 'date', 'name', 'path'],
        properties: {
          id: { type: 'string', description: 'Stable across rebuilds.' },
          source: { type: 'string', enum: ['catalog-added', 'verified-change', 'health-removal', 'weekly-issue'], description: 'Where the event comes from. weekly-issue is Hacker News attention, not an editorial pick.' },
          date: { type: 'string', format: 'date' },
          slug: { ...slug, description: 'The tool, when it is still listed.' },
          name: { type: 'string' },
          path: { type: 'string', description: 'Site path to read more; never a removed tool\'s page.' },
          count: { type: 'integer', description: 'For a bulk import: how many tools were added that day.' },
          change: {
            type: 'object',
            required: ['field', 'type', 'from', 'to'],
            properties: {
              field: { type: 'string' },
              type: { type: 'string' },
              from: { type: ['string', 'number', 'boolean', 'null'] },
              to: { type: ['string', 'number', 'boolean', 'null'] },
              source: { type: 'string', format: 'uri' },
            },
          },
          removal: {
            type: 'object',
            required: ['reason', 'replacement'],
            properties: { reason: { type: 'string' }, replacement: { type: ['string', 'null'] } },
          },
        },
      },
      SearchIndex: {
        type: 'object',
        required: ['capabilities', 'tools', 'pipelines', 'comparisons'],
        properties: {
          capabilities: {
            type: 'array',
            description: '[capability id, keywords]',
            items: { type: 'array', prefixItems: [{ type: 'string' }, strings], minItems: 2, maxItems: 2 },
          },
          tools: {
            type: 'array',
            description: '[slug, name, tagline, category label of the first capability, pricing, has logo (1 or 0), popularity, capability positions in `capabilities`, verified facets (only for tools with checked facts)]',
            items: {
              type: 'array',
              prefixItems: [slug, { type: 'string' }, { type: 'string' }, { type: 'string' }, pricing, { type: 'integer', enum: [0, 1] }, { type: 'integer' }, { type: 'array', items: { type: 'integer', minimum: 0 } }, ref('ToolFacets')],
              minItems: 8,
              maxItems: 9,
            },
          },
          pipelines: {
            type: 'array',
            description: '[slug, title, outcome]',
            items: { type: 'array', prefixItems: [slug, { type: 'string' }, { type: 'string' }], minItems: 3, maxItems: 3 },
          },
          comparisons: {
            type: 'array',
            description: `[comparison slug, first tool, second tool]; the page is ${SITE}/compare/{slug}/`,
            items: { type: 'array', prefixItems: [{ type: 'string' }, { type: 'string' }, { type: 'string' }], minItems: 3, maxItems: 3 },
          },
          alternatives: {
            type: 'array',
            description: `Slugs of tools that have an alternatives page, ${SITE}/alternatives/{slug}/`,
            items: slug,
          },
          toolbox: {
            type: 'array',
            description: `Free browser tools, not AI tools: [slug, name, group, intro, heading]; the page is ${SITE}/toolbox/{slug}/`,
            items: {
              type: 'array',
              prefixItems: [slug, { type: 'string' }, { type: 'string' }, { type: 'string' }, { type: 'string' }],
              minItems: 5,
              maxItems: 5,
            },
          },
        },
      },
    },
  },
};
