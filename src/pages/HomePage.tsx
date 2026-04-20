import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl, SITE_NAME } from "../seo/siteMeta";
import { homeSeo, TOPICS, YEAR_OUTLINES } from "../content/siteContent";

/** Book open icon. */
function BookIcon(): ReactElement {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}

/** Lightning bolt icon for CTA. */
function BoltIcon(): ReactElement {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  );
}

/**
 * Marketing-style home with links into practice, topics, and year outlines.
 *
 * @returns Home route content.
 */
export function HomePage(): ReactElement {
  const base = getSiteUrl();
  const webSiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: base,
    description: homeSeo.description,
  };

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: SITE_NAME,
    url: base,
    description: homeSeo.description,
  };

  return (
    <>
      <SeoHead
        title={homeSeo.title}
        description={homeSeo.description}
        path="/"
        keywords={homeSeo.keywords}
        titleOnly
        jsonLd={[webSiteLd, orgLd]}
      />

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-white dark:bg-slate-950">
        {/* Ambient glow orbs */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-32 -right-32 h-72 w-72 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-600/10" />
          <div className="absolute top-16 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-indigo-300/15 blur-3xl dark:bg-indigo-500/8" />
          <div className="absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-fuchsia-300/15 blur-3xl dark:bg-fuchsia-600/8" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28">
          {/* Free badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200/80 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700 dark:border-violet-800/50 dark:bg-violet-950/60 dark:text-violet-300">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-400 opacity-75 dark:bg-violet-500" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-violet-500" />
            </span>
            Free · No sign-up required
          </div>

          <h1 className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.1]">
            Maths practice and{" "}
            <span className="bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">
              guides for kids
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600 leading-relaxed dark:text-slate-400">
            Play free online maths games, drill addition and times tables, and explore topic guides
            from number sense to calculus — with year-by-year outlines for Years 1–12.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/practice"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200/60 hover:bg-violet-700 hover:shadow-violet-300/60 active:scale-[0.98] transition-all duration-150 dark:shadow-violet-900/40 dark:hover:shadow-violet-800/50"
            >
              <BoltIcon />
              Start practice
            </Link>
            <Link
              to="/calculus"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-200/80 bg-violet-50 px-6 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-100 hover:border-violet-300 active:scale-[0.98] transition-all duration-150 dark:border-violet-800/50 dark:bg-violet-950/40 dark:text-violet-200 dark:hover:bg-violet-900/40"
            >
              Explore calculus
            </Link>
            <Link
              to="/topics"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] transition-all duration-150 dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Browse topics
            </Link>
          </div>

          {/* Social proof strip */}
          <div className="mt-10 flex flex-wrap gap-6">
            {[
              { value: "10", label: "topic guides" },
              { value: "12", label: "year outlines" },
              { value: "Free", label: "forever" },
            ].map(({ value, label }) => (
              <div key={label} className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-slate-900 dark:text-slate-50">{value}</span>
                <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Topic guides ─────────────────────────────────────────────────── */}
      <div className="bg-slate-50 dark:bg-slate-900/40">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4 flex-wrap mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
                Topic guides
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Explore maths topics
              </h2>
            </div>
            <Link
              to="/topics"
              className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center gap-1 dark:text-violet-400 dark:hover:text-violet-300 transition-colors"
            >
              View all 10 topics →
            </Link>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {TOPICS.slice(0, 4).map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/topics/${t.slug}`}
                  className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md hover:border-violet-200 hover:-translate-y-0.5 transition-all duration-200 dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60 dark:shadow-none dark:hover:shadow-violet-950/20"
                >
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-950/60">
                    <BookIcon />
                    <span className="sr-only">Guide</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 group-hover:text-violet-700 dark:text-slate-50 dark:group-hover:text-violet-300 transition-colors leading-snug">
                      {t.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-500 line-clamp-2 leading-relaxed dark:text-slate-400">
                      {t.description}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Year level outlines ───────────────────────────────────────────── */}
      <div className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4 flex-wrap mb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
                Curriculum
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Year level outlines
              </h2>
            </div>
            <Link
              to="/years"
              className="text-sm font-medium text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300 transition-colors"
            >
              Open full list →
            </Link>
          </div>
          <p className="text-sm text-slate-500 max-w-2xl mb-8 leading-relaxed dark:text-slate-400">
            Each year page lists typical strands — number, measurement, geometry, data, and more — to
            help families and tutors plan revision. Align with your local syllabus.
          </p>

          <ul className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-12 gap-2">
            {YEAR_OUTLINES.map((y) => (
              <li key={y.year}>
                <Link
                  to={`/years/${y.year}`}
                  className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 py-3 px-1 text-center hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 active:scale-[0.96] transition-all dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60 dark:hover:bg-violet-950/30 dark:hover:text-violet-300"
                >
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 leading-none">Yr</span>
                  <span className="text-base font-bold text-slate-700 dark:text-slate-200 mt-0.5">{y.year}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
