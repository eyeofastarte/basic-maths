import { useState } from "react";
import type { ReactElement } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";

import { SITE_NAME } from "../seo/siteMeta";
import { TOPICS } from "../content/siteContent";
import { ThemeToggle } from "./ThemeToggle";

/** Primary navigation items shared by desktop and mobile menus. */
const NAV_ITEMS: { to: string; label: string; end?: boolean }[] = [
  { to: "/", label: "Home", end: true },
  { to: "/me", label: "Your maths" },
  { to: "/review", label: "Review" },
  { to: "/practice", label: "Drills" },
  { to: "/algebra", label: "Algebra" },
  { to: "/trigonometry", label: "Trigonometry" },
  { to: "/calculus", label: "Calculus" },
  { to: "/topics", label: "Topics" },
];

/**
 * Main chrome: top navigation, page content outlet, and a compact footer for internal links.
 *
 * @returns Layout wrapper for most routes.
 */
export function SiteLayout(): ReactElement {
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
    [
      "rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-150",
      isActive
        ? "bg-violet-600 text-white shadow-sm"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/80",
    ].join(" ");

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:px-4 focus:py-2 focus:bg-violet-600 focus:text-white focus:rounded-xl"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group"
            onClick={() => setMobileOpen(false)}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-linear-to-br from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-sm group-hover:shadow-violet-300/50 dark:group-hover:shadow-violet-600/30 transition-shadow">
              ∑
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              {SITE_NAME}
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            {/* Desktop nav */}
            <nav
              className="hidden md:flex items-center gap-0.5"
              aria-label="Primary"
            >
              {NAV_ITEMS.map(({ to, label, end }) => (
                <NavLink key={to} to={to} end={end} className={navLinkClass}>
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="hidden md:block h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1.5" />

            <ThemeToggle />

            {/* Mobile hamburger */}
            <button
              type="button"
              className="md:hidden rounded-lg border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ml-1"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen ? (
          <div
            id="mobile-nav"
            className="md:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-xl px-4 pb-5 pt-3 dark:border-slate-800/80 dark:bg-slate-950/95"
          >
            <nav className="flex flex-col gap-0.5" aria-label="Primary mobile">
              {NAV_ITEMS.map(({ to, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  {label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2.5 dark:text-slate-500">
                Quick topic links
              </p>
              <div className="flex flex-wrap gap-1.5">
                {TOPICS.map((t) => (
                  <Link
                    key={t.slug}
                    to={`/topics/${t.slug}`}
                    className="text-xs rounded-md bg-violet-50 px-2.5 py-1 text-violet-700 hover:bg-violet-100 transition-colors dark:bg-violet-950/50 dark:text-violet-300 dark:hover:bg-violet-900/50"
                    onClick={() => setMobileOpen(false)}
                  >
                    {t.navLabel}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900">
        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            {/* Brand block */}
            <div className="max-w-xs">
              <Link to="/" className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-linear-to-br from-violet-600 to-indigo-600 text-white text-xs font-bold">
                  ∑
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-50">{SITE_NAME}</span>
              </Link>
              <p className="mt-3 text-sm text-slate-500 leading-relaxed dark:text-slate-400">
                Free maths practice and plain-language guides from Year 1 through Year 12.
              </p>
            </div>

            {/* Links grid */}
            <div className="grid grid-cols-2 gap-x-12 gap-y-1 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 mb-3 uppercase tracking-wider">
                  Practice
                </p>
                <div className="flex flex-col gap-2">
                  <Link to="/practice" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Addition
                  </Link>
                  <Link to="/subtraction" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Subtraction
                  </Link>
                  <Link to="/times-tables" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Times Tables
                  </Link>
                  <Link to="/division" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Division
                  </Link>
                  <Link to="/review" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Daily review
                  </Link>
                  <Link to="/me" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Your dashboard
                  </Link>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-50 mb-3 uppercase tracking-wider">
                  Learn
                </p>
                <div className="flex flex-col gap-2">
                  <Link to="/algebra" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Algebra toolkit
                  </Link>
                  <Link to="/trigonometry" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Trigonometry
                  </Link>
                  <Link to="/calculus" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Calculus
                  </Link>
                  <Link to="/topics" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Topic guides
                  </Link>
                  <Link to="/years" className="text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-400 transition-colors">
                    Years 1–12
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              © {new Date().getFullYear()} {SITE_NAME}. Curriculum notes are general guides only; always follow your school or state syllabus.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
