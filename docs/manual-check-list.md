# Tools still to check by hand

These 128 tools have no `reviewedAt` date. The automated re-check (PRs #62 to #68, December 2026) could not read their sites: they either block automated requests or show no readable text without a browser. Everything else in the catalog has been checked against its own site.

## How to check one

1. Open the site in a browser.
2. Compare it with `src/data/tools/<slug>.json`: name, URL, tagline, about, pros, cons, capabilities, pricing, open source and skill level. The rules are in `.claude/skills/add-tool/SKILL.md`.
3. Fix anything that is wrong, then set `"reviewedAt"` to the date you checked it.
4. If the product has closed or merged into another, remove it and add redirects above the wildcard block at the end of `public/_redirects`.
5. Remove the tool's row from this list in the same change.

Only set `reviewedAt` on tools you have actually checked.

## The list

Sorted by popularity, highest first, since those pages get the most visitors.

| Popularity | Tool | Slug | Site |
|---|---|---|---|
| 99 | QuillBot | `quillbot` | https://quillbot.com/ |
| 96 | Canva AI | `canva-ai` | https://www.canva.com/ai/ |
| 93 | Claude | `claude` | https://claude.ai/ |
| 93 | Gemini | `gemini` | https://gemini.google.com/ |
| 93 | Leonardo Ai | `leonardo-ai` | https://leonardo.ai/ |
| 93 | Midjourney | `midjourney` | https://www.midjourney.com/ |
| 93 | Mistral Le Chat | `mistral-le-chat` | https://chat.mistral.ai/ |
| 93 | NightCafe | `nightcafe` | https://nightcafe.studio/ |
| 93 | Perplexity | `perplexity-ai` | https://www.perplexity.ai/ |
| 92 | Google Translate | `google-translate` | https://translate.google.com/ |
| 90 | Google Workspace | `google-workspace` | https://workspace.google.com/ |
| 90 | Lovable | `lovable` | https://lovable.dev/ |
| 90 | Meta AI | `meta-ai` | https://www.meta.ai/ |
| 85 | Duolingo Max | `duolingo-max` | https://www.duolingo.com/ |
| 85 | Freepik | `freepik` | https://www.freepik.com/ |
| 82 | Character.AI | `character-ai` | https://character.ai/ |
| 80 | Genspark | `genspark` | https://www.genspark.ai/ |
| 80 | Kimi | `kimi` | https://www.kimi.com/ |
| 76 | Quizlet Q-Chat | `quizlet-q-chat` | https://quizlet.com/q-chat |
| 72 | Brainly | `brainly` | https://brainly.com/ |
| 70 | Visily | `visily` | https://www.visily.ai/ |
| 68 | SciSpace | `scispace` | https://typeset.io/ |
| 64 | Scite | `scite` | https://scite.ai/ |
| 62 | Phind | `phind` | https://www.phind.com/ |
| 53 | Adobe Podcast | `adobe-podcast` | https://podcast.adobe.com/ |
| 53 | Gamma | `gamma` | https://gamma.app/ |
| 53 | Looka | `looka` | https://looka.com/ |
| 52 | DocsGPT | `docsgpt` | https://app.docsgpt.cloud/ |
| 50 | Ada | `ada` | https://www.ada.cx/ |
| 50 | Adept | `adept` | https://www.adept.ai/ |
| 50 | AI Dungeon | `ai-dungeon` | https://play.aidungeon.io/ |
| 50 | AI Knowledge Graph | `ai-knowledge-graph` | https://robert-mcdermott.medium.com/from-unstructured-text-to-interactive-knowledge-graphs-using-llms-dd02a1f71cd6 |
| 50 | Amazon Personalize | `amazon-personalize` | https://aws.amazon.com/personalize/ |
| 50 | Amazon Q Developer | `amazon-q-developer` | https://aws.amazon.com/q/developer/ |
| 50 | Andi | `andi` | https://andisearch.com/ |
| 50 | Arkham Intelligence | `arkham-intelligence` | https://www.arkhamintelligence.com/ |
| 50 | Artbreeder | `artbreeder` | https://www.artbreeder.com/ |
| 50 | Beamery | `beamery` | https://beamery.com/ |
| 50 | Bloomreach | `bloomreach` | https://www.bloomreach.com/ |
| 50 | Bloomreach Discovery | `bloomreach-discovery` | https://www.bloomreach.com/en/products/discovery |
| 50 | Boomy | `boomy` | https://boomy.com/ |
| 50 | Canva Magic Design | `canva-magic-design` | https://www.canva.com/magic-design/ |
| 50 | Canva Presentations | `canva-presentations` | https://www.canva.com/presentations/ |
| 50 | ChatGPT Atlas | `chatgpt-atlas` | https://chatgpt.com/atlas |
| 50 | Cherry Studio | `cherry-studio` | https://www.cherryai.com.cn/ |
| 50 | Civitai | `civitai` | https://civitai.com/ |
| 50 | Cleo | `cleo` | https://web.meetcleo.com/ |
| 50 | Coupa | `coupa` | https://www.coupa.com/ |
| 50 | Crisp | `crisp` | https://www.crispthinking.com/ |
| 50 | Crypto.com AI | `crypto-com-ai` | https://crypto.com/ |
| 50 | Dante AI | `dante-ai` | https://dante-ai.com/ |
| 50 | DeepSeek Chat | `deepseek-chat` | https://chat.deepseek.com/ |
| 50 | DemoCreator | `democreator` | https://democreator.wondershare.com/ |
| 50 | Designs.ai | `designs-ai` | https://designs.ai/ |
| 50 | Excalidraw | `excalidraw` | https://excalidraw.com/ |
| 50 | Fitbod | `fitbod` | https://fitbod.me/ |
| 50 | FlowGPT | `flowgpt` | https://flowgpt.com/ |
| 50 | Framer AI | `framer-ai` | https://www.framer.com/ai/ |
| 50 | Gemini for Workspace | `gemini-for-workspace` | https://workspace.google.com/solutions/ai/ |
| 50 | Glasp | `glasp` | https://glasp.co/ |
| 50 | Happy Scribe | `happy-scribe` | https://www.happyscribe.com/ |
| 50 | Headlime | `headlime` | https://headlime.com/ |
| 50 | HunyuanVideo | `hunyuanvideo` | https://aivideo.hunyuan.tencent.com/ |
| 50 | Julius AI | `julius-ai` | https://julius.ai/ |
| 50 | K Health | `k-health` | https://khealth.com/ |
| 50 | Kaiber | `kaiber` | https://www.kaiber.ai/ |
| 50 | Kira | `kira-systems` | https://www.litera.com/capabilities/review |
| 50 | Krea | `krea` | https://www.krea.ai/ |
| 50 | Lately | `lately` | https://www.lately.ai/ |
| 50 | Layla AI | `layla-ai` | https://justasklayla.com/ |
| 50 | LTX Studio | `ltx-studio` | https://ltx.io/studio |
| 50 | Luminar Neo | `luminar-neo` | https://skylum.com/luminar |
| 50 | Magnific AI | `magnific-ai` | https://magnific.ai/ |
| 50 | Meshy | `meshy` | https://www.meshy.ai/ |
| 50 | Messari | `messari` | https://messari.io/ |
| 50 | Microsoft 365 Copilot | `microsoft-copilot-for-m365` | https://www.microsoft.com/microsoft-365/copilot |
| 50 | Namecheap Logo Maker | `namecheap-logo-maker` | https://www.namecheap.com/logo-maker/ |
| 50 | Noom | `noom` | https://www.noom.com/ |
| 50 | Notebook.ai | `notebook` | https://www.notebook.ai/ |
| 50 | Nucleoid | `nucleoid` | https://nucleoid.ai/ |
| 50 | OpenAI API | `openai-api` | https://platform.openai.com/ |
| 50 | OpenAI Custom GPTs | `openai-custom-gpts` | https://chatgpt.com/gpts |
| 50 | Pabbly Connect | `pabbly-connect` | https://www.pabbly.com/connect/ |
| 50 | PandasAI | `pandas-ai` | https://pandas-ai.com/ |
| 50 | PathAI | `pathai` | https://pathai.com/ |
| 50 | Pi | `pi` | https://pi.ai/ |
| 50 | Piktochart | `piktochart` | https://piktochart.com/ |
| 50 | Playground AI | `playground-ai` | https://playgroundai.com/ |
| 50 | Playground v2 | `playground-v2` | https://playground.com/ |
| 50 | Power BI Copilot | `power-bi-copilot` | https://learn.microsoft.com/en-us/power-bi/create-reports/copilot-introduction |
| 50 | Prompt Perfect | `prompt-perfect` | https://promptperfect.jina.ai/ |
| 50 | PromptBase | `promptbase` | https://promptbase.com/ |
| 50 | Publer | `publer` | https://publer.com/ |
| 50 | QuillBot Summarizer | `quillbot-summarizer` | https://quillbot.com/summarize |
| 50 | Qwen | `qwen` | https://qwen.ai/ |
| 50 | RA.Aid | `ra-aid` | https://ra-aid.ai/ |
| 50 | Remini | `remini` | https://remini.ai/ |
| 50 | Repurpose.io | `repurpose-io` | https://repurpose.io/ |
| 50 | Roam Around | `roam-around` | https://www.roamaround.io/ |
| 50 | Roam Research | `roam-research` | https://roamresearch.com/ |
| 50 | RWS Language Weaver | `rws-language-weaver` | https://www.rws.com/language-weaver/ |
| 50 | Sage Intacct | `sage-intacct` | https://www.sage.com/en-us/sage-business-cloud/intacct/ |
| 50 | Scenario | `scenario` | https://www.scenario.com/ |
| 50 | Scholarcy | `scholarcy` | https://www.scholarcy.com/ |
| 50 | SentinelOne | `sentinelone` | https://www.sentinelone.com/ |
| 50 | Spellbook | `spellbook` | https://spellbook.com/ |
| 50 | Spinbot | `spinbot` | https://spinbot.com/ |
| 50 | Stability Matrix | `stabilitymatrix` | https://lykos.ai/ |
| 50 | Stable Audio | `stable-audio` | https://www.stableaudio.com/ |
| 50 | Stitch Fix | `stitch-fix` | https://www.stitchfix.com/ |
| 50 | SuperAGI | `superagi` | https://superagi.com/ |
| 50 | Supernormal | `supernormal` | https://supernormal.com/ |
| 50 | Tableau AI | `tableau-ai` | https://www.tableau.com/products/tableau-ai |
| 50 | Tango | `tango` | https://www.tango.ai/ |
| 50 | Tempus | `tempus` | https://www.tempus.com/ |
| 50 | Tensor.Art | `tensor-art` | https://tensor.art/ |
| 50 | TLDR This | `tldr-this` | https://tldrthis.com/ |
| 50 | Tldraw | `tldraw` | https://www.tldraw.com/ |
| 50 | Token Metrics | `tokenmetrics` | https://www.tokenmetrics.com/ |
| 50 | Turbologo | `turbologo` | https://turbologo.com/ |
| 50 | Udio | `udio` | https://www.udio.com/ |
| 50 | Valyu Finance | `valyu-finance` | https://finance.valyu.ai/ |
| 50 | VistaCreate | `vistacreate` | https://create.vista.com/ |
| 50 | Vocal Remover | `vocal-remover` | https://vocalremover.org/ |
| 50 | Voicemod | `voicemod-ai` | https://www.voicemod.net/ |
| 50 | WebPurify | `webpurify` | https://www.webpurify.com/ |
| 50 | WeClone | `weclone` | https://weclone.love/ |
| 50 | Whoop | `whoop` | https://www.whoop.com/ |

## Verified facts still unknown

Pricing and product facts (`offer`, `facts`; see `scripts/lib/catalog.mjs`) that could not be confirmed on an official page. A missing fact means "not checked", so these show nothing rather than a guess. When you confirm one, add it with its `source` and `checkedAt`, then remove its line here.

| Tool | Unknown | Why |
|---|---|---|
| ChatGPT | Go and Pro prices in USD | The pricing page draws prices with JavaScript and shows visitors their local currency. The Indian prices (₹399, ₹1,999, ₹10,699) are recorded; US Plus ($20) comes from the help centre. |
| ChatGPT, Claude, Otter.ai, Fireflies.ai | Full platform list | The official pages name some platforms but not all (for example "desktop" or "mobile" without the operating system). A partial list would wrongly drop the tool from platform filters. |
| Fathom | Trial length | "Start free trial" with no number of days. |
| Otter.ai, Fireflies.ai | Enterprise-only facts (API, SSO) | Plan-limited facts must name a priced plan, and Enterprise is priced on request. |
| Claude | Whether user data trains models by default | The pricing comparison table shows "Opt-out" but its row labels don't render in text. Confirm on the privacy page. |
| Claude, Otter.ai, Fireflies.ai, Fathom, Sonix | Indian prices | Their pages showed only USD, so only USD is recorded. Gemini and ChatGPT have both. |
| Cursor | All prices | On 16 Dec 2026, `cursor.com/pricing` and the Cursor docs pricing page answered with a permanent redirect to `grok.com`. Find out in a browser what happened to Cursor before recording anything; the catalog entry may need the health check. |
| Midjourney | All prices | `docs.midjourney.com` refuses automated requests (403) and the main site shows no text without a browser. |
| Synthesia | All prices, and the `pricing` label | A free Basic plan ($0, 10 minutes of video a month, watermark) is shown, but the catalog says "paid". A holiday offer runs until 21 Dec 2026 and the paid plan names disagree on the page (Pro or Team). Recheck after the offer ends. |
| Ideogram | Free plan | The page mentions "the free plan" but lists no free tier or limits, so `access` stays unknown. No trial for subscriptions. |
| GitHub Copilot, Ideogram, HeyGen | Indian prices | Their pages showed only USD. |
| HeyGen | Pro and Business yearly prices | Only Creator's yearly price ($24 a month) is stated in words. |
| Murf, Suno | Monthly-billing prices | The pages show one monthly figure next to a yearly total and don't say which is struck through or which billing it is. Only the yearly totals are recorded. |
| Runway | Monthly-billing prices, Team and Enterprise | $15, $35 and $95 appear without a label; only the annual prices ($12, $28, $76 a month) are labelled. The Team tab didn't load as text. |
| n8n | Monthly prices, trial length, Community edition | Only annual EUR prices show. The trial needs no card but its length isn't stated. The page doesn't say the self-hosted Community edition is free, so `access` stays unknown. |
| Udio | Paid plan prices, trial card | The pricing page shows no text without a browser. The help centre names Standard and Pro subscriptions and a 7-day Standard trial, so `pricing` is now freemium, but no current prices are stated. |
| Perplexity | All prices | perplexity.ai/pricing is a 404; /pro shows no text without a browser, and on 20 Dec 2026 it refused a headless browser too (403). |
| QuillBot, Gamma | All prices | Their pricing pages refuse automated reading (403). |
| v0 | Plus price | Plus shows $30 with $90 struck through, with no end date, so it may be a promotion. Only the free plan is recorded; Business is $100 per user a month. |
| Lovable, Bolt | Yearly prices | The pages say "2 months free" (Lovable) and "save up to 28%" (Bolt) yearly, but show no yearly figures as text. Only monthly prices are recorded. |
| Notion AI | AI add-on | The page shows Notion AI as a trial on Free and Plus and included with Business; no add-on price is stated in the visible text. |
| Leonardo, Canva, Make | All prices | Their pricing pages refuse automated reading (403). |
| Microsoft Copilot, GPTZero | All prices | Their pricing pages show no prices without a browser (Copilot's old pricing address is a 404; on 20 Dec 2026 its Microsoft 365 pricing pages failed to load in a headless browser). Adobe Firefly was recorded on 20 Dec 2026. |
| CapCut | All prices | The page shows first-month promotional per-second prices and "save up to 80%" offers; the regular plan prices are unclear. |
| Elicit | All prices | The page shows two different sets of prices for the same plans (Pro $39 and $49 a month billed yearly). |
| DeepL | Free plan, USD and monthly prices | The page served euro prices for Germany, billed yearly only; it doesn't describe the free translator's limits. |
| Descript | Free plan limits | The pricing page lists a free plan but no limits. |
| Semrush | Advanced yearly price, trial | Advanced is $455.67 a month billed yearly (left out: 8 plans at most). "Try for free" gives no trial length. |
| Jasper | Trial length | The page offers a free trial but doesn't say how long. |
| Kapwing | Billing period | Pro $16 and Business $50 a month show next to a "Save 33%" toggle; the page doesn't say which billing they are. |
| tl;dv, VEED, LanguageTool, D-ID | All prices | Their pricing pages show no prices without a browser. |
| CodeRabbit | Usage plans | Now usage-based ($1 per "Carrot", 1 Carrot per review, 14-day trial); the old seat plans only stay for existing customers. Left for a manual check. |
| Replit | Free plan | The pricing page shows only Core and Pro; it doesn't describe a free plan. Pro's higher usage tiers ($215–$2,000 a month) are left out. |
| Granola | Enterprise | "From $35 per user a month"; left out as a starting price. |
| ProWritingAid, Speechify | Free plan limits | The pages name a free plan but don't state its limits in text. |
| Colossyan | Monthly price | Only the annual Professional price ($59 a month) is stated in words. |
| Opus Clip | Trial length | "Start your free trial, no card required", with no length. |
| Superwhisper, Wordtune, Surfer, Soundraw | All prices | Prices show with student, holiday or "-50%" discounts, or without saying which is monthly and which yearly. |
| Rytr | Whole entry | rytr.me/pricing now describes a relationship and outreach product (Personal $19, Pro $49), not an AI writer. The catalog entry may be out of date. |
| Consensus, ChatPDF | All prices | Their pricing addresses return 404. |
| OpenRouter | Fees | Pricing is per model plus platform fees; left for a manual check. |
| Beautiful.ai, Gumloop | Trial | Both offer a 14-day trial, but the catalog lists them as paid and the schema doesn't record a trial on a paid listing. Beautiful.ai's monthly Pro price is unclear ($45 is shown for ad hoc projects). |
| Writesonic, Frase | Free plan, trial length | Writesonic shows a 7-day trial and yearly prices only; Frase offers a free trial with no length stated. |
| Tana, Capacities, Pitch, AIVA | Monthly prices | Only yearly-billed prices are stated as text. Tana Business is "from $30" and Capacities Believer "from $12.49", left out. |
| Obsidian | Publish | $10 a month per site ($8 yearly); left out because the price is per site, not per person. |
| Willow, Winston AI | All prices | Prices show in pairs with coupon codes or without saying which is monthly; regular prices unclear. |
| Ahrefs | Plan names and billing | $129, $249 and $449 a month show without plan names or billing period in the text; Starter is $29 a month. |
| Resemble AI | Whole entry | resemble.ai/pricing now prices deepfake detection; the voice-cloning plans weren't shown. |
| Reflect, Smallpdf | All prices | Reflect's pricing page is a 404; Smallpdf shows no prices without a browser. |
| Tidio | Plans | Plan names and monthly prices are unclear in the text (from $33 a month billed yearly, 7-day trial). |
| Luma, Copy.ai | Free plan | The pricing pages don't show a free plan, so access stays unknown. |
| Anyword | Trial | 7-day free trial; not recorded because the catalog lists Anyword as paid. |
| AudioPen, Kickresume, Rezi | Other terms | AudioPen Prime is also $33 for 3 months and $159 for 2 years; Kickresume is also $54 a quarter; Rezi also $57 a quarter. Only monthly, yearly and one-time prices are recorded. |
| Uizard, Graphite, Base44, Framer, Webflow, LALAL.AI | Monthly prices | Only yearly-billed prices are stated as text. |
| Kling AI, Manus, Moises, Fadr, Fotor, Talkpal, Boomy | Prices | The pricing pages need a browser; no prices are shown as text. |
| Genspark | Prices | The pricing page blocks automated reading (403). |
| Speak, ELSA Speak, Praktika | Prices | The pricing pages return "not found". |
| Enhancv | Prices | The page shows placeholder prices (NaN) without a browser. |
| Lokalise | Prices | Explorer $149, Growth $379 and Advanced $1,049 a month are shown, but not whether they are billed monthly or yearly. 14-day trial, no card. |
| Smith.ai | Prices | The pricing page covers human receptionists ($300 a month for 30 calls); AI receptionist prices were not found. |
| Hugging Face, Decktopus | Free plan | The pricing pages show no free plan as text, so access stays unknown. |
| Pangram | Free plan | The catalog says free daily credits; the pricing page shows only a 7-day trial. |
| IFTTT, Huntr, Pangram, Rosie | Other terms | Huntr is also $90 a quarter and $160 for 6 months; Pangram and Rosie also have yearly prices not stated as text. Only monthly prices are recorded, with IFTTT yearly totals divided by 12. |
| Goodcall | Trial | A free demo agent, not a trial; access stays paid. |
| Poe | Prices | The site redirects to a login page (403). |
| Bubble, Paperpal | Prices | The pricing pages need a browser; no prices are shown as text. |
| Hemingway Editor, NaturalReader, Replika, PixVerse | Prices | The pricing pages return "not found". |
| Instantly, Filmora | Prices | Bundles, discounts and leftover template text make the plans unclear. |
| InVideo | Prices | Max is $450 for the first year, then $1,800 a year (promotion, not recorded). No free plan shown, so access stays unknown. |
| Napkin | Prices | Plus $9 and Pro $22 per person a month are shown, but not whether that is the monthly or yearly price. Only the free plan is recorded. |
| Klaviyo | Prices | Email is from $20 a month and grows with active profiles; Marketing ($25) has a first-month offer. Only the starting Email price is recorded. |
| Wolfram Alpha | Free plan | The pricing page shows no free plan as text, so access stays unknown. |
| YNAB | Trial | Has a free trial (length not stated on the pricing page); not recorded because the catalog lists YNAB as paid. Prices are plus tax. |
| Zed | Usage | Pro includes $5 of AI tokens; usage beyond that is billed and not recorded. |
| Wix | Prices | The page shows prices with GST for a non-US region; US prices not confirmed. |
| Higgsfield, Portkey, Locofy, Builder.io, HoneyHive | Prices | The pricing pages need a browser or show no prices as text. |
| NovelAI, Plaud, Rocket Money | Prices | The pricing pages return "not found". |
| Modal | Prices | Usage-based per-second compute; no plan prices recorded. |
| Clay | Prices | Plans are priced by credit volume in many tiers; not recorded. |
| Tavus | Prices | The page mixes a consumer app (Free, $20, $50) with developer plans ($59 and up); unclear which the catalog entry covers. |
| Devin | Prices | devin.ai/pricing now shows editor plans (Free, Pro $20, Max $200, Teams $80) like Devin Desktop; check whether the catalog entry still fits. |
| Jotform | Yearly prices | Yearly prices are shown under a sale banner; only monthly prices are recorded. |
| lemlist, Gorgias, Monarch | Trial | Free trials are offered; not recorded because the catalog lists them as paid. |
| Goodnotes | Add-on | AI Pass is a +$9.99 a month add-on; not recorded as a plan. |
| Helicone, Braintrust, Browserbase | Usage | Usage beyond the included amounts is billed and not recorded. |
| StudyFetch | Prices | The pricing page returns "not found". |
| MagicSchool | Prices | The pricing page blocks automated reading (403). |
| Hume, Mimo, Lovart, LANDR, Tiimo, Lumo, Reve | Prices | The pricing pages need a browser; no prices are shown as text. |
| You.com | Prices | The pricing page shows only API prices per 1,000 calls; consumer plans not found. |
| HoneyBook | Prices | The page shows two different yearly prices for each plan. |
| Aragon | Prices | Each plan shows two prices without saying which is current. |
| Rask | Prices | Paid plans are $39, $99 and $249 a month, but their names are not shown as text. Free is a 7-day trial with 3 minutes, no card. |
| Picsart, Rork | Free plan | The pricing pages show no free plan as text, so access stays unknown. Picsart Ultra has a 50% intro offer (not recorded). |
| Vellum | Free plan | The page says "Start free. Your first tasks are on us"; the catalog lists it as paid, so access stays unknown. |
| Xero | Prices | First-3-months discounts are shown; only the usual prices are recorded. |
| Pinecone | Usage | Standard ($50) and Enterprise ($500) are minimum monthly usage, not recorded as plans. |
| Khanmigo, Semgrep | Other terms | Khanmigo prices exclude sales tax; Semgrep Supply Chain ($30) and Secrets ($15) per contributor are not recorded. |
| Brisk Teaching, Arcads, Resume Worded, Careerflow | Prices | The pricing pages return "not found". |
| Expensify | Prices | The pricing page blocks automated reading (403). |
| Connected Papers, Skywork, Typefully, Aftershoot, Copilot Money | Prices | The pricing pages need a browser; no prices are shown as text. |
| Smartlead, Creatify | Prices | Plans show several prices or a 50% new-subscriber offer; regular prices unclear. |
| Lara Translate | Prices | The page toggles EUR and USD and does not say which is shown. |
| Heptabase | Prices | Pro $8.99, Premium $17.99, Premium+ $53.99 a month are shown, but not whether monthly or yearly. |
| Vizard | Prices | Paid plan prices load only in a browser; only the free plan is recorded. |
| Fyxer | Free plan | The page shows a $0 Free tier next to a 7-day trial; the catalog says paid after the trial, so access stays unknown. |
| Keeper | Trial | "Try free" is shown but no trial length; the catalog says 14 days. Access stays unknown. |
| Taplio, folk | Trial | 7-day (Taplio) and 14-day, no card (folk) trials; not recorded because the catalog lists them as paid. |
| Recall, Juicebox, Mermaid, folk | Monthly prices | Only yearly-billed prices are stated as text. Recall has a first-year coupon (not recorded). |
| Vectorizer.AI, Weaviate, Softr | Usage | API credit packs, Flex pay-as-you-go and AI credit add-ons are not recorded. |
| Howie, Secta Labs | Prices | The pricing pages return "not found". |
| Paperguide | Prices | The pricing page answered "too many requests" (429). |
| Felo, Diffit, Argil, Onyx | Prices | The pricing pages need a browser; no prices are shown as text. |
| Novelcrafter | Prices | The page says prices are localized to the visitor's region; US prices not confirmed. |
| Evoto, BetterPic, Claid | Prices | Credit packs and first-year discounts make the regular plan prices unclear. |
| Gling, Bluedot | Prices | Paid plans are shown without saying whether the price is monthly or yearly; only the free plan is recorded. |
| NoteGPT | Prices | A 30% limited-time offer is shown; only the regular prices are recorded. Free plan not shown as text. |
| Metaview | Prices | Pro has a $60 introductory price for 12 months; only the regular $100 is recorded. |
| Sourcetable, Pebblely | Free plan | The pricing pages show no free plan as text, so access stays unknown. |
| Morgen | Trial | 14-day trial, no card; not recorded because the catalog lists Morgen as paid. |
| Quadratic, Liveblocks | Monthly prices | Only yearly-billed prices are stated as text. |
| Memrise, Coconote, Beatoven.ai | Pricing page | The pricing pages return "not found". |
| Gizmo | Pricing page | The pricing page sent no response. |
| Superhuman, Auphonic, WellSaid Labs | Pricing page | The pages show no prices without a browser. |
| Formbricks | Prices | Only the free open-source Community Edition is clear as text; cloud prices are not. |
| Cleanvoice | Prices | Mixed pay-as-you-go and subscription credit prices; not recorded. |
| Predis.ai | Prices | A Black Friday offer is running; recheck after it ends. |
| Numerous.ai | Prices | Only a $1 7-day trial is clear; plan prices are not. |
| Reclaim.ai | Prices | Each plan shows two prices without saying which is monthly. |
| Collov AI | Prices | Only yearly-billed prices ($228, $588, $948 a year) are clear; the free trial is 5 watermarked credits. Access stays unknown. |
| Akiflow | Prices | The yearly $19 a month is marked as a promotion; only the $34 monthly price is recorded. 7-day trial not recorded (listed as paid). |
| Blotato | Trial | Blotato offers a trial on every plan; not recorded because it is listed as paid. |
| Krisp | Free plan | The catalog says a free plan is available, but the pricing page shows only a 7-day trial with no card. Access stays unknown; owner to check. |
| Calendly | Monthly prices | Only yearly-billed prices are stated as text. |
| Photomath, ReciMe, Wysa, carry.md, Mureka, Alta, TurboLearn, Rosebud, DishGen | Pricing page | The pricing pages return "not found". |
| Zoom AI Companion, Adobe Express, Hailuo AI, Immersive Translate, Jules, Duck.ai, Novoresume, Cal AI, Vidu, Bevel, Wan, Flowith, Zoho Show, goblin.tools | Pricing page | The pages show no prices as text without a browser. |
| Claude Code | Plans | claude.com/pricing lists Free, Pro ($20, or $17 a month billed yearly), Max ($100) and Ultra ($200), but does not say as text which plans include Claude Code. |
| Slack AI | Plans | Slack's page shows plan prices with a 50%-off offer and does not say as text which plans include Slack AI. |
| Vapi, Retell AI, Runpod, fal, Baseten, Layer | Prices | Usage-based prices; not recorded as plans. |
| Spacely AI, Day.ai | Prices | Plan prices and billing periods are unclear as text. |
| Rocket Lawyer | Monthly prices | Only yearly prices ($149, $249, $349) are clear. |
| Shortcut, Undermind | Monthly prices | Only yearly-billed prices are stated as text. Shortcut's free plan is not shown, so access stays unknown. |
| Rodin | Free plan | The page shows free previews for some models; the catalog says "Paid after the free trial". Access stays unknown. |
| Zep | Free plan | Only Flex ($125) and Flex Plus ($375) are clear; a free tier is not shown, so access stays unknown. |
| Zoho Books | Monthly prices | Only yearly-billed prices ($15 and $40 per organisation) are recorded; the monthly figures are not labelled. |
| Trint, Wonderplan | Pricing page | The pricing pages return "not found". |
| Voiceflow, Vev, Typeform | Pricing page | The pages show no prices as text without a browser. |
| Workable | Prices | Prices depend on company size and bundle; not recorded. |
| Vista Social, VanceAI, Trupeer | Prices | Plan names or billing periods are unclear as text. |
| Unstract, Ultravox | Prices | Usage-based prices; not recorded as plans. |
| Viggle AI | Prices | Pro shows a discounted $7.99 (was $9.99); only the free plan is recorded. |
| Whimsical | Monthly prices | Only the annual-billing prices ($10 and $20 per editor) are recorded. |
| Visme | Monthly prices | Only yearly prices ($147 and $297 per user) are clear. |
| Vimcal | Trial | Free trial before subscribing; not recorded because it is listed as paid. |
| Weights & Biases | Prices | wandb.ai/site/pricing now redirects to CoreWeave's pricing page; Pro "starts at $60 a month". |
| Lavender | Pricing page | The pricing page returns "not found". |
| Brandmark, Fliki, Kittl | Pricing page | The pages show no prices as text without a browser. |
| AIPRM, Bardeen, Bito, Chatbase, Coefficient, Coursebox, Grain, Jenni AI | Prices | Plan names or billing periods are unclear as text. |
| ContentStudio | Prices | Discounted prices are shown; recheck when the offer ends. |
| Latenode | Prices | Usage-based (CPU seconds); not recorded as plans. |
| Augment Code, Avoma | Free plan | No free plan is shown as text, so access stays unknown. Avoma shows only yearly-billed prices. |
| Kagi | Trial | A trial of 100 searches is shown without a length, so access stays unknown. |
| Clearscope | Trial | Clearscope shows a 14-day trial; not recorded because it is listed as paid. |
| Cal.com, Botpress, Firecrawl, Landbot, Fillout | Monthly prices | Only yearly-billed prices are recorded. |
| Todoist | Pricing page | The pricing page sent no response. |
| Lucidchart, Podcastle, Recraft, Relume | Pricing page | The pages show no prices as text without a browser. |
| Litmaps, Mixpanel, Notta, Pictory, Pipedream, Read AI, SocialBee, Sudowrite | Prices | Discounts, regional prices or unclear plan names; not recorded. |
| MagicSlides, Photoroom, Pixlr, Shortwave, Slite, Tally, Tella | Free plan | No free plan is shown as text, so access stays unknown. |
| Sembly AI | Free plan | The catalog says a free plan is available, but the pricing page shows only paid plans with a 7-day trial. Access stays unknown; owner to check. |
| Riverside | Free plan | The catalog mentions a free plan with watermarks; the page shows only paid plans with a 14-day trial. Access stays unknown. |
| Sunsama | Trial | 14-day trial, no card; not recorded because it is listed as paid. |
| Lumen5, Miro, Photoroom, Slab, Slite, Taskade, Tella | Monthly prices | Only yearly-billed prices are recorded. |
| ScreenPal, starryai, Loudly | Pricing page | The pricing pages return "not found". |
| SeaArt, Promptfoo, Mem0, Prezi, Relevance AI | Pricing page | The pages show no prices as text without a browser. |
| Spline, Planner 5D | Prices | First-period discounts are shown; recheck when the offers end. |
| Slidebean, Maestra, Tailor Brands | Prices | Plan names or billing periods are unclear as text. |
| Nanonets, Removal.ai | Prices | Usage-based or one-time credit packs; not recorded as plans. |
| SiteGPT, Simplified, Octane AI, Parsio, Photo AI, Pieces, Polymer, Presentations.AI, Ludo.ai | Free plan | No free plan is shown as text, so access stays unknown. |
| Stack AI | Prices | Only the free plan is clear; Enterprise is custom. |
| Polymer | Prices | Pro's yearly price is not clear as text; only $40 monthly is recorded. |
| Snappa, Parsio, Presentations.AI, Ludo.ai, Manatal | Monthly prices | Only yearly-billed prices are recorded. |
| PictureThis, Opera Neon, Origin, Tolan, AdCreative.ai, Blockade Labs | Prices | The pricing page returns 404. |
| Photoshop, Acrobat AI Assistant, Microsoft Designer, SaneBox, Akkio, Siena, Brave Leo, Apollo.io | Prices | No prices as text without a browser. |
| Betterment, Wealthfront | Prices | Fees are a share of assets, not plans. |
| Algolia, Amplitude, Browser Use | Prices | Usage-based; not recorded as plans. |
| Profound | Prices | Self-serve plans were retired; only custom plans remain. |
| Blackbox AI | Prices | Plans are unclear as text. |
| 3Commas, Amplemarket | Free plan | No free plan is shown as text, so access stays unknown. |
| Amplemarket | Trial | A free trial is offered, but its length is not shown. |
| Google Antigravity | Prices | Team and Enterprise are "starting at" prices. |
| Cassette AI, Chatterbox TTS, DoNotPay, Dreamina | Prices | The pricing page returns 404. |
| Clipchamp, Clipdrop, Coda AI, CrewAI, Deep Lake, Docyt, Dune, ChainGPT | Prices | No prices as text without a browser. |
| Buffer | Prices | Priced per channel; the monthly price is not shown as text. |
| Dust | Prices | The page does not say whether the euro prices are monthly or yearly. |
| Daytona, BasedLabs | Prices | Usage-based or credit packs; not recorded as plans. |
| Clerk.io | Prices | Priced by store revenue band. |
| Docusign, Botkeeper, Decorilla | Free plan | No free plan is shown as text, so access stays unknown. |
| Docusign, Cradl AI, Crowdin, Dify | Monthly prices | Only yearly-billed prices are recorded. |
| Decorilla | Prices | One-time prices per room; a $120 discount is left out. |
| Honeydew, Levity | Prices | The pricing page returns 404. |
| FastGPT, Flick, Genei, JetBrains AI, Magical, Midday | Prices | No prices as text without a browser. |
| Explainpaper, Kits AI, Figma (Professional) | Prices | The page does not say whether the shown price is monthly or yearly. |
| Erase.bg, Hotpot.ai | Prices | One-time credit packs; not recorded as plans. |
| Interior AI | Prices | Plan prices are not clear as text. |
| Intercom Fin | Prices | Charged per outcome plus helpdesk seats; a new-customer discount is shown. |
| FreshBooks, Headliner | Prices | First-months discounts are left out; regular prices are recorded. |
| FreshBooks, Hootsuite OwlyWriter, HyperWrite, Inbox Zero, Kommunicate, Later, LunarCrush, Mage.Space, MailMaestro, Mashvisor | Free plan | No free plan is shown as text, so access stays unknown. |
| Eat This Much, Inbox Zero, Later, MailMaestro, Mashvisor | Monthly prices | Only yearly-billed prices are recorded. |
| Move AI, Paraphrase Online, Polarr, PromptHero, RoomGPT, SummarizeBot, Synthesis, Prompt Builder | Prices | The pricing page returns 404. |
| Nansen | Prices | The pricing page blocks automated reading. |
| Seamless.AI, Sendsteps, Stampli, Tempo, ReimagineHome | Prices | No prices as text without a browser. |
| SmartWriter, Upscayl, Slidesgo | Prices | Discounted or unclear billing periods. |
| Phrase, Replicate | Prices | Usage-based; not recorded as plans. |
| Moonbeam, Oura, Santiment, ShortlyAI, Skyvern, Sprout Social | Free plan | No free plan is shown as text, so access stays unknown. |
| Oura | Prices | The membership needs an Oura Ring, sold separately; the first month is free. |
| Stability AI, Unbabel, Poolside | Prices | The pricing page returns 404. |
| Segment, Transifex, Nosto, Textio, Perplexity Comet | Prices | No prices as text without a browser. |
| Together AI, Rev AI, Speechmatics, Plaid, Stripe Radar | Prices | Usage-based; not recorded as plans. |
| Wordtune Read | Prices | Only discounted yearly prices are shown. |
| Rebuy | Prices | Built from add-ons; only a starting price is shown. |
| VerifyWise | Prices | Only a trial and custom pricing are shown. |
| Nano Banana | Prices | The higher Google AI plans are not named as text; only Google AI Plus is recorded. |
| Ramp | Prices | Plus costs $15 per user a month plus a platform fee, so it is not recorded. |
| Recombee, Tipalti, Rossum, Sourcegraph Cody | Prices | Only starting prices are shown. |
| Wren AI, Zendesk AI, Shopify Magic, Tipalti, Rossum, Sourcegraph Cody | Free plan | No free plan is shown as text, so access stays unknown. |
| Freeletics, GuideGeek, Langflow, Matterport, iPlan.ai, Joinly, Alexa+, Agent Zero | Prices | The pricing page returns 404. |
| HubSpot AI, Goblin Tools, Marble, Memvid, Gradescope, Parabola, Restb.ai, Rex | Prices | No prices as text without a browser. |
| FLUX | Prices | Usage-based, with a time-limited discount; not recorded as plans. |
| Claude | Prices | Only the $100 Max tier is shown as text. |
| Superagent | Free plan | The catalog mentions a free plan, but the pricing page shows only paid plans. Owner to check. |
| Freshdesk Freddy, Power Automate | Monthly prices | Only yearly-billed prices are recorded. |

## Browser check, 20 December 2026 (D23)

The reasons below are also in `src/data/price-checks.json`, which the site shows next to "Not checked" (U21). When you record a price for one of these tools, remove its entry there too; validation fails until you do.

Pricing pages opened in headless Chromium with the honest user agent, no sign-in. Recorded: Grok, Midjourney, Canva AI, Synthesia (now freemium: a $0 Basic plan), Adobe Firefly, Mistral Le Chat (now freemium: a $14.99 Pro plan), CapCut, Adobe Express, Wix, Adobe Photoshop and ChatPDF (free plan only). Still unknown, with the reason:

| Tool | Reason | What happened |
|---|---|---|
| Perplexity, QuillBot, Leonardo Ai, NightCafe, Poe, Character.AI, OpenAI Codex | needs-browser | The site refused the headless browser (403). Check in a normal browser. |
| Microsoft Copilot | page-missing | The old pricing address is a 404 and the Microsoft 365 pricing pages did not load. |
| Genspark, Kimi | needs-sign-in | Genspark's pricing address sends visitors to sign-in; Kimi's lists features but no prices without an account. |
| Writer | no-public-price | Starter shows a 14-day free trial and no price; Enterprise is on request. |
| Bubble, Filmora, Ahrefs | needs-browser | Prices or plan names did not render as text in the headless browser. |
| Slack AI, Zoom AI Companion, Acrobat AI Assistant | no-public-price | The AI features are add-ons or come with several plans; the page does not say which price buys them. |
| Freepik | page-missing | freepik.com/pricing now redirects to magnific.com/pricing. Health check: has Freepik renamed or moved? |
| Midjourney (text) | - | Prices recorded. The catalog's con "Requires using Discord" looks out of date: the help centre lists the Midjourney website. Health check. |


## Privacy and use facts (D19, 21 Dec 2026)

Official privacy, terms and help pages read in headless Chromium for the 23 headline comparison tools. Recorded with source and date: ChatGPT, Grammarly, Otter, Runway, HeyGen, Lovable and Bolt (`trainsOnUserData`); Runway, ElevenLabs, Suno, Udio, Midjourney and Ideogram (`commercialUse`). These were not clear enough to record:

| Tool | Fact | What happened |
|---|---|---|
| Claude | trainsOnUserData | The help article says chats are used only if you "choose to allow" it, but not whether that choice starts on or off. Check the privacy settings screen. |
| Gemini | trainsOnUserData | The privacy hub says training is controlled in Gemini History, but not its default for chats (only that Live audio and video are off by default). |
| Cursor | trainsOnUserData | The policy says inputs are not used for training unless you "explicitly agreed"; it does not say whether Privacy Mode starts on or off. |
| GitHub Copilot | trainsOnUserData | The application card does not say whether prompts or suggestions train models. Check GitHub's Copilot privacy FAQ. |
| Pika | commercialUse | The terms allow commercial use only "where your subscription Plan expressly permits", without naming the plans. |
| QuillBot, Fireflies, Synthesia, Murf, Zapier | all | The privacy or terms address was a 403 or 404 in the headless browser. Find the current address. |
| Every headline tool | accountRequired, and commercialUse for the non-media tools | Not read in this pass. Gemini and Fireflies already have accountRequired. |
