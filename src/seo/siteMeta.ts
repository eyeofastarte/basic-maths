/** Default site name used in titles and Open Graph when not overridden. */
export const SITE_NAME = "Basic Maths";

const DEFAULT_SITE_URL = "https://basic-maths.example";

/**
 * Resolves the public site URL for canonical links and JSON-LD.
 * Override at build time with `VITE_SITE_URL`.
 *
 * @returns Base URL without trailing slash.
 */
export function getSiteUrl(): string {
  const fromEnv = import.meta.env.VITE_SITE_URL as string | undefined;
  return (fromEnv && fromEnv.replace(/\/$/, "")) || DEFAULT_SITE_URL;
}
