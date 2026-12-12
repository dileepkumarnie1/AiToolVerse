# AI tools for students, teachers and lifelong learners not yet in the AIToolVerse catalog (December 2026)

Method: I read the catalog locally (974 tool files in `src/data/tools/`, capability ids from `src/data/taxonomy.json`). I grepped each candidate's domain and name before listing it, and every candidate below returned no match. I checked official sites with WebFetch where they allowed it, and used 2026 roundups, Common Sense Media and app-store figures as supporting evidence. Most third-party "best of 2026" pages are affiliate or vendor blogs, which is flagged where it matters. Figures from vendor homepages are the vendors' own claims.

## Which AI learning tools are best regarded per area, and what each one is (prioritized candidate list)

### Takeaway
There are 21 strong candidates. The highest priority are the areas where the catalog has nothing: book summaries, beginner coding education, reading tutors for children, dedicated exam prep, and spaced-repetition flashcards. Three tools have the strongest evidence: Knowt (studying and AP prep), Turbolearn (lecture recording to notes; claims 10M+ learners and a 4.8 store rating) and Mimo (coding; claims 40M learners and an App Store Editor's Choice badge). Talkpal (languages; claims 10M users and 4.7 on the App Store) and Ello (children's reading) follow. In each area the best-regarded tools explicitly teach step by step or use retrieval practice rather than handing out answers.

### Cited Findings

Record format: Name | official URL | what it does and for whom | suggested capability id(s), first = main | pricing | skill level | everyday use case | evidence | cautions.

#### Priority 1: fills an empty or near-empty area, with good evidence

