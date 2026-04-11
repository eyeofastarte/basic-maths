import type { ReactElement } from "react";

import { useTheme } from "./ThemeProvider";

/**
 * Sun icon (Heroicons outline) for “switch to light mode”.
 */
function SunIcon(): ReactElement {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
      />
    </svg>
  );
}

/**
 * Moon icon (Heroicons outline) for “switch to dark mode”.
 */
function MoonIcon(): ReactElement {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
      />
    </svg>
  );
}

interface ThemeToggleProps {
  /** Extra Tailwind classes for the button shell. */
  className?: string;
}

/**
 * Accessible button that toggles between light and dark site theme.
 *
 * @param props - Optional className for layout in header.
 * @returns Icon button.
 */
export function ThemeToggle({ className = "" }: ThemeToggleProps): ReactElement {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={[
        "inline-flex items-center justify-center rounded-xl border border-violet-200 bg-white p-2 text-violet-700",
        "transition-colors hover:bg-violet-50 dark:border-violet-700 dark:bg-slate-800 dark:text-violet-200 dark:hover:bg-slate-700",
        "focus:outline-none focus:ring-2 focus:ring-violet-400 dark:focus:ring-violet-500",
        className,
      ].join(" ")}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
