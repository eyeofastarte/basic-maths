/**
 * @file algebraContent.ts
 * @description Copy, SEO, and tool metadata for the `/algebra` hub.
 *
 * Mirrors `calculusContent.ts` so the hub, tool pages, and sitemap
 * script all stay in sync off one source.
 */

export interface AlgebraTool {
  slug: string;
  path: string;
  navLabel: string;
  title: string;
  tagline: string;
  description: string;
  keywords: string;
  teaser: string;
}

export const ALGEBRA_TOOLS: readonly AlgebraTool[] = [
  {
    slug: "solver",
    path: "/algebra/solver",
    navLabel: "Equation solver",
    title: "Equation solver and visualiser",
    tagline: "Type any one-variable equation, see steps + graph.",
    description:
      "Type any polynomial equation in x (e.g. 2x² − 3x + 1 = 0) and get every step to the answer plus a live graph of both sides. Supports linear, quadratic, cubic, and polynomial equations.",
    keywords:
      "equation solver, algebra solver, polynomial equation, solve quadratic, step by step, graph equation",
    teaser:
      "Type 2x² − 3x + 1 = 0 and watch the steps unfold next to a graph of each side.",
  },
  {
    slug: "linear",
    path: "/algebra/linear",
    navLabel: "Linear functions",
    title: "Linear function explorer — y = mx + b",
    tagline: "Drag gradient and intercept sliders, watch the line move.",
    description:
      "Explore linear functions interactively: slide the gradient and y-intercept and see the line redraw, x-intercept update, and the two-point form spell itself out.",
    keywords:
      "linear function, gradient intercept, y equals mx plus b, slope intercept form, interactive algebra",
    teaser:
      "Play with m and b — see x-intercept, y-intercept, and the two-point form update in real time.",
  },
  {
    slug: "quadratic",
    path: "/algebra/quadratic",
    navLabel: "Quadratic lab",
    title: "Quadratic lab — y = ax² + bx + c",
    tagline: "a, b, c sliders with live roots, vertex, and discriminant.",
    description:
      "Play with a, b, c and watch the parabola, roots, vertex, discriminant, and completing-the-square rewrite update live. Best way to internalise what each coefficient does.",
    keywords:
      "quadratic function, parabola, discriminant, completing the square, vertex form, roots",
    teaser:
      "Move the three coefficients and watch the roots, vertex, and completed-square form track.",
  },
  {
    slug: "systems",
    path: "/algebra/systems",
    navLabel: "Systems of equations",
    title: "System-of-equations grapher",
    tagline: "Plot two lines and find the intersection.",
    description:
      "Enter two linear equations in any of the standard forms and see them plotted together. The app finds the intersection algebraically and walks you through substitution or elimination.",
    keywords:
      "system of equations, simultaneous equations, substitution, elimination, graphing method",
    teaser:
      "Plot two lines, watch the intersection, and compare substitution vs. elimination on the same pair.",
  },
  {
    slug: "factoriser",
    path: "/algebra/factoriser",
    navLabel: "Factoriser drill",
    title: "Polynomial factoriser drill",
    tagline: "Practise factoring quadratics and cubics.",
    description:
      "A quick-fire drill that asks you to factorise quadratics and cubics. Accepts any algebraically-equivalent answer using numerical equivalence checking.",
    keywords:
      "factorise, factoring polynomials, factoring quadratic, algebra drill, factoring practice",
    teaser:
      "Type any equivalent factorisation — the quiz accepts rearrangements automatically.",
  },
];

export const ALGEBRA_BY_SLUG: ReadonlyMap<string, AlgebraTool> = new Map(
  ALGEBRA_TOOLS.map((t) => [t.slug, t])
);

export const algebraHubSeo = {
  title: "Algebra learning tools — free interactive explorers",
  description:
    "A complete free interactive algebra toolkit: equation solver, linear function explorer, quadratic lab, system-of-equations grapher, and polynomial factoriser drill.",
  keywords:
    "algebra learning tool, algebra explorer, free algebra, quadratic, linear function, equation solver, factoriser, systems of equations",
} as const;
