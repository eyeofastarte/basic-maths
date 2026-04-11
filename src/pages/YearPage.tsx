import type { ReactElement } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";
import { YEAR_OUTLINES } from "../content/siteContent";

const YEAR_BY_NUM: ReadonlyMap<number, (typeof YEAR_OUTLINES)[number]> = new Map(
  YEAR_OUTLINES.map((y) => [y.year, y])
);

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
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <nav className="text-sm text-gray-500 mb-6 dark:text-gray-400" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="hover:text-violet-600 dark:hover:text-violet-400">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/years" className="hover:text-violet-600 dark:hover:text-violet-400">
                Years 1–12
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-800 font-medium dark:text-gray-200">Year {outline.year}</li>
          </ol>
        </nav>

        <article>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">{outline.title}</h1>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed dark:text-gray-300">{outline.description}</p>

          <h2 className="mt-10 text-xl font-semibold text-violet-800 dark:text-violet-300">Typical content strands</h2>
          <ul className="mt-4 space-y-3">
            {outline.strands.map((s, i) => (
              <li
                key={i}
                className="flex gap-3 rounded-2xl border border-violet-100 bg-white px-4 py-3 text-gray-700 shadow-sm dark:border-violet-900/50 dark:bg-slate-800/80 dark:text-gray-300"
              >
                <span className="font-bold text-violet-400 shrink-0 dark:text-violet-500">{i + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap gap-3">
            {outline.year > 1 ? (
              <Link
                to={`/years/${outline.year - 1}`}
                className="rounded-2xl border border-violet-200 px-4 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50 dark:border-violet-700 dark:text-violet-200 dark:hover:bg-violet-950/50"
              >
                ← Year {outline.year - 1}
              </Link>
            ) : null}
            {outline.year < 12 ? (
              <Link
                to={`/years/${outline.year + 1}`}
                className="rounded-2xl border border-violet-200 px-4 py-2 text-sm font-medium text-violet-700 hover:bg-violet-50 dark:border-violet-700 dark:text-violet-200 dark:hover:bg-violet-950/50"
              >
                Year {outline.year + 1} →
              </Link>
            ) : null}
            <Link
              to="/practice"
              className="rounded-2xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
            >
              Addition practice
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
