# Comparison SEO, AI-answer citations and CTR for aitoolverse.ai (research notes, 2026-12-10)

Context: aitoolverse.ai has 121 clicks / 71.7k impressions in 28 days (CTR ~0.17%), 90% non-branded, clicks mostly from long-tail niche tool pages and a few "X vs Y" queries, impressions also in AI Overviews / AI Mode. 314 curated static X-vs-Y pages; custom compare (/compare/custom/?tools=a,b) is client-rendered and canonicalised to one URL. Tool data lacks real prices, free-tier limits, platforms, integrations.

Source labels used below: **[Google]** = Google's own documentation or blog (official guidance). **[Study]** = published data study by an SEO vendor/agency (method stated). **[Practitioner]** = opinion or case study by an SEO practitioner/agency, often self-interested. "(search summary)" = figure came from a search-result summary; the page itself was not opened, so treat as less verified.

---

## 1. Programmatic "X vs Y" pages: which pairs, how many is safe, what content ranks, case studies

### Takeaway
Google has no page-count limit; its spam policies target pages made "for the primary purpose of manipulating rankings" with little added value, and doorway pages "closer to search results than a browseable hierarchy". The safe path is fewer, data-rich pair pages chosen from real demand (GSC queries, same-category rivals), each with facts the reader can't get elsewhere (prices, limits, platforms, a verdict), not a template filled with the same descriptions. Published comparison-page case studies with numbers exist but are almost all agency/vendor claims; the big review sites (G2, Capterra) lost 76–92% of US organic traffic in 2024–2025 even while being top AI Overview citations.

