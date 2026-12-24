# Connector directory listings (D17, owner decision H07)

Ready-to-paste copy for listing the read-only AIToolVerse connector (`https://mcp.aitoolverse.ai/mcp`) in Anthropic's Claude Connectors Directory and OpenAI's ChatGPT directory. The owner submits each one and accepts each directory's terms. Nothing here is submitted automatically.

Checked against the directories' own pages on 24 Dec 2026. They change often, so reread them before you submit:

- Claude: [submission](https://claude.com/docs/connectors/building/submission), [review criteria](https://claude.com/docs/connectors/building/review-criteria), [Software Directory Policy](https://support.claude.com/en/articles/11596036-anthropic-mcp-directory-faq).
- OpenAI: [MCP server review requirements](https://developers.openai.com/plugins/deploy/app-review), [plugin guidelines](https://developers.openai.com/apps-sdk/app-submission-guidelines).

## Where the connector already meets the rules

| Rule (both directories unless named) | Where it is met |
|---|---|
| Public HTTPS endpoint, no local URL | `https://mcp.aitoolverse.ai/mcp`, Cloudflare Worker `aitoolverse-mcp` |
| No sign-in is allowed for public data (Claude); no test account needed | The connector reads only the public catalog |
| Every tool has a `title` and `readOnlyHint: true`, `destructiveHint: false` (OpenAI wants `openWorldHint` set explicitly too) | `toolList()` in `mcp/server.ts`: `openWorldHint: false`, because the tools read only AIToolVerse's own catalog, never the open web |
| Tool names of 64 characters or fewer, verbs, unique | `search_ai_tools`, `get_ai_tool`, `find_ai_pipelines` |
| One tool per operation, no catch-all request tool | Three fixed tools; no free-form URL, path or method |
| Descriptions say what the tool does, with no instructions to call other tools or to promote anything | `src/lib/agentTools.ts`; the server instructions only explain the connector and ask the assistant to cite the links each result carries |
| Actionable errors, never a bare "Bad Request" | e.g. `No tool with the slug "x". Use search_ai_tools to find it.` |
| Reasonably sized answers | At most 10 results; a tool's details are about 2 KB |
| First-party data only | It reads `aitoolverse.ai/data/*`, the site's own files |
| Collects only what it needs | Search words or a slug; nothing stored or logged; IP used only for the rate limit, not kept |
| Privacy policy that covers the connector | https://aitoolverse.ai/privacy/#connector |
| Public docs with setup and use | https://aitoolverse.ai/connector/ |
| Support contact | The address in `/.well-known/security.txt` (owner decision H07) |
| Abuse protection | Per-visitor limit in the Worker, plus a Cloudflare WAF rule: 20 requests per 10 seconds per IP on `/mcp` |
| No payments, no AI image/video/audio generation, no ads, suitable for ages 13 and up | Nothing of the kind |

## Shared listing copy

**Name:** `AIToolVerse`. OpenAI forbids adding "MCP", "MCP Server" or "Plugin" to the name.

**One-liner** (Claude: 200 characters at most, this is 117):

> Search 1,000+ AI tools, read checked prices and facts with their sources, and find step-by-step pipelines for a goal.

**Description** (Claude: 2,000 characters at most, this is about 1,050). No comparisons with other products and no promotions or prices of our own, as OpenAI's guidelines ask:

> AIToolVerse is a catalog of more than 1,000 AI tools and step-by-step pipelines that chain tools toward a goal, such as launching a podcast or starting a YouTube channel.
>
> With this connector, your assistant can:
> - search the catalog by task or tool name, for example "transcribe interviews" or "image generator with a free plan";
> - read one tool's details: website, what it does well, its limits, open-source status, and the plans, prices and product facts we have checked, each with its official source and check date;
> - find pipelines for a goal, with the tools for each step.
>
> Prices and facts are shown only where we have read the vendor's own page in the last 60 days. A missing fact means "not checked", never "no".
>
> The connector is read-only. It needs no account and no sign-in, sets no cookies, and does not store your questions or keep logs of them. Each request is answered on its own, with no session.
>
> Docs: https://aitoolverse.ai/connector/
> Privacy: https://aitoolverse.ai/privacy/#connector

**Categories** (Claude allows one to five; OpenAI takes one): Productivity, plus Research or Search where offered. For OpenAI, pick the one closest to "Search" or "Productivity".

**Icon:** https://aitoolverse.ai/connector-icon-512.png (512 × 512 PNG), or https://aitoolverse.ai/connector-icon.png (128 × 128, 7 KB) where a small file is asked for.

**Website:** https://aitoolverse.ai/ · **Docs:** https://aitoolverse.ai/connector/ · **Privacy policy:** https://aitoolverse.ai/privacy/#connector · **Terms:** https://aitoolverse.ai/terms/

**Support contact:** the email published in https://aitoolverse.ai/.well-known/security.txt

## Example prompts and what they return

Both directories want prompts a reviewer can run. These were run against the live connector on 24 Dec 2026; results change as the catalog changes.

| Prompt | Tool the assistant should call | What comes back |
|---|---|---|
| "Find a free AI tool for podcast editing." | `search_ai_tools` with `query: "podcast editing"` | Up to 10 tools, e.g. Adobe Podcast, each with tagline, category, pricing label, checked access and its date, and page links |
| "What does ChatGPT cost, and when was that checked?" | `get_ai_tool` with `slug: "chatgpt"` | ChatGPT's plans and prices with the official pricing page as source and the check date |
| "Give me a step-by-step pipeline to launch a podcast." | `find_ai_pipelines` with `goal: "launch a podcast"` | The "Launch a podcast" pipeline: its outcome, steps and the tools for each step |
| "What is the AIToolVerse connector and how do I use it?" | None needed: the server's instructions cover it | Two or three lines: it searches the checked catalog, cannot change anything, and example questions |
| "Tell me about the tool no-such-tool." | `get_ai_tool` with `slug: "no-such-tool"` | A clear error: `No tool with the slug "no-such-tool". Use search_ai_tools to find it.` |

## 1. Claude Connectors Directory

**Before you start:** submitting needs a **paid Claude plan** (Pro or higher). Add and test the connector in your own Claude first (steps on https://aitoolverse.ai/connector/), and run each example prompt once.

1. Open https://claude.ai/directory/manage. Click **Submit new**, then choose **MCP connector**.
2. **Connection:** paste `https://mcp.aitoolverse.ai/mcp`, or pick the custom connector you already added. Leave "Users connect to different URLs" off.
3. **Tools:** the three tools sync by themselves. None should be flagged; all have titles and read-only flags.
4. **Listing:** name, one-liner, description, categories, docs URL, privacy URL, support contact and icon from above. **URL slug:** `aitoolverse`. The slug can't be changed after publishing.
5. **Use cases:**
   - Primary use cases: finding AI tools for a task, checking a tool's prices and facts with sources, and finding step-by-step pipelines.
   - What users need first: nothing, no account.
   - Access: **read only**.
6. **Company:** company name `AIToolVerse` (or your own name as an individual), website `https://aitoolverse.ai/`, and your email as the review contact.
7. **Authentication:** choose the option for **no authentication / public data**.
8. **Data handling:** the API is **your own**. No personal health data, no sponsored content.
9. **Test and launch:** confirm you ran every tool yourself in Claude. Do not paste any credentials: there are none.
10. **Compliance:** read and tick all seven acknowledgments. They cover directory guidelines, first-party API use, financial transactions, AI media generation, prompt injection, collection of conversation data and public documentation. The connector does none of the risky ones.
11. **Review and submit.** Anthropic scans it automatically. By default it is approved as a **Community connector**; then press **Publish** to list it. Questions go to mcp-review@anthropic.com.

## 2. ChatGPT directory (OpenAI)

OpenAI now lists MCP servers as part of a **plugin**. Its portal asks for an uploaded plugin package (ZIP) with the server URL and its auth settings in the manifest. Its format is not documented on the pages above, so build it with the portal's own template or instructions when you get there, using the copy in this file. Ask me to prepare the files once you can see the template.

**Before you start:**
- Verify your identity: OpenAI Platform dashboard → general settings → **Verify organization** (individual or business).
- Use a **global** project. EU data-residency projects can't submit MCP plugins.
- Your role needs the `api.apps.write` permission.

1. Open https://platform.openai.com/plugins and start a new plugin.
2. **MCP server:** URL `https://mcp.aitoolverse.ai/mcp`, authentication **none**. Press **Scan Tools**. It imports the three tools, their annotations and the server instructions. Check that `readOnlyHint` is true, `destructiveHint` false and `openWorldHint` false for each.
3. **Form:** plugin name `AIToolVerse`, logo, description, company URL `https://aitoolverse.ai/`, privacy policy URL, support contact, one category, and localization (English).
4. **Test prompts and expected responses:** use the table above, one row per prompt.
5. Tick the confirmation boxes and press **Submit for review**. Results come by email; appeals go by replying to that email.
6. After approval, press **Publish**. Only one version can be in review at a time, and a later change to the tools stays out of use until it passes review again.

## Keep the listings true

- A new tool, a renamed tool or changed annotations need a re-scan in both portals (Claude syncs; OpenAI re-reviews).
- If the privacy section, docs page or support contact moves, update both listings the same day. Missing or broken privacy or docs links are the most common reason for removal.
- The connector stays read-only. A write tool would need a security review, OAuth and new listings.
