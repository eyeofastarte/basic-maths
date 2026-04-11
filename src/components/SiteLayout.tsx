import { useState } from "react";
import type { ReactElement } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { SITE_NAME } from "../seo/siteMeta";
import { TOPICS } from "../content/siteContent";
import { ThemeToggle } from "./ThemeToggle";

/**
 * Main chrome: top navigation, page content outlet, and a compact footer for internal links.
 *
 * @returns Layout wrapper for most routes.
 */
export function SiteLayout(): ReactElement {
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
    [
      "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
      isActive
        ? "bg-violet-600 text-white shadow-sm"
        : "text-gray-600 hover:bg-violet-50 hover:text-violet-700 dark:text-gray-300 dark:hover:bg-violet-950/50 dark:hover:text-violet-200",
    ].join(" ");

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-b from-violet-50/80 to-white dark:from-slate-950 dark:to-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:px-4 focus:py-2 focus:bg-violet-600 focus:text-white focus:rounded-xl"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-violet-100/80 bg-white/90 backdrop-blur-md dark:border-violet-900/50 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            to="/"
            className="text-lg font-bold text-violet-700 tracking-tight shrink-0 dark:text-violet-300"
            onClick={() => setMobileOpen(false)}
          >
            {SITE_NAME}
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <nav
              className="hidden md:flex items-center gap-1 flex-wrap justify-end"
              aria-label="Primary"
            >
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/practice" className={navLinkClass}>
                Addition
              </NavLink>
              <NavLink to="/times-tables" className={navLinkClass}>
                Times Tables
              </NavLink>
              <NavLink to="/free-games" className={navLinkClass}>
                Free Games
              </NavLink>
              <NavLink to="/topics" className={navLinkClass}>
                Topics
              </NavLink>
              <NavLink to="/years" className={navLinkClass}>
                Years 1–12
              </NavLink>
            </nav>

            <button
              type="button"
              className="md:hidden rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm font-medium text-violet-700 dark:border-violet-700 dark:bg-slate-800 dark:text-violet-200"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? "Close menu" : "Menu"}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div
            id="mobile-nav"
            className="md:hidden border-t border-violet-100 bg-white px-4 pb-4 pt-2 dark:border-violet-900/50 dark:bg-slate-900"
          >
            <nav className="flex flex-col gap-1" aria-label="Primary mobile">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Home
              </NavLink>
              <NavLink
                to="/practice"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                Addition
              </NavLink>
              <NavLink
                to="/times-tables"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                Times Tables
              </NavLink>
              <NavLink
                to="/free-games"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                Free Games
              </NavLink>
              <NavLink to="/topics" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Topics
              </NavLink>
              <NavLink to="/years" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Years 1–12
              </NavLink>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide pt-2 dark:text-gray-500">
                Quick topic links
              </p>
              <div className="flex flex-col gap-0.5 max-h-48 overflow-y-auto">
                {TOPICS.map((t) => (
                  <Link
                    key={t.slug}
                    to={`/topics/${t.slug}`}
                    className="text-sm text-violet-600 hover:underline py-1 dark:text-violet-400"
                    onClick={() => setMobileOpen(false)}
                  >
                    {t.navLabel}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-violet-100 bg-white/80 mt-auto dark:border-violet-900/50 dark:bg-slate-900/80">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
            <div>
              <p className="font-semibold text-violet-800 dark:text-violet-300">{SITE_NAME}</p>
              <p className="text-sm text-gray-500 mt-1 max-w-md dark:text-gray-400">
                Free addition practice plus plain-language guides across major maths strands and
                year-level outlines for planning revision.
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm" aria-label="Footer">
              <Link to="/topics" className="text-violet-600 hover:underline dark:text-violet-400">
                All topics
              </Link>
              <Link to="/years" className="text-violet-600 hover:underline dark:text-violet-400">
                Years 1–12
              </Link>
              <Link to="/practice" className="text-violet-600 hover:underline dark:text-violet-400">
                Addition
              </Link>
              <Link to="/times-tables" className="text-violet-600 hover:underline dark:text-violet-400">
                Times Tables
              </Link>
              <Link to="/free-games" className="text-violet-600 hover:underline dark:text-violet-400">
                Free Games
              </Link>
            </nav>
          </div>
          <p className="text-xs text-gray-400 mt-6 dark:text-gray-500">
            Curriculum notes are general guides only; always follow your school or state syllabus.
          </p>
        </div>
      </footer>
    </div>
  );
}
