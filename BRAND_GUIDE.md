# Brand guide & SEO growth plan

This document defines brand direction for the Basic Maths web app (Vite + React): interactive addition practice, topic guides, and Year 1–12 curriculum outlines. It is written for marketing, content, and product alignment—not as runtime documentation for the codebase.

---

## Part 1: Brand guide

### 1.1 Positioning (one sentence)

**We help families and students practise core maths and understand what to learn at each year level—free, fast, and without sign-up.**

### 1.2 Audience

| Segment | Need | What we offer |
|--------|------|----------------|
| Parents (primary) | Quick, trustworthy practice and “what should my child know?” | Addition drill + plain-language topic guides + year outlines |
| Students (Years 1–8) | Short sessions, clear feedback | Timed practice, streaks, simple UI |
| Teachers / tutors | Supplementary resource links | Topic pages and year strands as reference |

### 1.3 Voice and tone

- **Voice:** Clear, encouraging, neutral—school-friendly, not gimmicky.
- **Tone:** Australian English (“maths”, “Year 5”), short sentences, concrete examples.
- **Avoid:** Overpromising grades, medical claims, aggressive urgency, US-only terminology unless you add a localisation pass later.

### 1.4 SEO-optimised brand name (recommended)

**Primary recommendation: Basic Maths Australia**

| Criterion | Why it works |
|-----------|----------------|
| Search intent | “Basic maths” matches high-volume informational and practice queries; “Australia” signals curriculum/year-band relevance without stuffing keywords into every sentence. |
| Honesty | Matches the product: foundational practice and guides, not a full LMS. |
| Memorability | Three words; easy to say and type. |

**Alternatives (pick one positioning):**

| Name idea | SEO angle | Trade-off |
|-----------|-----------|-----------|
| **Year Maths Guide** | Targets “Year X maths” + curriculum intent | Less obvious for “addition practice” |
| **Maths Practice Hub** | “Practice” + hub pattern in titles | Generic; harder to own in snippets |
| **Primary Maths Practice** | Strong for primary drill intent | Under-sells secondary year outlines |

**Short public label (nav / logo text):** keep **Basic Maths** if brevity matters; use **Basic Maths Australia** in `<title>`, meta description, and H1 on the home page for differentiation in SERPs.

### 1.5 Domain name strategy

Domains should be short, pronounceable, and aligned with `.com.au` if the primary market is Australia (trust + local signals). Register a `.com` mirror if you expand internationally.

**Tier A (ideal patterns—verify availability and trademark):**

| Domain pattern | Rationale |
|----------------|-----------|
| `basicmaths.com.au` | Direct match to brand; strong for branded search |
| `basicmathsaustralia.com.au` | Explicit if `basicmaths` is taken |
| `basicmaths.au` | Short; check registry rules and cost |

**Tier B (if exact match unavailable):**

| Domain pattern | Rationale |
|----------------|-----------|
| `getbasicmaths.com.au` | Action verb; still readable |
| `basicmathspractice.com.au` | Emphasises the interactive product |
| `yearmathsguide.com.au` | Fits “Year 1–12” content pillar |

**Implementation note:** Set `VITE_SITE_URL` to the chosen production origin (no trailing slash) so canonical URLs, Open Graph, and `sitemap.xml` stay consistent.

### 1.6 Visual and UI brand (current product)

These reflect the live app and should stay consistent across landing pages and share images.

| Element | Direction |
|---------|-----------|
| **Primary colour** | Violet (`violet-600` / `violet-700` for actions and wordmark) |
| **Background** | Soft violet-tinted gradient into white (`from-violet-50/80 to-white`) |
| **Surfaces** | White with light violet borders; `rounded-2xl` cards, `rounded-xl` smaller controls |
| **Accessibility** | Maintain skip link, sufficient contrast on violet-on-white buttons |

### 1.7 Messaging pillars (use in meta and hero copy)

1. **Free practice** — No account required for core drill.
2. **Year-level clarity** — “What’s typical in Year X?” via outlines.
3. **Topic explainers** — Short guides that complement school language.

### 1.8 SEO snippet templates

**Home title pattern:**  
`Basic Maths Australia — Free addition practice & Year 1–12 maths guides`

**Home meta description pattern (≤ ~155 characters):**  
`Free single-digit addition practice plus plain-English maths topic guides and Year 1–12 outlines. No sign-up—built for Australian families and students.`

---

## Part 2: Marketing plan — scale SEO (months 2–6)

Treat months 1–2 as **foundation** (analytics, Search Console, indexation, internal linking). Months 3–6 **compound** with content depth, tools, and partnerships.

### 2.1 Objectives (measurable)

- **Organic:** Impressions and clicks on `/topics/*`, `/years/*`, and `/practice` (Search Console).
- **Engagement:** Practice sessions started, questions answered, return visits (privacy-preserving analytics).
- **Coverage:** Every major topic slug has one supporting long-tail article or FAQ block (on-site).

### 2.2 Phase overview

