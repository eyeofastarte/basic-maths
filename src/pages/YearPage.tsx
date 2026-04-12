import type { ReactElement } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";
import { YEAR_OUTLINES } from "../content/siteContent";

const YEAR_BY_NUM: ReadonlyMap<number, (typeof YEAR_OUTLINES)[number]> = new Map(
  YEAR_OUTLINES.map((y) => [y.year, y])
);

/**
 * Returns an accent colour set based on year range.
 *
 * @param year - School year number.
 * @returns Object with Tailwind colour classes for each UI element.
 */
function getYearColors(year: number): { badge: string; number: string; border: string; bullet: string } {
  if (year <= 3) {
    return {
      badge: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
      number: "text-emerald-700 dark:text-emerald-400",
      border: "border-emerald-200/60 dark:border-emerald-800/40",
      bullet: "bg-emerald-400 dark:bg-emerald-500",
    };
  }
  if (year <= 6) {
    return {
      badge: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
      number: "text-sky-700 dark:text-sky-400",
      border: "border-sky-200/60 dark:border-sky-800/40",
      bullet: "bg-sky-400 dark:bg-sky-500",
    };
  }
  if (year <= 9) {
    return {
      badge: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
      number: "text-violet-700 dark:text-violet-400",
      border: "border-violet-200/60 dark:border-violet-800/40",
      bullet: "bg-violet-400 dark:bg-violet-500",
    };
  }
  return {
    badge: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
    number: "text-rose-700 dark:text-rose-400",
    border: "border-rose-200/60 dark:border-rose-800/40",
    bullet: "bg-rose-400 dark:bg-rose-500",
  };
}

/**
 * Displays strand bullets for one school year.
 *
 * @returns Year outline route or redirect when year is invalid.
 */
export function YearPage(): ReactElement {
  const { year: yearParam } = useParams<{ year: string }>();
  const yearNum = yearParam ? parseInt(yearParam, 10) : NaN;
  const outline = !isNaN(yearNum) ? YEAR_BY_NUM.get(yearNum) : undefined;

  if (!outline) {
    return <Navigate to="/years" replace />;
  }

  const colors = getYearColors(outline.year);

  const base = getSiteUrl();
  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: outline.title,
    description: outline.description,
    url: `${base}/years/${outline.year}`,
    educationalLevel: `Year ${outline.year}`,
    provider: { "@type": "Organization", name: "Basic Maths" },
  };

  return (
    <>
      <SeoHead
        title={`Year ${outline.year} maths outline`}
        description={outline.description}
        path={`/years/${outline.year}`}
        keywords={outline.keywords}
        jsonLd={courseLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">

          {/* Breadcrumb */}
          <nav className="text-xs text-slate-400 mb-7 dark:text-slate-500" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link to="/" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</li>
              <li>
                <Link to="/years" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  Years 1–12
                </Link>
              </li>
              <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</li>
              <li className="text-slate-600 font-medium dark:text-slate-300">Year {outline.year}</li>
            </ol>
          </nav>

          <article>
            {/* Article header */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-8">
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold mb-3 ${colors.badge}`}>
                Primary · Year {outline.year}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                {outline.title}
              </h1>
              <p className="mt-2.5 text-slate-500 leading-relaxed dark:text-slate-400 text-sm">
                {outline.description}
              </p>
            </div>

            {/* Content strands */}
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest dark:text-slate-400 mb-4">
              Typical content strands
            </h2>
            <ul className="space-y-2.5">
              {outline.strands.map((s, i) => (
                <li
                  key={i}
                  className={`flex items-start gap-3 rounded-xl border bg-white px-4 py-3.5 shadow-sm dark:bg-slate-900 ${colors.border}`}
                >
                  <span className={`mt-2 flex h-1.5 w-1.5 shrink-0 rounded-full ${colors.bullet}`} aria-hidden="true" />
                  <span className="text-sm text-slate-700 leading-relaxed dark:text-slate-300">{s}</span>
                </li>
              ))}
            </ul>

            {/* Navigation row */}
            <div className="mt-10 flex flex-wrap gap-2.5">
              {outline.year > 1 ? (
                <Link
                  to={`/years/${outline.year - 1}`}
                  className="rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  ← Year {outline.year - 1}
                </Link>
              ) : null}
              {outline.year < 12 ? (
                <Link
                  to={`/years/${outline.year + 1}`}
                  className="rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors shadow-sm dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Year {outline.year + 1} →
                </Link>
              ) : null}
              <Link
                to="/practice"
                className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200/50 hover:bg-violet-700 transition-colors dark:shadow-violet-900/30"
              >
                Addition practice
              </Link>
            </div>
          </article>
        </div>
      </div>
    </>
  );
}
