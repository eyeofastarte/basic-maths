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

  return (
    <>
      <SeoHead
        title="Maths curriculum by year (Years 1–12)"
        description="Outline of typical mathematics content from Year 1 through Year 12: number, algebra, measurement, geometry, statistics, and senior calculus pathways. Use as a revision map alongside your official syllabus."
        path="/years"
        keywords="Year 1 maths, Year 12 maths, curriculum outline, Australian curriculum, secondary maths, primary maths"
        jsonLd={itemListLd}
      />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">
          Mathematics by year level
        </h1>
        <p className="mt-4 text-gray-600 max-w-3xl leading-relaxed dark:text-gray-300">
          These outlines summarise common progression across Australian-style schooling. They are not
          a replacement for your state or school syllabus—use them to spot gaps, plan revision, or
          discuss goals with teachers.
        </p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {YEAR_OUTLINES.map((y) => (
            <li key={y.year}>
              <Link
                to={`/years/${y.year}`}
                className="block h-full rounded-2xl border border-violet-100 bg-white p-5 shadow-sm hover:border-violet-200 hover:shadow-md transition-all dark:border-violet-900/50 dark:bg-slate-800/80 dark:hover:border-violet-700"
              >
                <h2 className="text-lg font-semibold text-violet-800 dark:text-violet-300">Year {y.year}</h2>
                <p className="mt-2 text-sm text-gray-600 line-clamp-3 dark:text-gray-300">{y.description}</p>
                <span className="inline-block mt-3 text-sm font-medium text-violet-600 dark:text-violet-400">
                  View outline →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
