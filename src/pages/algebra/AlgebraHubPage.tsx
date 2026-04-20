/**
 * @file AlgebraHubPage.tsx
 * @description Landing page for the `/algebra` toolkit.
 */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../../components/SeoHead";
import { getSiteUrl } from "../../seo/siteMeta";
import { ALGEBRA_TOOLS, algebraHubSeo } from "../../content/algebraContent";

export function AlgebraHubPage(): ReactElement {
  const base = getSiteUrl();
  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: algebraHubSeo.title,
    url: `${base}/algebra`,
    description: algebraHubSeo.description,
  };
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: ALGEBRA_TOOLS.map((tool, i) => ({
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
        title={algebraHubSeo.title}
        description={algebraHubSeo.description}
        path="/algebra"
        keywords={algebraHubSeo.keywords}
        titleOnly
        jsonLd={[collectionLd, itemListLd]}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="relative overflow-hidden bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-400/15 blur-3xl dark:bg-violet-600/10" />
            <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-indigo-300/15 blur-3xl dark:bg-indigo-600/10" />
          </div>
          <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-2">
              Interactive algebra
            </p>
            <h1 className="max-w-3xl text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.08]">
              A full{" "}
              <span className="bg-linear-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">
                algebra toolkit
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-600 leading-relaxed dark:text-slate-400">
              Five free, self-contained tools that parallel the calculus set — from a
              step-by-step equation solver to a polynomial factoriser drill. Every page runs
              entirely in your browser.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/algebra/solver"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-200/60 hover:bg-violet-700 active:scale-[0.98] transition-all dark:shadow-violet-900/40"
              >
                Open the equation solver
              </Link>
              <Link
                to="/algebra/quadratic"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98] transition-all dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Play with quadratics
              </Link>
            </div>
          </div>
        </div>

        <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
          <ul className="grid gap-4 sm:grid-cols-2">
            {ALGEBRA_TOOLS.map((tool) => (
              <li key={tool.slug}>
                <Link
                  to={tool.path}
                  className="group flex h-full flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm hover:shadow-md hover:border-violet-200 hover:-translate-y-0.5 transition-all duration-200 dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-300 font-mono font-semibold">
                      {tool.slug.charAt(0).toUpperCase()}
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
      </div>
    </>
  );
}