### Cited Findings
**Official Google policy [Google]**
- Scaled content abuse: "Scaled content abuse is when many pages are generated for the primary purpose of manipulating" rankings and not helping users. Listed examples include "Using generative AI tools or other similar tools to generate many pages without adding value for users", scraping/synonymising/translating feeds or search results, "Stitching or combining content from different web pages without adding value", and "Creating many pages where the content makes little or no sense to a reader but contains search keywords". — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- Doorway abuse: "sites or pages are created to rank for specific, similar search queries"; examples include "Creating substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy". — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- Thin affiliation: pages reusing merchant descriptions without original value; good affiliate sites offer "original reviews, testing, price information, and product comparisons" (paraphrased by fetch tool). — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- The policy (introduced March 2024) applies whatever the production method: automation, humans, or both. — [Google Search Central blog, March 2024](https://developers.google.com/search/blog/2024/03/core-update-spam-policies)
- Google's review-content guidance, directly applicable to vs pages: "Share quantitative measurements about how something measures up in various categories of performance"; "Explain what sets something apart from its competitors"; "Cover comparable things to consider, or explain which might be best for certain uses or circumstances"; "Provide evidence such as visuals, audio, or other links of your own experience"; for ranked/best lists "Include why you consider it the best, with first-hand supporting evidence" and "Ensure there is enough useful content in your ranked lists for them to stand on their own"; "Consider including links to multiple sellers". — [Google: Write high quality reviews](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews)
- Google's AI-features page also says to avoid commodity content: "Don't just recycle what others on the internet have already said, or could easily be produced by a generative AI model" and "Focus on developing unique, expert-led content that provides value beyond common knowledge." — [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)

**Enforcement / risk reports [Practitioner] (search summaries, not verified)**
- January 2025 Quality Rater Guidelines revision added a section on scaled content abuse (guidelines grew 170 → 181 pages); one source reports manual actions specifically for scaled content abuse from June 2025. — [Victorious](https://victorious.com/blog/scaled-content-abuse/), [ppc.land](https://ppc.land/scaled-content-abuse/) (search summary)
- John Mueller reportedly warned that programmatic sites can lose Google's trust and regaining it "takes significant time"; Google may keep judging a site by old low-value pages. — [TechWyse](https://www.techwyse.com/news/search-seo/google-john-mueller-programmatic-seo-site-trust-recovery), [Search Engine Journal](https://searchenginejournal.com/google-says-old-low-value-pages-may-affect-site-recovery/588837) (search summary)

**Case studies with numbers [Practitioner — unverified, self-reported]**
- Userpilot: reportedly 25k → 100k+ monthly organic visitors in 10 months using glossary and "{tool-a}-vs-{tool-b}" pages. — [ViewEngine case write-up](https://www.viewengine.ai/learn/userpilot-programmatic-seo-case-study) (search summary)
- Unnamed SaaS review site: 5,000 comparison pages → 85,000 monthly organic sessions after six months; the ~800 pages that never got indexed were "mostly pairs with very thin data". — [The Sharp Digital](https://www.thesharpdigital.com/blog/programmatic-seo-case-studies-the-complete-2026-guide) (search summary)
- Trevor.io (agency client): bottom-funnel alternatives + comparison pages on low-volume keywords beat traffic forecast by 402%. — [Flying Cat Marketing](https://flyingcatmarketing.com/seo/programmatic-seo-examples/) (search summary)
- Practitioner observation: teams that started with 20–30 pages and iterated outperformed those launching 500 on day one. — [GTM Stack](https://gtmstack.app/blog/programmatic-seo-b2b-saas) (search summary)
- Zapier is usually cited for programmatic *integration* pages (figures conflict: 70k+ vs 800k+ pages), not "vs" pages. — [Averi](https://www.averi.ai/blog/programmatic-seo-for-b2b-saas-startups-the-complete-2026-playbook), [MarketingEnigma](https://marketingenigma.ai/statistics/programmatic-seo-statistics-2026) (search summary)

**Review/comparison giants losing organic clicks [Study]**
- SE Ranking (US, early 2024 → Dec 2025, 30,000 commercial keywords, 23 review platforms): G2 −84.5% (~2.56M → ~397K visits), Gartner Peer Insights −76.5%, Capterra −89% (~1.63M → ~179K), TrustRadius −92.2%, Software Advice −86.5%, GetApp −89%, Clutch −87%. Yet review platforms appeared in 34.5% of AI Overviews and three of the top five cited domains (Gartner 26.0%, G2 23.1%, Capterra 17.8% of review-platform links). AlternativeTo, SaaSHub and FinancesOnline were not cited at all. No clear link between citation share and traffic retention. — [SE Ranking](https://seranking.com/blog/review-platforms-in-ai-overviews/)
- In that study, review platforms showed up in 49% of AIOs for explicit "review" queries, 39.4% for "software/tools" queries, but only 17.1% for "best/top" queries, where AIOs "usually favor blogs, media, and ranking-style content". No separate result for "vs"/"alternatives" queries. — [SE Ranking](https://seranking.com/blog/review-platforms-in-ai-overviews/)
- G2's counter-claim (self-reported): exceeding annual web-traffic targets by >20%, crediting AI-referred traffic. — [G2 Learn Hub](https://learn.g2.com/g2-traffic-momentum)
- Seer Interactive (2026 study, 5.47M queries): **comparison queries triggered an AI Overview 95.4% of the time**, question-format queries 85.9%. — [Seer Interactive 2026 update](https://seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update)

### Inferences
- Pair selection, in order of evidence strength: (1) pairs already appearing in the site's own GSC queries ("krisp ai vs temi", "krisp ai vs meetrecord") — demand is proven and Google already associates the site with them; (2) pairs that share the same first capability/category and appear together in queries ("X vs Y", "X or Y"); (3) hand-curated rival groups. Avoid generating the full N×N matrix: Google's doorway examples ("substantially similar pages closer to search results") describe exactly an all-pairs grid, and the one data point on thin pairs (800 of 5,000 unindexed) says thin pairs simply don't get indexed.
- No safe number exists; the test is whether each page has facts unique to that pair. With current data (no prices, limits, platforms, integrations), most new pairs would be "stitched" descriptions of two tool pages — the pattern Google lists as abuse. Filling price/free-tier/platform/integration fields is the prerequisite for scaling beyond the 314 curated pages.
- Since 95% of comparison queries show an AI Overview (Seer), vs pages should be built to be cited (short verdict, comparison table, dated facts) as well as clicked.
- The G2/Capterra collapse shows large directory/review brands are not immune; a small site's edge is niche pairs the big sites don't cover (the site's clicks already come from niche long tail).

### Gaps
- No credible, independently verified case study with traffic numbers for "X vs Y" pages specifically (all numbers above are agency/vendor self-reports).
- No public data on how many programmatic pages trigger scaled-content enforcement; Google gives no threshold.
- No data found on query co-occurrence methods (e.g., using Google autocomplete "vs" suggestions) with measured outcomes.

---

## 2. Should user-made custom comparisons become indexable static pages?

### Takeaway
Google's guidance favours keeping user-generated filter/parameter URLs out of the index (block crawling or canonicalise) and only indexing a clearly defined set of pages. A "promote on demand" model — build a real static page for a pair only after it shows search demand or repeated use, and only if both tools have enough data to differentiate — fits the guidance; making every custom combination indexable resembles the doorway / search-results-page pattern.

### Cited Findings
- [Google] For filter/parameter URLs: if you don't need them in Search, block them — "there's no good reason to allow crawling of filtered items"; allow item pages and the unfiltered listing. rel=canonical to the unfiltered version "may, over time, decrease the crawl volume of non-canonical versions" but is "generally less effective in the long term" than robots.txt. Faceted URLs can "generate infinite URL spaces which harms the website". — [Google: Managing crawling of faceted navigation](https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation)
- [Google] If filtered URLs are to be indexed: keep a consistent parameter order, prevent duplicate filters, and "Return an HTTP 404 status code when a filter combination doesn't return results". — [Google: faceted navigation](https://developers.google.com/search/docs/crawling-indexing/crawling-managing-faceted-navigation)
- [Google] Doorway abuse includes "Creating substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy". — [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Google] robots.txt alone "may not always prevent them from being indexed"; use `noindex` to keep a page out of the index. — [Google: title links / indexing note](https://developers.google.com/search/docs/appearance/title-link)
- [Practitioner] Thin pairs fail to get indexed (800 of 5,000 comparison pages, "mostly pairs with very thin data"). — [The Sharp Digital](https://www.thesharpdigital.com/blog/programmatic-seo-case-studies-the-complete-2026-guide) (search summary)

### Inferences
- Current setup (client-rendered, canonical to one URL) is consistent with Google's guidance; keep it. Optionally add `noindex` to /compare/custom/ if it is ever crawled with parameters, since canonical is only a hint.
- Promotion rule worth testing: log (privately, no third-party) which custom pairs are created; promote a pair to a static /compare/a-vs-b/ page only when (a) it appears in GSC queries or is created repeatedly, (b) both tools are in the same category, and (c) both have price/limit/platform data. Use one canonical order (e.g., alphabetical or popularity) and 301 the reverse order to it, so "a-vs-b" and "b-vs-a" never compete.
- When a GSC query lands on an alternatives page because no pair page exists (Krisp case), that is the clearest promotion trigger.

### Gaps
- No Google statement specifically about promoting user-generated comparison combinations; the above applies faceted-navigation and doorway guidance by analogy.
- No case study measuring a "promote on demand" approach.

---

## 3. AI Overviews / AI Mode / ChatGPT / Perplexity citations: what correlates with being cited

### Takeaway
Google says no special file, markup or schema is needed for AI features; normal SEO plus unique, accurate, up-to-date content is what it asks for. Studies show AI answers draw heavily on "best X" listicles and fresher pages (ChatGPT especially), increasingly from pages outside the top 10 (query fan-out), while llms.txt shows no measurable citation effect. Being cited in an AI Overview roughly doubles organic clicks per impression versus being shown but not cited, but still trails queries without an AI Overview.

### Cited Findings
**Official [Google]**
- "You don't need to create new machine readable files, AI text files, markup, or Markdown to appear in Google Search." "Structured data isn't required for generative AI search, and there's no special schema.org markup you need to add" (structured data still recommended for rich results). — [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- Same page: "Don't just recycle what others on the internet have already said, or could easily be produced by a generative AI model"; recommends first-hand points of view, keeping content accurate and up to date ("Check your pages for factual errors, and update them when information changes"), and supporting text with images/video. — [Google: AI features](https://developers.google.com/search/docs/appearance/ai-features)
- The same page (as read on 2026-12-10) describes a Search Console report for generative AI features where "Impression share shows how often generative AI responses for a query group included a link to your site", plus an Insights report of query groups that led to appearances in AI Overviews/AI Mode. The fetch tool also reported a line saying a site must be included in "Search generative AI features in Search Console" to be eligible — exact wording could not be quoted; the owner should check Search Console settings directly. — [Google: AI features](https://developers.google.com/search/docs/appearance/ai-features)
- Google may rewrite a title link if dates in the title are obsolete. — [Google: title links](https://developers.google.com/search/docs/appearance/title-link)

**Studies [Study]**
- Ahrefs (July 2025): ~76% of AI Overview citations ranked in the top 10. — [Ahrefs](https://ahrefs.com/zh/blog/search-rankings-ai-citations/). Ahrefs update (early 2026, 863K SERPs, 4M AIO URLs): only 37.1% of cited URLs ranked top 10, 26.2% ranked 11–100, 36.7% outside top 100; Ahrefs attributes this to Google expanding queries into sub-queries (fan-out). 18.2% of cited URLs outside the top 100 were YouTube. — [Ahrefs: 38% of AIO citations from top 10](https://ahrefs.com/blog/ai-overview-citations-top-10/)
- Ahrefs freshness (July 2025, ~17M citations, Brand Radar): AI-assistant-cited URLs averaged 1,064 days since publication vs 1,432 for organic (~25.7% fresher). ChatGPT showed the strongest preference for fresh content; Google AI Overviews was the only AI source citing slightly *older* content than organic results. Average cited content was still ~2.9 years old. Mueller has warned against changing dates without real content changes. — [Ahrefs](https://ahrefs.com/blog/do-ai-assistants-prefer-to-cite-fresh-content/)
- Ahrefs (Dec 2025, 750 top-of-funnel prompts, 26,283 source URLs): "best X" blog lists were 43.8% of page types cited by ChatGPT; 79.1% of 1,100 sampled cited lists were last updated in 2025 and 26% in the past two months; brands ranked higher on third-party lists were more likely to be recommended; 35% of cited lists were on low-authority domains. Comparison listicles appeared among the top 1,000 most-cited pages on every major AI platform. — [Ahrefs best-lists research](https://ahrefs.com/blog/best-lists-research/)
- Ahrefs (Sept 2025, top 1,000 ChatGPT-cited pages): Wikipedia the most-cited type; 28% of ChatGPT's most-cited pages have zero organic visibility. — [Ahrefs](https://ahrefs.com/blog/chatgpts-most-cited-pages/) (search summary)
- Wix study: listicles 21.9%, articles 16.7%, product pages 13.7% of website citations; product alternative and comparison pages pulled in <3% of citations across verticals. — [Wix AI Search Lab](https://wix.com/studio/ai-search-lab/research/content-types-most-cited-by-llms) (search summary). Peec AI (Feb 2026, 1M+ citations): listicles just under one-fifth of URLs. — [Peec AI](https://docs.peec.ai/research/content-types-cited-most-by-engine.md) (search summary). Studies define "listicle" differently, hence 20–60% spread.
- Seer Interactive (Apr 2026, 53 brands, 5.47M queries, 2.43B impressions): informational 2025 averages — organic CTR 2.07% when brand cited in AIO, 0.94% when AIO present but not cited, 3.35% with no AIO; i.e., "+120% more organic clicks per impression" from citation but "−38%" vs no AIO. Seer cannot prove causation (higher-authority brands are more likely cited). — [Seer Interactive 2026 update](https://seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update)
- SE Ranking (Nov 2025, ~300k domains): only 10.13% had llms.txt; removing the llms.txt feature improved their citation model's accuracy; conclusion: the file "doesn't seem to directly impact AI citation frequency". Gary Illyes reportedly said Google doesn't support llms.txt and has no plans to. — [SE Ranking](https://seranking.com/blog/llms-txt/), [Search Engine Journal](https://www.searchenginejournal.com/llms-txt-shows-no-clear-effect-on-ai-citations-based-on-300k-domains/561542/) (search summary)
- I found no study with data on tables specifically as a citation factor; one LoudFace figure (comparison pages cited by ChatGPT had median 14 days since update vs 27 for listicles) comes only via a blog summary. — [NoGood](https://nogood.io/blog/content-freshness-ai-citations/) (search summary)

### Inferences
- For aitoolverse: the "which platforms offer more model variety than cerebras?" and "alternatives to hugging face" impressions are exactly the fan-out sub-queries Ahrefs describes; explicit, quotable facts (model count, price per plan, free limits, "updated <date>") on tool and alternatives pages give AI systems something to cite that the tool's own site doesn't phrase comparatively.
- The site's "Krisp alternatives: 10 tools compared" format matches the most-cited page type ("best X"/listicle) across studies; keeping those pages dated and actually refreshed (not just re-dated) is the highest-leverage AI-citation move.
- llms.txt (already shipped in #77) costs nothing but should not be expected to move citations.

### Gaps
- No study isolates "X vs Y" pages' citation rates in AI Overviews vs ChatGPT/Perplexity.
- No study on whether Product/SoftwareApplication schema changes citation rates (Google says not needed).

---

## 4. Raising CTR on high-impression, low-CTR pages: titles, snippets, rich results, CTR by position, GSC workflow

### Takeaway
First decide whether it is a position problem or a snippet problem: industry CTR curves put position 1 at ~28–40% (all-query headline studies) but only ~4–8% for informational keywords in aggregated GSC data, falling to single digits/fractions by positions 8–10 and ~0.6% overall clicks on page 2. A site-wide 0.17% CTR is far below even AIO-affected averages (~1–2%), which points mainly to many impressions at low positions/AI surfaces rather than bad titles alone. For pages that do rank 1–10, tested title levers are price/cost info (+10% CTR in one SearchPilot test), month/year (+5% traffic), 40–60 character titles, and keyword-matching URLs. FAQ rich results are gone (May 2026); review stars still work for SoftwareApplication only with genuine user ratings collected on the site.

### Cited Findings
**CTR by position**
- [Study] First Page Sage (4M+ results): position 1 39.6%, position 2 18.4%, position 3 10.1% (another version gives 39.8% for #1). — [Semrush CTR article citing First Page Sage](https://www.semrush.com/blog/click-through-rate/) (search summary)
- [Study, older data ~2022, page updated Apr 2025] Backlinko (~4M results): #1 CTR 27.6%; top 3 get 54.4% of clicks; moving #2→#1 = +74.5% clicks; positions 8–10 "virtually the same"; only 0.63% of searchers clicked a page-2 result. — [Backlinko](https://backlinko.com/google-ctr-stats)
- [Study] Advanced Web Ranking Q3 2025: position-1 CTR fell 2.52 points (desktop) and 2.13 points (mobile); branded clicks and longer queries held up better. — [Search Engine Journal on AWR Q3 2025](https://www.searchenginejournal.com/google-ctr-trends-in-q3-branded-clicks-fan-out-longer-queries-hold/561622/) (search summary; exact AWR curve not retrieved). A Sistrix figure (#1 = 28.5% over 80M keywords) also surfaced in search results but its primary URL was not identified, so treat it as unverified.
- [Study] Ahrefs (aggregated GSC data, 300k keywords, desktop): position-1 CTR for informational keywords without AIO 7.6% (Dec 2023) → 3.9% (Dec 2025); with AIO 7.3% → 1.6%. — [Ahrefs update](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/)
- [Study] Seer (Apr 2026): organic CTR across all queries/positions for 53 brands — no AIO 3.16% (Dec 2025) to 3.82% (Feb 2026); AIO shown 1.31% (Dec 2025) to 2.36% (Feb 2026). Commercial no-AIO organic CTR also declined in 2025, so "AIO is not the only force compressing organic CTR". — [Seer 2026](https://seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update)

**Titles and descriptions**
- [Google] Avoid boilerplate and repeated text; on non-home pages "consider including just your site name at the beginning or end"; avoid keyword stuffing; Google may rewrite titles from h1, og:title, anchors etc. when titles are half-empty, have obsolete dates, are inaccurate, use "micro-boilerplate" across a subset of pages, or duplicate site names; match page language and script. — [Google: title links](https://developers.google.com/search/docs/appearance/title-link)
- [Study, older data] Backlinko: 40–60 character titles had the highest CTR (page gives both "33.3% higher" and "8.9% better", inconsistent); 6–9 words best; question titles not significantly different (15.5% vs 16.3%); positive sentiment +~4.1% absolute; URLs matching the query +45% CTR. — [Backlinko](https://backlinko.com/google-ctr-stats)
- [Study — controlled SEO split tests] SearchPilot: adding price information to title tags → +10% CTR (and Google displayed it); adding current month/year to titles → +5% organic traffic; price transparency helps "only if the information is accurate". No SearchPilot test found for adding "free". — [SearchPilot: 10 tests >10% impact](https://searchpilot.com/resources/blog/10-seo-ab-tests-with-an-impact-of-over-10-percent), [SearchPilot PDF](https://www.searchpilot.com/hubfs/10%20SEO%20tests%20with%20and%20impact%20of%20more%20than%2010%25.pdf) (search summary)
- [Google] For low-CTR pages "consider updating the page's title and description to better represent the content"; "A low CTR can indicate that users see your page in Search results but don't think it answers their query." — [Search Console Help: Performance report common tasks](https://support.google.com/webmasters/answer/17010961)

**Rich results status (2025–2026)**
- [Google] FAQ rich results: limited to government/health sites in Aug 2023 ([Google blog](https://developers.google.com/search/blog/2023/08/howto-faq-changes)); FAQ doc now says "FAQ rich results are no longer appearing in Google Search" (stopped May 7, 2026; report and Rich Results Test support dropped June 2026; API Aug 2026). FAQPage markup is harmless but produces nothing in Google. — [Search Engine Journal, May 2026](https://www.searchenginejournal.com/google-drops-faq-rich-results-from-search/574429/), [Google FAQ doc](https://developers.google.com/search/docs/appearance/structured-data/faqpage)
- [Google] June 2025: stopped rich results for Book Actions, Course Info, Claim Review, Estimated Salary, Learning Video, Special Announcement, Vehicle Listing. — [Google blog, June 2025](https://developers.google.com/search/blog/2025/06/simplifying-search-results). Nov 2025: more lesser-used features retired (trade press lists Practice Problems, Nutrition Facts, Nearby Offers…), Search Console support removed from Jan 2026. — [Google blog, Nov 2025](https://developers.google.com/search/blog/2025/11/update-on-our-efforts), [Search Engine Land](https://searchengineland.com/google-to-remove-more-search-features-including-practice-problems-nutrition-facts-nearby-offers-and-more-464255)
- [Google] Review snippets: SoftwareApplication is an eligible item type; AggregateRating must be "an aggregate evaluation of an item by many people", visible on the page, with ratingCount or reviewCount; "Don't aggregate reviews or ratings from other websites"; self-serving reviews (entity controls reviews about itself) are ineligible. — [Google: Review snippet](https://developers.google.com/search/docs/appearance/structured-data/review-snippet)
- [Google] Breadcrumb and Software App (with offers/rating) remain documented rich result types (Book Actions etc. removed; breadcrumbs not in removal lists). — [Google blog, June 2025](https://developers.google.com/search/blog/2025/06/simplifying-search-results)

**GSC workflow**
- [Google] Low-CTR pages: choose CTR metric → Pages tab → sort CTR ascending; for a page, click it then Queries to see what it shows for. Branded/Non-branded query filter (data from March 11, 2025; not for low-impression sites or sub-properties). Focus on trends in impressions and clicks "than on position alone". — [Search Console Help](https://support.google.com/webmasters/answer/17010961)
- [Google] Bubble-chart method: plot queries by average position vs CTR, bubble = clicks; top-position/low-CTR queries are the snippet-fix candidates; low-position/low-CTR ones are ranking candidates. — [Google: Search Console bubble chart](https://developers.google.com/search/docs/monitor-debug/bubble-chart-analysis?hl=en)
- [Google] Filters use RE2 regex for query/page; position is set via the Average position metric (export and filter 5–20), not via regex. — [Search Console Help: advanced filtering](https://support.google.com/webmasters/answer/17011165)
- [Practitioner] Typical opportunity filters: average position 4–20 with ≥30 impressions, or position 3–15 with ≥200 impressions. — [flaviocopes](https://flaviocopes.com/apps/tutorials/find-pages-ranking-just-below-top-3/), [Windsor.ai](https://windsor.ai/documentation/use-cases/search-console-low-ctr-queries/) (search summary)
- [Study] Since Google removed the &num=100 parameter (~Sept 10–12, 2025), GSC impressions fell for most sites (one sample of 100 sites: 83% declined, average −49.6%) and average position improved as bot/rank-tracker impressions from positions 11–100 disappeared; comparisons across that date are distorted. — [Search Engine Land](https://searchengineland.com/google-num100-impact-data-462231), [Edge Online](https://www.edgeonline.com.au/knowledge/google-num100-removal-impact-australia/) (search summary)

### Inferences
- Diagnostic for the owner: export Pages and Queries for 28 days; bucket by average position (1–3, 4–10, 11–20, 21+). If most impressions sit at 11+ (likely for a young directory with ~1,700 pages), CTR of 0.17% is a position problem, and title tweaks won't fix it — better content/internal links for those pages will. Rows at 1–10 with CTR below the curve (e.g., <3% at position 3–5) are the snippet-fix list.
- Title pattern ideas grounded in the tests: put the concrete differentiator users scan for early — price/free tier ("free plan", "from $X/mo", "₹"), count of alternatives, and a year/month only if the page is genuinely refreshed (Google rewrites titles with obsolete dates). Current titles end in "· AIToolVerse" (fine per Google), but "what it's for and how to use it" is generic micro-boilerplate across ~1,000 tool pages — Google's title doc flags repeated boilerplate as a rewrite trigger. Alternatives: "Duix Avatar: free open-source AI avatar, pricing and 8 alternatives".
- For vs pages: lead with the query wording ("Krisp vs Temi") and a price/verdict hook ("Krisp vs Temi (2026): price, free plan, which to pick").
- Review stars would require collecting real on-site user ratings; do not add AggregateRating from editorial scores or third-party sites.
- Remove any FAQ schema expectations; rely on SoftwareApplication (with real offers/price once data exists) and BreadcrumbList.

### Gaps
- Could not retrieve Advanced Web Ranking's full 2025/2026 CTR-by-position curve or any CTR curve split by country/India or by mobile vs desktop for 2025–2026.
- No controlled test found for "free" or "alternatives count" in titles specifically.
- No test data on meta-description patterns for tool/alternatives queries (Google rewrites most descriptions anyway; no 2025–2026 study found).

---

## 5. Is low CTR expected when impressions come from AI Overviews / AI Mode?

### Takeaway
Yes. Google counts an impression whenever a link appears in an AI Overview or AI Mode response on the results page, even if never scrolled into view, and all AIO links share one position, so AI-feature impressions inflate impressions and flatter position without proportional clicks. Independent studies put the click loss on AIO queries at roughly 35–60% for top positions.

### Cited Findings
- [Google] "Clicking a link to an external page in the AI Overview counts as a click"; for AI Overviews and AI Mode "Standard impression rules apply" — an impression counts "whenever an item appears in the current page of results … whether or not the item is scrolled into view"; "An AI Overview occupies a single position in search results" and every link in it gets that position; AI Mode positions follow standard results methodology. Search Labs experiments are excluded. — [Search Console Help: how impressions/position/clicks are counted](https://support.google.com/webmasters/answer/7042828)
- [Study] Ahrefs (Feb 2026 update, Dec 2023 vs Dec 2025, 300k keywords): AIO presence correlates with 58% lower position-1 CTR; by position: #1 −58.0%, #2 −50.8%, #3 −46.4%, #4 −38.8%, #5 −32.6%, #6 −30.5%, #7 −29.7%, #8 −28.8%, #9 −29.7%, #10 −19.4%. Earlier 2025 study: −34.5%. — [Ahrefs update](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/), [Ahrefs 2025](https://ahrefs.com/blog/ai-overviews-reduce-clicks/)
- [Study] Seer (Sept 2025, 3,119 informational queries): organic CTR on AIO queries fell 61% (1.76% → 0.61%), paid −68%; cited brands got 35% more organic clicks than non-cited. — [Search Engine Land](https://searchengineland.com/google-ai-overviews-drive-61-drop-organic-paid-ctr-464212). Seer (Apr 2026): AIO-shown CTR rebounded ~85% from Dec 2025 to Feb 2026; AIO prevalence informational 36%, commercial 8%, transactional 5%; comparison queries 95.4%. — [Seer 2026](https://seerinteractive.com/insights/aio-impact-on-google-ctr-2026-update)
- [Study] Semrush: share of AIO-triggering queries that are commercial rose 8.15% → 18.57% and transactional 1.98% → 13.94% during 2025; a later 600k-keyword study found AIO appearance for commercial-intent queries grew 71%. Ahrefs' sample, by contrast, found 99.9% of AIO keywords informational (different method). — [Semrush AIO study](https://www.semrush.com/blog/semrush-ai-overviews-study/), [Semrush commercial study](https://www.semrush.com/blog/ai-overviews-commercial-search-study/), [Ahrefs AIO triggers](https://ahrefs.com/blog/ai-overview-triggers/) (search summary)
- [Google] AI features can bring visitors who "may be more inclined to engage with your site, spend more time with your content, or even convert" (framed as opportunity, no data). — [Google: AI features](https://developers.google.com/search/docs/appearance/ai-features)
- [Google] Search Console's generative-AI report shows impression share per query group for AI Overviews/AI Mode (per the AI features doc), which lets the owner separate AI-surface impressions from classic results. — [Google: AI features](https://developers.google.com/search/docs/appearance/ai-features)

### Inferences
- Queries like "what is supabase" and "which platforms offer more model variety than cerebras?" are informational; even when cited, expect CTR around 1–2% at best (Seer cited-brand average 2.07%). These impressions are worth keeping for visibility but shouldn't be judged on CTR.
- Because AIO links all share the AIO's position (often 1), a page cited in an AIO can look like "position 1–2, CTR <1%" in GSC — that is not a snippet problem. Segment such queries out before choosing pages to retitle.

### Gaps
- No public data on CTR specifically from AI Mode (as opposed to AI Overviews).
- No study on CTR for "X vs Y" queries with AIOs, despite 95% trigger rate.

---

## 6. India-heavy audience (18% of traffic): pricing, mobile, language

### Takeaway
Evidence is thin; what exists says India is mobile-, voice- and visual-search-heavy, AI Mode runs in Hindi and seven more Indian languages, and Indian AI-tool decisions in 2025–2026 were driven by India-specific plans priced in INR (ChatGPT Go ₹399/month, free-year telecom bundles now expiring). No CTR study specific to Indian audiences or INR pricing was found.

### Cited Findings
- [Google] "people in India are power users of multimodal search, forming our largest user base for both voice and visual search globally"; AI Mode introduced in India via Labs June 24, 2025, opened to all (English) early July 2025. — [Google India blog](https://blog.google/intl/en-in/products/google-search-introducing-ai-mode-in-india/) (search summary)
- [Google] AI Mode added Hindi (Sept 2025) and Bengali, Kannada, Malayalam, Marathi, Tamil, Telugu, Urdu (Oct 2025). — [Google: AI Mode in Hindi](https://blog.google/intl/en-in/products/google-search-ai-mode-now-available-in-hindi/), [Google India: new languages](https://blog.google/intl/en-in/products/supercharging-search-for-india-new-languages-in-ai-mode-search-live-debuts/), [TechCrunch](https://techcrunch.com/2025/10/08/googles-search-live-comes-to-india-ai-mode-gets-more-languages)
- [Google] Titles should match the page's language and writing system; don't transliterate or switch scripts, or Google may choose different text. — [Google: title links](https://developers.google.com/search/docs/appearance/title-link)
- [News] ChatGPT Go free year in India began Nov 4, 2025 and renews at ₹399/month (₹4,788/yr); Airtel–Perplexity Pro free year from July 2025; Google AI Pro offers for Jio users/students; Business Today estimates ~₹43,188/yr to keep ChatGPT Go + Google AI Pro + Perplexity Pro. — [Business Today, Dec 1, 2026](https://www.businesstoday.in/technology/photo/chatgpt-go-gemini-pro-perplexity-pro-when-indias-free-ai-offers-end-and-what-they-cost-after-570545-2026-12-01), [Digit](https://www.digit.in/news/apps/chatgpt-gemini-and-perplexity-pro-paid-subscriptions-are-now-free-in-india-heres-how-to-get-them.html) (search summary)

### Inferences
- Indian searchers compare on price and on India-only plans; pages for widely used tools (ChatGPT, Gemini, Perplexity) that show INR prices and India-specific offers (with "checked <date>") would be more useful and more snippet-worthy for 18% of the audience than USD-only copy. Showing both USD and INR (where the vendor publishes INR) is low-risk; inventing conversions is not.
- Mobile-first titles get truncated earlier; put the hook (free/price/verdict) in the first ~50 characters.
- Separate Hindi pages are not supported by any evidence found here and would need real translation, not transliteration.

### Gaps
- No study found on CTR uplift from local-currency prices in titles/snippets.
- No India-specific CTR-by-position or AI Overview prevalence data found.
- No data on Hinglish query share for AI-tool searches.
