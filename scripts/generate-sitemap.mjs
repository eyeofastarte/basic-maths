/**
 * Writes `public/sitemap.xml` before production build.
 * Keep `TOPIC_SLUGS` in sync with `TOPICS` in `src/content/siteContent.ts`.
 * Keep `TOOL_SLUGS` in sync with `MATH_TOOLS` in `src/content/mathTools.ts`.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const BASE =
  (process.env.VITE_SITE_URL && process.env.VITE_SITE_URL.replace(/\/$/, "")) ||
  "https://basic-maths.example";

/** @type {readonly string[]} */
const TOPIC_SLUGS = [
  "number-sense",
  "addition-subtraction",
  "multiplication-division",
  "fractions-decimals-percent",
  "measurement",
  "geometry",
  "algebra",
  "data-probability",
  "financial-maths",
  "calculus-intro",
];

/** @type {readonly string[]} */
const TOOL_SLUGS = [
  "scientific-calculator",
  "graphing-calculator",
  "fraction-calculator",
  "percentage-calculator",
  "unit-converter",
];

const STATIC_PATHS = ["", "/practice", "/tools", "/topics", "/years"];

function loc(path) {
  const p = path === "" ? "/" : path.startsWith("/") ? path : `/${path}`;
  return `${BASE}${p}`;
}

const urls = [
  ...STATIC_PATHS.map((p) => ({ path: p, changefreq: "weekly", priority: p === "" ? "1.0" : "0.8" })),
  ...TOPIC_SLUGS.map((slug) => ({
    path: `/topics/${slug}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
  ...TOOL_SLUGS.map((slug) => ({
    path: `/tools/${slug}`,
    changefreq: "monthly",
    priority: "0.75",
  })),
  ...Array.from({ length: 12 }, (_, i) => i + 1).map((y) => ({
    path: `/years/${y}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
];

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
console.log("Wrote public/sitemap.xml");
