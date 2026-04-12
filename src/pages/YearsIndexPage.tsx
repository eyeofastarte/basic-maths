import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";
import { YEAR_OUTLINES } from "../content/siteContent";

/**
 * Hub page linking to each Year 1–12 curriculum outline.
 *
 * @returns Years index route.
 */
export function YearsIndexPage(): ReactElement {
  const base = getSiteUrl();
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Mathematics year level outlines (Years 1–12)",
    numberOfItems: YEAR_OUTLINES.length,
    itemListElement: YEAR_OUTLINES.map((y, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: y.title,
      url: `${base}/years/${y.year}`,
    })),
  };

  /** Returns a subtle accent class per year range for visual interest. */
  function yearAccentClass(year: number): string {
    if (year <= 3) return "dark:from-emerald-900/20 dark:to-teal-900/20 from-emerald-50 to-teal-50 border-emerald-200/60 dark:border-emerald-800/40 hover:border-emerald-300 dark:hover:border-emerald-700/60";
    if (year <= 6) return "dark:from-sky-900/20 dark:to-blue-900/20 from-sky-50 to-blue-50 border-sky-200/60 dark:border-sky-800/40 hover:border-sky-300 dark:hover:border-sky-700/60";
    if (year <= 9) return "dark:from-violet-900/20 dark:to-indigo-900/20 from-violet-50 to-indigo-50 border-violet-200/60 dark:border-violet-800/40 hover:border-violet-300 dark:hover:border-violet-700/60";
    return "dark:from-rose-900/20 dark:to-pink-900/20 from-rose-50 to-pink-50 border-rose-200/60 dark:border-rose-800/40 hover:border-rose-300 dark:hover:border-rose-700/60";
  }

  function yearNumColor(year: number): string {
    if (year <= 3) return "text-emerald-700 dark:text-emerald-400";
    if (year <= 6) return "text-sky-700 dark:text-sky-400";
    if (year <= 9) return "text-violet-700 dark:text-violet-400";
    return "text-rose-700 dark:text-rose-400";
  }

  return (
    <>
      <SeoHead
        title="Maths curriculum by year (Years 1–12)"
        description="Outline of typical mathematics content from Year 1 through Year 12: number, algebra, measurement, geometry, statistics, and senior calculus pathways. Use as a revision map alongside your official syllabus."
        path="/years"
        keywords="Year 1 maths, Year 12 maths, curriculum outline, Australian curriculum, secondary maths, primary maths"
        jsonLd={itemListLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        {/* Page hero */}
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2">
              Curriculum
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Mathematics by year level
            </h1>
            <p className="mt-3 text-slate-600 max-w-3xl leading-relaxed dark:text-slate-400">
              These outlines summarise common progression across Australian-style schooling. They are not
              a replacement for your state or school syllabus — use them to spot gaps, plan revision, or
              discuss goals with teachers.
            </p>

            {/* Legend */}
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-medium">
              {[
                { label: "Years 1–3", color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
                { label: "Years 4–6", color: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400" },
                { label: "Years 7–9", color: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" },
                { label: "Years 10–12", color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
              ].map(({ label, color }) => (
                <span key={label} className={`inline-flex items-center rounded-full px-2.5 py-1 ${color}`}>
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Years grid */}
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {YEAR_OUTLINES.map((y) => (
              <li key={y.year}>
                <Link
                  to={`/years/${y.year}`}
                  className={`group flex h-full flex-col rounded-2xl border bg-linear-to-br p-5 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${yearAccentClass(y.year)}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h2 className={`text-xl font-black tracking-tight ${yearNumColor(y.year)}`}>
                      Year {y.year}
                    </h2>
                    <span className="text-slate-400 dark:text-slate-600 mt-0.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true">
                      →
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed dark:text-slate-400 flex-1">
                    {y.description}
                  </p>
                  <span className="inline-block mt-3 text-xs font-semibold text-slate-500 dark:text-slate-500">
                    View outline →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
