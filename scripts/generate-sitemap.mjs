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
  "https://basic-maths.example";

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

// ---------------------------------------------------------------------------
// URL list
// ---------------------------------------------------------------------------

const STATIC_PATHS = ["", "/practice", "/free-games", "/times-tables", "/topics", "/years"];

function loc(path) {
  const p = path === "" ? "/" : path.startsWith("/") ? path : `/${path}`;
  return `${BASE}${p}`;
}

const urls = [
  ...STATIC_PATHS.map((p) => ({
    path: p,
    changefreq: "weekly",
    priority: p === "" ? "1.0" : p === "/free-games" || p === "/times-tables" ? "0.9" : "0.8",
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
console.log(`Wrote public/sitemap.xml (${TOPIC_SLUGS.length} topics, ${urls.length} URLs total)`);
