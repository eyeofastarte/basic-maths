import type { ReactElement } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl } from "../seo/siteMeta";
import { TOPIC_BY_SLUG, TOPICS } from "../content/siteContent";

/**
 * Renders a single topic guide from {@link TOPIC_BY_SLUG}.
 *
 * @returns Topic article or redirect if slug is unknown.
 */
export function TopicPage(): ReactElement {
  const { slug } = useParams<{ slug: string }>();
  if (!slug) {
    return <Navigate to="/topics" replace />;
  }

  const topic = TOPIC_BY_SLUG.get(slug);
  if (!topic) {
    return <Navigate to="/topics" replace />;
  }

  const base = getSiteUrl();
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: topic.title,
    description: topic.description,
    url: `${base}/topics/${topic.slug}`,
    inLanguage: "en-AU",
    educationalLevel: "Primary and secondary",
    about: { "@type": "Thing", name: "Mathematics" },
  };

  return (
    <>
      <SeoHead
        title={topic.title}
        description={topic.description}
        path={`/topics/${topic.slug}`}
        keywords={topic.keywords}
        jsonLd={articleLd}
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
              <Link to="/topics" className="hover:text-violet-600 dark:hover:text-violet-400">
                Topics
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-800 font-medium dark:text-gray-200">{topic.navLabel}</li>
          </ol>
        </nav>

        <article>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-gray-100">{topic.title}</h1>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed dark:text-gray-300">{topic.description}</p>

          <div className="mt-8 space-y-4 text-gray-700 leading-relaxed dark:text-gray-300">
            {topic.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <h2 className="mt-10 text-xl font-semibold text-violet-800 dark:text-violet-300">What to practise</h2>
          <ul className="mt-3 list-disc pl-6 space-y-2 text-gray-700 dark:text-gray-300">
            {topic.bulletPoints.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>

          <div className="mt-12 flex flex-wrap gap-4 pt-8 border-t border-violet-100 dark:border-violet-900/50">
            <Link
              to="/practice"
              className="inline-flex rounded-2xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
            >
              Try addition practice
            </Link>
            <Link
              to="/topics"
              className="inline-flex rounded-2xl border border-violet-200 px-5 py-2.5 text-sm font-semibold text-violet-700 hover:bg-violet-50 transition-colors dark:border-violet-700 dark:text-violet-200 dark:hover:bg-violet-950/50"
            >
              All topics
            </Link>
          </div>

          <section className="mt-12" aria-labelledby="related-topics">
            <h2 id="related-topics" className="text-sm font-semibold text-gray-500 uppercase tracking-wide dark:text-gray-400">
              More topics
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {TOPICS.filter((t) => t.slug !== topic.slug).map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/topics/${t.slug}`}
                    className="inline-block rounded-xl bg-violet-50 px-3 py-1.5 text-sm text-violet-700 hover:bg-violet-100 transition-colors dark:bg-violet-950/50 dark:text-violet-200 dark:hover:bg-violet-900/50"
                  >
                    {t.navLabel}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </>
  );
}
