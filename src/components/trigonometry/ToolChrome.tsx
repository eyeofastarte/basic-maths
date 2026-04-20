/**
 * @file ToolChrome.tsx
 * @description Breadcrumb and related-tools cards for every trig page.
 */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { TRIG_TOOLS } from "../../content/trigContent";

export function TrigBreadcrumb({ current }: { current: string }): ReactElement {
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
          <Link to="/trigonometry" className="hover:text-violet-600 dark:hover:text-violet-400 transition-colors">
            Trigonometry
          </Link>
        </li>
        <li aria-hidden="true" className="text-slate-300 dark:text-slate-600">/</li>
        <li className="text-slate-600 font-medium dark:text-slate-300">{current}</li>
      </ol>
    </nav>
  );
}

export function TrigRelated({ current }: { current: string }): ReactElement {
  const others = TRIG_TOOLS.filter((t) => t.slug !== current);
  return (
    <section className="mt-12 border-t border-slate-200/80 dark:border-slate-800/80 pt-8" aria-labelledby="related-trig">
      <h2
        id="related-trig"
        className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-3"
      >
        Other trigonometry tools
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
