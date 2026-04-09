import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../components/SeoHead";
import { getSiteUrl, SITE_NAME } from "../seo/siteMeta";
import { MATH_TOOLS } from "../content/mathTools";

const toolsIndexDescription =
  "Free online maths tools: scientific calculator, graph plotter, fraction calculator, percentage helper, and unit converter. Works in your browser with no sign-up.";

const toolsIndexKeywords =
  "maths tools, online calculator, graphing calculator, fraction calculator, percentage calculator, unit converter, free";

/**
 * Lists all interactive maths tools with links to each route.
 *
 * @returns `/tools` index page.
 */
export function ToolsIndexPage(): ReactElement {
  const base = getSiteUrl();
  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `Maths tools — ${SITE_NAME}`,
    description: toolsIndexDescription,
    url: `${base}/tools`,
    inLanguage: "en-AU",
    hasPart: MATH_TOOLS.map((t) => ({
      "@type": "WebApplication",
      name: t.title,
      url: `${base}/tools/${t.slug}`,
      description: t.description,
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
      { "@type": "ListItem", position: 2, name: "Tools", item: `${base}/tools` },
    ],
  };

  return (
    <>
      <SeoHead
        title="Maths tools — calculators and converters"
        description={toolsIndexDescription}
        path="/tools"
        keywords={toolsIndexKeywords}
        jsonLd={[collectionLd, breadcrumbLd]}
      />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
        <nav className="text-sm text-gray-500 mb-6" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="hover:text-violet-600">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-800 font-medium">Tools</li>
          </ol>
        </nav>

        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Maths tools</h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl leading-relaxed">
          Handy calculators and converters for homework and everyday sums. Each tool runs entirely in
          your browser.
        </p>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {MATH_TOOLS.map((t) => (
            <li key={t.slug}>
              <Link
                to={`/tools/${t.slug}`}
                className="block h-full rounded-2xl border border-violet-100 bg-white p-6 shadow-sm hover:border-violet-200 hover:shadow-md transition-all"
              >
                <h2 className="font-semibold text-violet-800 text-lg">{t.title}</h2>
                <p className="mt-2 text-sm text-gray-600">{t.summary}</p>
                <span className="mt-4 inline-block text-sm font-medium text-violet-600">
                  Open tool →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
