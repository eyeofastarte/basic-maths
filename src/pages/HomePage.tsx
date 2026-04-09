import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl, SITE_NAME } from "../seo/siteMeta";
import { homeSeo, TOPICS, YEAR_OUTLINES } from "../content/siteContent";
import { MATH_TOOLS } from "../content/mathTools";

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
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-2xl">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight">
            Learn maths with clarity
          </h1>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed">
            Drill single-digit addition, use calculators and converters in your browser, read friendly
            topic guides from number sense to calculus, and browse year-by-year outlines for Years
            1–12—all in one place.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/practice"
              className="inline-flex items-center justify-center rounded-2xl bg-violet-600 px-6 py-3 text-white font-semibold shadow-md shadow-violet-200 hover:bg-violet-700 transition-colors"
            >
              Start addition practice
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center justify-center rounded-2xl border-2 border-violet-200 bg-white px-6 py-3 text-violet-700 font-semibold hover:bg-violet-50 transition-colors"
            >
              Open maths tools
            </Link>
            <Link
              to="/topics"
              className="inline-flex items-center justify-center rounded-2xl border-2 border-violet-200 bg-white px-6 py-3 text-violet-700 font-semibold hover:bg-violet-50 transition-colors"
            >
              Browse maths topics
            </Link>
          </div>
        </div>

        <section className="mt-16" aria-labelledby="tools-heading">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 id="tools-heading" className="text-2xl font-bold text-gray-900">
              Popular maths tools
            </h2>
            <Link to="/tools" className="text-sm font-medium text-violet-600 hover:underline">
              All tools →
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MATH_TOOLS.map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/tools/${t.slug}`}
                  className="block h-full rounded-2xl border border-violet-100 bg-white p-5 shadow-sm hover:border-violet-200 hover:shadow-md transition-all"
                >
                  <h3 className="font-semibold text-violet-800">{t.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">{t.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16" aria-labelledby="topics-heading">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 id="topics-heading" className="text-2xl font-bold text-gray-900">
              Popular topic guides
            </h2>
            <Link to="/topics" className="text-sm font-medium text-violet-600 hover:underline">
              View all 10 topics →
            </Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {TOPICS.slice(0, 4).map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/topics/${t.slug}`}
                  className="block h-full rounded-2xl border border-violet-100 bg-white p-5 shadow-sm hover:border-violet-200 hover:shadow-md transition-all"
                >
                  <h3 className="font-semibold text-violet-800">{t.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">{t.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16" aria-labelledby="years-heading">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <h2 id="years-heading" className="text-2xl font-bold text-gray-900">
              Year level outlines
            </h2>
            <Link to="/years" className="text-sm font-medium text-violet-600 hover:underline">
              Open full list →
            </Link>
          </div>
          <p className="mt-2 text-gray-600 text-sm max-w-2xl">
            Each year page lists typical strands (number, measurement, geometry, data, and more) to
            help families and tutors plan revision. Align with your local syllabus for exact
            requirements.
          </p>
          <ul className="mt-6 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {YEAR_OUTLINES.map((y) => (
              <li key={y.year}>
                <Link
                  to={`/years/${y.year}`}
                  className="flex items-center justify-center rounded-xl border border-violet-100 bg-white py-3 text-sm font-semibold text-violet-700 hover:bg-violet-50 hover:border-violet-200 transition-colors"
                >
                  Year {y.year}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
