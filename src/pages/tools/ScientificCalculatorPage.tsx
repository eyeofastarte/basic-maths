import { useCallback, useMemo, useState } from "react";
import type { FormEvent, ReactElement } from "react";
import { all, create } from "mathjs/number";

import { MathToolLayout } from "../../components/MathToolLayout";
import { MATH_TOOL_BY_SLUG } from "../../content/mathTools";

const _sciTool = MATH_TOOL_BY_SLUG.get("scientific-calculator");
if (!_sciTool) {
  throw new Error("Missing scientific-calculator tool definition");
}
const tool = _sciTool;

const math = create(all, {});

/**
 * Scientific expression evaluator using math.js.
 *
 * @returns Tool page with input and evaluated result.
 */
export function ScientificCalculatorPage(): ReactElement {
  const [expression, setExpression] = useState<string>("sin(pi / 4) + sqrt(16)");
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");

  const examples = useMemo(
    () => [
      "2^10",
      "sqrt(2)",
      "log(100)",
      "sin(pi/2)",
      "gcd(84, 36)",
      "5! + 3^3",
    ],
    []
  );

  const runEvaluate = useCallback((expr: string): void => {
    const trimmed = expr.trim();
    if (!trimmed) {
      setResult("");
      setError("Enter an expression.");
      return;
    }
    try {
      const value = math.evaluate(trimmed);
      if (typeof value === "function") {
        setError("That expression is a function, not a number.");
        setResult("");
        return;
      }
      if (typeof value === "object" && value !== null && "toString" in value) {
        setResult(String((value as { toString(): string }).toString()));
      } else {
        setResult(String(value));
      }
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not evaluate.");
      setResult("");
    }
  }, []);

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault();
    runEvaluate(expression);
  };

  return (
    <MathToolLayout tool={tool}>
      <form onSubmit={onSubmit} className="space-y-4">
        <label htmlFor="sci-expr" className="block text-sm font-medium text-gray-700">
          Expression (use ^ for powers; pi, e, sin, cos, tan, log, sqrt, …)
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            id="sci-expr"
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            className="flex-1 rounded-2xl border border-violet-200 bg-white px-4 py-3 text-gray-900 shadow-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none font-mono text-sm"
            autoComplete="off"
            spellCheck={false}
            aria-describedby="sci-help"
          />
          <button
            type="submit"
            className="rounded-2xl bg-violet-600 px-6 py-3 text-white font-semibold hover:bg-violet-700 transition-colors shrink-0"
          >
            Calculate
          </button>
        </div>
        <p id="sci-help" className="text-sm text-gray-500">
          Angles in radians unless you wrap in <code className="text-violet-700">deg(…)</code> (e.g.{" "}
          <code className="text-violet-700">sin(deg(30))</code>).
        </p>
      </form>

      <div
        className="mt-6 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm min-h-[5rem]"
        aria-live="polite"
      >
        {error ? (
          <p className="text-red-600 text-sm font-medium">{error}</p>
        ) : result ? (
          <p className="font-mono text-xl text-gray-900 break-all">
            <span className="text-gray-500 text-base font-sans mr-2">=</span>
            {result}
          </p>
        ) : (
          <p className="text-gray-400 text-sm">Result appears here after you calculate.</p>
        )}
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Try an example</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {examples.map((ex) => (
            <li key={ex}>
              <button
                type="button"
                className="rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm font-mono text-violet-800 hover:bg-violet-100 transition-colors"
                onClick={() => {
                  setExpression(ex);
                  runEvaluate(ex);
                }}
              >
                {ex}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </MathToolLayout>
  );
}
