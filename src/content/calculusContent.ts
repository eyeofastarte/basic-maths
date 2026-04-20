/**
 * @file calculusContent.ts
 * @description Copy and metadata for the interactive calculus learning tools.
 *
 * Centralising labels, blurbs, and route paths here keeps the hub page, the
 * individual tool pages, and the sitemap generator in sync.
 */

/** One entry in the calculus hub grid. */
export interface CalculusTool {
  slug: string;
  /** Full path starting with `/calculus/...`. */
  path: string;
  navLabel: string;
  title: string;
  tagline: string;
  description: string;
  keywords: string;
  /** Short teaser used in the related-tools sidebar on each tool page. */
  teaser: string;
}

/** All interactive calculus tools. Order is used for navigation. */
export const CALCULUS_TOOLS: readonly CalculusTool[] = [
  {
    slug: "grapher",
    path: "/calculus/grapher",
    navLabel: "Grapher",
    title: "Function grapher — plot f, f′ and f″",
    tagline: "Visualise any function alongside its first and second derivatives.",
    description:
      "Type any expression in x and see f(x), f′(x), and f″(x) plotted together. Toggle curves, adjust the window, and inspect points — no sign-up, works in any browser.",
    keywords:
      "function grapher, derivative grapher, plot derivative, online graph calculator, f prime, second derivative",
    teaser:
      "Plot any function together with its derivatives. Handy for checking the shape you sketched by hand.",
  },
  {
    slug: "limits",
    path: "/calculus/limits",
    navLabel: "Limits",
    title: "Limit explorer — ε-δ style numeric approach",
    tagline: "Approach any point from the left and right and watch the limit emerge.",
    description:
      "Pick a function and a point a, then slide in from left and right. See the function values converge (or diverge) in a live table with a matching graph — great for building limit intuition.",
    keywords:
      "limits, limit explorer, left-hand limit, right-hand limit, epsilon delta, interactive calculus",
    teaser:
      "Slide points toward a and watch the output converge. Handles removable holes, jumps, and asymptotes.",
  },
  {
    slug: "derivatives",
    path: "/calculus/derivatives",
    navLabel: "Derivatives",
    title: "Tangent line and secant slope explorer",
    tagline: "Pinch the secant line to a tangent and see the derivative appear.",
    description:
      "Drag h → 0 with a slider and watch the secant slope [f(a+h) − f(a)] / h collapse onto the tangent line. Reveals the derivative as a limit, not just a rule.",
    keywords:
      "derivative definition, tangent line, secant slope, difference quotient, first principles",
    teaser:
      "Shrink h toward 0 and see the secant line become the tangent. The slope converges to f′(a).",
  },
  {
    slug: "rules",
    path: "/calculus/rules",
    navLabel: "Rules drill",
    title: "Derivative rules drill — quick-fire quiz",
    tagline: "Power, product, chain, and trig rules with instant scoring.",
    description:
      "A fast feedback drill on the power, product, quotient, and chain rules. Auto-marks answers using a CAS-grade equivalence check (numerical comparison) so algebraic rewrites count as correct.",
    keywords:
      "derivative rules, chain rule practice, product rule practice, power rule quiz, calculus drill",
    teaser:
      "Fast-paced quiz that grades rearranged answers as equivalent. Log your best streak.",
  },
  {
    slug: "riemann",
    path: "/calculus/riemann",
    navLabel: "Riemann sums",
    title: "Riemann sum visualiser — area under a curve",
    tagline: "Left, right, midpoint, and trapezoidal sums as n → ∞.",
    description:
      "Pick the number of subintervals and watch the approximation tighten onto the true integral. Compare left, right, midpoint, and trapezoidal rules side by side with live error.",
    keywords:
      "Riemann sum, integral visualiser, area under a curve, trapezoidal rule, definite integral",
    teaser:
      "Slide n higher and watch the rectangles squeeze onto the true area. Compare rule errors live.",
  },
];

/** Map slug → tool for O(1) lookup. */
export const CALCULUS_BY_SLUG: ReadonlyMap<string, CalculusTool> = new Map(
  CALCULUS_TOOLS.map((t) => [t.slug, t])
);

/** Shared SEO copy for the `/calculus` hub page. */
export const calculusHubSeo = {
  title: "Calculus learning tools — free interactive explorers",
  description:
    "A complete free interactive calculus toolkit: function grapher, limit explorer, tangent line visualiser, derivative rules drill, and Riemann sum simulator.",
  keywords:
    "calculus learning tool, interactive calculus, free calculus, derivative visualiser, integral visualiser, limit explorer, calculus practice, online calculus tool",
} as const;

/**
 * Ordered outline of the “theory bites” rendered on the hub page. Short-form
 * copy — each tool page has its own richer exposition.
 */
export interface CalculusConcept {
  heading: string;
  body: string;
}

export const CALCULUS_CONCEPTS: readonly CalculusConcept[] = [
  {
    heading: "Limits",
    body:
      "A limit describes the value f(x) is heading toward as x approaches some point a — even if f(a) itself is undefined. The two-sided limit exists when the left and right approaches agree.",
  },
  {
    heading: "Continuity",
    body:
      "f is continuous at a when lim x→a f(x) = f(a). Continuity is the minimum ingredient for the Intermediate Value Theorem and for differentiation.",
  },
  {
    heading: "Derivatives",
    body:
      "The derivative f′(a) is the limit of the secant slope [f(a+h) − f(a)] / h as h → 0. Geometrically it is the slope of the tangent line; physically, an instantaneous rate of change.",
  },
  {
    heading: "Differentiation rules",
    body:
      "Power, sum, product, quotient, and chain rules let you differentiate without going back to first principles. They combine to cover every elementary function.",
  },
  {
    heading: "Integration",
    body:
      "The definite integral ∫ₐᵇ f(x) dx is the limit of Riemann sums — areas of thinner and thinner rectangles. The Fundamental Theorem of Calculus connects it to antiderivatives: it equals F(b) − F(a).",
  },
];
