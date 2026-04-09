/**
 * Definitions for interactive maths tools at `/tools/:slug`.
 * Keep slugs in sync with `TOOL_SLUGS` in `scripts/generate-sitemap.mjs`.
 */

/** Metadata for one tool page (SEO + navigation). */
export interface MathToolDefinition {
  slug: string;
  navLabel: string;
  title: string;
  description: string;
  keywords: string;
  /** One short sentence for the tools index card. */
  summary: string;
}

export const MATH_TOOLS: readonly MathToolDefinition[] = [
  {
    slug: "scientific-calculator",
    navLabel: "Scientific calculator",
    title: "Scientific calculator",
    description:
      "Free online scientific calculator: evaluate expressions with trig, logs, roots, and constants. Powered by math.js for reliable numeric results.",
    keywords:
      "scientific calculator, online calculator, maths expression, trig, logarithm, mathjs",
    summary: "Evaluate expressions with sin, cos, log, powers, and π.",
  },
  {
    slug: "graphing-calculator",
    navLabel: "Graph plotter",
    title: "Graphing calculator",
    description:
      "Plot y = f(x) online: type a function and see the curve with pan and zoom. Built with function-plot for clear classroom-style graphs.",
    keywords:
      "graphing calculator, plot function, y equals f of x, online graph, function plotter",
    summary: "Plot functions of x with an interactive coordinate plane.",
  },
  {
    slug: "fraction-calculator",
    navLabel: "Fractions",
    title: "Fraction calculator",
    description:
      "Simplify fractions, convert to decimals, and add, subtract, multiply, or divide two fractions. Uses exact rational arithmetic via Fraction.js.",
    keywords:
      "fraction calculator, simplify fraction, add fractions, rational numbers, mixed numbers",
    summary: "Simplify and compute with fractions using exact arithmetic.",
  },
  {
    slug: "percentage-calculator",
    navLabel: "Percentages",
    title: "Percentage calculator",
    description:
      "Work out percent of a number, what percent one value is of another, and percentage increase or decrease—common homework and shopping problems.",
    keywords:
      "percentage calculator, percent of, percent change, discount, increase decrease",
    summary: "Percent of, “what percent”, and percent change in one place.",
  },
  {
    slug: "unit-converter",
    navLabel: "Unit converter",
    title: "Unit converter",
    description:
      "Convert length, mass, volume, temperature, and time between metric and common imperial units. Instant results for everyday measurement tasks.",
    keywords:
      "unit converter, metric imperial, length converter, mass converter, temperature",
    summary: "Length, mass, volume, temperature, and time conversions.",
  },
] as const;

/** Map tool slug → definition for route lookup. */
export const MATH_TOOL_BY_SLUG: ReadonlyMap<string, MathToolDefinition> = new Map(
  MATH_TOOLS.map((t) => [t.slug, t])
);
