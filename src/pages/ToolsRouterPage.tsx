import { lazy, Suspense, type ReactElement } from "react";
import { Navigate, useParams } from "react-router-dom";

import { MATH_TOOL_BY_SLUG } from "../content/mathTools";

const ScientificCalculatorPage = lazy(() =>
  import("./tools/ScientificCalculatorPage").then((m) => ({ default: m.ScientificCalculatorPage }))
);
const GraphingCalculatorPage = lazy(() =>
  import("./tools/GraphingCalculatorPage").then((m) => ({ default: m.GraphingCalculatorPage }))
);
const FractionCalculatorPage = lazy(() =>
  import("./tools/FractionCalculatorPage").then((m) => ({ default: m.FractionCalculatorPage }))
);
const PercentageCalculatorPage = lazy(() =>
  import("./tools/PercentageCalculatorPage").then((m) => ({ default: m.PercentageCalculatorPage }))
);
const UnitConverterPage = lazy(() =>
  import("./tools/UnitConverterPage").then((m) => ({ default: m.UnitConverterPage }))
);

/**
 * Renders the correct tool component for `/tools/:slug` or redirects to the tools index.
 *
 * @returns A maths tool page or navigation redirect.
 */
export function ToolsRouterPage(): ReactElement {
  const { slug } = useParams<{ slug: string }>();
  if (!slug || !MATH_TOOL_BY_SLUG.has(slug)) {
    return <Navigate to="/tools" replace />;
  }

  const page =
    slug === "scientific-calculator" ? (
      <ScientificCalculatorPage />
    ) : slug === "graphing-calculator" ? (
      <GraphingCalculatorPage />
    ) : slug === "fraction-calculator" ? (
      <FractionCalculatorPage />
    ) : slug === "percentage-calculator" ? (
      <PercentageCalculatorPage />
    ) : slug === "unit-converter" ? (
      <UnitConverterPage />
    ) : null;

  if (!page) {
    return <Navigate to="/tools" replace />;
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-16 text-center text-gray-500 text-sm">
          Loading tool…
        </div>
      }
    >
      {page}
    </Suspense>
  );
}
