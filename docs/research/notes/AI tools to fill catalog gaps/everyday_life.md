# AI tools for everyday personal and home life not yet in the AIToolVerse catalog (December 2026)

Method note: every candidate below was checked against `/workspaces/AiToolVerse/src/data/tools/*.json` on 2026-12-06 by grepping both the official domain and the product name. None of the 25 candidates matched. Speechify and Otter matched and were dropped. Official URLs were checked with an HTTP request on the same day. Samsung Food, Mindtrip, Merlin (allaboutbirds.org) and iNaturalist/Seek returned HTTP 403 to automated requests, so those are marked "site blocked automated access" and were not bypassed; their details come from app-store listings and third-party reviews. Some citations below come from search-engine summaries of pages that were not opened in full. They are marked "(search summary)" and should be checked before publishing.

## Which AI tools are best regarded for each everyday-life area?

### Takeaway
The strongest additions, with the best evidence, are the accessibility apps (Be My Eyes, Seeing AI, Envision, Ava, Voiceitt) and the plant and nature ID apps (Pl@ntNet, PictureThis, Merlin, Seek). Both areas have zero catalog coverage today and independent or large-scale evidence behind the apps. Next come parenting (Huckleberry), cooking (Samsung Food, SideChef), sleep (Sleep Cycle), mental wellbeing (Headspace's Ebb), travel (Mindtrip), consumer legal help (Rocket Lawyer) and running (Runna). Pets, shopping and home DIY have very few credible AI products. For pets, only one weakly evidenced candidate (Sylvester.ai) is offered.

### Cited Findings

Format per candidate: Name | official URL | what it does and for whom | suggested capability ids (first = main) | pricing | skill level | everyday use case | evidence | cautions. Priority: P1 = add first, P2 = good addition, P3 = optional or weak evidence.

#### Accessibility (vision / hearing / speech): 0 tools in catalog today

1. **Be My Eyes** (P1) | https://www.bemyeyes.com/ | Connects blind and low-vision people with sighted volunteers and companies by live video, plus an AI image-description assistant ("Be My AI") — [Be My Eyes](https://www.bemyeyes.com/) | NEW: `accessibility` (fallback: `chat-assistant`) | free ("Free and unlimited calls") — [Be My Eyes](https://www.bemyeyes.com/) | beginner | reading labels, mail and screens, and describing surroundings.
   - Evidence: the live counters show 11,531,572 volunteers, 1,135,525 blind and low-vision users, 150+ countries and 180+ languages — [Be My Eyes](https://www.bemyeyes.com/). Be My AI runs on OpenAI GPT-4 with vision and was added in 2023 (search summary) — [Be My Eyes BME AI page](https://www.bemyeyes.com/bme-ai/?lang=da); [Yahoo Tech](https://tech.yahoo.com/ai/articles/ai-being-used-support-sighted-135003183.html).
   - Cautions: a reviewer notes it can misinterpret blurry or complex images. Images sent to Be My AI are processed but not stored long term (search summary) — [Vision Ireland review](https://vi.ie/?p=872505). The volunteer calls are "100% anonymous", and volunteers "only hear your voice and see what you share" — [Be My Eyes](https://www.bemyeyes.com/).

2. **Seeing AI** (P1) | https://www.seeingai.com/ | Microsoft's free app that "narrates the world around you": it reads text, describes photos and identifies products, for blind and low-vision people — [Seeing AI](https://www.seeingai.com/) | NEW: `accessibility` (fallback: `summarization`) | free — [Seeing AI](https://www.seeingai.com/) | beginner | reading documents and product labels aloud.
   - Evidence: made by Microsoft and described as "an ongoing research project", with App Store and Google Play links — [Seeing AI](https://www.seeingai.com/).
   - Cautions: needs an internet connection for most features because processing happens in the cloud. This comes from an aggregator comparison page updated February 2026, which is low authority — [AI wiki comparison](https://artificial-intelligence-wiki.com/ai-ethics-and-safety/ai-accessibility-tools/vision-accessibility-ai-comparison/).

3. **Envision** (P2) | https://www.letsenvision.com/ | The free Envision App uses the phone camera to "speak out written information", describe surroundings and objects, and say who is nearby. The Ally App is an "accessibility-first AI assistant", and paid smart glasses are also sold — [Envision](https://www.letsenvision.com/) | NEW: `accessibility` (fallback: `chat-assistant`) | freemium (app free; glasses paid) — [Envision](https://www.letsenvision.com/) | beginner | reading print and identifying objects or people.
   - Evidence: a hands-on reviewer called the app "an under-appreciated rival to Seeing AI" and found its Find Object feature better than Seeing AI's in one test. The same reviewer had a "very mixed experience" with the glasses — [Vision Ireland review](https://vi.ie/?p=872505).
   - Cautions: pricing conflicts. One comparison lists a $33.99/year subscription — [AI wiki comparison](https://artificial-intelligence-wiki.com/ai-ethics-and-safety/ai-accessibility-tools/vision-accessibility-ai-comparison/); the official site calls it "The free app" — [Envision](https://www.letsenvision.com/). The review is undated.

4. **Ava** (P1) | https://www.ava.me/ | Live AI captions of conversations, calls and meetings for Deaf and hard-of-hearing people, on phone, desktop and web — [Ava live captions](https://ava.me/live-captions); [TechCrunch](https://techcrunch.com/2020/12/10/ava-expands-its-ai-captioning-to-desktop-and-web-apps-and-raises-4-5m-to-scale) | NEW: `accessibility` (fallback: `transcription`) | freemium. The free plan has unlimited basic captions with sessions up to 40 minutes (search summary) — [Ava on Google Play](https://play.google.com/store/apps/details?id=me.ava.android) | beginner | following a group conversation, a doctor's appointment or a family dinner.
   - Evidence: raised $4.5M and expanded to desktop and web in 2020 — [TechCrunch](https://techcrunch.com/2020/12/10/ava-expands-its-ai-captioning-to-desktop-and-web-apps-and-raises-4-5m-to-scale). Per the vendor, professional captioners can review the AI captions live — [TrustRadius](https://www.trustradius.com/products/ava/reviews). It is listed in an accessibility app directory — [HearingTracker](https://www.hearingtracker.com/apps/ava); [BridgingApps review](https://bridgingapps.org/bridgingapps-reviewed-app-ava-best-live-transcription/).
   - Cautions: accuracy claims conflict between tiers. The vendor claims 99% with Ava Scribe — [Ava](https://ava.me/live-captions); the App Store listing cites about 5 errors in 100 words — [App Store](https://apps.apple.com/us/app/ava-transcribe-voice-to-text/id1030067058); the Microsoft Store listing says 90% for Premium — [Microsoft Store](https://apps.microsoft.com/detail/xp8lwrqfkw6qvr?hl=en-US). Some App Store reviewers report poor UX and failures without internet — [App Store](https://apps.apple.com/us/app/ava-transcribe-voice-to-text/id1030067058).

5. **Voiceitt** (P2) | https://www.voiceitt.com/ | Speech recognition for non-standard speech, for people with stroke, ALS, Parkinson's, cerebral palsy or dysarthria. It turns their speech into clear speech or text, controls Alexa and captions Webex, Zoom and Teams calls — [Voiceitt](https://www.voiceitt.com/) | NEW: `accessibility` (fallback: `transcription`) | paid after a free 30-day trial; no public prices — [Voiceitt](https://www.voiceitt.com/) | intermediate (it "requires 50 recordings before it is ready") | being understood on calls and dictating messages.
   - Evidence: recognised by Microsoft AI for Accessibility, Google AI Launchpad, NVIDIA Inception and the European Commission. Investors include M12 and the Alexa Fund, and the site shows GDPR and HIPAA badges — [Voiceitt](https://www.voiceitt.com/).
   - Cautions: the testimonials are anecdotal. The site links one study but gives no results — [Voiceitt](https://www.voiceitt.com/). Setup usually needs a carer or therapist.

#### Home, garden and nature ID: only Plantix (a farm crop-disease tool tagged `industry-ops`) in catalog

6. **Pl@ntNet** (P1) | https://plantnet.org/ | Free plant identification from a photo, for gardeners, walkers and families. It returns candidate species, not a single answer — [iTechGuides](https://www.itechguides.com/products/pl-ntnet/) | NEW: `home-garden` (fallback: `science`) | free — [iTechGuides](https://www.itechguides.com/products/pl-ntnet/) | beginner | "what is this plant or weed in my garden?"
   - Evidence: CNN Underscored called it the "fastest, most accurate plant identification app tested" on Android and its go-to for most people — [CNN Underscored](https://amp.cnn.com/cnn/cnn-underscored/reviews/best-plant-identification-app). In Garden Myths' test of 7 apps it scored 81% correct or partially correct, against iNaturalist at 80% and PictureThis at 78% — [Garden Myths](https://www.gardenmyths.com/the-best-plant-id-app-we-tested-7-different-ones/).
   - Cautions: a 2019 forum post reported much worse results, which conflicts with the newer tests (search summary) — [garden.org thread](https://garden.org/thread/view/118091/3-Best-Free-Plant-Identification-Apps-Tested-Reviewed/). Never rely on an app ID to decide whether a plant is safe to eat.

7. **PictureThis** (P1) | https://www.picturethisai.com/ | Photo plant ID plus "disease prevention, treatment, toxicity, care, uses" information, for houseplant owners and gardeners — [PictureThis](https://www.picturethisai.com/) | NEW: `home-garden` (fallback: `science`) | freemium (free download; paid annual tier per listicles; prices vary by source) — [PictureThis](https://www.picturethisai.com/); [iTechGuides](https://www.itechguides.com/products/picturethis/) | beginner | "why is my plant dying?" and "is this plant toxic to my cat?"
   - Evidence: scored 78% in Garden Myths' 7-app test — [Garden Myths](https://www.gardenmyths.com/the-best-plant-id-app-we-tested-7-different-ones/). iTechGuides recommends it over Pl@ntNet "if diagnosis and care features matter" — [iTechGuides](https://www.itechguides.com/products/picturethis/).
   - Cautions: the official page states no accuracy figures. Claims of "over 95% accurate" come from SEO listicles with no method — [aitoolsbakery](https://aitoolsbakery.com/blog/best-ai-plant-identification-apps/). Pricing is inconsistent across sources.

8. **Merlin Bird ID** (P2) | https://merlin.allaboutbirds.org/ (site blocked automated access) | The Cornell Lab of Ornithology's free bird ID app, with Photo ID and Sound ID, for garden and backyard bird watchers — [eWeek](https://www.eweek.com/news/news-best-ai-tools-for-birders/); [App Store](https://apps.apple.com/app/773457673) | NEW: `home-garden` (fallback: `science`) | free | beginner | "which bird is singing in my garden?"
   - Evidence: eWeek and reviewers call it the top bird-ID choice, and Sound ID is its standout feature — [eWeek](https://www.eweek.com/news/news-best-ai-tools-for-birders/); [Inverse](https://inverse.com/tech/merlin-bird-id-app-cornell-university-ai); [Audubon](https://www.audubon.org/magazine/best-apps-birding-and-field-identification); [Fast Company](https://www.fastcompany.com/91394724/how-ai-take-your-birdwatching-next-level).
   - Cautions: background noise hampers Sound ID, and mockingbirds can confuse it (search summary of the reviews above).

9. **Seek by iNaturalist** (P2) | https://www.inaturalist.org/pages/seek_app (site blocked automated access) | A simple, kid-friendly camera app that identifies plants, flowers, bugs and animals — [Fast Company](https://www.fastcompany.com/91154748/these-4-apps-can-help-you-enjoy-the-outdoors-even-more) | NEW: `home-garden` (fallback: `education-tutor`) | free | beginner | family nature walks and garden bug ID.
   - Evidence and trust: it needs no registration and collects no user data by default — [App Store](https://apps.apple.com/app/seek-by-inaturalist/id1353224144).
   - Cautions: accuracy is weaker on obscure insects and fauna (search summary) — [Fast Company](https://www.fastcompany.com/91154748/these-4-apps-can-help-you-enjoy-the-outdoors-even-more).

#### Parenting and family organisation: 0 tools in catalog

10. **Huckleberry** (P1) | https://huckleberrycare.com/ | A baby and child tracker. SweetSpot predicts nap times from about 2 months, and the Berry AI assistant answers parenting questions and logs activities — [Huckleberry SweetSpot](https://huckleberrycare.com/product/sweetspot); [Huckleberry Berry](https://huckleberrycare.com/product/berry) | NEW: `family-parenting` (fallback: `health-fitness`) | freemium. SweetSpot is in Plus and Premium; Berry is Premium at $9.99/month billed annually or $14.99/month — [Huckleberry Berry](https://huckleberrycare.com/product/berry); [Help centre](https://huckleberry.zendesk.com/hc/en-us/articles/44561361627667-Berry) | beginner | "when should my baby nap next?"
    - Evidence: averages 4.9 stars across 67,897 App Store reviews (via a third-party tracker) — [AppFollow](https://apps.appfollow.io/ios/huckleberry-baby-child/1169136078?country=us). Berry is described as expert-vetted AI — [OC Business Journal](https://www.ocbj.com/oc-homepage/berry-provides-specialized-expert-vetted-ai-to-help-with-babies-young-children/).
    - Cautions: the help page says the AI chat "is not medical advice, nor a substitute" for professionals — [Help centre](https://huckleberry.zendesk.com/hc/en-us/articles/44561361627667-Berry). Some users find SweetSpot generic or "totally off" — [App Store](https://apps.apple.com/us/app/huckleberry-baby-child/id1169136078).

11. **Ollie** (P2) | https://ollie.ai/ | A personal AI assistant you reach by text, for busy individuals and families. It tracks reminders, calendars, emails and to-dos, sends a daily briefing, plans meals with grocery lists, and can book appointments, place orders, pay bills and cancel subscriptions. Household members can join a group text — [Ollie](https://ollie.ai/) | NEW: `family-parenting` (fallback: `scheduling`, `agents`) | freemium (start free, no card; paid plans by message volume; no public prices) — [Ollie](https://ollie.ai/) | beginner | the family "mental load": school emails, dinners and the shopping list.
    - Evidence: it began as "Ollie AI: Family Meal Planner" on iOS — [App Store](https://apps.apple.com/us/app/-/id6480014476); [macaron blog](https://macaron.im/blog/best-meal-planning-apps). The current site says it works over text on iOS and Android with no app download — [Ollie](https://ollie.ai/).
    - Trust: Ollie says it never shares or sells data, does not use your data to train models, uses delegated email and calendar access (no passwords) and is SOC 2 Type 1 compliant — [Ollie](https://ollie.ai/).
    - Cautions: it can take real-world actions such as paying bills. Even a competitor's roundup advises reviewing its privacy documentation before connecting family email and calendars — [Carly blog](https://www.usecarly.com/blog/tags/busy-parents/). Independent reviews are sparse.

#### Cooking, recipes and meal planning: 0 cooking tools in catalog ("cook" has 0 hits; "recipe" only in Eat This Much and FinGPT)

12. **Samsung Food** (P1) | https://samsungfood.com/ (site blocked automated access) | The former Whisk. It saves recipes from any website, plans meals and builds grocery lists. Food+ adds AI-personalised weekly meal plans for your health goals — [App Store](https://apps.apple.com/us/app/-/id1133637674) | NEW: `cooking-recipes` (fallback: `health-fitness`) | freemium. Recipe saving, planning and lists are free; Food+ is listed at $6.99/month or $59.99/year in one source and $4.99/month or $39.99/year in another (conflict) — [macaron blog](https://macaron.im/blog/best-meal-planning-apps) | beginner | weekly family meal planning and the shopping list.
    - Evidence: a 2026 roundup calls it the most generous free tier among meal planners — [macaron blog](https://macaron.im/blog/best-meal-planning-apps).
    - Cautions: the roundup network is low authority, and pricing conflicts. No Wirecutter or CNET review was found in this session.

13. **SideChef** (P2) | https://www.sidechef.com/ | Step-by-step guided cooking with photos and video. Its RecipeGen AI turns a photo of a dish into a recipe — [eWeek](https://www.eweek.com/news/best-ai-tools-to-make-you-a-better-cook/) | NEW: `cooking-recipes` (fallback: `health-fitness`) | freemium (Premium $4.99/month or $49.99/year) — [App Store](https://apps.apple.com/us/app/sidechef/id905229928) | beginner | learning to cook a new dish and "what's for dinner?"
    - Evidence: eWeek likens it to "a hands-on assistant that guides you through every step of cooking" — [eWeek](https://www.eweek.com/news/best-ai-tools-to-make-you-a-better-cook/).
    - Cautions: an App Store reviewer complained that filters broaden results instead of narrowing them — [App Store](https://apps.apple.com/us/app/sidechef/id905229928). SideChef also sells B2B recipe AI, so its own "best AI recipe" guides are marketing — [SideChef business](https://business.sidechef.com/recipe-ai/best-ai-recipe-generators).

#### Sleep: 0 dedicated sleep apps in catalog (sleep appears only in wearable entries: Oura, Whoop, Bevel, Future)

14. **Sleep Cycle** (P1) | https://sleepcycle.com/ | A phone-based sleep tracker with a smart alarm, a sleep journal and Luma, an AI sleep coach ("Ask me about your sleep"), for anyone who wants better sleep without a wearable — [Sleep Cycle](https://sleepcycle.com/); [App Store](https://apps.apple.com/app/id320606217) | `health-fitness` | freemium (30-day free trial of Premium; Premium adds snore audio clips, heart-rate analysis via Apple Health and sleep sounds) — [Sleep Cycle](https://sleepcycle.com/); [Lifestack review](https://lifestack.ai/blog/sleep-cycle-app) | beginner | waking at a lighter sleep stage and checking whether you snore.
    - Evidence: rated 4.6 on the App Store and 4.5 on Google Play — [Sleep Cycle](https://sleepcycle.com/). It won 2024 Merit Healthcare Awards, including Silver for Best Use of Artificial Intelligence — [Lifestack review](https://lifestack.ai/blog/sleep-cycle-app).
    - Cautions: Lifestack calls it "a tracking and wake-up tool" that doesn't coach your schedule — [Lifestack review](https://lifestack.ai/blog/sleep-cycle-app). Lifestack sells a competing planner. Users report mis-detected sleep durations they can't edit — [App Store](https://apps.apple.com/app/id320606217). It is not a medical sleep test.

#### Mental wellbeing and journaling: catalog has Ash, Rosebud, Tolan and Wysa (4); 0 meditation apps

15. **Headspace (Ebb)** (P1) | https://www.headspace.com/ai-mental-health-companion | Ebb is an "empathetic AI companion" inside the Headspace meditation app. It helps members reflect on emotions and points them to relevant exercises; it is available in English in the US, UK, Australia and Canada — [Headspace](https://www.headspace.com/articles/headspace-brings-empathetic-ai-companion-ebb-to-uk-members); [T3](https://www.t3.com/home-living/wellness/headspace-finally-launches-its-ebb-ai-companion-in-the-uk-heres-how-it-works) | `health-fitness`, `chat-assistant` | paid (Headspace subscription; exact price not verified this session) | beginner | a stressful day: talk it through, then get a matching meditation.
    - Evidence: launched to US users in October 2024, with over a million messages exchanged — [Headspace](https://www.headspace.com/articles/headspace-brings-empathetic-ai-companion-ebb-to-uk-members). A voice feature was added in December 2025 — [BusinessWire](https://www.businesswire.com/news/home/20251208896917/en/Headspace-Rolls-out-Voice-Feature-for-Empathetic-AI-Companion-Ebb). A peer-reviewed real-world-use study was published in JMIR Formative Research in February 2026 (findings not read) — [PubMed](https://pubmed.ncbi.nlm.nih.gov/41687100/). In Headspace's own survey, 64% of users said they felt heard — [LBC/PA](https://www.lbc.co.uk/article/ai-companion-mindfulness-help-bridge-gaps-mental-health-care-5Hjd5Yz_2/).
    - Safety: Headspace says Ebb is not a therapist and does not diagnose or treat — [Headspace help](https://help.headspace.com/hc/en-us/articles/29918571453211-Can-Ebb-replace-my-therapist-or-mental-health-coach). Messages are encrypted and not used for targeted advertising (company claim) — [LBC/PA](https://www.lbc.co.uk/article/ai-companion-mindfulness-help-bridge-gaps-mental-health-care-5Hjd5Yz_2/).

16. **Mindsera** (P2) | https://www.mindsera.com/ | An AI journal you can type into, speak to or call. It reflects back with entry analysis, emotion detection and long-term patterns, and guides writing through thinking frameworks — [Mindsera](https://mindsera.com/articles/the-7-best-ai-journaling-apps-in-2026-tested); [iTechGuides](https://www.itechguides.com/best/ai-journal-apps/) | `health-fitness`, `notes-knowledge` (same as Rosebud) | freemium (exact price not verified) | beginner | a daily reflection habit.
    - Evidence: third-party lists call it "best for thinking frameworks" — [iTechGuides](https://www.itechguides.com/best/ai-journal-apps/); [MyLifeNote](https://blog.mylifenote.ai/the-7-best-ai-journaling-apps-in-2026/).
    - Cautions: Mindsera's own blog ranks Mindsera first, a conflict of interest, and MyLifeNote is also a competitor. Emotion analysis of private writing raises privacy questions; data-handling details were not reviewed.

17. **Stoic** (P3) | https://www.getstoic.com/ | Prompt-led journaling and a mental-health tool suite, aimed at people who struggle with a blank page | `health-fitness`, `notes-knowledge` | freemium (Premium reported at $6.99/month, the lowest premium price in one 2026 roundup; search summary) — [Taskade roundup](https://www.taskade.com/blog/best-ai-apps-for-journaling.md); [Cave roundup](https://cave.co.nl/blog/best-journaling-apps/) | beginner | morning and evening check-ins.
    - Cautions: the evidence is roundup-only, and its AI depth is unclear.

18. **Day One** (P3) | https://dayoneapp.com/ | A long-established journal app with end-to-end encryption on every plan. AI features are an add-on in the Gold tier, reported at $74.99/year (search summary) — [Cave roundup](https://cave.co.nl/blog/best-journaling-apps/); [Holstee](https://www.holstee.com/blogs/mindful-matter/best-journaling-apps) | `notes-knowledge`, `health-fitness` | freemium | beginner | photo-rich life journaling.
    - Cautions: reviewers note that its AI features are "add-on, not core experience" (search summary of the roundups above). It may fit the catalog only weakly as an "AI tool".

#### Fitness coaching and nutrition: catalog has Fitbod, Freeletics, Future and Tempo (coaching), Cal AI, Eat This Much and Noom (nutrition); no running coach

19. **Runna** (P1) | https://www.runna.com/ | Personalised running plans for 5K to marathon. It sends each session to your watch and adapts the plan as you train — [the5krunner](https://the5krunner.com/runna/); [Engadget](https://www.engadget.com/apps/strava-buys-uk-based-personalized-running-plan-app-runna-133044850.html) | `health-fitness` | paid subscription (reported at $119.99/year or $19.99/month at acquisition; a Strava+Runna bundle is $149.99/year in the US. Search summary; verify) — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/strava-just-bought-the-ai-run-coaching-app-runna-heres-what-it-means-for-you); [Marathon Handbook](https://marathonhandbook.com/strava-announces-acquisition-of-personalized-training-app-runna/) | beginner | training for a first 5K or half marathon.
    - Evidence: Strava acquired it in April 2025 and is keeping it as a separate app — [TechRadar](https://www.techradar.com/health-fitness/fitness-apps/what-strava-buying-runna-means-for-users-of-both-fitness-apps-according-to-their-ceos). Tom's Guide calls it an "AI run coaching app" — [Tom's Guide](https://www.tomsguide.com/wellness/fitness/strava-just-bought-the-ai-run-coaching-app-runna-heres-what-it-means-for-you). It had about a 5-star average from over 16,000 App Store reviews around the acquisition (search summary) — [Android Authority](https://www.androidauthority.com/strava-buying-runna-training-plans-3547777).
    - Cautions: claims about injuries appear in only one source and are unverified — [the5krunner](https://the5krunner.com/runna/).

20. **MacroFactor** (P2) | https://macrofactor.com/ | A calorie and macro tracker whose algorithm adjusts your targets to your actual progress. It logs food by photo, barcode or label scan, for people managing weight seriously — [MacroFactor](https://macrofactor.com/macrofactor-vs-cal-ai/) | `health-fitness` | paid (about $12/month for algorithmic coaching per one review; search summary) — [Nutrola review](https://nutrola.app/en/blog/is-macrofactor-still-good-2026) | intermediate | weight loss or muscle gain with weekly target adjustments.
    - Evidence: listed among 2026's most innovative calorie trackers (not opened) — [The Next Web](https://thenextweb.com/news/nnovative-calorie-tracking-apps-2026).
    - Cautions: sources conflict on AI photo logging. MacroFactor says it has photo recognition and "doesn't rely on LLMs to generate every food entry" — [MacroFactor](https://macrofactor.com/macrofactor-vs-cal-ai/); a competitor says it has no AI photo logging — [Nutrola](https://nutrola.app/en/blog/is-macrofactor-still-good-2026). Both are interested parties. As with any calorie-tracking app, it may not suit people with eating-disorder history.

#### Shopping and price comparison: 0 consumer price-comparison tools in catalog (Daydream covers fashion search only)

21. **Phia** (P2) | https://phia.com/ | A free AI shopping assistant, mainly for fashion. It compares prices across retail and resale sites and finds cheaper or visually similar items — [iTechGuides](https://www.itechguides.com/products/phia/) | `fashion`, `ecommerce` (or NEW: `shopping`) | free iOS app and Chrome extension — [Chrome Web Store](https://chromewebstore.google.com/detail/phia-best-price-in-one-cl/ehoknmhmadiboejdbinglmbnlghnbldc); [App Store](https://apps.apple.com/us/app/phia-shop-smarter-save-money/id6739351340) | beginner | "is this jacket cheaper elsewhere or second-hand?"
    - Evidence: claims about 250 million items across 40,000+ retailers. Raised a $35M Series A in January 2026 at a $185M valuation, co-led by Khosla Ventures and NEA. Reported 1 million downloads in about 10 months after its April 2025 launch (company-linked figures) — [Stellagent analysis](https://stellagent.ai/insights/phia-ai-shopping-assistant); [Kleiner Perkins](https://www.kleinerperkins.com/perspectives/phia-the-ai-shopping-agent-for-the-next-generation/).
    - Cautions: one independent test got odd "visually similar" matches, such as unrelated clothing for a shoe search — [iTechGuides](https://www.itechguides.com/products/phia/). It finds and compares but sends you to the store to buy — [WeTheFlywheel](https://wetheflywheel.com/en/agentic-commerce/ai-shopping-assistants/). A shopping extension reads the pages you browse, which is a privacy trade-off.

#### Travel: catalog has 7 (GuideGeek, Hopper, Kayak AI, Layla AI, Roam Around, Wonderplan, iplan.ai)

22. **Mindtrip** (P1) | https://mindtrip.ai/ (site blocked automated access) | A chat-based trip planner with an interactive map, an auto-updating itinerary and AI flight search and booking — [Jotform review](https://jotform.com/ai/best-ai-trip-planner/); [WebProNews](https://www.webpronews.com/mindtrips-ai-tackles-the-chaos-of-flight-booking-that-search-engines-ignore) | `travel`, `chat-assistant` | free for consumers per Mindtrip's own page — [Mindtrip](https://mindtrip.ai/what-mindtrip-does); TechYorker lists a $8/month Pro tier (conflict) — [TechYorker](https://techyorker.com/?p=666808) | beginner | planning a family holiday itinerary.
    - Evidence: Afar's testing called it the most sophisticated AI plan-and-book tool — [Afar](https://www.afar.com/magazine/we-tested-ai-travel-planning-apps-here-are-the-3-that-actually-worked). It is built on more than 11 million points of interest (search summary) — [Jotform](https://jotform.com/ai/best-ai-trip-planner/).
    - Cautions: AI planners still get travel details wrong — [Fast.io roundup](https://fast.io/resources/best-ai-for-travel-planning-2026.md). Privacy and data-export clarity are flagged — [TechYorker](https://techyorker.com/?p=666808).

23. **Wanderlog** (P2) | https://wanderlog.com/ | A map-first trip and road-trip planner with route optimisation, collaborative itineraries and expense splitting. Its AI suggests activities — [Boredom at Work](https://boredom-at-work.com/best-ai-trip-planners/); [Locals Insider](https://localsinsider.com/?p=27813) | `travel` | freemium (Pro $39.99/year) — [Locals Insider](https://localsinsider.com/?p=27813) | beginner | group road trips.
    - Cautions: its AI does not auto-generate full itineraries — [Locals Insider](https://localsinsider.com/?p=27813). Trustpilot reviews are mixed ("clunky", inaccurate info) — [Trustpilot](https://trustpilot.com/review/wanderlog.com).

#### Consumer legal and paperwork: catalog has DoNotPay and LawGlance (2 consumer tools; the other 19 `legal` tools are enterprise)

24. **Rocket Lawyer** (P1) | https://www.rocketlawyer.com/ | Rocket Copilot is a conversational AI assistant. You describe a situation in plain language and it helps identify and draft the right document, reviews contracts for "red flags (or terms to negotiate)" and connects you to an independent licensed attorney when needed — [Rocket Lawyer newsroom](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys) | `legal`, `chat-assistant` | paid membership (included in membership, 7-day free trial; a competitor blog cites a $149/year Standard plan) — [Rocket Lawyer](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys); [ailawyer.pro](https://ailawyer.pro/blog/best-ai-lawyer-apps) | beginner | a lease, a will, a contractor agreement or a demand letter.
    - Evidence: says it has "helped over 30 million businesses and individuals" — [Rocket Lawyer](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys). Its genAI legal Q&A launched in 2025 — [Artificial Lawyer](https://www.artificiallawyer.com/2025/05/28/rocket-lawyer-gives-legal-answers-with-genai-qa-tool/).
    - Disclaimers: "AI cannot provide legal advice or judgement", and Rocket Lawyer "isn't a law firm or a substitute for one" — [Rocket Lawyer](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys). It is US-focused, and no independent consumer review was found.

#### Pets: 0 tools in catalog

25. **Sylvester.ai** (P3) | https://www.sylvester.ai/ | A "Cat Comfort Check" from a photo of the cat's face, using the Feline Grimace Scale (ears, eyes, muzzle, whiskers, head) to flag possible pain. It is for cat owners, with a vet-clinic programme — [Sylvester.ai](https://www.sylvester.ai/); [Global News](https://globalnews.ca/news/9332850/alberta-ai-app-cat-mood-health) | NEW: `pets` (fallback: `health-fitness`) | pricing not stated | beginner | "is my older cat quietly in pain?"
    - Evidence: shows a FearFree Preferred Product badge, with iOS and Android apps — [Sylvester.ai](https://www.sylvester.ai/). A veterinarian, Dr. Liz Bales, is its clinical lead (search summary) — [AOL/Reuters](https://www.aol.com/news/grumpy-cat-ai-app-decode-085326159.html). Covered by CBC, Global News and PetaPixel — [CBC](https://amp.cbc.ca/news/canada/calgary/tably-calgary-alberta-artificial-intelligence-cats-1.7025398); [PetaPixel](https://petapixel.com/2021/08/02/tably-is-an-ai-camera-app-that-reveals-your-cats-mood/).
    - Cautions: the 90–97% accuracy figures are self-reported — [PetaPixel](https://petapixel.com/2021/08/02/tably-is-an-ai-camera-app-that-reveals-your-cats-mood/); [Global News](https://globalnews.ca/news/9332850/alberta-ai-app-cat-mood-health). It was still learning kittens and unusual breeds — [Global News](https://globalnews.ca/news/9332850/alberta-ai-app-cat-mood-health). Its Product Hunt page has almost no reviews — [Product Hunt](https://www.producthunt.com/products/tably/reviews). The app was formerly called "Tably", and the current app name was not confirmed. It must not replace a vet visit.

#### Considered and excluded
- **Rise** (sleep): the official site mentions no AI or machine learning, and claims "80% feel the benefits within 5 days" with no method. Not an AI tool by its own description — [Rise](https://www.risescience.com/).
- **Lawhive**: its site now presents it as an AI-built law firm and an AI operating system for law firms (US Arizona and UK), not a consumer self-help tool — [Lawhive](https://lawhive.com/).
- **Maple** (family organiser): one site reports Maple will sunset on 31 December 2026 (unverified) — [WeTheFlywheel](https://wetheflywheel.com/en/ai/agents/family/).
- **Mealime**: a blog reports it was closing on 21 October 2026 — [macaron blog](https://macaron.im/blog/best-meal-planning-apps).
- **Ohai** (family assistant): reviews are thin. G2 lists "not enough reviews", and App Store reviews are mixed — [G2](https://www.g2.com/sellers/ohai-ai); [App Store](https://apps.apple.com/us/app/id6477802468).
- **AI pet symptom-checker apps** (PetCare AI, Pet Check AI, SafePet AI and others): App Store-only, with no independent reviews — [App Store](https://apps.apple.com/app/id6749246922).
- **AI home-repair and DIY apps** (FixIQ, Toolbox, HandyAI and others): a crowded field of new App Store apps with unverified claims and no independent testing found — [App Store: Toolbox](https://apps.apple.com/app/id6760466519).
- **ChefGPT**: an ingredient-to-recipe generator with an App Store listing only and no independent review found — [App Store](https://apps.apple.com/us/app/chefgpt/id6449961549).
- **Zing Coach** and **Earkick**: their homepages redirected to a partner portal and a blog when checked, so their status is unclear (HTTP check on 2026-12-06).
- **Already in catalog**: Speechify (`speechify.json`), Otter (`otter-ai.json`).

### Inferences
- Priority for adding, weighing gap size against evidence quality: (1) accessibility, five tools; (2) plant and nature ID, four; (3) parenting, Huckleberry; (4) cooking, Samsung Food and SideChef; (5) sleep, Sleep Cycle; (6) Headspace's Ebb; (7) Runna; (8) Mindtrip; (9) Rocket Lawyer; then the P2 and P3 items.
- Free, institution-backed tools (Seeing AI by Microsoft, Merlin by Cornell, Seek by iNaturalist, Pl@ntNet) are low-risk additions for a beginner audience. They cost nothing and make no medical or financial claims.
- Personal finance is not a priority gap. The catalog already has about 8 consumer personal-finance tools, so no new finance candidate is proposed here.

### Gaps
- No Wirecutter, CNET or PCMag review was found in this session for Samsung Food, Mindtrip, Wanderlog or the accessibility apps. Several tools rest on vendor pages, app-store listings or affiliate roundups.
- Exact current prices are unverified for Headspace, Mindsera, PictureThis, Samsung Food Food+ (sources conflict), Voiceitt (no public prices), Ollie (pricing page not opened) and Sylvester.ai.
- A CNET review of Mindtrip's flight agent (6 May 2026) appeared in search summaries, but its URL was not retrieved.
- No well-regarded AI pet-care or AI home-DIY app with independent evidence was found. These areas may simply lack mature consumer AI products as of December 2026.
- The findings of the JMIR study on Ebb were not read.
- Consumer legal tools outside the US (UK, EU, India) were not researched. Tenant-focused AI tools in New York City (Roxanne, Depositron) were mentioned by Bloomberg Law but are local and were not evaluated — [Bloomberg Law](https://news.bloomberglaw.com/business-and-practice/ai-powered-tech-opens-potential-for-affordable-legal-help).

## For each tool: what does it do, for whom, how is it priced, and is it safe and trustworthy?

### Takeaway
Most candidates are beginner-level, free or freemium mobile apps. The trust risks cluster in three places. Health-adjacent advice (Huckleberry's Berry, Headspace's Ebb, Sleep Cycle, MacroFactor, Sylvester.ai) must carry "not medical advice" framing. Legal AI (Rocket Lawyer) must stay "information, not advice". Apps that see private data or take actions (Ollie's email, calendar and bill payment; Phia's browser extension; Mindsera's emotion analysis) need privacy cautions in their cons.

### Cited Findings
- **Medical framing is present where it matters.** Huckleberry says its AI chat "is not medical advice, nor a substitute" — [Huckleberry help](https://huckleberry.zendesk.com/hc/en-us/articles/44561361627667-Berry). Headspace says Ebb does not diagnose, treat or replace licensed care — [Headspace help](https://help.headspace.com/hc/en-us/articles/29918571453211-Can-Ebb-replace-my-therapist-or-mental-health-coach).
- **Rise is the counter-example.** Its homepage has no medical disclaimer and makes unsourced outcome claims ("80%... within 5 days") — [Rise](https://www.risescience.com/).
- **Legal framing.** Rocket Lawyer says "AI cannot provide legal advice or judgement" and that it "isn't a law firm" — [Rocket Lawyer](https://www.rocketlawyer.com/newsroom/rocket-copilot-conversational-legal-help-backed-by-attorneys).
- **Privacy claims, all self-reported:**
  - Ollie: never sells data, no model training, SOC 2 Type 1 — [Ollie](https://ollie.ai/).
  - Seek: no registration and no data collected by default — [App Store](https://apps.apple.com/app/seek-by-inaturalist/id1353224144).
  - Be My Eyes: calls are "100% anonymous" — [Be My Eyes](https://www.bemyeyes.com/).
  - Headspace: Ebb messages are encrypted and not used for ads — [LBC/PA](https://www.lbc.co.uk/article/ai-companion-mindfulness-help-bridge-gaps-mental-health-care-5Hjd5Yz_2/).
  - Voiceitt: shows GDPR, HIPAA, ISO and FERPA badges — [Voiceitt](https://www.voiceitt.com/).
  - Day One: end-to-end encryption on all plans (search summary) — [Cave roundup](https://cave.co.nl/blog/best-journaling-apps/).
- **Pricing pattern:**
  - Free: Be My Eyes, Seeing AI, Envision App, Pl@ntNet, Merlin, Seek, Phia.
  - Freemium: Ava, PictureThis, Huckleberry, Ollie, Samsung Food, SideChef, Sleep Cycle, Mindsera, Stoic, Day One, Wanderlog, Mindtrip (if the TechYorker Pro tier is right).
  - Paid: Headspace, Runna, MacroFactor, Rocket Lawyer, Voiceitt after its trial.
  - Sources: see the per-tool entries above.
- **Accuracy is the main quality risk for AI identification and captioning:**
  - Plant ID apps score about 78–81% in an independent test — [Garden Myths](https://www.gardenmyths.com/the-best-plant-id-app-we-tested-7-different-ones/).
  - Ava's accuracy claims conflict across its own listings — [App Store](https://apps.apple.com/us/app/ava-transcribe-voice-to-text/id1030067058); [Microsoft Store](https://apps.microsoft.com/detail/xp8lwrqfkw6qvr?hl=en-US).
  - Be My AI can misread blurry or complex images — [Vision Ireland](https://vi.ie/?p=872505).

### Inferences
- Suggested cons for catalog entries:
  - Plant and nature ID: "Treat IDs as suggestions; never use an app to decide if a plant or mushroom is safe to eat."
  - Huckleberry, Headspace, Sleep Cycle, Sylvester.ai: "Not medical/veterinary advice."
  - Rocket Lawyer: "General legal information; US-focused; membership needed."
  - Ollie: "Connects to email/calendar and can act for you; review permissions."
  - Phia: "Browser extension reads the shopping pages you visit."
- Mental-wellbeing entries should follow the existing catalog pattern (Wysa, Ash and Rosebud are tagged `health-fitness` first) and say the tool is not therapy and not for crises.

### Gaps
- No independent audits of any candidate's privacy claims were found. All privacy statements are the companies' own.
- No clinical validation was found for Huckleberry's SweetSpot or Sleep Cycle's Luma. The Ebb study exists but was not read — [PubMed](https://pubmed.ncbi.nlm.nih.gov/41687100/).

## Which everyday-life areas have no or very few tools in the catalog now?

### Takeaway
Counted from 974 tool JSON files on 2026-12-06, five areas have no tools at all: accessibility, pets, parenting and family, cooking and recipes, and dedicated sleep apps. Home and garden, plant ID and price-comparison shopping are effectively empty. Consumer legal help and journaling have only 2 and 1 or 2 tools respectively. Personal finance (about 8 consumer tools) and travel (7) are already reasonably covered. The taxonomy has no capability id for accessibility, pets, family, cooking or home and garden.

### Cited Findings (all from local files: `/workspaces/AiToolVerse/src/data/tools/*.json` and `/workspaces/AiToolVerse/src/data/taxonomy.json`)
- **Lifestyle-category capability ids in taxonomy:** `health-fitness`, `travel`, `fashion`, `gaming-3d`. `finance` and `legal` sit in the finance-legal category. There is no capability for accessibility, pets, parenting or family, cooking or food, home or garden, or shopping (`ecommerce` is business-side).
- **Counts by capability** (tools with the capability anywhere / as first capability):
  - `health-fitness`: 32 / 31. About 15 of these are clinical or enterprise tools (Aidoc, Augmedix, DeepScribe, Infermedica, MONAI, Magical, Microsoft Dragon Copilot, Paige AI, PathAI, Siemens Healthineers AI, Subtle Medical, Suki AI, Tempus, TissueLab, Viz.ai). That leaves 17 consumer tools:
    - nutrition: Cal AI, Eat This Much, Noom
    - fitness: Fitbod, Freeletics, Future, Tempo
    - wearables: Bevel, Oura Ring, Whoop
    - mental wellbeing: Ash, Rosebud, Tolan, Wysa
    - symptom checkers: Ada Health, Buoy Health, K Health
  - `travel`: 7 / 7 (GuideGeek, Hopper, Kayak AI, Layla AI, Roam Around, Wonderplan, iplan.ai).
  - `finance`: 47 / 45. Consumer personal finance is about 8: Betterment, Cleo, Copilot Money, Monarch Money, Origin, Rocket Money, Wealthfront, YNAB. The rest are enterprise accounting or crypto tools.
  - `legal`: 21 / 16. Consumer tools: DoNotPay and LawGlance only.
  - `fashion`: 9 / 7. `ecommerce`: 33 / 22, mostly merchant tools.
- **Keyword hits across all tool files** (case-insensitive):
  - Zero hits: "cook", "dog", "parent", "baby", "kids", "blind", "low vision", "hearing", "deaf", "meditat", "DIY", "repair".
  - "recipe": 2 (Eat This Much, FinGPT).
  - "sleep": 4, all wearables or fitness (Bevel, Future, Oura Ring, Whoop).
  - "plant": 2 (Plantix, a farm crop-disease tool tagged `industry-ops`/`science`; Climate Corporation).
  - "journal": 1 (Rosebud).
  - "pet ": 2, both false positives.
  - "shopping": 4, none a consumer price-comparison tool.
- **Area coverage summary:**

  | Area | Tools in catalog | Tools proposed here |
  |---|---|---|
  | Accessibility | 0 | 5 |
  | Pets | 0 | 1 (weak) |
  | Parenting / family | 0 | 2 |
  | Cooking / recipes | 0 | 2 |
  | Sleep (dedicated) | 0 | 1 |
  | Home, garden, plant ID | about 0 (Plantix is farm-focused) | 4 |
  | Shopping / price comparison | 0 consumer | 1 |
  | Consumer legal / paperwork | 2 | 1 |
  | Journaling / mental wellbeing | 4 (no meditation app) | 4 |
  | Nutrition | 3 | 1 |
  | Fitness coaching | 4 (no running coach) | 1 |
  | Travel | 7 | 2 |
  | Personal finance | about 8 | 0 |

### Inferences
- New capability ids would let these tools be found by category instead of being hidden under `health-fitness` or `chat-assistant`. Candidates: `accessibility`, `home-garden`, `family-parenting`, `cooking-recipes`, and possibly `pets` and `shopping`, all in the `lifestyle` category. A minimal alternative is to add only `accessibility` and `home-garden`, the two areas with the most and best-evidenced candidates, and map the rest to existing ids (`health-fitness`, `fashion`, `scheduling`).
- Per CLAUDE.md, a new capability id is defined in `taxonomy.json`, with keywords used by discovery, and mirrored in `src/lib/types.ts` if typed. The firestore.rules coupling applies to goal, task and interest ids, not capabilities. This should be confirmed when implementing.

### Gaps
- The consumer/enterprise split of `health-fitness`, `finance` and `legal` is a manual judgement from tool names, not a field in the data.
- Keyword counts can miss tools described in other words, and can include false positives (e.g. "pet " matched non-pet text).
