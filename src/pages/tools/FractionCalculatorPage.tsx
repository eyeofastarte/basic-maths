import { useState } from "react";
import type { FormEvent, ReactElement } from "react";
import Fraction from "fraction.js";

import { MathToolLayout } from "../../components/MathToolLayout";
import { MATH_TOOL_BY_SLUG } from "../../content/mathTools";

const _fracTool = MATH_TOOL_BY_SLUG.get("fraction-calculator");
if (!_fracTool) {
  throw new Error("Missing fraction-calculator tool definition");
}
const tool = _fracTool;

type Op = "add" | "sub" | "mul" | "div";

/**
 * Fraction arithmetic and simplification with Fraction.js.
 *
 * @returns Fraction tool page.
 */
export function FractionCalculatorPage(): ReactElement {
  const [aStr, setAStr] = useState<string>("3/4");
  const [bStr, setBStr] = useState<string>("1/2");
  const [op, setOp] = useState<Op>("add");
  const [singleStr, setSingleStr] = useState<string>("24/36");
  const [result, setResult] = useState<string>("");
  const [error, setError] = useState<string>("");

  const computeTwo = (e: FormEvent): void => {
    e.preventDefault();
    try {
      const fa = new Fraction(aStr.trim());
      const fb = new Fraction(bStr.trim());
      let out: Fraction;
      switch (op) {
        case "add":
          out = fa.add(fb);
          break;
        case "sub":
          out = fa.sub(fb);
          break;
        case "mul":
          out = fa.mul(fb);
          break;
        case "div":
          out = fa.div(fb);
          break;
      }
      setResult(`${out.toFraction(true)}  (≈ ${out.valueOf()})`);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid fraction.");
      setResult("");
    }
  };

  const simplifyOne = (e: FormEvent): void => {
    e.preventDefault();
    try {
      const f = new Fraction(singleStr.trim());
      setResult(`Simplified: ${f.toFraction(true)}  (decimal: ${f.valueOf()})`);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid fraction.");
      setResult("");
    }
  };

  return (
    <MathToolLayout tool={tool}>
      <section aria-labelledby="frac-two-heading">
        <h2 id="frac-two-heading" className="text-lg font-semibold text-violet-800">
          Two fractions
        </h2>
        <form onSubmit={computeTwo} className="mt-4 space-y-4">
          <div className="grid sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
            <div>
              <label htmlFor="frac-a" className="block text-sm font-medium text-gray-700 mb-1">
                First fraction
              </label>
              <input
                id="frac-a"
                value={aStr}
                onChange={(e) => setAStr(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 font-mono text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
                placeholder="e.g. 3/4 or 1.25"
              />
            </div>
            <div className="flex justify-center pb-2">
              <select
                id="frac-op"
                value={op}
                onChange={(e) => setOp(e.target.value as Op)}
                className="rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm font-semibold text-gray-800"
                aria-label="Operation"
              >
                <option value="add">+ add</option>
                <option value="sub">− subtract</option>
                <option value="mul">× multiply</option>
                <option value="div">÷ divide</option>
              </select>
            </div>
            <div>
              <label htmlFor="frac-b" className="block text-sm font-medium text-gray-700 mb-1">
                Second fraction
              </label>
              <input
                id="frac-b"
                value={bStr}
                onChange={(e) => setBStr(e.target.value)}
                className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 font-mono text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
                placeholder="e.g. 1/2"
              />
            </div>
          </div>
          <button
            type="submit"
            className="rounded-2xl bg-violet-600 px-6 py-3 text-white font-semibold hover:bg-violet-700 transition-colors"
          >
            Compute
          </button>
        </form>
      </section>

      <section className="mt-10 pt-10 border-t border-violet-100" aria-labelledby="frac-one-heading">
        <h2 id="frac-one-heading" className="text-lg font-semibold text-violet-800">
          Simplify one fraction
        </h2>
        <form onSubmit={simplifyOne} className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            value={singleStr}
            onChange={(e) => setSingleStr(e.target.value)}
            className="flex-1 rounded-2xl border border-violet-200 bg-white px-4 py-3 font-mono text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-200 outline-none"
            placeholder="e.g. 24/36"
            aria-label="Fraction to simplify"
          />
          <button
            type="submit"
            className="rounded-2xl border-2 border-violet-200 bg-white px-6 py-3 text-violet-700 font-semibold hover:bg-violet-50 transition-colors shrink-0"
          >
            Simplify
          </button>
        </form>
      </section>

      <div
        className="mt-8 rounded-2xl border border-violet-100 bg-white p-6 shadow-sm min-h-[4rem]"
        aria-live="polite"
      >
        {error ? <p className="text-red-600 text-sm font-medium">{error}</p> : null}
        {result && !error ? <p className="font-mono text-lg text-gray-900">{result}</p> : null}
        {!result && !error ? (
          <p className="text-gray-400 text-sm">Enter fractions above to see results.</p>
        ) : null}
      </div>
    </MathToolLayout>
  );
}
