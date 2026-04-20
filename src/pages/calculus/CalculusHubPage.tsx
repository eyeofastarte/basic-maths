/**
 * @file CalculusHubPage.tsx
 * @description Landing page for the calculus toolset at `/calculus`.
 *
 * Introduces the five interactive tools and the core calculus concepts that
 * link to them, with JSON-LD marking the page as an educational collection.
 */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../../components/SeoHead";
import { getSiteUrl } from "../../seo/siteMeta";
import {
  CALCULUS_CONCEPTS,
  CALCULUS_TOOLS,
  calculusHubSeo,
} from "../../content/calculusContent";

/** Lightweight inline SVG illustration for a tool card. */
function ToolIcon({ slug }: { slug: string }): ReactElement {
  const paths: Record<string, string> = {
    grapher:
      "M3 21h18M5 21V9l4-4 3 5 4-8 3 4v15",
    limits:
      "M4 17c3-8 6-8 8 0s5 8 8 0M12 17v4",
    derivatives:
      "M4 18L20 6M4 18h4m12 0V6",
    rules:
      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
    riemann:
      "M4 20V8h2v12H4zm4 0V5h2v15H8zm4 0V10h2v10h-2zm4 0V3h2v17h-2z",
  };
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={paths[slug] ?? paths.grapher} />
    </svg>
  );
}

/**
 * Hub for the interactive calculus toolkit: lists every tool with a short
 * blurb, plus a concept primer.
 *
 * @returns Hub page element.
 */
export function CalculusHubPage(): ReactElement {
  const base = getSiteUrl();

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: calculusHubSeo.title,
    url: `${base}/calculus`,
    description: calculusHubSeo.description,
  };

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: CALCULUS_TOOLS.map((tool, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: tool.title,
      url: `${base}${tool.path}`,
      description: tool.description,
    })),
  };

  return (
    <>
      <SeoHead
        title={calculusHubSeo.title}
        description={calculusHubSeo.description}
        path="/calculus"
        keywords={calculusHubSeo.keywords}
        titleOnly
        jsonLd={[collectionLd, itemListLd]}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        {/* Hero */}
        <div className="relative overflow-hidden bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-600/10" />
            <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-indigo-300/15 blur-3xl dark:bg-indigo-600/10" />
          </div>
          <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2">
              Interactive calculus
            </p>
            <h1 className="max-w-3xl text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08]">
              A full{" "}
              <span className="bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">
                calculus learning toolkit
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-600 leading-relaxed dark:text-slate-400">
              Five free, self-contained tools for every stage of single-variable calculus — from a
              first look at limits, through the derivative as a limit of secant slopes, to Riemann
              sums converging on the integral. Type in any function and start exploring.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/calculus/grapher"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-200/60 hover:bg-violet-700 active:scale-[0.98] transition-all dark:shadow-violet-900/40"
              >
                Open the grapher
              </Link>
              <Link
                to="/calculus/rules"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Drill derivative rules
              </Link>
            </div>
          </div>
        </div>

        {/* Tools grid */}
        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6" aria-labelledby="tools-heading">
          <div className="mb-8">
            <h2 id="tools-heading" className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              The tools
            </h2>
            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
              Pick a tool to open it. Each runs entirely in your browser — nothing is uploaded.
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {CALCULUS_TOOLS.map((tool) => (
              <li key={tool.slug}>
                <Link
                  to={tool.path}
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md hover:border-violet-200 hover:-translate-y-0.5 transition-all duration-200 dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300">
                      <ToolIcon slug={tool.slug} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 group-hover:text-violet-700 dark:text-slate-50 dark:group-hover:text-violet-300 transition-colors leading-snug">
                        {tool.title}
                      </h3>
                      <p className="mt-1 text-xs text-violet-600 dark:text-violet-400 font-medium uppercase tracking-wide">
                        {tool.navLabel}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed dark:text-slate-400">
                    {tool.teaser}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-violet-600 dark:text-violet-400 group-hover:gap-2 transition-all">
                    Open tool →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Concepts primer */}
        <section className="bg-white dark:bg-slate-950 border-t border-slate-200/80 dark:border-slate-800/80" aria-labelledby="concepts-heading">
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <div className="mb-8 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
                Primer
              </p>
              <h2 id="concepts-heading" className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                Core concepts, in one paragraph each
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Short definitions that connect the tools above to what you might see in class or in
                a senior secondary or first-year university course.
              </p>
            </div>

            <ol className="grid gap-4 sm:grid-cols-2">
              {CALCULUS_CONCEPTS.map((concept, i) => (
                <li
                  key={concept.heading}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50 p-5 dark:border-slate-800/80 dark:bg-slate-900/50"
                >
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-[11px] font-mono text-violet-600 dark:text-violet-400">
                      0{i + 1}
                    </span>
                    <h3 className="font-semibold text-slate-900 dark:text-slate-50">
                      {concept.heading}
                    </h3>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed dark:text-slate-300">
                    {concept.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </>
  );
}
