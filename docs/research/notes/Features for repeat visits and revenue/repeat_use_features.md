# Repeat-use features for AI-tool directories and "decision" websites (and how to build them on a static Astro + Firebase Spark + GitHub Actions site)

Research date: 2026-12-10. Sources are 2024-2026 unless flagged "OLDER". Where a number came only from a search-engine summary (page not opened), it is marked "(search summary)". Vendor-produced benchmarks are marked as such.

## 1. Which repeat-use feature types have evidence behind them (and how strongly do they drive return visits and sign-ups)?

### Takeaway
The best evidence supports **event-triggered alerts about things the user already chose**. Examples are price drops, back in stock, and saved items that changed. These emails get about 3x the clicks of regular newsletters and open at about 60%+. Real-world products built on this loop (camelcamelcamel, Keepa, PCPartPicker, PricingSaaS) have lasted a decade or more. Personalised digests come next, then progress-tracked workflows with streak or nudge mechanics. Reviews and "I use this" signals, leaderboards and arenas, deals feeds, prompt libraries, extensions and embeddable widgets have weaker evidence. Several also need a large user base or ongoing data operations that a 30-user site does not have yet. I found no published retention numbers specific to AI-tool directories.

### Cited Findings

**Triggered alerts vs. broadcast email (the core evidence for "watchlist + change alerts")**
- Klaviyo 2026 benchmarks (vendor data, 183,000+ Klaviyo customers, mostly ecommerce): campaign click rate averages 1.69% (top 10%: 3.38%). Automated flow click rate averages 5.58% (top 10%: 10.48%). Open rates are similar (31% campaigns vs 32.2% flows). Flows generate "nearly 41% of email revenue from 5.3% of sends", have flow revenue per recipient "nearly 18x" campaigns, and have "roughly 13x higher placed order rates" — [Klaviyo benchmarks](https://klaviyo.com/products/email-marketing/benchmarks)
- Klaviyo's 2025 edition reported campaign opens of 37.93% vs flows 48.57%, and clicks of 1.29% vs 4.67% (search summary) — [Klaviyo 2025 benchmarks article](https://klaviyo.com/uk/blog/email-marketing-benchmarks-open-click-and-conversion-rates)
- beehiiv 2024 platform data (15.68 billion newsletter emails): regular posts had 37.74% open and 4.59% CTR. Automated emails had 35.12% open and **13.48% CTR**, nearly 3x — [beehiiv 2025 State of Email Newsletters](https://www.beehiiv.com/blog/2025-state-of-email-newsletters-by-beehiiv)
- Back-in-stock alerts (Notify Me! app; 12.5M emails, Jul 2025–Jun 2026): **63% open rate, 10.2% click rate**, "roughly three to four times a typical marketing email". Purchase rate among alerted shoppers falls with price: 11.9–12.4% under $50, 6.5% at $500+ — [Notify Me! report](https://notify-me.io/reports/what-moves-back-in-stock-conversion-price-channels-basket)
- A single merchant case study reported a 73% open rate on Klaviyo's price-drop trigger. This is an anecdote, not a benchmark (search summary) — [Klaviyo Premier case study](https://www.klaviyo.com/customers/case-studies/premier-price-drop-trigger)
- Open rates are inflated by Apple Mail Privacy Protection. Klaviyo calls opens "directional" and says clicks are more reliable — [Klaviyo benchmarks](https://klaviyo.com/products/email-marketing/benchmarks)

**Price and plan change tracking (SaaS / AI)**
- PricingSaaS is a business built purely on change tracking. It monitors the pricing pages of 4,000+ SaaS and AI companies and updates daily. It publishes a weekly "Week in review" written "from every verified pricing-page change we tracked" and keeps per-company, per-week diff pages (e.g. `/companies/clarify/diffs/2026W37`) — [PricingSaaS about](https://pricingsaas.com/about); [PricingSaaS week in review](https://pricingsaas.com/news/week); [example diff page](https://pricingsaas.com/companies/clarify/diffs/2026W37)
- In 2024 the PricingSaaS 500 index logged 339 pricing/packaging changes: 126 price updates and 213 packaging updates. 29 companies changed price more than once. Examples: Docker Pro +80% and Team +67%; Zapier cut its entry price 61% by replacing Starter with Professional; Loom moved AI from an add-on to an AI tier with a price increase (article dated 2025-02-19; 2024 data) — [Growth Unhinged / PricingSaaS](https://www.growthunhinged.com/p/saas-pricing-changes-2025)
- Vertice (vendor index) measured SaaS price inflation at 11.4% YoY in Jan 2025, peaking at 14% in May 2025, and 12.3% in Sept 2025. It reports 16.4% in June 2026, "more than four times US consumer inflation" (search summary) — [Vertice SaaS inflation](https://www.vertice.one/insights/saas-inflation-rate); [Vertice inside-saas](https://www.vertice.one/inside-saas/saas-inflation)
- SaaStr reports a 2025 "price surge". Zoom applied automatic 5–25% increases (user reports), Atlassian changed cloud pricing on 2025-10-15, and Zendesk customers reported 15% increases (search summary) — [SaaStr](https://www.saastr.com/the-great-price-surge-of-2025/)

**Personal "stack" / subscription-spend managers**
- Rocket Money (formerly Truebill) says it has cancelled 5M+ subscriptions for members and saved them "$1 billion+". An onboarding page says $2.5B, with a footnote that this is a gross, internally calculated figure, not independently verified — [Rocket Money "Does it work"](https://www.rocketmoney.com/learn/personal-finance/does-rocket-money-work); [Rocket Money onboarding](https://onboarding.rocketmoney.com/)
- Consumer AI payment is rising, so there is more spend worth tracking. Menlo's 2025 survey (5,031 US adults, Apr 2025) found only about 3% paid for AI — [Semafor on Menlo 2025](https://www.semafor.com/article/06/27/2025/only-3-of-ai-users-pay-for-tools-leaving-huge-untapped-revenue-for-companies-report). Menlo's 2026 report says consumer AI spend tripled from $12B to $40B, under a heading "More Than Half of Users Now Pay for AI" — [Menlo 2026 State of Consumer AI](https://www.menlovc.com/perspective/2026-the-state-of-consumer-ai/). The two figures are hard to reconcile and probably use different definitions of "payer".

**Reviews, ratings, "I use this"**
- G2 2025 Buyer Behavior Report (survey of 1,169 B2B decision-makers, Apr 2025): 29% of buyers start research with AI search more than with Google, and nearly 3 in 4 companies apply stricter evaluation to AI software — [G2 press release](https://company.g2.com/news/buyer-behavior-in-2025); [report page](https://learn.g2.com/2025-g2-buyer-behavior-report)
- G2's March 2026 survey says 51% now start with an AI chatbot more than with Google. G2 claims 22.4% AI-citation share across ChatGPT, Perplexity and Google AI Overviews, and says models "elevate the value of recent reviews" (vendor claims; search summary) — [G2 "Answer economy"](https://company.g2.com/news/g2-research-the-answer-economy)
- Letterboxd shows how ratings, diaries and lists compound. Members reached 17M at end of 2024 and grew by about 10M between Jan 2025 and Jan 2026. 2025 activity: 672.5M ratings (+36% YoY), 143.6M reviews (+49%), 12.9M lists created (+88%) (search summary) — [Wikipedia: Letterboxd](https://en.wikipedia.org/wiki/Letterboxd); [Yahoo on 17M members](https://au.lifestyle.yahoo.com/letterboxd-indie-cinema-secret-weapon-171115178.html). A reported New York Times acquisition at $330M was not confirmed in the sources found — [IBTimes](https://www.ibtimes.co.uk/new-york-times-acquires-letterboxd-330-million-1837557)

**Progress tracking / streaks (relevant to pipelines)**
- Duolingo says learners using its home-screen streak widget "had far better retention", even after controlling for already-committed users. No percentage is given. Half of widget users have a streak of 6+ months, which is descriptive, not causal (search summary) — [Duolingo widget post](https://blog.duolingo.com/widget-feature)
- Duolingo streak experiments: one raised the share of new daily learners on a streak (reported +19%). A streak-animation test raised day-7 retention of new learners by +1.7% (search summary; not opened) — [Duolingo "improving the streak"](https://blog.duolingo.com/improving-the-streak); [Duolingo engineering on streaks](https://making.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals)

**Leaderboards / benchmarks / arenas (AI-native)**
- LMArena raised a $150M Series A at a $1.7B valuation (Jan 2026). It cited 5M+ monthly users in 150 countries and 60M+ conversations a month — [TechCrunch](https://techcrunch.com/2026/01/06/lmarena-lands-1-7b-valuation-four-months-after-launching-its-product). Sacra estimates 10M monthly visitors by June 2026 and 82M total votes (third-party estimate) — [Sacra](https://sacra.com/c/lmarena). Semrush estimated lmarena.ai visits at 20.89M (Aug 2025), 34.6M (Sep) and 27.21M (Oct). That is "visits", not "users", so it does not contradict the company figure — [Semrush](https://cw.semrush.com/website/lmarena.ai/overview)
- Artificial Analysis publishes independent benchmarks of models *and API providers*: intelligence indices, price, latency and throughput, plus arenas for image, video and speech. Its Intelligence Index v4.1 combines 9 evaluations — [Artificial Analysis](https://artificialanalysis.ai/); [methodology](https://artificialanalysis.ai/methodology). It offers an embeddable leaderboard, and Hugging Face hosted it in 2024 (OLDER: May 2024, >100 endpoints) — [AA embed](https://artificialanalysis.ai/embed/llm-performance-leaderboard); [Hugging Face blog](https://huggingface.co/blog/leaderboard-artificial-analysis)
- OpenRouter rankings use first-party usage data (tokens processed), not opinion. They have a weekly view ranked by % change vs the prior 7 days, "new" flags, and category views (programming, roleplay, translation, finance). This is a reason to check back weekly — [OpenRouter rankings (week)](https://openrouter.ai/rankings?view=week); [programming category](https://openrouter.ai/rankings/programming)
- No public traffic number was found for Artificial Analysis.

**Newsletters at AI directories**
- There's An AI For That (TAAFT): 2.5M+ newsletter subscribers (ESP-verified per the article), 100,000+ new subscribers a month, 3.5M website active users and 45,000+ tools listed. The newsletter acts as a "reminder" that brings people back. Readers like its daily AI prompts. Signup is offered at website sign-up. Inactive subscribers are removed after a few months. No open or click rates were disclosed (Jan 2026 interview) — [Paved interview with TAAFT](https://www.paved.com/blog/worlds-biggest-ai-newsletter/)
- Futurepedia: 275,000+ readers, sending twice weekly (Tue/Fri) — [Futurepedia subscribe](https://www.futurepedia.io/subscribe)

**Browser extensions and deals**
- Honey (coupons/deals extension) had about 20M Chrome users before a late-2024 affiliate-hijacking exposé. That fell to about 15M by May 2025 and about 12M by 2025-12-31, while it still advertised "17M+ members". Trust failures in deals and affiliate products cost users at scale — [9to5Google May 2025](https://9to5google.com/2025/05/23/honey-15-million-chrome-users-six-months/); [9to5Google Jul 2025](https://9to5google.com/2025/07/07/honey-just-lost-a-million-more-chrome-users/); [CB Insights](https://www.cbinsights.com/investor/honey)
- Keepa (Amazon price tracker) had "at least two million users across browsers" in 2021 (OLDER). A security researcher also found it sending users' browsing data to its servers, a privacy risk of the extension model — [Palant 2021](https://palant.de/2021/08/02/data-exfiltration-in-keepa-price-tracker/)

**Retention benchmarks for context (OLDER)**
- Lenny Rachitsky's practitioner panel puts 6-month user retention for consumer subscription/SaaS at about 40% = good and about 70% = great (2020 post, OLDER) — [Lenny's Newsletter: What is good retention](https://www.lennysnewsletter.com/p/what-is-good-retention-issue-29)

### Inferences
Ranking for aitoolverse.ai, judged on return visits, sign-ups and feasibility. This is my synthesis, not a measured result.
1. **Watchlist with change alerts for saved tools** (shutdown or rename or moved address, pricing or free-tier change, big launch). This has the strongest evidence: triggered emails get about 3x the clicks of broadcasts (Klaviyo, beehiiv) and alert-type emails open at about 60%+ (Notify Me). It is also the clearest **sign-up reason**: "sign in to get told when something you rely on changes", the PCPartPicker and camelcamelcamel pattern. The site already has half the data pipeline, since the weekly health check detects shutdowns, redirects and title/description changes.
2. **Public price and free-tier change log** (per-tool "changes" history plus a sitewide "what changed this week" page). PricingSaaS shows people return weekly for this, and SaaS/AI prices change often (339 changes among 500 companies in 2024; double-digit SaaS inflation). It feeds #1 and the weekly issue, and creates indexable pages. It needs a new data source: today the pricing field is only an enum.
3. **Personalised weekly digest** built from saved tools, assessment interests and capability follows. Segmentation lifts clicks (Mailchimp, OLDER), and TAAFT's experience says the newsletter is the main return trigger. This could replace or extend the existing weekly issue.
4. **Progress-tracked pipelines with nudges** ("you're on step 3 of 6", next-step emails, completion badges). Duolingo's evidence supports streaks and visible progress. The feature already exists and only needs re-entry triggers. Expect moderate impact, because a pipeline is usually finished once.
5. **Personal AI stack and spend view** (what I pay for, overlaps, cheaper or free alternatives). Rocket Money proves demand in general consumer finance, and AI payment is rising. But real price numbers are needed (see #2), and users must enter their own plan and price. It is a strong *sign-up* reason once the price data exists.
6. **"I use this" counts and short ratings.** Letterboxd and G2 show reviews compound into content and AI-search visibility. At about 30 users, though, there is a cold-start problem. A binary "I use this / I stopped using this" signal has lower friction and less moderation than written reviews.
7. **Usage-based or own-data leaderboards** (most-saved, most-"used", rising this week). The OpenRouter weekly-change pattern is feasible from the site's own Firestore aggregates. Original model benchmarks or arenas (LMArena, AA) need eval infrastructure or huge vote volumes, so they are not feasible to replicate.
8. **Deals and discounts feed.** The evidence here is mostly negative: Honey lost users after the trust scandal. It is a manual curation burden and goes stale quickly. It is useful as one section of the digest rather than as a stand-alone feature.
9. **Prompt library tied to tools.** The only evidence is qualitative (TAAFT readers like daily prompts). The taxonomy already has sample prompts per capability, so it is cheap content but a weak return driver alone.
10. **Browser extension.** Strong in shopping (Keepa, Camelizer, Honey), but it needs a separate codebase and store reviews. The use case for AI-tool decisions is weaker, and it carries privacy risk.
11. **Embeddable comparison widgets.** These are an acquisition tactic, not retention. Google's link-spam policy (Q5) limits their SEO value.

### Gaps
- No published retention or repeat-visit numbers for any AI-tool directory (TAAFT, Futurepedia, Toolify, Product Hunt) were found. TAAFT calls retention "strong" without figures.
- No independent benchmark for **price-drop alert** open/click rates, only one vendor case study (73% open). The Bluecore claim that triggered price-cut and back-in-stock emails drove "first purchases from 25% of recipients" appeared only in a search snippet and was not verified.
- No data on retention lift from watchlists or "follow" features specifically (only proxies from triggered email).
- No data on how many people pay for *multiple* AI subscriptions or on overlap rates (the subscription-spend manager premise).
- No public traffic figure for Artificial Analysis.
- No outcome data for prompt libraries or embeddable comparison widgets.

## 2. Examples outside AI that prove the pattern: what exactly makes them sticky?

### Takeaway
The durable examples share one loop: **the user records an intent** (a watched product, a build list, a film diary, a saved search). **The service watches the world for them** and contacts them only when something relevant changes. **A public artifact** (price history page, build page, list, review) makes the same data useful to strangers arriving from search. Sign-up friction is minimal: camelcamelcamel needs only an email, and PCPartPicker lets you browse freely but requires an account to save.

### Cited Findings
- **camelcamelcamel**: "The primary feature of our site is the sending of email alerts when prices change". The user sets a threshold, and only an email address is needed. Every product page shows price-history graphs with high/low/average. The Camelizer extension lets users set alerts from the Amazon page itself. It covers about 10 Amazon country sites and has run for over a decade (Boing Boing covered it in 2011, OLDER) — [camelcamelcamel features](https://camelcamelcamel.com/features); [Techlicious](https://www.techlicious.com/guide/best-amazon-price-history-tracker/); [Boing Boing 2011](https://boingboing.net/2011/03/25/camelcamelcamel.html?noamp=mobile)
- **PCPartPicker**: browsing needs no account, but saving builds does. With an account you get multiple saved builds, per-part price alerts, "parametric" alerts on a whole filtered category, marking parts as purchased, and cross-device access. It also has a compatibility checker (sockets, memory type, clearances, PSU wattage), public completed builds with photos and notes, and price-trend charts (search summary of guides) — [itechguides guide](https://www.itechguides.com/how-to-use-pcpartpicker-to-build-a-pc-a-step-by-step-guide); [PCPartPicker about](https://no.pcpartpicker.com/about); [Wikipedia: PCPartPicker](https://en.wikipedia.org/wiki/PCPartPicker)
- **Keepa**: price-history charts and alerts delivered through an extension, with 2M+ users across browsers in 2021 (OLDER) — [Palant 2021](https://palant.de/2021/08/02/data-exfiltration-in-keepa-price-tracker/)
- **Honey**: the stickiness came from automation at checkout (passive, zero-effort savings). The user losses after the 2024 affiliate exposé show that trust is the moat for deals products — [9to5Google](https://9to5google.com/2025/07/07/honey-just-lost-a-million-more-chrome-users/); [CB Insights](https://www.cbinsights.com/investor/honey)
- **Rocket Money**: one-time linking of accounts, then it surfaces recurring charges and offers to cancel them. Retention comes from ongoing monitoring of new charges. Its headline numbers are self-reported — [Rocket Money](https://www.rocketmoney.com/learn/personal-finance/does-rocket-money-work)
- **Letterboxd**: diary (log what you watched), ratings, reviews, watchlist and public lists, plus following other members. Lists grew +88% in 2025, the fastest-growing activity type (search summary) — [Wikipedia: Letterboxd](https://en.wikipedia.org/wiki/Letterboxd); [IBTimes](https://www.ibtimes.co.uk/new-york-times-acquires-letterboxd-330-million-1837557)
- **PricingSaaS** (closest analogue to an AI-tool change tracker): daily monitoring of 4,000+ pricing pages, verified diffs, a weekly digest, and per-company diff pages — [PricingSaaS](https://pricingsaas.com/about); [diff page](https://pricingsaas.com/companies/clarify/diffs/2026W37)
- **OpenRouter rankings**: a weekly %-change view and "new" model flags create a reason to check weekly. The data comes from actual usage — [OpenRouter rankings](https://openrouter.ai/rankings?view=week)
- **Artificial Analysis**: independent and repeatable measurements (price, speed, intelligence index) of fast-changing products, re-run as new models ship, with an embeddable leaderboard — [Artificial Analysis methodology](https://artificialanalysis.ai/methodology); [AA embed](https://artificialanalysis.ai/embed/llm-performance-leaderboard)
- Wappalyzer, BuiltWith and NerdWallet: no usable 2024–2026 evidence on their stickiness was found in this research (see Gaps).

### Inferences
- What makes them sticky, in order:
  - **(a) Time-varying data the user can't easily watch themselves:** prices, availability, rankings.
  - **(b) A saved object the user invested effort in:** a build, list or diary.
  - **(c) Push notification only on meaningful change:** threshold alerts, not schedules.
  - **(d) Public pages for every object**, so the same data acquires new users.
  
  aitoolverse.ai has (b): saved tools, the assessment toolkit and pipeline progress. It has partial (a): health-check shutdown and title changes. It lacks (c) and most of (d) for time-varying data.
- The AI-tool space changes faster than Amazon prices on some dimensions (plan restructures, credit systems, free-tier cuts, shutdowns). That makes the "watch it for me" promise more credible than for most software categories.
- Compatibility checking (PCPartPicker) maps to "does this pipeline's chain of tools still work / is every step still free / is any step shut down". That is a checker that can be computed from data the site already has.

### Gaps
- No 2024–2026 data on Wappalyzer/BuiltWith extension user counts or retention, NerdWallet tool usage, or Goodreads activity.
- No published retention curves for camelcamelcamel, PCPartPicker or Letterboxd. The stickiness explanations above are inferred from features plus growth/activity numbers.

## 3. Email digests and alerts: typical open/click rates (personalised alerts vs generic newsletters) and which free or cheap email services fit a tiny site in 2026

### Takeaway
Generic newsletters average about 31–41% opens and about 1.7–4.6% clicks (platform-dependent). Automated and triggered emails earn about 5.6–13.5% clicks, and stock/price alerts open at about 63%+. Segmentation lifts clicks by more than half (OLDER Mailchimp data). For a site with about 30 users (and fewer than a few hundred for a long time), **Gmail SMTP (already in use, about 500/day) or Resend's free tier (3,000/month, 100/day)** sent from GitHub Actions is enough and costs nothing. Brevo (300/day free) and Buttondown (free to 100 subscribers) are alternatives. Cloudflare's new Email Service needs Workers Paid to email arbitrary recipients.

### Cited Findings

**Rates**
- Klaviyo 2026: campaigns open 31% and click 1.69%. Flows open 32.2% and click 5.58% (top 10% flows: 10.48%) — [Klaviyo](https://klaviyo.com/products/email-marketing/benchmarks)
- beehiiv 2024: regular posts open 37.74% with 4.59% CTR. Automations open 35.12% with 13.48% CTR. The overall open rate was 37.67% (38.7% in 2023). beehiiv says "alternative newsletter platforms" average 19–23% opens. Other findings: weekly sending rose to 65.62% of publishers and daily to 15.82%; Tuesday is the best open day (38.25%); subject lines of 20 characters or fewer averaged 37.6% opens vs 28.68% for 80 or more — [beehiiv 2025 report](https://www.beehiiv.com/blog/2025-state-of-email-newsletters-by-beehiiv)
- beehiiv 2026 report: 2025 opens "41%+". A search summary gave 41.24% vs 37.98% for 2024, which conflicts with the 37.67% figure in the 2025 report. The two reports probably measure differently — [beehiiv State of Newsletters 2026](https://www.beehiiv.com/blog/the-state-of-newsletters-2026)
- Omnisend 2025 dataset: 30.22% average open rate across industries (search summary) — [Omnisend benchmarks](https://www.omnisend.com/blog/email-marketing-benchmarks/)
- Back-in-stock alerts: 63% open and 10.2% click (12.5M emails, 2025–26) — [Notify Me!](https://notify-me.io/reports/what-moves-back-in-stock-conversion-price-channels-basket)
- Job alerts (saved-search alerts, a close analogue to "tools matching my interests"): one vendor claims 57.8% opens vs an "industry average" of 20–35% (vendor self-report) — [Refer.io results](https://brand.refer.io/results). One job-board guide removes subscribers who haven't opened in 4 weeks (search summary) — [Cavuno](https://cavuno.com/blog/email-marketing-for-job-boards)
- Segmentation (OLDER, 2017; about 11,000 campaigns from about 2,000 Mailchimp customers): opens +14.31%, clicks +100.95% overall, interest-group segments +74.53% clicks, and unsubscribes −9.37% vs non-segmented. Mailchimp's own page versions differ (one says +55% clicks) — [Mailchimp segmentation study](https://mailchimp.com/resources/effects-of-list-segmentation-on-email-marketing-stats/)
- TAAFT prunes subscribers who don't open for a few months. List hygiene is standard practice at the largest AI directory newsletter — [Paved](https://www.paved.com/blog/worlds-biggest-ai-newsletter/)

**Free and cheap senders (2026)**
- **Resend** free: 3,000 emails/month with a 100/day cap (resets at midnight UTC). Pro is $20/month for 50,000. Sources disagree on 1 vs 3 custom domains on free, and on Scale pricing. Pay-as-you-go overage was reportedly introduced Dec 2025 — [Resend pricing](https://resend.com/pricing); [Activepieces summary 2026](https://www.activepieces.com/blog/resend-pricing-2026-free-tier-plans-and-limits); [Email Software Insights](https://www.emailsoftwareinsights.com/reviews/resend/pricing/)
- **Brevo** free: 300 emails/day, up to 100,000 contacts, a "Sent with Brevo" badge on emails, and no scheduling past the daily cap — [Brevo help: free plan limits](https://help.brevo.com/hc/en-us/articles/208580669)
- **Buttondown** free: first 100 subscribers, roughly one email a day, custom sending domain included. Automations are a $29/month add-on, and tagging/segmentation is a $9/month add-on — [Buttondown pricing](https://buttondown.com/pricing)
- **Gmail SMTP** (personal account): third-party guides cite 500 messages (or recipients) per rolling 24 h; Google Workspace allows 2,000. An app password requires 2-Step Verification, and changing the account password revokes app passwords. Exceeding the cap suspends sending for up to 24 h (`550-5.4.5`) — [Nylas Gmail SMTP guide](https://developer.nylas.com/docs/cookbook/email/gmail-smtp-settings/); [Google Workspace sending limits](https://knowledge.workspace.google.com/admin/gmail/gmail-sending-limits-in-google-workspace)
- **SendGrid** reportedly ended its free tier (secondary source) — [DEV Community](https://dev.to/thiago_alvarez_a7561753aa/resend-vs-sendgrid-2026-sendgrid-killed-its-free-tier-now-what-2gh4)
- **Cloudflare Email Service** (public beta): sending to arbitrary recipients requires Workers Paid. Sending to *verified* addresses in your own account is free. A third-party guide claims it opened to Workers Free on 2026-11-24, but only for verified destinations — [Cloudflare Email Service pricing](https://developers.cloudflare.com/email-service/platform/pricing/); [Cloudflare blog](https://blog.cloudflare.com/email-for-agents); [Apidog guide](https://apidog.com/blog/cloudflare-email-service-api/)

### Inferences
- For "your saved tools changed" alerts, expect click rates several times those of the current weekly issue, if alerts fire only on real changes. Sending a weekly "nothing changed" email would erase the advantage.
- Volume check: 30 users × 1 alert/week, or even 1,000 users × 1 digest/week (about 143/day), fits inside Gmail's about 500/day and Resend's 100/day if spread across days. Resend's 100/day cap is the tighter constraint for a single weekly blast above 100 recipients, so batching over several days or Brevo's 300/day would be needed. Gmail SMTP is already wired up for the owner's alerts, but sending bulk email to users from a personal Gmail risks the owner's main account. A separate sending identity or domain (Resend/Brevo with SPF/DKIM on aitoolverse.ai) is safer.
- Sending happens from GitHub Actions, not the browser, so **no CSP change** is needed for email.

### Gaps
- No 2024–2026 independent (non-vendor) study comparing personalised digests against generic newsletters for content sites. The best segmentation data is Mailchimp 2017.
- Google's current consumer-Gmail sending limits page was not retrieved. The 500/day figure is from third-party guides, and whether it counts messages or recipients is disputed.
- Gmail/Yahoo bulk-sender rules (authentication, one-click unsubscribe thresholds) were not researched here and should be checked before sending to users.

## 4. How feasible is each feature on a static Astro site + Firebase Spark + GitHub Actions (what runs where, cost, privacy, moderation)?

### Takeaway
Almost everything on the list can run as **"GitHub Actions does the server work on a schedule, Firestore stores per-user state, the static build publishes aggregates"**, with no Cloud Functions and no billing. Spark quotas (50K reads/day, 20K writes/day, 1 GiB) far exceed what a site with tens to low thousands of users needs. The main costs are data work, not infrastructure. Price/free-tier tracking needs a new scraper plus review step. Reviews need moderation. Anything real-time (instant alerts, live counters) is limited by the lack of server triggers.

### Cited Findings
- Firebase Spark (no-cost) limits: Firestore 1 GiB stored, 50K document reads/day, 20K writes/day, 20K deletes/day, 10 GiB egress/month. Auth 50K MAU. Cloud Functions are "Not applicable" on Spark — [Firebase pricing](https://firebase.google.com/pricing)
- GitHub Actions `schedule`: minimum interval 5 minutes. Runs "can be delayed during periods of high loads", and some queued jobs may be dropped. "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days" — [GitHub Docs: events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows)
- PricingSaaS's model (daily monitoring, *verified* diffs, weekly write-up) shows change-tracking requires a verification step. Raw page diffs are noisy — [PricingSaaS week in review](https://pricingsaas.com/news/week)
- Extension privacy risk: Keepa's extension was found sending browsing data to its servers — [Palant 2021](https://palant.de/2021/08/02/data-exfiltration-in-keepa-price-tracker/). Trust collapse at Honey — [9to5Google](https://9to5google.com/2025/07/07/honey-just-lost-a-million-more-chrome-users/)
- Cloudflare Email Service to arbitrary recipients needs Workers Paid (a billing plan) — [Cloudflare pricing](https://developers.cloudflare.com/email-service/platform/pricing/)

### Inferences
Feature-by-feature feasibility for this site (no figures beyond those above were measured):

- **Watchlist and change alerts. HIGH feasibility, low cost.**
  - *What runs where:* saved tools already live in the user's Firestore doc. A scheduled GitHub Action (e.g. after the Monday health workflow) uses the Firebase Admin SDK with a service-account secret to read user docs. It diffs this week's tool data (health results, `removed-tools.json`, any pricing changes, git history of `src/data/tools/*.json`) against each user's saved list. It then emails only users with changes, through Gmail SMTP, Resend or Brevo.
  - *Quota:* 30 users means about 30 reads per run, and even 10,000 users stays under the 50K/day read quota.
  - *Privacy:* needs explicit opt-in (a toggle in the dashboard written to the user doc) and an unsubscribe path. The path can be a static `/alerts/` settings page for signed-in users plus a token link that the next Action run honours. Because there is no server, unsubscribe takes effect at the next run, not instantly.
  - *Moderation:* none.
  - *Possible nice touch:* the alert triggers can come straight from `scripts/health-apply.mjs` output, which already records updates, removals, replacements and redirects.
- **Public price and free-tier change log. MEDIUM feasibility.**
  - The schema needs new fields, kept in sync in `scripts/lib/catalog.mjs` (zod) and `src/lib/types.ts`: e.g. `pricingDetail` (cheapest paid price, free-tier summary, `checkedAt`, `pricingUrl`) plus a history file per tool.
  - A weekly Action fetches pricing pages for the 1,012 tools (comparable to the existing health crawl). It extracts plan names, prices and free-tier limits (an LLM step, or the scheduled Claude agent pattern already used for discovery and health). It writes a reviewable PR, consistent with the repo's "automated output lands as PRs" rule.
  - Burden: JS-rendered pricing pages, bot blocking (the site already has about 128 "blocked/unreadable" tools), and currency/region variance.
  - Pages are static and indexable.
- **Personalised weekly digest. HIGH feasibility.** The same Action builds per-user emails from saved tools, assessment goals/interests (already in Firestore) and that week's catalog changes, new tools in followed capabilities and trending. Cost is zero within send caps.
- **Pipeline progress nudges. HIGH feasibility.** Progress is already stored. The Action finds users with unfinished pipelines idle for N days and sends "next step" emails. On-site, it can show a resume banner on the dashboard. A "pipeline still works" checker can be computed at build time from health data (a step tool removed or changed to paid).
- **Personal stack and spend manager. MEDIUM.** The user-entered plan and price per saved tool can be stored in their own doc (per-user doc rules already exist). Overlap detection can run client-side from capabilities, e.g. "3 of your tools share capability X; the cheapest/free one is Y". Real savings figures depend on the price-tracker data (above). Privacy is fine because the data stays in the user's own doc.
- **"I use this" and ratings. MEDIUM-LOW at current scale.**
  - *Writes:* create-only, rate-limited docs in Firestore, following the same pattern as suggestions in `firestore.rules`.
  - *Aggregation:* a nightly or weekly Action counts them and writes static JSON or a build input, because there are no Functions for live counters and client-written counters are abusable.
  - *Moderation:* binary signals need none. Text reviews need a review queue (the owner or an agent), which is a real ongoing burden.
  - *Cold start:* with about 30 users, counts will look empty for months.
- **Own-data leaderboards (most saved / rising). HIGH** once aggregation exists, built from the same nightly Action as above. **Original model benchmarks/arena: NOT feasible** (needs eval compute or millions of votes). Embedding Artificial Analysis would mean deliberately adding an external origin to the CSP.
- **Deals feed. MEDIUM-LOW.** It is pure manual curation with expiry dates (zod schema + validation), and the affiliate/trust risk is real (Honey). It could be generated partly by the pricing scraper (e.g. "student discount" or "free for students" strings) but needs review.
- **Prompt library per tool. HIGH feasibility** as static content. The taxonomy already has sample prompts per capability. Low maintenance, weak return driver.
- **Browser extension. LOW.** A separate codebase, store review and privacy obligations, for little gain at this scale.
- **Embeddable comparison widget. MEDIUM.** A static `/embed/compare/a-vs-b/` page served in an iframe needs its own CSP `frame-ancestors` handling, and it is an acquisition tactic, not retention.
- **Risk to watch:** if the repo ever goes 60 days without commits, scheduled workflows in a public repo stop. The site's regular automated PRs should prevent this, but alerts should fail loudly, as the live-site check already does.

### Gaps
- I did not verify current GitHub Actions minute quotas for private repos (if the repo is private, a 1,012-page pricing crawl plus a site build weekly may matter).
- I did not verify whether Firebase Admin SDK reads from outside Google Cloud count identically against Spark quotas. They should, as they are ordinary Firestore API calls, but this was not confirmed.
- No data on what share of AI-tool pricing pages are machine-readable vs JS-rendered or bot-blocked. The site's own experience (about 128 blocked tools) is the best internal proxy.

## 5. Which of these features also produce indexable, search-friendly pages (helping acquisition as well as retention)?

### Takeaway
The private parts (watchlists, alerts, digests, spend dashboards) are not indexable. The **public by-products** of the same data are: per-tool price/plan change history, a "what changed this week" log, a shutdown/"graveyard" page, own-data leaderboards, public user stacks/lists, pipeline-completion pages and prompt pages. The models are camelcamelcamel product pages, PricingSaaS diff pages, PCPartPicker builds and Letterboxd lists. Each must carry original, changing data to avoid Google's "scaled content abuse" policy. Embeddable widgets bring little SEO value under Google's link-spam rules.

### Cited Findings
- camelcamelcamel product pages carry unique price-history graphs (high/low/average) for each product — [camelcamelcamel features](https://camelcamelcamel.com/features)
- PricingSaaS publishes per-company, per-week diff pages and weekly reviews — [example diff page](https://pricingsaas.com/companies/clarify/diffs/2026W37); [week in review](https://pricingsaas.com/news/week)
- OpenRouter has crawlable per-category ranking pages (programming, translation, finance, roleplay) — [OpenRouter programming](https://openrouter.ai/rankings/programming); [finance](https://openrouter.ai/rankings/finance)
- LMArena (leaderboard and arena) drew an estimated 20–35M visits/month in Aug–Oct 2025 (Semrush estimates). Ahrefs estimated about 1.3M monthly *search* visits in Nov 2025, so most traffic is not from search — [Semrush](https://cw.semrush.com/website/lmarena.ai/overview); [Ahrefs Top](https://ahrefstop.com/websites/lmarena.ai)
- Programmatic "X alternatives" and "X vs Y" pages are a standard SaaS acquisition play. Agency case studies claim +220% to +398% organic growth, but they are vendor claims with no breakdown by page type — [TripleDart](https://www.tripledart.com/blog/programmatic-seo-for-saas); [Susodigital](https://susodigital.com/work/saas-programmatic-seo-case-study/); [Averi](https://www.averi.ai/blog/programmatic-seo-for-b2b-saas-startups-the-complete-2026-playbook)
- Google spam policies list as link spam "Keyword-rich, hidden, or low-quality links embedded in widgets that are distributed across various sites" and "Widely distributed links in the footers or templates of various sites". "Scaled content abuse" means "large amounts of unoriginal content that provides little to no value to users", however it is made — [Google Search Central spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- Widget and badge link building works only when the widget ties to the sponsor's subject, and fails when the embed code is hard to find (opinion/tactical guides) — [RightBlogger](https://rightblogger.com/blog/embeddable-tools-backlinks); [Search Engine Watch via search](https://searchenginewatch.com/?p=30977)
- AI search is becoming the discovery start point: 29% (2025) → 51% (2026) of B2B buyers start with AI chatbots more than Google. G2 says recency and volume of reviews matter for LLM citations (vendor survey/claims) — [G2 2025](https://company.g2.com/news/buyer-behavior-in-2025); [G2 2026](https://company.g2.com/news/g2-research-the-answer-economy)

### Inferences
- Features that are both retention and acquisition, best first:
  1. **Per-tool "pricing & changes" section plus a `/changes/` weekly log.** Unique, dated, regularly updated facts, which are exactly the kind of content AI answer engines and Google reward over static blurbs. It also adds "last checked" freshness signals to existing tool pages.
  2. **Shutdown/"graveyard" and "replacements" page** from `removed-tools.json` ("X shut down, here are the alternatives"). It captures searches like "is X shut down" / "X alternative".
  3. **Own-data leaderboards per capability** ("most saved video tools this month").
  4. **Public, opt-in user stacks** ("my AI stack for content marketing"), Letterboxd/PCPartPicker-style, which only works once there are users.
  5. **Prompt pages per capability or tool**, which are cheap but risk thin-content status unless the content is substantive.
- Private features (watchlist, alerts, digest, spend view, pipeline progress) contribute no indexable pages, but they are the main *sign-up* reasons. Pair each with a public page that shows a sample of the value, with a "watch this tool" call to action on the change-history section.
- Embeddable widgets should be judged as brand/referral traffic only. Use plain, non-keyword "via aitoolverse.ai" attribution and expect little ranking benefit.
- With `trailingSlash: 'always'` and the existing site-diff guard, new page families (e.g. `/changes/2026-w50/`, `/tools/<slug>/changes/`) fit the static generation model. The guard will flag them as additions, not failures.

### Gaps
- No primary, verified traffic data split by page type (alternatives vs comparison vs change-log pages) for any directory. The widely repeated "Zapier 50,000 integration pages / 5.8M monthly organic visits" figure could not be traced to a primary source.
- No evidence measured on whether AI answer engines (ChatGPT, Perplexity, AI Overviews) cite change-log or price-history pages more than static tool profiles. The G2 claims about recency are vendor statements.
