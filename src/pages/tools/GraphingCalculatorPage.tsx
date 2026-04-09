import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import functionPlot from "function-plot";

import { MathToolLayout } from "../../components/MathToolLayout";
import { MATH_TOOL_BY_SLUG } from "../../content/mathTools";

const _graphTool = MATH_TOOL_BY_SLUG.get("graphing-calculator");
if (!_graphTool) {
  throw new Error("Missing graphing-calculator tool definition");
}
const tool = _graphTool;

const DEFAULT_FN = "x^2";

/**
 * Interactive y = f(x) plotter using function-plot.
 *
 * @returns Graphing tool page.
 */
export function GraphingCalculatorPage(): ReactElement {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fnString, setFnString] = useState<string>(DEFAULT_FN);
  const [plotError, setPlotError] = useState<string>("");

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    el.innerHTML = "";
    const width = Math.min(720, el.clientWidth || 600);
    try {
      functionPlot({
        target: el,
        width,
        height: 360,
        grid: true,
        xAxis: { label: "x" },
        yAxis: { label: "y" },
        data: [
          {
            fn: fnString.trim() || DEFAULT_FN,
            color: "#7c3aed",
          },
        ],
      });
      queueMicrotask(() => setPlotError(""));
    } catch (e) {
      const message = e instanceof Error ? e.message : "Could not plot that function.";
      queueMicrotask(() => setPlotError(message));
    }
  }, [fnString]);

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault();
    setFnString((s) => s.trim() || DEFAULT_FN);
  };

  return (
    <MathToolLayout tool={tool}>
      <form onSubmit={onSubmit} className="space-y-4">
        <label htmlFor="graph-fn-input" className="block text-sm font-medium text-gray-700">
          y = … (type the right-hand side in terms of x)
        </label>
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <span className="text-gray-500 font-mono text-sm pt-3 sm:pt-0 shrink-0">y =</span>
          <input
            id="graph-fn-input"
            type="text"
            value={fnString}
            onChange={(e) => setFnString(e.target.value)}
            className="flex-1 rounded-2xl border border-violet-200 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none font-mono text-sm"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="submit"
            className="rounded-2xl bg-violet-600 px-6 py-3 text-white font-semibold hover:bg-violet-700 transition-colors shrink-0"
          >
            Plot
          </button>
        </div>
        <p className="text-sm text-gray-500">
          Examples: <code className="text-violet-700">x^2</code>,{" "}
          <code className="text-violet-700">sin(x)</code>,{" "}
          <code className="text-violet-700">1/x</code>,{" "}
          <code className="text-violet-700">log(x)</code> (natural log). Pan and zoom on the graph.
        </p>
      </form>

      <div className="mt-6 rounded-2xl border border-violet-100 bg-white p-4 shadow-sm overflow-hidden">
        {plotError ? (
          <p className="text-red-600 text-sm font-medium px-2 py-8 text-center">{plotError}</p>
        ) : null}
        <div
          ref={containerRef}
          className="w-full min-h-[360px] [&_svg]:max-w-full"
          aria-label="Function graph"
        />
      </div>
    </MathToolLayout>
  );
}