| Phase | Weeks | Focus |
|-------|-------|--------|
| **Foundation** | 1–8 | Technical SEO, sitemap, internal links, FAQ schema where appropriate, baseline content refresh |
| **Expansion** | 9–16 | New articles and tools targeting “year + topic” queries |
| **Acceleration** | 17–24 | Collaborations, backlinks, printable/social assets, iterative improvement |

---

### 2.3 Technical SEO (ongoing)

- Keep **one canonical URL** per page; align `index.html` defaults with `VITE_SITE_URL` in production.
- Ensure **sitemap** stays in sync with routes (`scripts/generate-sitemap.mjs` when slugs change).
- Add **breadcrumb JSON-LD** on topic and year pages if not already present (improves understanding, not a ranking guarantee).
- **Core Web Vitals:** lazy-load non-critical UI; keep LCP on practice route fast.

---

### 2.4 Article ideas (map to existing topic slugs + year pages)

Publish as new routes or blog-style `/articles/:slug` when you add a blog; until then, extend topic pages with “Read more” sections or dedicated child pages.

**Number sense & early primary**

- “Place value explained for parents: ones, tens, hundreds”
- “How to help your child count across tens (e.g. 27 → 35)”
- “Rounding in everyday life: shopping, time, measurement”

**Addition & subtraction**

- “Mental addition strategies: counting on vs partitioning”
- “Why we teach bridging through ten before the algorithm”
- “Subtraction as difference vs takeaway: language that helps”

**Multiplication & division**

- “Arrays and groups: introducing multiplication visually”
- “Division facts and the link to multiplication tables”

**Fractions, decimals, percentages**

- “Fractions on a number line: why it matters before algebra”
- “Decimals and money: a practical sequence for home”

**Measurement & geometry**

- “Metric units at home: length, mass, capacity activities”
- “Shapes and angles: vocabulary by year band”

**Data & probability**

- “Reading graphs with kids: sport, weather, simple surveys”

**Algebra & patterns**

- “Patterns before symbols: growing and repeating patterns”

**Year-level intent (landing expansions)**

- “What maths topics often appear in Year 4?” (unique intro + link into `/years/4` strands)
- One article per year **or** cluster Years 1–2, 3–4, etc., to avoid thin pages.

**Practice-specific (support `/practice`)**

- “How to use a 5-minute addition drill at home”
- “Building speed vs accuracy: what to prioritise in primary”

---

### 2.5 New pages and tools (high SEO leverage)

| Idea | SEO / user value |
|------|------------------|
| **Subtraction drill** (mirror addition UX) | Captures “subtraction practice online” |
| **Mixed operations / configurable range** | Long-tail “mental maths practice” |
| **Printable one-page sheets** (PDF) | “Worksheet” queries; natural share and link magnet |
| **Glossary** (`/glossary`) | Definitions rank for “what is …” queries; internal links to topics |
| **FAQ page** per major topic | FAQ schema eligibility; People Also Ask alignment |
| **“For teachers”** page | Resource lists, CC licensing note, safe classroom use |
| **Comparison hub** (ethical) | “How we differ from worksheet sites” — unique content, not competitor names in title spam |

Ship tools **one at a time** with dedicated titles and meta descriptions; each tool gets a **single clear H1** and internal links from Home and Topics.

---

### 2.6 Collaborations and link building

| Tactic | Execution |
|--------|-----------|
| **Parent blogs / podcasts** | Guest post or segment: “5-minute maths habits”; link to practice + one year outline |
| **Teacher resource roundups** | Offer free, no-login tool; ask for inclusion with correct brand name and URL |
| **Facebook groups / P&C** | Share one article + tool; avoid spam—answer questions first |
| **Tutoring centres** | Co-branded printable (their logo + your URL footer) |
| **Wikipedia / Wikimedia** | Only if you have genuinely notable, citable sources—do not spam |

Prioritise **relevant** domains (education, parenting, regional AU) over raw domain count.

---

### 2.7 Content calendar (example cadence)

| Month | Deliverable |
|-------|-------------|
| 2 | Refresh home + topic meta; publish 2 long-form articles; fix any crawl errors |
| 3 | Launch one new tool OR glossary MVP; publish 2 articles; 1 outreach campaign |
| 4 | Year-cluster articles (2–3); internal link pass from practice to related topic |
| 5 | Printable pack + landing page; teacher page; 2 collaborations |
| 6 | Retrospective: prune thin content; double down on top queries; update winners |

---

### 2.8 Risk and quality guardrails

- **Avoid thin programmatic pages:** Each URL should have unique, useful copy.
- **E-E-A-T:** Attribute curriculum notes to general Australian progression language; avoid claiming official endorsement unless true.
- **Kids’ privacy:** Do not collect unnecessary PII; align messaging with actual data practices.

---

### 2.9 Quick checklist before publishing any new page

- [ ] Unique `<title>` and meta description  
- [ ] One clear H1; logical H2s  
- [ ] Internal links to related topic/year/practice  
- [ ] Included in sitemap after route added  
- [ ] Mobile layout and keyboard UX checked on practice routes  

---

*Document version: 1.0 — aligned with product scope: addition practice, topic guides, Years 1–12 outlines.*
