/**
 * @file ToolChrome.tsx
 * @description Small shared UI bits used across every calculus tool page.
 *
 * - {@link ToolBreadcrumb}: Home → Calculus → Current tool breadcrumb.
 * - {@link RelatedTools}: card row linking to the other calculus tools.
 */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { CALCULUS_TOOLS } from "../../content/calculusContent";

/** Breadcrumb shown at the top of every tool page. */
export function ToolBreadcrumb({ current }: { current: string }): ReactElement {
  return (
    <nav className="text-xs text-slate-400 mb-6 dark:text-slate-500" aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
            Home
          </Link>
        </li>
        <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</li>
        <li>
          <Link
            to="/calculus"
            className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors"
          >
            Calculus
          </Link>
        </li>
        <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</li>
        <li className="text-slate-600 font-medium dark:text-slate-300">{current}</li>
      </ol>
    </nav>
  );
}

export interface RelatedToolsProps {
  /** Slug of the current tool (hidden from the list). */
  current: string;
}

/** Card grid linking to every other calculus tool. */
export function RelatedTools({ current }: RelatedToolsProps): ReactElement {
  const others = CALCULUS_TOOLS.filter((t) => t.slug !== current);
  return (
    <section className="mt-12 border-t border-slate-200/80 dark:border-slate-800/80 pt-8" aria-labelledby="related-calc">
      <h2
        id="related-calc"
        className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3"
      >
        Other calculus tools
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {others.map((tool) => (
          <li key={tool.slug}>
            <Link
              to={tool.path}
              className="group flex h-full items-start gap-3 rounded-xl border border-slate-200/80 bg-white p-4 hover:border-violet-200 hover:bg-violet-50/40 transition-colors dark:border-slate-700/50 dark:bg-slate-900 dark:hover:border-violet-700/60 dark:hover:bg-violet-950/20"
            >
              <div>
                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-violet-700 dark:text-slate-50 dark:group-hover:text-violet-300 transition-colors">
                  {tool.navLabel}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {tool.teaser}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
