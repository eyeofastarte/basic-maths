import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";
import { TOPICS } from "../content/siteContent";

/** Arrow right icon. */
function ArrowRightIcon(): ReactElement {
  return (
    <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
  );
}

/**
 * Lists every maths topic guide with summary and internal links.
 *
 * @returns Topics index route.
 */
export function TopicsIndexPage(): ReactElement {
  const base = getSiteUrl();
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Maths topic guides",
    numberOfItems: TOPICS.length,
    itemListElement: TOPICS.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${base}/topics/${t.slug}`,
    })),
  };

  return (
    <>
      <SeoHead
        title="Maths topic guides"
        description="Ten free guides covering number sense, operations, fractions, measurement, geometry, algebra, data, financial maths, and calculus—written for students and parents."
        path="/topics"
        keywords="maths topics, number sense, fractions, geometry, algebra, statistics, curriculum help"
        jsonLd={itemListLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        {/* Page hero */}
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2">
              Topic guides
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Maths topic guides
            </h1>
            <p className="mt-3 text-slate-600 max-w-2xl leading-relaxed dark:text-slate-400">
              Each guide explains big ideas in plain language and suggests practical skills to practise.
              Use them alongside school work or our{" "}
              <Link to="/practice" className="text-violet-600 font-medium hover:text-violet-700 hover:underline dark:text-violet-400">
                addition drill
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Topics grid */}
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
          <ul className="grid gap-4 sm:grid-cols-2">
            {TOPICS.map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/topics/${t.slug}`}
                  className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md hover:border-violet-200 hover:-translate-y-0.5 transition-all duration-200 dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60"
                >
                  {/* Icon area */}
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-violet-500/10 to-indigo-500/10 border border-violet-200/50 dark:from-violet-900/30 dark:to-indigo-900/30 dark:border-violet-800/40">
                    <span className="text-base font-bold text-violet-600 dark:text-violet-400" aria-hidden="true">
                      {t.navLabel.charAt(0)}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold text-slate-900 group-hover:text-violet-700 dark:text-slate-50 dark:group-hover:text-violet-300 transition-colors leading-snug">
                      {t.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500 leading-relaxed dark:text-slate-400">
                      {t.description}
                    </p>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet-600 group-hover:gap-2 transition-all dark:text-violet-400">
                      Read guide
                      <ArrowRightIcon />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
