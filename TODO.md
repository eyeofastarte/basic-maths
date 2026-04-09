# TODO — Roadmap to a Successful Maths Learning Business

Competitive landscape: Prodigy, Khan Academy Kids, Mathletics, SplashLearn, Times Tables Rock Stars.
This roadmap is ordered roughly by priority and dependency.

---

## 🏗️ Phase 1 — Solid Foundation (MVP+)
*Get the core product right before acquiring users.*

- [ ] **More operations** — subtraction, multiplication, division modes selectable per session
- [ ] **Difficulty levels** — Easy (1–5), Medium (1–9), Hard (two-digit numbers)
- [ ] **Timed mode** — optional countdown timer per question or per session (e.g. 60-second blitz)
- [ ] **Sound effects** — satisfying audio on correct/wrong answers and streak milestones (use Howler.js)
- [ ] **Animations** — celebrate streaks with confetti (canvas-confetti) and number pop-in transitions
- [ ] **Keyboard shortcut hints** — show "press Enter to skip" hint on first visit
- [ ] **Mobile-first polish** — test on iOS Safari and Android Chrome; fix any virtual keyboard layout issues
- [ ] **Dark mode** — respect `prefers-color-scheme` and add a manual toggle
- [ ] **Favicon & PWA manifest** — replace placeholder favicon; add `manifest.json` so it installs as a PWA
- [ ] **Offline support** — add a Vite PWA plugin (`vite-plugin-pwa`) with a service worker so it works without internet

---

## 👤 Phase 2 — Local Mocked User Accounts & Profiles
*Required before monetisation. Enables personalisation and retention.*

- [ ] **Mocked user accounts** — sign-up / login with email+password and Google OAuth (use Clerk or Supabase Auth)
- [ ] **Mocked child profiles** — a parent account can create multiple child profiles, each with their own progress
- [ ] **Mocked avatar picker** — fun animal/character avatars for child profiles
- [ ] **Mocked persistent progress** — save score, streak records, and unlocked achievements to a database (Supabase or PlanetScale)
- [ ] **Mocked session history** — per-profile log of past sessions (date, operation, accuracy, questions answered)
- [ ] **Mocked parental dashboard** — parents see all child profiles' progress, time spent, weak areas
- [ ] **Mocked age/grade input** — tailor default difficulty and operations to the child's school year

---

## 🎮 Phase 3 — Engagement & Retention
*The reason kids come back. This is where competitors win.*

- [ ] **XP & levelling system** — earn XP per correct answer; level up unlocks cosmetics and harder content
- [ ] **Achievements / badges** — "First 10 correct", "7-day streak", "100% accuracy session", etc.
- [ ] **Daily goals** — configurable daily question target with a progress ring; push/email reminder on miss
- [ ] **Streak calendar** — GitHub-style heatmap of daily practice (motivates consistency)
- [ ] **Leaderboard** — opt-in class or friend leaderboard (weekly, all-time)
- [ ] **Adaptive difficulty** — track per-number accuracy; surface numbers the child struggles with more often
- [ ] **Reward shop** — spend earned coins on avatar items, themes, or animated backgrounds
- [ ] **Story/quest mode** — wrap questions in a narrative (e.g. "help the robot collect stars") for younger children

---

## 🏫 Phase 4 — Education Sector (B2B)
*The highest-value customer segment. Schools pay per pupil per year.*

- [ ] **Teacher accounts** — create a class, add pupils, assign homework sets
- [ ] **Homework assignments** — teacher sets "practice 7× table for 10 minutes by Friday"
- [ ] **Class progress view** — teacher sees every pupil's accuracy heatmap per number/operation
- [ ] **CSV pupil import** — bulk-add pupils from a spreadsheet (standard in schools)
- [ ] **GDPR / COPPA compliance** — children's data handling policy, parental consent flow, data deletion
- [ ] **Accessibility (WCAG 2.1 AA)** — full keyboard navigation, screen reader support, sufficient colour contrast
- [ ] **LMS integration** — Google Classroom and Microsoft Teams for Education SSO and grade passback
- [ ] **Printable reports** — PDF progress report per pupil for parent evenings

---

## 💰 Phase 5 — Monetisation
*Only add paywalls once the product is genuinely valuable.*

- [ ] **Freemium model** — free tier: addition only, 1 child profile; paid: all operations, unlimited profiles, detailed analytics
- [ ] **Subscription billing** — monthly/annual plans via Stripe; family plan and school plan tiers
- [ ] **School site licence** — annual per-pupil pricing with volume discounts; invoice payment option
- [ ] **App Store presence** — React Native or Capacitor wrapper for iOS/Android (increases perceived legitimacy and discoverability)
- [ ] **Referral programme** — parents refer other parents; both get a free month

---

## 📈 Phase 6 — Growth & Marketing
*Distribution is as important as the product.*

- [ ] **Landing page** — proper marketing site separate from the app (Next.js or Astro); SEO-optimised
- [ ] **Blog / content marketing** — "How to help your child learn times tables" articles targeting parent search queries
- [ ] **Social sharing** — "My child just hit a 50-question streak!" shareable card (og:image generated server-side)
- [ ] **Email onboarding sequence** — welcome, day-3 tip, day-7 streak reminder, day-30 progress summary
- [ ] **Analytics** — Plausible or PostHog for privacy-friendly product analytics; track funnel drop-off
- [ ] **A/B testing infrastructure** — test onboarding flows, pricing pages, and feature discoverability
- [ ] **App review prompts** — prompt happy users (high streak) to leave an App Store / Google Play review
- [ ] **Teacher referral network** — teachers who refer other teachers get free school licences

---

## 🔧 Phase 7 — Technical Scaling
*Needed once user numbers grow.*

- [ ] **Monorepo setup** — split into `apps/web`, `apps/marketing`, `packages/ui`, `packages/core` (Turborepo)
- [ ] **Component library** — extract shared UI into a Storybook-documented design system
- [ ] **E2E tests** — Playwright tests for critical flows (login, complete a session, view progress)
- [ ] **Unit tests** — Vitest for `generateQuestion`, scoring logic, adaptive difficulty algorithm
- [ ] **CI/CD pipeline** — GitHub Actions: lint → type-check → test → deploy preview → deploy production
- [ ] **Error monitoring** — Sentry for runtime errors in production
- [ ] **Performance budget** — Lighthouse CI gate; keep LCP < 2.5s and bundle < 150 kB
- [ ] **Internationalisation (i18n)** — English first, then Spanish, French, German (large school markets)
- [ ] **Content delivery** — Cloudflare R2 for audio/image assets; edge caching for API responses

---

## 📋 Immediate Next Steps (start here)

1. [ ] Add subtraction mode — highest-impact feature with least effort
2. [ ] Add PWA manifest + service worker — makes the app installable, zero backend needed
3. [ ] Add sound effects — biggest engagement uplift for children, one afternoon of work
4. [ ] Set up Supabase project — unblocks all auth and persistence work
5. [ ] Write a proper landing page — needed before any marketing or school outreach
