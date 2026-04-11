import type { ReactElement } from "react";
import { Helmet } from "react-helmet-async";

import { getSiteUrl, SITE_NAME } from "../seo/siteMeta";

export interface SeoHeadProps {
  /** Short page title (appended with site name unless `titleOnly` is true). */
  title: string;
  /** Meta description for search snippets (roughly 150–160 characters). */
  description: string;
  /** Canonical path including leading slash (e.g. `/topics/addition`). */
  path: string;
  /** Optional comma-separated or short list of focus keywords. */
  keywords?: string;
  /** When true, `title` is used as the full document title with no suffix. */
  titleOnly?: boolean;
  /** Optional structured data objects (e.g. WebPage). */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

/**
 * Sets document title, meta tags, canonical URL, Open Graph, Twitter Card,
 * and optional JSON-LD for the current route.
 *
 * @param props - SEO fields for this view.
 * @returns Helmet fragment (null-safe for tests).
 */
export function SeoHead(props: SeoHeadProps): ReactElement {
  const base = getSiteUrl();
  const path = props.path.startsWith("/") ? props.path : `/${props.path}`;
  const canonical = `${base}${path}`;
  const fullTitle = props.titleOnly ? props.title : `${props.title} | ${SITE_NAME}`;

  const jsonBlocks = props.jsonLd
    ? Array.isArray(props.jsonLd)
      ? props.jsonLd
      : [props.jsonLd]
    : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={props.description} />
      {props.keywords ? (
        <meta name="keywords" content={props.keywords} />
      ) : null}
      <link rel="canonical" href={canonical} />

      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={props.description} />
      <meta property="og:url" content={canonical} />
      <meta property="og:locale" content="en_AU" />

      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={props.description} />

      {jsonBlocks.map((obj, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(obj) }}
        />
      ))}
    </Helmet>
  );
}