**1. Knowt** | https://knowt.com/ | Free flashcards with spaced repetition, a learn mode, practice tests, and AI that turns uploaded files or recorded lectures into notes, flashcards and tests. Includes AP, SAT and ACT prep and an AI helper ("Kai") that can quiz by voice. For high-school and college students, plus teachers. | `education-tutor`, `notes-knowledge` | freemium | beginner | "Turn my class notes into flashcards and a practice test before Friday's exam."
- Features, audience and free flashcards with unlimited learn mode: [Knowt homepage](https://knowt.com/)
- User figures conflict: the homepage says "9,195,098 users across the top schools" but its FAQ says "5 million students & teachers" — [Knowt](https://knowt.com/)
- Self-reported: at least 700,000 of 1.3 million students used Knowt in the May 2025 AP season; 95% of its users passed their 2026 AP exams; 81% scored a 4 or 5 — [Knowt](https://knowt.com/)
- Ranked #2 and called the "best free Quizlet alternative" with spaced repetition and active recall. Premium $5/month, Ultra $149.99/year — [Fast.io, Best AI Study Tools 2026 (May 2026)](https://fast.io/resources/best-ai-study-tools-2026/)
- Prices conflict: a comparison site lists paid tiers "from $12.99/mo (annual)" — [Jotform roundup via search](https://www.jotform.com/ai/best-ai-flashcard-maker/)
- Often named the closest replacement for the discontinued Quizlet Q-Chat — [Quizgecko](https://quizgecko.com/hi/blog/best-q-chat-alternative)
- Cautions: AP pass-rate claims are self-reported. The official homepage shows no paid prices.

**2. Turbolearn** (the maker writes "Turbolearn"; turbolearn.ai now redirects to turbo.ai) | https://www.turbo.ai/ | AI note-taker that records lectures and turns PDFs, slides, YouTube videos and recordings into notes, flashcards, quizzes and practice questions. Also has pre-made AP study guides. For students, especially science, engineering and pre-med. | `education-tutor`, `transcription`, `notes-knowledge` | freemium | beginner | "Record today's biology lecture and get notes plus a quiz."
- The redirect turbolearn.ai → turbo.ai is a 301 — fetched 2026-12-06
- Claims "over 10 million learners" and a 4.8 rating on both the App Store and Play Store from "300k+ reviews". The free tier includes notes, flashcards and quizzes; the page shows no prices — [Turbolearn site](https://www.turbo.ai/)
- Cautions: marketing claims such as "3x faster" learning and "perfect notes" are unsubstantiated. A 2026 roundup mentioned a separate "Turbo AI" product, so check the slug and name carefully. Students must follow their university's recording rules ([ScreenApp roundup notes policies vary](https://screenapp.io/blog/best-free-ai-lecture-note-takers)).

**3. Studdy** | https://studdyai.com/ (studdy.ai redirects here) | AI whiteboard tutor. Upload homework, notes or textbooks and it teaches step by step on an interactive whiteboard, then writes practice questions and quizzes you. Used by high-school, college and nursing students, across all subjects. | `education-tutor` | freemium | beginner | "I'm stuck on this chemistry problem: walk me through it so I can do the next one."
- "works through it step by step on the whiteboard, so you can do the next one on your own"; free plan of 2 lessons/day; paid plan unlimited, price not shown — [Studdy](https://studdyai.com/)
- Ranked best for math and science, "teaches you step-by-step on an interactive whiteboard rather than just giving you the answer." Cites 500,000+ students and a self-reported 1.3-point average GPA increase from Y Combinator's company page. The free tier is described as 5 scans/day, which conflicts with the official 2 lessons/day — [Fast.io](https://fast.io/resources/best-ai-study-tools-2026/)
- Cautions: the GPA claim is self-reported, and free-tier limits differ between sources.

**4. Ello** | https://ello.com/ | AI reading and math tutor for children aged 5–9 (one guide says 3–8). It listens as the child reads, adapts in real time, lets them create their own stories, and sends parents progress reports. On iOS and Android. | `education-tutor` (or NEW: `kids-learning`) | freemium | beginner (child, with a parent) | "My 6-year-old practices reading aloud for 15 minutes a day."
- Ages 5–9, reading and math lessons, "Everything your child says passes through real-time safety filters," a grown-up is notified if something needs attention, free daily activities plus an optional paid upgrade (price not stated), "88%" read more after 4 weeks (no method given) — [Ello](https://ello.com/)
- About $14.99/month, ages 3–8, listens to children read real physical books aloud; the free version is restricted to school-provided access; some popular series are missing because of licensing — [KidsAITools review](https://www.kidsaitools.com/en/articles/ello-ai-reading-app-detailed-review)
- Launched custom story creation for kids — [TechCrunch, Sep 2024](https://techcrunch.com/2024/09/30/ai-reading-coach-startup-ello-launches-custom-story-creation-feature-for-kids)
- App Store listing "Read with Ello" — [Apple App Store](https://apps.apple.com/us/app/read-with-ello/id1536720182)
- Cautions: the official site does not mention COPPA or kidSAFE (it links to a privacy policy and an AI Safety page). Efficacy claims are unaudited, and the price comes from a third party.

**5. Mimo** | https://mimo.org/ | Learn-to-code app with bite-size interactive lessons, projects and an AI tutor. Covers HTML, CSS, JavaScript, TypeScript, React, Python, SQL and Swift, plus AI courses. "Designed with beginners in mind." | NEW: `learn-to-code` (else `education-tutor`, `code-assistant`) | freemium | beginner | "Learn Python on my phone during my commute."
- 40M+ learners, "750K+ 5-star reviews," App Store "Editor's Choice" and "Best Self Improvement Apps" badges, certificates, Free / Pro / Max plans (prices not shown) — [Mimo](https://mimo.org/)
- Search summaries of 2026 coding roundups report Pro at $9.99/mo and Max at $39.99/mo, with limited AI tutor credits on free, and one reviewer frustrated by tiered upgrades. I could not pin these to a single page; the results included [Mimo blog](https://mimo.org/blog/coding-apps-for-beginners) and [DEV Community](https://dev.to/srdan_borovi_584c6b1d773/best-apps-to-learn-coding-in-2026-beginner-friendly-picks-1f8i). Verify the prices.
- Cautions: the paid upsell between tiers drew complaints. The figures are the vendor's own.

**6. Talkpal** | https://talkpal.ai/ | AI language coach for speaking or writing practice, with call, roleplay, debate, sentence and word modes, real-time pronunciation and grammar feedback, and courses. 130+ languages, on web, iOS and Android. For self-study learners without a practice partner. | `language-learning` | freemium | beginner–intermediate | "Practice ordering food in Spanish before my trip."
- 10M+ users, 4.7/5 on the App Store (~79,700 ratings in the page's structured data), free tier, Premium monthly or yearly, a 14-day trial offer, no prices shown — [Talkpal](https://talkpal.ai/)
- Roundups call it "best for speaking practice, for learners with speaking anxiety." Reported pricing is Free at 10 min/day and Premium at $9.99/mo; the free tier is "capped tightly" and "less structured than rivals"; "a large language count does not establish equal instructional depth in every language" — 2026 language-app roundups, e.g. [StoryLearning](https://storylearning.com/best-ai-language-learning-apps) and [Upskillist](https://www.upskillist.com/blog/best-ai-language-learning-apps/) (search summary; exact attribution per quote not confirmed)
- Cautions: quality is likely uneven across its 130+ languages.

#### Priority 2: strong tools in thin areas

**7. Langua** | https://languatalk.com/ | AI conversation practice with voices cloned from native speakers, role plays, instant corrections and explanations, and saved words turned into flashcards and stories. Optional human tutors. 20+ languages. Most popular with A2–B2 learners; has a guided mode for beginners. | `language-learning` | paid (free trial: 5 days monthly / 7 days annual; card required) | intermediate | "Have a 10-minute French conversation about my hobbies and get corrections."
- Features, 20+ languages, 30,000+ learners, Communicate and Unlimited plans (prices not on homepage), 30-day web money-back guarantee — [Langua](https://languatalk.com/)
- Called "our first choice for learners who want conversation practice connected to useful review" and the "most capable AI conversation practice app" for intermediate learners. **Conflict of interest:** StoryLearning earns commission, and its author says "Langua, which I've invested in" — [StoryLearning](https://storylearning.com/best-ai-language-learning-apps)
- Cautions: the user base is small (30k) compared with Talkpal, and the strongest endorsement comes from an investor.

**8. RemNote** | https://www.remnote.com/ | Notes and flashcards in one app with spaced repetition. AI generates flashcards and quizzes from text, PDFs and slides, and offers an AI tutor chat, AI grading, a lecture recorder (top tier) and an exam scheduler. | `education-tutor`, `notes-knowledge` | freemium (Free; Pro $8/mo; Pro with AI $18/mo; yearly $96 / $216) | intermediate | "Keep my med-school notes and review them as spaced flashcards."
- Plans, free-tier limits (250 AI credits/month, 5 AI cards from text/PDF/PPT) and "Join 1,000,000+ students" — [RemNote pricing](https://www.remnote.com/pricing)
- Ranked "best all-in-one", with spaced repetition and explanations for missed cards — [Fast.io](https://fast.io/resources/best-ai-study-tools-2026/)
- Cautions: there's a learning curve, and the meaningful AI allowance sits in the $18/mo tier.

**9. Curipod** | https://curipod.com/ | Teacher-led interactive lessons where students write and discuss, get real-time AI feedback on their responses and revise in the same class. Generates gap reports for teachers. Students have no accounts and there is no chatbot. | `education-tutor`, `presentations` | freemium (free sign-up; school/district custom) | beginner (teachers) | "Run a 20-minute persuasive-writing lesson with instant feedback for 30 students."
- "trusted in more than 14,000 districts"; claims a 23-point state-test gain from California/Texas case studies (no sample size given); FERPA, COPPA and GDPR claims; "no AI chatbots" — [Curipod](https://curipod.com/)
- Curipod was one of four products in Common Sense Media's AI Teacher Assistants risk assessment (with Gemini in Classroom, Khanmigo and MagicSchool). The category was rated **Moderate** risk; the report urges educator oversight of all AI output and flags bias in generated lesson plans and images — [Common Sense Media press release](https://www.commonsensemedia.org/press-releases/ai-teacher-assistants-need-better-safety-measures-common-sense-media-report-finds); [risk assessment page](https://www.commonsensemedia.org/ai-ratings/ai-teacher-assistants); [The 74](https://www.the74million.org/article/ai-teacher-assistants-are-useful-but-can-pose-risks-in-classroom-report-finds/)
- "Curipod has removed its individual Premium tier — pricing is now Free or Custom" — [Rework, Best AI Tools for Teachers 2026](https://resources.rework.com/tools/ai-tools/best-ai-tools-for-teachers-2026) (search summary)
- Cautions: the test-score claim comes from vendor case studies.

**10. Eduaide.ai** (maker writes "Eduaide") | https://www.eduaide.ai/ | Teacher assistant with 120+ templates for lesson plans, assessments, rubrics, differentiation, reading supports and translations, plus an "Erasmus" chat for revising documents. | `education-tutor`, `writing` | freemium (Free: 8 resources/month; Pro $5.99/mo or $49.99/yr; schools custom) | beginner | "Build a differentiated lesson and exit quiz on photosynthesis."
- Plans, limits, FERPA/COPPA for school plans, "1 million+ educators signed up" — [Eduaide pricing](https://www.eduaide.ai/pricing)
- Described as "built specifically around the jobs that take up teachers' time"; one of the cheapest options; web only — [Rework 2026](https://resources.rework.com/tools/ai-tools/best-ai-tools-for-teachers-2026) (search summary)
- Cautions: it overlaps with MagicSchool, which is already in the catalog. The Common Sense oversight guidance above applies to all teacher assistants.

**11. SchoolAI** | https://schoolai.com/ | Teachers build "Spaces" where students work with an AI tutor ("Dot"). "Mission Control" shows teachers live who is engaged or stuck. | `education-tutor`, `chat-assistant` | freemium (free teacher account; district quote) | beginner (teachers) | "Set up a supervised AI tutor for my class's essay revision."
- Features; FERPA, COPPA, SOC 2 Type 2 and 1EdTech claims; providers contractually barred from training on student data; real-time crisis flagging — [SchoolAI](https://schoolai.com/)
- On 15 July 2026 SchoolAI said it has no self-serve paid plan and cut its free tier to five Space sessions per year. Sources disagree on whether an individual "Pro" exists — [Rework 2026](https://resources.rework.com/tools/ai-tools/best-ai-tools-for-teachers-2026) and [Kuraplan](https://kuraplan.com/blog/best-ai-tools-for-teachers-2026) (search summary)
- Cautions: the free tier is now very limited for individual teachers. It is a student-facing chatbot, so it needs teacher oversight.

**12. Boot.dev** | https://www.boot.dev/ | Gamified, self-paced backend coding courses: Python, Go, TypeScript, SQL, Linux, Docker, Git, data structures and algorithms. Its AI tutor "Boots" "uses the socratic method to deepen your understanding, not hand out answers." | NEW: `learn-to-code` (else `education-tutor`) | freemium (first chapters free, all content readable free; paid membership for interactive work) | beginner→intermediate | "Go from zero to a backend developer job."
- 1,408,125 students; 61.6M lessons completed; 7,726 reviews; 30-day refund — [Boot.dev](https://www.boot.dev/)
- Reported at $59/mo or $399/yr; backend only, with no frontend courses — 2026 coding-platform comparisons including [Scrimba vs Boot.dev](https://scrimba.com/articles/scrimba-vs-bootdev/) (competitor-written; verify the price)
- Cautions: it is career-oriented rather than casual, and prices come from a competitor's article.

**13. Symbolab** | https://www.symbolab.com/ | Step-by-step math solver from pre-algebra to calculus, plus trigonometry, physics and statistics. Includes "Chat with Symbo" for questions about any step, practice problems with hints, quizzes, graphing and cheat sheets. | `education-tutor` | freemium (free has limited steps; Pro reportedly ~$11.99/mo) | beginner–intermediate | "Check my algebra homework and see where I went wrong."
- Features and levels from the official page, which shows no prices or user counts — [Symbolab](https://www.symbolab.com/)
- Described as offering a "clean interface" with step-by-step solutions, suited to high school through early college; ~$11.99/mo with limited steps on free — [Blaze Today](https://blaze.today/blog/symbolab-ai-math-solver-alternatives/) and [Jotform](https://www.jotform.com/ai/best-math-ai/) (search summary)
- Cautions: like any solver it can be used to copy answers, so present its practice and hints features first. It overlaps with Photomath and Wolfram Alpha, which are already listed.

**14. Read Along by Google** (maker writes "Read Along") | https://readalong.google/ | Free reading app and website for children with an in-app "reading buddy" that listens as kids read aloud and helps them. The Android app works offline, and it can be used for native or second-language reading. | `education-tutor`, `language-learning` (or NEW: `kids-learning`) | free | beginner (child) | "My child practices reading in English or Hindi on an old Android phone with no internet."
- Free app and web; Android works offline; free in Google Classroom for Workspace for Education Fundamentals; the language list is in a support article; the page shows live "Start reading" and "Download" links but no date — [Read Along](https://readalong.google/)
- Cautions: the page doesn't state an age range or mention ads. I could not find a 2026 dated update, so confirm it is still maintained.

**15. Blinkist** | https://www.blinkist.com/ | Key ideas from nonfiction books in 15-minute text and audio form, for lifelong learners. AI features sit behind the Pro plan. | `summarization`, `education-tutor` (or NEW: `book-summaries`) | freemium/paid (subscription) | beginner | "Get the main ideas of a business book on my commute."
- **Site blocked automated access (HTTP 403).**
- Blinkist's own 2026 review says it has 9,000+ titles across 27 categories and is "not an AI summary tool"; a third-party tester found the interface clean but could not try AI features on the trial — [Blinkist 2026 review page](https://www.blinkist.com/learn/blinkist-review-2026-an-honest-look-at-what-you-get) (search summary)
- Comparison consensus: "Blinkist for library size, Headway for daily habits, Shortform for depth" — [Shortform comparison](https://www.shortform.com/blog/shortform-vs-blinkist-vs-headway/) (competitor-written)
- Cautions: the core summaries are human-written, so AI is secondary. Check whether it meets the catalog's "AI tool" bar. Book summaries are not a substitute for assigned reading.

#### Priority 3: worthwhile additions with thinner evidence or overlap

**16. Class Companion** | https://www.classcompanion.com/ | Students practice writing and get instant AI feedback on drafts before teachers grade. Covers humanities as well as STEM. | `education-tutor`, `writing` | free for teachers (no individual paid tier; school plans) | beginner (teachers and students) | "My students get feedback on their essay drafts and revise before submitting."
- **Site blocked automated access (HTTP 403).**
- Free for teachers with no individual paid tier; "a direct competitor to Khanmigo with more subject coverage (including humanities) but less research validation" — [Rework 2026](https://resources.rework.com/tools/ai-tools/best-ai-tools-for-teachers-2026) and [Kuraplan](https://kuraplan.com/blog/best-ai-tools-for-teachers-2026) (search summary)
- Cautions: features are unverified on the official site. Weak research base.

**17. Gizmo** | https://gizmo.ai/ | "AI quizzes that make studying easy." Turns notes, PDFs, PowerPoints and YouTube videos into flashcards and quizzes. Testimonials come from GCSE, A-level and AP students. | `education-tutor` | freemium (prices not on homepage; verify) | beginner | "Make a quiz from my history slides for GCSE revision."
- Features and audience from testimonials; no user counts, ratings or prices; spaced repetition not mentioned on the homepage — [Gizmo](https://gizmo.ai/)
- Listed in 2026 flashcard roundups as "Best for: Turning notes, PDFs, YouTube videos and PowerPoints into flashcards and AI quizzes in one app" — [Jotform best AI flashcard makers](https://www.jotform.com/ai/best-ai-flashcard-maker/) (search summary; attribution not confirmed)
- Cautions: little independent evidence of scale. It overlaps with Knowt.

**18. Shortform** | https://www.shortform.com/ | In-depth book guides with expert commentary, plus AI book and podcast guides. For serious nonfiction readers. | `summarization`, `education-tutor` (or NEW: `book-summaries`) | paid (trial) | intermediate | "Understand a dense nonfiction book chapter by chapter."
- Described as the "deeper option" with AI book and podcast guides; a 2025 review flags user complaints about billing and cancellations — [Shortform vs Blinkist vs Headway](https://www.shortform.com/blog/shortform-vs-blinkist-vs-headway/) and [Headway's Shortform review](https://makeheadway.com/blog/shortform-review) (both competitor-written)
- Cautions: billing and cancellation complaints. The AI features are add-ons.

**19. Babbel** | https://www.babbel.com/ | Structured language courses with AI-guided conversations, speech recognition and personalized review. | `language-learning` | paid (subscription) | beginner | "Follow a structured Spanish course with speaking practice."
- "Best for structure"; AI features include guided conversations, AI-powered speaking practice, speech recognition and personalized review; one reviewer says it is "not suitable for complete beginners building a solid foundation" — 2026 language-app roundups ([StoryLearning](https://storylearning.com/best-ai-language-learning-apps), [Upskillist](https://www.upskillist.com/blog/best-ai-language-learning-apps/); search summary)
- Cautions: official site not fetched. AI is a feature of a mainly human-designed course. The reviews conflict on beginner suitability.

**20. Memrise** | https://www.memrise.com/ | Vocabulary learning with short videos of native speakers, plus AI conversation features. | `language-learning` | freemium | beginner | "Learn everyday Japanese words and hear how locals say them."
- "Best for vocabulary and real voices"; "Memrise and Drops are strong for vocabulary but weak on speaking" — 2026 roundups ([StoryLearning](https://storylearning.com/best-ai-language-learning-apps); search summary)
- Cautions: official site not fetched, so the AI features and prices are unverified.

**21. Aila by Oak National Academy** | https://labs.thenational.academy/ | Free AI lesson assistant for teachers, grounded in Oak's UK national-curriculum content. It produces an editable lesson plan, slide deck, two quizzes, a worksheet and a glossary. | `education-tutor`, `presentations` | free | beginner (teachers) | "Draft a Year 8 science lesson with slides and quizzes in minutes."
- Free, beta, outputs, "reliable, pupil-safe results" claim; Oak admits glitches, no images, and uneven quality across subjects; one teacher estimated saving ~30 minutes per lesson — [Oak National Academy Labs](https://labs.thenational.academy/)
- Cautions: built for the England curriculum, so it is less useful elsewhere. Still in beta.

#### Considered but not listed (not verified, weak AI angle, or excluded)
- **Gauth** (gauthmath.com) — **deprioritized or excluded on cheating risk.** It is a photo-snap homework answer app owned by ByteDance. It reportedly held #1 in U.S. education downloads for six days in Q3 2025, has 4.9/5 on the App Store (1.67M reviews) but 2.1/5 on Trustpilot, and a reviewer warns that "regular use without engaging with the explanations can create a crutch" — [Dupple review](https://dupple.com/reviews/gauth-ai); [Unite.AI](https://www.unite.ai/gauthmath-review/) (search summary). Its pitch overlaps with "answer bots".
- **Mathway** — free tier "answer only"; Premium ~$9.99/mo (search summary of [Jotform](https://www.jotform.com/ai/best-math-ai/)). Same cheating concern, and weaker on teaching.
- **Anki** — top-ranked for long-term retention and free on desktop/Android ($24.99 on iOS), but it is an open-source flashcard app whose only "AI" is an ML scheduler (FSRS-6), so it is not an AI product in the catalog's sense — [Fast.io](https://fast.io/resources/best-ai-study-tools-2026/)
- **Headway** and **BeFreed** (book summaries) — Headway is "top pick for daily habit-building", but the sources say only Blinkist and BeFreed are clearly AI-driven, and BeFreed has only one comparison source — [AxeeTech](https://axeetech.com/best-book-summary-app-2025-befreed-vs-blinkist-vs-headway/) (search summary). Not verified.
- **Codecademy**, **Scrimba** (coding) — both well known; Codecademy has "AI hints" and Scrimba has interactive screencasts — [Scrimba article](https://scrimba.com/articles/best-ai-tools-and-courses-for-learning-to-code/) (competitor-written). Official AI features not verified.
- **Snorkl** (students explain reasoning by audio and get AI feedback) — [EducatorsTechnology / Teaching Channel guides via search](https://www.teachingchannel.com/wp-content/uploads/2026/08/The-Teachers-Guide-to-AI-Tools.pdf). Not verified.
- **Amira Learning** — research-backed K-3 reading tutor that grew out of CMU's Project LISTEN, but it is school-provided only with no consumer version — [KidsAITools](https://www.kidsaitools.com/en/articles/ai-reading-apps-struggling-readers) (search summary). It fits better if the catalog wants school-only tools.
- **Bluedot, Jamie, tl;dv, Otter** — recommended for lecture notes in 2026 roundups ([Bluedot blog](https://www.bluedothq.com/blog/ai-note-takers-for-students-and-lectures)) but **already in the catalog** (bluedot.json, jamie.json, tl-dv.json, otter-ai.json). Glean for Education (glean.co) was not checked; the catalog's glean.json is the enterprise product at glean.com.

### Inferences
- Suggested priority order: Knowt → Turbolearn → Studdy → Ello → Mimo → Talkpal → Langua → RemNote → Curipod → Eduaide → SchoolAI → Boot.dev → Symbolab → Read Along → Blinkist → the rest. Together these fill all four empty areas: coding education, children's reading, book summaries and exam prep.
- Tools with the strongest "learning, not cheating" design are Studdy (step-by-step whiteboard), Boot.dev (Socratic "Boots"), Curipod (no chatbot, teacher-controlled), Class Companion (feedback on drafts), Knowt and RemNote (retrieval practice and spaced repetition), and Ello. The catalog copy should stress those features.
- Most candidates fit under `education-tutor`, which already has 24 tools. If they are added, the category page will mix teacher tools, kids' apps and study apps. New capabilities would help browsing: `study-flashcards`, `learn-to-code`, `kids-learning`, `teacher-tools` and `book-summaries`. Per CLAUDE.md, only goal/task/interest ids are coupled to `firestore.rules`, so capability ids can be added without a rules change, though `validate-catalog.mjs` should be checked.
- Teacher-tool pricing is moving from individual paid plans to "free + district quote" (SchoolAI, Curipod, Class Companion), so pricing for these entries is best written as "freemium (schools pay)".

### Gaps
- The official pricing pages for Knowt, Gizmo, Turbolearn, Studdy, Ello, Mimo, Talkpal, Langua, SchoolAI, Curipod and Boot.dev show no prices in the fetched content. The prices above come from third parties or are missing, and need a check against each pricing page before writing entries.
- Blinkist and Class Companion blocked automated access (HTTP 403), so their facts come only from third-party sources.
- I found no EdSurge or Edutopia coverage naming these consumer tools in my searches. Common Sense Media evidence covers the teacher-assistant category, not individual student apps (apart from a 2021 review of an older Amira product).
- No independent efficacy studies were found for any consumer candidate. All learning-outcome numbers (Knowt AP pass rates, Studdy GPA, Ello's 88%, Curipod's 23 points) are vendor claims.
- Babbel, Memrise and Symbolab were not checked for current AI features beyond roundups and the homepage.

## Does each tool support learning rather than cheating?

### Takeaway
All 21 listed candidates are built around explanation, retrieval practice, feedback or teacher control. Answer-snapping homework apps (Gauth, Mathway's free tier) were deprioritized because independent reviewers flag them as crutches. Symbolab sits in between and should be described through its practice and hints features.

### Cited Findings
- Studdy: "works through it step by step on the whiteboard, so you can do the next one on your own" — [Studdy](https://studdyai.com/)
- Boot.dev's Boots "uses the socratic method to deepen your understanding, not hand out answers" — [Boot.dev](https://www.boot.dev/)
- Curipod: students have no accounts, "no AI chatbots," the teacher controls everything, and students revise after AI feedback within the class period — [Curipod](https://curipod.com/)
- Knowt and RemNote are built on spaced repetition and active recall. Distributed practice has a moderate-to-large effect on retention (d = 0.54, meta-analysis cited by the guide) — [Fast.io](https://fast.io/resources/best-ai-study-tools-2026/)
- By default ChatGPT "will write the answer if asked," and beginners need a tutor-mode prompt and the discipline to type code themselves. This is why dedicated coding tutors are preferable — [Scrimba, AI tools for learning to code](https://scrimba.com/articles/best-ai-tools-and-courses-for-learning-to-code/) (search summary)
- Gauth: "regular use without engaging with the explanations can create a crutch that hurts learning long-term" — [Dupple](https://dupple.com/reviews/gauth-ai) (search summary)
- Teacher assistants: Common Sense Media rated the category Moderate risk, calls for educator oversight of all AI output, advises limiting student data, and flags AI-generated IEPs as a legal and ethical risk — [Common Sense Media](https://www.commonsensemedia.org/press-releases/ai-teacher-assistants-need-better-safety-measures-common-sense-media-report-finds); [EdTech Innovation Hub](https://www.edtechinnovationhub.com/news/ai-teacher-assistants-carry-moderate-risk-in-classrooms-says-common-sense-assessment)
- Lecture recorders: "most universities allow AI note takers for personal learning ... but policies vary" — [ScreenApp](https://screenapp.io/blog/best-free-ai-lecture-note-takers) (search summary)

### Inferences
- Catalog "cons" for homework and solver tools should mention over-reliance. Cons for teacher tools should mention reviewing output and student-data limits. Cons for lecture recorders should mention consent and course rules.
- Kids' tools (Ello, Read Along) should be described as parent-supervised, and the privacy and safety pages should be checked before writing claims.

### Gaps
- None of the candidates publish independent audits of how often students use them to copy answers.

## Which learning areas have no or very few tools in the catalog now?

### Takeaway
Of 974 tools, 24 carry `education-tutor` (15 as main) and only 5 carry `language-learning` (all as main). Four learning areas have no dedicated tool at all: book summaries, beginner coding education, children's reading, and exam/test prep. Studying (flashcards and spaced repetition) and lecture notes for students each have effectively one live tool (StudyFetch). Teacher tools (~8) and math homework (~6) are the best covered.

### Cited Findings
Counts come from reading `src/data/tools/*.json` locally on 2026-12-06: capability counts plus a keyword scan of name, tagline and about, checked by hand.

| Area | Relevant tools in catalog now | Count |
|---|---|---|
| Homework / step-by-step (math, science) | Photomath, Brainly, Khanmigo, Synthesis Tutor (kids' math), Carnegie Learning, Century Tech; Wolfram Alpha (tagged `research-search` only) | ~6–7 |
| Studying: flashcards, quizzes, spaced repetition | StudyFetch; Quizlet Q-Chat (**product discontinued**, see below); NotebookLM makes quizzes and flashcards but is tagged `notes-knowledge` | 1 live dedicated |
| Lecture recording / notes for students | StudyFetch only. General meeting recorders (Otter, Bluedot, Jamie, tl;dv) sit under `meeting-notes` | 1 |
| Language learning | Duolingo Max, Speak, ELSA Speak, Praktika, LLPlayer | 5 |
| Reading and book summaries | 0 book-summary apps. Generic document readers and summarizers exist (Speechify, NaturalReader, ChatPDF, Wordtune Read, QuillBot Summarizer) | 0 |
| Learning for children | Synthesis Tutor (math) only; no reading tutor | 1 |
| Beginner coding education | 0. The 60 `code-assistant` tools write code for developers; none teach | 0 |
| Exam / test prep | 0 dedicated (keyword hits were false positives) | 0 |
| Teachers (lesson planning, grading, feedback) | MagicSchool, Brisk Teaching, Diffit, Gradescope, Cognii, Coursebox, Sendsteps, Khanmigo (teacher side); plus AI detectors GPTZero, Winston AI, Pangram | ~8 (+3 detectors) |

- **Stale catalog entry found:** `src/data/tools/quizlet-q-chat.json` (url https://quizlet.com/q-chat) describes Q-Chat, which Quizlet discontinued around June 30, 2025. Quizlet's current AI features are Learn mode, Quick Summary and Magic Notes — [Quizgecko](https://quizgecko.com/hi/blog/best-q-chat-alternative); [AI wiki guide](https://artificial-intelligence-wiki.com/industry-ai/ai-in-education/quizlet-q-chat-guide/) (search summary). Quizlet itself has 60M+ monthly active users and 500M+ flashcard sets, per its media kit as cited by [Fast.io](https://fast.io/resources/best-ai-study-tools-2026/).
- A 2026 guide refers to "Gemini Notebook (formerly NotebookLM)", priced free up to 50 notebooks with Plus at $19.99/month — [Fast.io](https://fast.io/resources/best-ai-study-tools-2026/). The catalog entry `notebook-llm.json` may need a name check.

### Inferences
- The fastest coverage wins: one or two tools each for coding education (Mimo, Boot.dev), children (Ello, Read Along), book summaries (Blinkist, Shortform), and studying and exam prep (Knowt, RemNote, Turbolearn). That adds about 9 tools across 4 empty areas.
- The Quizlet Q-Chat entry should be replaced with Quizlet itself (quizlet.com) or removed. Otherwise the catalog links to a dead feature in the thin study-tools area.
- Wolfram Alpha could also be tagged `education-tutor` so it shows up for homework help.

### Gaps
- The keyword scan may miss tools whose copy uses other words. Counts are a careful approximation, not an exhaustive audit.
- The NotebookLM → "Gemini Notebook" rename comes from a single source and was not confirmed on Google's site.
