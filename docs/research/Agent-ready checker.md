# Agent-ready checker: plan (December 2026)

Owner's goal: a free page on aitoolverse.ai where anyone enters a website and learns how well AI agents (browser agents, assistants such as Gemini, Grok, ChatGPT agents, Claude) can find, read and use it. It then gives fixes made for that site, a ready-to-use `llms.txt`, and Cloudflare's and Vercel's tools as next options. Later, the same scan labels catalog tools as agent-ready.

## What exists (researched 12 December 2026)

- Free scanners: Cloudflare's URL Scanner (Agent Readiness tab, May 2026), Vercel's Is Agentic (is-agentic.com, run with Ora, 118 checks), agentsready.dev, Nagent, itisagentready.com, the open-source agentready.
- Benchmarks put the median site at 36 to 56 out of 100. Most fail Markdown versions, `Link` headers and `llms.txt`.
- **Our angle:** plain-English fixes for owners who aren't technical, copy-paste code for their own platform and host, and a draft `llms.txt` built from their own pages. A score alone is what the others give away.

## How it works

1. The visitor enters an address on `/agent-ready/`.
2. The page calls `/api/agent-check?url=…`, a Cloudflare Worker in the same project (`worker/`). Only `/api/*` runs the Worker; every other request is served as static files, as before.
3. The Worker fetches a few public files from that site, at most about 15 requests:
   - `robots.txt` first;
   - the page itself (twice: once as HTML, once asking for Markdown);
   - `llms.txt` and `llms-full.txt`;
   - the sitemap;
   - `/.well-known/api-catalog` and `/.well-known/security.txt`;
   - the `http://` address, to check that it redirects to `https://`;
   - up to 3 of the page's own script files (same site, allowed by robots.txt), only when the HTML shows no WebMCP tools: tools are often registered from a script.
4. It returns facts and check results. The page turns them into a score, fixes and the `llms.txt` draft, in the browser.

## Checks

| Section | Checks |
|---|---|
| Access | `robots.txt` found; major AI agents not blocked; content signals; our honest visit not blocked; no CAPTCHA on the page |
| Readable | `llms.txt`; `llms-full.txt`; sitemap; real text without JavaScript; title and description; language; one main heading; structured data; Markdown version; image descriptions; buttons and links with names |
| Usable | API catalog or `Link` header; WebMCP tools; labelled form fields; login or one-time-code forms (advice only) |
| Security headers | HTTPS and redirect; HSTS; CSP; framing protection; nosniff; referrer policy; permissions policy; secure cookies; `security.txt`; no version numbers in headers |

The agent-readiness score covers Access, Readable and Usable. Security is shown separately as "X of Y passed".

## Honesty rules

- **Never** say "secure", "no vulnerabilities" or "impossible to hack". The label is "Security headers: X of Y passed · checked on <date>", with what was and wasn't checked. It is a quick look at public headers, not a security audit.
- Blocking AI agents can be a valid choice. Those results are a warning with an explanation, not a failure.
- A missing feature that the visit cannot see (for example a WebMCP script in a separate file) is reported as "not found", not "missing".

## Security of the checker itself

The checker fetches addresses chosen by strangers, so it is guarded:

- **Addresses:** `http` and `https` only, with the default port. Domain names only, no IP addresses. No `localhost`, `.local`, `.internal`, `.lan`, `.home.arpa` or `.onion`. No user name or password in the address.
- **Redirects:** followed by hand, at most 4, and every new address is checked again.
- **Limits:** a timeout on every request, and a cap on how much of each response is read (250 KB for HTML).
- **Visits:** public pages only, with the honest user agent `AIToolVerse-catalog-check/1.0`. If `robots.txt` forbids the page for our agent, the page is not fetched. No logins, no forms submitted, no attack tests.
- **Rate limit:** about 5 scans per minute per visitor (Workers Rate Limiting binding). Results are cached for an hour per address, so repeated scans don't load the target site.
- **No storage:** scanned addresses and results are not stored or logged by the site.
- **Output:** everything shown on the page is escaped text. Nothing from a scanned site is put in the page as HTML.

## Cloudflare free-plan fit

- 100,000 requests a day, 10 ms of CPU per request and 50 outgoing requests per scan; a scan uses about 15.
- Parsing is light text matching on at most 250 KB.
- The rate-limit binding needs Wrangler 4.36 or later. If it is not available on the plan, the Worker still runs, with only the cache as a brake.

## Later steps

1. **Catalog label:** the weekly health check runs the same checks on every tool's site and stores a score and date. Tool pages show "Agent-ready: 72/100 · checked <date>".
2. **Apps:** a short questionnaire for mobile apps, which can't be scanned from outside.
3. **More platforms** in the fixes, as visitors' results show which ones are common.
