import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";

/**
 * Friendly 404 with navigation back to main sections.
 *
 * @returns Not found route content.
 */
export function NotFoundPage(): ReactElement {
  return (
    <>
      <SeoHead
        title="Page not found"
        description="The page you requested could not be found. Browse maths topics, year outlines, or return to the home page."
        path="/404"
        titleOnly
      />
      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full text-center">
          {/* Large 404 display */}
          <div className="mb-6 select-none">
            <span className="text-8xl font-black bg-linear-to-r from-violet-300 to-indigo-300 bg-clip-text text-transparent dark:from-violet-700 dark:to-indigo-700">
              404
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Page not found
          </h1>
          <p className="mt-3 text-slate-500 dark:text-slate-400 leading-relaxed">
            That URL doesn't match any page on this site. Try one of the links below.
          </p>

          <nav className="mt-8 flex flex-col sm:flex-row gap-3 justify-center" aria-label="Recovery links">
            <Link
              to="/"
              className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-violet-200/50 hover:bg-violet-700 transition-colors dark:shadow-violet-900/30"
            >
              Go home
            </Link>
            <Link
              to="/topics"
              className="rounded-xl border border-slate-200/80 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Browse topics
            </Link>
            <Link
              to="/years"
              className="rounded-xl border border-slate-200/80 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Years 1–12
            </Link>
          </nav>
        </div>
      </div>
    </>
  );
}
