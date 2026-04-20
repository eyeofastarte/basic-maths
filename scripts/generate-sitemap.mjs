/**
 * Writes `public/sitemap.xml` before production build.
 *
 * Topic slugs are read directly from `src/content/siteContent.ts` so there is
 * no manual list to keep in sync.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const BASE =
  (process.env.VITE_SITE_URL && process.env.VITE_SITE_URL.replace(/\/$/, "")) ||
  "https://calul.com";

// ---------------------------------------------------------------------------
// Derive topic slugs from the TypeScript source — no separate list to maintain
// ---------------------------------------------------------------------------

const siteContentSrc = readFileSync(
  join(root, "src", "content", "siteContent.ts"),
  "utf8"
);

/** @type {string[]} */
const TOPIC_SLUGS = [...siteContentSrc.matchAll(/slug:\s*"([^"]+)"/g)].map(
  (m) => m[1]
);

if (TOPIC_SLUGS.length === 0) {
  throw new Error(
    "generate-sitemap: no topic slugs found in siteContent.ts — check the slug: \"...\" pattern"
  );
}

const calculusContentSrc = readFileSync(
  join(root, "src", "content", "calculusContent.ts"),
  "utf8"
);

/** @type {string[]} */
const CALCULUS_SLUGS = [
  ...calculusContentSrc.matchAll(/slug:\s*"([^"]+)"/g),
].map((m) => m[1]);

if (CALCULUS_SLUGS.length === 0) {
  throw new Error(
    "generate-sitemap: no calculus tool slugs found in calculusContent.ts"
  );
}

const algebraContentSrc = readFileSync(
  join(root, "src", "content", "algebraContent.ts"),
  "utf8"
);

/** @type {string[]} */
const ALGEBRA_SLUGS = [
  ...algebraContentSrc.matchAll(/slug:\s*"([^"]+)"/g),
].map((m) => m[1]);

if (ALGEBRA_SLUGS.length === 0) {
  throw new Error(
    "generate-sitemap: no algebra tool slugs found in algebraContent.ts"
  );
}

const trigContentSrc = readFileSync(
  join(root, "src", "content", "trigContent.ts"),
  "utf8"
);

/** @type {string[]} */
const TRIG_SLUGS = [
  ...trigContentSrc.matchAll(/slug:\s*"([^"]+)"/g),
].map((m) => m[1]);

if (TRIG_SLUGS.length === 0) {
  throw new Error(
    "generate-sitemap: no trig tool slugs found in trigContent.ts"
  );
}

// ---------------------------------------------------------------------------
// URL list
// ---------------------------------------------------------------------------

const STATIC_PATHS = [
  "",
  "/practice",
  "/subtraction",
  "/times-tables",
  "/division",
  "/me",
  "/review",
  "/free-games",
  "/calculus",
  "/algebra",
  "/trigonometry",
  "/topics",
  "/years",
];

function loc(path) {
  const p = path === "" ? "/" : path.startsWith("/") ? path : `/${path}`;
  return `${BASE}${p}`;
}

const urls = [
  ...STATIC_PATHS.map((p) => ({
    path: p,
    changefreq: "weekly",
    priority:
      p === ""
        ? "1.0"
        : p === "/free-games" ||
          p === "/times-tables" ||
          p === "/calculus" ||
          p === "/algebra" ||
          p === "/trigonometry" ||
          p === "/me" ||
          p === "/review"
        ? "0.9"
        : "0.8",
  })),
  ...CALCULUS_SLUGS.map((slug) => ({
    path: `/calculus/${slug}`,
    changefreq: "weekly",
    priority: "0.8",
  })),
  ...ALGEBRA_SLUGS.map((slug) => ({
    path: `/algebra/${slug}`,
    changefreq: "weekly",
    priority: "0.8",
  })),
  ...TRIG_SLUGS.map((slug) => ({
    path: `/trigonometry/${slug}`,
    changefreq: "weekly",
    priority: "0.8",
  })),
  ...TOPIC_SLUGS.map((slug) => ({
    path: `/topics/${slug}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((y) => ({
    path: `/years/${y}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
];

// ---------------------------------------------------------------------------
// Write XML
// ---------------------------------------------------------------------------

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${loc(u.path)}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;

writeFileSync(join(root, "public", "sitemap.xml"), xml, "utf8");
console.log(
  `Wrote public/sitemap.xml (${TOPIC_SLUGS.length} topics, ${CALCULUS_SLUGS.length} calculus tools, ${ALGEBRA_SLUGS.length} algebra tools, ${TRIG_SLUGS.length} trig tools, ${urls.length} URLs total)`
);
