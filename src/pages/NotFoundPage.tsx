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
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Page not found</h1>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          That URL does not match any page on this site. Try one of the links below.
        </p>
        <nav className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="rounded-2xl bg-violet-600 px-5 py-3 text-white font-semibold hover:bg-violet-700"
          >
            Home
          </Link>
          <Link
            to="/topics"
            className="rounded-2xl border border-violet-200 px-5 py-3 text-violet-700 font-semibold hover:bg-violet-50 dark:border-violet-700 dark:text-violet-200 dark:hover:bg-violet-950/50"
          >
            Topics
          </Link>
          <Link
            to="/years"
            className="rounded-2xl border border-violet-200 px-5 py-3 text-violet-700 font-semibold hover:bg-violet-50 dark:border-violet-700 dark:text-violet-200 dark:hover:bg-violet-950/50"
          >
            Years 1–12
          </Link>
        </nav>
      </div>
    </>
  );
}
