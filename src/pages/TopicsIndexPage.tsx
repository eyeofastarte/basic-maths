import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";
import { TOPICS } from "../content/siteContent";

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
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">
          Maths topic guides
        </h1>
        <p className="mt-3 text-gray-600 max-w-2xl leading-relaxed dark:text-gray-300">
          Each page explains big ideas in plain language and suggests practical skills to practise.
          Use them alongside school work or our{" "}
          <Link to="/practice" className="text-violet-600 font-medium hover:underline dark:text-violet-400">
            addition drill
          </Link>
          .
        </p>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {TOPICS.map((t) => (
            <li key={t.slug}>
              <article className="h-full rounded-2xl border border-violet-100 bg-white p-6 shadow-sm hover:shadow-md hover:border-violet-200 transition-all dark:border-violet-900/50 dark:bg-slate-800/80 dark:hover:border-violet-700">
                <h2 className="text-xl font-semibold text-violet-800 dark:text-violet-300">
                  <Link to={`/topics/${t.slug}`} className="hover:underline">
                    {t.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed dark:text-gray-300">{t.description}</p>
                <Link
                  to={`/topics/${t.slug}`}
                  className="inline-block mt-4 text-sm font-medium text-violet-600 hover:underline dark:text-violet-400"
                >
                  Read guide →
                </Link>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
