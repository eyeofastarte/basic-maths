import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactElement, ReactNode } from "react";

/** localStorage key for persisted light/dark preference. */
export const THEME_STORAGE_KEY = "theme";

/** Resolved colour theme for the document. */
export type Theme = "light" | "dark";

const THEME_COLOR_LIGHT = "#ede9fe";
const THEME_COLOR_DARK = "#1e1b4b";

interface ThemeContextValue {
  /** Current resolved theme. */
  theme: Theme;
  /** Set theme explicitly and persist. */
  setTheme: (theme: Theme) => void;
  /** Toggle between light and dark. */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Reads initial theme from `localStorage` or OS preference.
 *
 * @returns `"light"` or `"dark"`.
 */
function readStoredTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_STORAGE_KEY);
    if (t === "dark") return "dark";
    if (t === "light") return "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "light";
  }
}

/**
 * Syncs `theme` to `<html>` and `theme-color` meta (does not write `localStorage`).
 *
 * @param theme - Light or dark.
 */
function syncDomTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  const meta = document.getElementById("theme-color-meta") as HTMLMetaElement | null;
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? THEME_COLOR_DARK : THEME_COLOR_LIGHT);
  }
}

/**
 * Persists an explicit user choice to `localStorage`.
 *
 * @param theme - Light or dark.
 */
function persistTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

interface ThemeProviderProps {
  /** Child tree (typically the app root). */
  children: ReactNode;
}

/**
 * Provides document-level theme state: persists choice, syncs `dark` class on
 * `<html>`, and updates the `theme-color` meta tag.
 *
 * @param props - React children.
 * @returns Context provider.
 */
export function ThemeProvider({ children }: ThemeProviderProps): ReactElement {
  const [theme, setThemeState] = useState<Theme>(() => readStoredTheme());

  useEffect(() => {
    syncDomTheme(theme);
  }, [theme]);

  const setTheme = useCallback((next: Theme): void => {
    persistTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback((): void => {
    setThemeState((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      persistTheme(next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * @returns Current theme API from {@link ThemeProvider}.
 * @throws If used outside {@link ThemeProvider}.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
