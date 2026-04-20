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
                <Link to="/topics" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
                  Topics
                </Link>
              </li>
              <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</li>
              <li className="text-slate-600 font-medium dark:text-slate-300">{topic.navLabel}</li>
            </ol>
          </nav>

          {/* Article */}
          <article>
            {/* Article header card */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-8">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-violet-500/10 to-indigo-500/10 border border-violet-200/50 dark:from-violet-900/30 dark:to-indigo-900/30 dark:border-violet-800/40">
                  <span className="text-lg font-bold text-violet-600 dark:text-violet-400" aria-hidden="true">
                    {topic.navLabel.charAt(0)}
                  </span>
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-tight">
                    {topic.title}
                  </h1>
                  <p className="mt-2 text-slate-500 leading-relaxed dark:text-slate-400 text-sm">
                    {topic.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-4 text-slate-700 leading-relaxed dark:text-slate-300 text-[0.9375rem]">
              {topic.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {/* What to practise */}
            <div className="mt-8 rounded-2xl border border-violet-200/60 bg-violet-50/60 p-5 dark:border-violet-800/40 dark:bg-violet-950/20">
              <h2 className="text-sm font-semibold text-violet-800 dark:text-violet-300 mb-3 flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
                What to practise
              </h2>
              <ul className="space-y-2">
                {topic.bulletPoints.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                    <span className="mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400 dark:bg-violet-500" aria-hidden="true" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA row */}
            <div className="mt-10 flex flex-wrap gap-3 pt-8 border-t border-slate-200/80 dark:border-slate-800/80">
              {topic.slug === "calculus-intro" ? (
                <Link
                  to="/calculus"
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200/50 hover:bg-violet-700 transition-colors dark:shadow-violet-900/30"
                >
                  Open the calculus toolkit
                </Link>
              ) : (
                <Link
                  to="/practice"
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200/50 hover:bg-violet-700 transition-colors dark:shadow-violet-900/30"
                >
                  Try addition practice
                </Link>
              )}
              <Link
                to="/topics"
                className="inline-flex items-center rounded-xl border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                All topics
              </Link>
            </div>

            {/* Related topics */}
            <section className="mt-10" aria-labelledby="related-topics">
              <h2
                id="related-topics"
                className="text-xs font-semibold text-slate-400 uppercase tracking-widest dark:text-slate-500 mb-3"
              >
                More topics
              </h2>
              <ul className="flex flex-wrap gap-2">
                {TOPICS.filter((t) => t.slug !== topic.slug).map((t) => (
                  <li key={t.slug}>
                    <Link
                      to={`/topics/${t.slug}`}
                      className="inline-block rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 transition-colors dark:border-slate-700/50 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-violet-700/60 dark:hover:bg-violet-950/30 dark:hover:text-violet-300"
                    >
                      {t.navLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        </div>
      </div>
    </>
  );
}
