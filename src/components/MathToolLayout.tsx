import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "./SeoHead";
import { getSiteUrl, SITE_NAME } from "../seo/siteMeta";
import type { MathToolDefinition } from "../content/mathTools";
import { MATH_TOOLS } from "../content/mathTools";

export interface MathToolLayoutProps {
  /** Full tool metadata from {@link MATH_TOOLS}. */
  tool: MathToolDefinition;
  /** Page body (interactive tool + help text). */
  children: ReactNode;
}

/**
 * Shared chrome for maths tool routes: SEO, JSON-LD, and breadcrumbs.
 *
 * @param props - Tool metadata and main content.
 * @returns Wrapped tool page.
 */
export function MathToolLayout(props: MathToolLayoutProps): ReactElement {
  const { tool, children } = props;
  const base = getSiteUrl();
  const path = `/tools/${tool.slug}`;
  const url = `${base}${path}`;

  const webAppLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.title} — ${SITE_NAME}`,
    url,
    description: tool.description,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "AUD",
    },
    inLanguage: "en-AU",
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${base}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Tools",
        item: `${base}/tools`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: tool.title,
        item: url,
      },
    ],
  };

  return (
    <>
      <SeoHead
        title={tool.title}
        description={tool.description}
        path={path}
        keywords={tool.keywords}
        jsonLd={[webAppLd, breadcrumbLd]}
      />
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <nav className="text-sm text-gray-500 mb-6" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/" className="hover:text-violet-600">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/tools" className="hover:text-violet-600">
                Tools
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-gray-800 font-medium">{tool.navLabel}</li>
          </ol>
        </nav>

        <header className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">{tool.title}</h1>
          <p className="mt-3 text-lg text-gray-600 leading-relaxed">{tool.description}</p>
        </header>

        {children}

        <section className="mt-12 pt-8 border-t border-violet-100" aria-labelledby="more-tools">
          <h2 id="more-tools" className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            More tools
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {MATH_TOOLS.filter((t) => t.slug !== tool.slug).map((t) => (
              <li key={t.slug}>
                <Link
                  to={`/tools/${t.slug}`}
                  className="inline-block rounded-xl bg-violet-50 px-3 py-1.5 text-sm text-violet-700 hover:bg-violet-100 transition-colors"
                >
                  {t.navLabel}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
