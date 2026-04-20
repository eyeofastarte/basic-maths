/**
 * @file CalculusLimitsPage.tsx
 * @description Interactive limit explorer at `/calculus/limits`.
 *
 * The learner chooses a function `f(x)` and a point `a`, and the tool
 * tabulates f at x = a ± 10⁻ᵏ for k = 1..6, showing how the left- and
 * right-hand values approach (or fail to approach) the same limit. The
 * function is simultaneously plotted with a vertical marker at `a`.
 */

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../../components/SeoHead";
import { ExpressionInput } from "../../components/calculus/ExpressionInput";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { tryCompile } from "../../utils/mathExpression";
import { getSiteUrl } from "../../seo/siteMeta";
import { ToolBreadcrumb, RelatedTools } from "../../components/calculus/ToolChrome";

/** Formats a number for the approach table with sensible precision. */
function fmt(v: number): string {
  if (!Number.isFinite(v)) return v === Infinity ? "+∞" : v === -Infinity ? "−∞" : "NaN";
  const abs = Math.abs(v);
  if (abs === 0) return "0";
  if (abs < 1e-4 || abs >= 1e6) return v.toExponential(4);
  return v.toPrecision(8).replace(/0+$/, "").replace(/\.$/, "");
}

/** Row in the two-sided approach table. */
interface ApproachRow {
  h: number;
  leftX: number;
  leftY: number;
  rightX: number;
  rightY: number;
}

const CURVE_COLOUR = "#7c3aed";

/**
 * Two-sided limit explorer. Renders the approach table, function plot with a
 * vertical line at `x = a`, and a verdict line estimating the limit.
 *
 * @returns The limits page.
 */
export function CalculusLimitsPage(): ReactElement {
  const [expr, setExpr] = useState<string>("(x^2 - 1) / (x - 1)");
  const [aStr, setAStr] = useState<string>("1");

  const compiled = useMemo(() => tryCompile(expr), [expr]);
  const a = useMemo(() => {
    const v = Number(aStr);
    return Number.isFinite(v) ? v : 0;
  }, [aStr]);

  const rows: ApproachRow[] = useMemo(() => {
    if (!compiled.ok) return [];
    const out: ApproachRow[] = [];
    for (let k = 1; k <= 6; k++) {
      const h = Math.pow(10, -k);
      const leftX = a - h;
      const rightX = a + h;
      out.push({
        h,
        leftX,
        leftY: compiled.fn(leftX),
        rightX,
        rightY: compiled.fn(rightX),
      });
    }
    return out;
  }, [compiled, a]);

  /** Simple convergence heuristic: does the last pair agree to ~1e-4? */
  const verdict = useMemo(() => {
    if (rows.length === 0) return null;
    const last = rows[rows.length - 1];
    if (!Number.isFinite(last.leftY) || !Number.isFinite(last.rightY)) {
      return {
        kind: "diverge" as const,
        value: null as number | null,
        text:
          "The function values grow without bound (or are undefined). The limit does not exist as a finite number.",
      };
    }
    const diff = Math.abs(last.leftY - last.rightY);
    const scale = Math.max(1, Math.abs(last.leftY), Math.abs(last.rightY));
    if (diff / scale > 1e-3) {
      return {
        kind: "jump" as const,
        value: null,
        text:
          "Left- and right-hand values are heading to different numbers — this is a jump/one-sided limit. The two-sided limit does not exist.",
      };
    }
    const estimate = (last.leftY + last.rightY) / 2;
    return {
      kind: "converge" as const,
      value: estimate,
      text: `Both sides approach ≈ ${fmt(estimate)}. That is the estimated limit.`,
    };
  }, [rows]);

  const markers = useMemo(() => {
    if (!compiled.ok || verdict?.kind !== "converge" || verdict.value === null) {
      return [];
    }
    return [
      {
        x: a,
        y: verdict.value,
        color: "#059669",
        label: `limit ≈ ${fmt(verdict.value)}`,
      },
    ];
  }, [compiled, verdict, a]);

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Interactive limit explorer",
    url: `${base}/calculus/limits`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free interactive limit tool: tabulate a function from the left and right of a point to estimate the two-sided limit.",
  };

  const xWindow = 4;

  return (
    <>
      <SeoHead
        title="Interactive limit explorer — calculus"
        description="Explore limits visually. Pick a function and a point, slide in from the left and right, and watch the values converge. Free, in-browser calculus tool."
        path="/calculus/limits"
        keywords="limits, limit explorer, one-sided limits, calculus tool, interactive limits"
        jsonLd={jsonLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <ToolBreadcrumb current="Limits" />

          <header className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Limits
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Watch a limit converge
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              A limit is what <span className="font-mono">f(x)</span> <em>wants to be</em> as{" "}
              <span className="font-mono">x → a</span>. Pick a function and a point below, then look
              at the left/right table — if both sides agree, that number is your limit.
            </p>
          </header>

          {/* Controls card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
              <ExpressionInput
                id="limit-expr"
                value={expr}
                onChange={setExpr}
                prefix="f(x) ="
                label="Function"
                hint="Use x as the variable. Supports + − × ÷ ^ and functions like sin, cos, exp, ln, sqrt."
                examples={[
                  "(x^2 - 1)/(x - 1)",
                  "sin(x)/x",
                  "1/x",
                  "abs(x)/x",
                  "(1 + 1/x)^x",
                ]}
              />
              <div>
                <label
                  htmlFor="limit-a"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Approach point a
                </label>
                <input
                  id="limit-a"
                  type="number"
                  step="any"
                  value={aStr}
                  onChange={(e) => setAStr(e.target.value)}
                  className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base font-mono text-slate-900 outline-none focus:border-violet-500 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-violet-400"
                />
                <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                  Any real number, e.g. 0, 1, −2.5, 3.14.
                </p>
              </div>
            </div>
          </div>

          {/* Plot */}
          {compiled.ok ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
              <FunctionPlot
                curves={[
                  { fn: compiled.fn, color: CURVE_COLOUR, label: "f(x)" },
                ]}
                xMin={a - xWindow}
                xMax={a + xWindow}
                markers={markers}
                overlay={(toSx) => (
                  <line
                    x1={toSx(a)}
                    x2={toSx(a)}
                    y1={0}
                    y2={10000}
                    stroke="#64748b"
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                  />
                )}
                ariaLabel={`Graph of f(x) = ${expr} with vertical marker at x = ${a}`}
                caption={`x-window: [${fmt(a - xWindow)}, ${fmt(a + xWindow)}]`}
              />
            </div>
          ) : null}

          {/* Approach table */}
          <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="px-5 py-3 border-b border-slate-200/80 dark:border-slate-700/60 bg-slate-50/60 dark:bg-slate-900/60">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Values as x → {fmt(a)}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50/60 dark:bg-slate-900/60 text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold">h</th>
                    <th className="px-4 py-2 text-left font-semibold">x = a − h</th>
                    <th className="px-4 py-2 text-left font-semibold">f(a − h)</th>
                    <th className="px-4 py-2 text-left font-semibold">x = a + h</th>
                    <th className="px-4 py-2 text-left font-semibold">f(a + h)</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-slate-700 dark:text-slate-200">
                  {rows.map((row) => (
                    <tr
                      key={row.h}
                      className="border-t border-slate-100 dark:border-slate-800"
                    >
                      <td className="px-4 py-2 text-slate-400 dark:text-slate-500">
                        {row.h.toExponential(0)}
                      </td>
                      <td className="px-4 py-2">{fmt(row.leftX)}</td>
                      <td className="px-4 py-2 text-violet-700 dark:text-violet-300">
                        {fmt(row.leftY)}
                      </td>
                      <td className="px-4 py-2">{fmt(row.rightX)}</td>
                      <td className="px-4 py-2 text-indigo-700 dark:text-indigo-300">
                        {fmt(row.rightY)}
                      </td>
                    </tr>
                  ))}
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-6 text-center text-sm text-slate-400 dark:text-slate-500 font-sans"
                      >
                        Enter a valid expression to populate the table.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          {/* Verdict */}
          {verdict ? (
            <div
              className={[
                "rounded-2xl border p-5 shadow-sm",
                verdict.kind === "converge"
                  ? "border-emerald-200/80 bg-emerald-50/70 dark:border-emerald-800/60 dark:bg-emerald-950/30"
                  : "border-amber-200/80 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30",
              ].join(" ")}
            >
              <h2
                className={[
                  "text-sm font-semibold mb-1.5",
                  verdict.kind === "converge"
                    ? "text-emerald-800 dark:text-emerald-300"
                    : "text-amber-800 dark:text-amber-300",
                ].join(" ")}
              >
                Estimated result
              </h2>
              <p
                className={[
                  "text-sm leading-relaxed",
                  verdict.kind === "converge"
                    ? "text-emerald-900 dark:text-emerald-200"
                    : "text-amber-900 dark:text-amber-200",
                ].join(" ")}
              >
                {verdict.text}
              </p>
            </div>
          ) : null}

          {/* Teaching aside */}
          <section className="mt-10 max-w-3xl">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
              Reading the table
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                Each row halves the distance from <span className="font-mono">a</span> by a factor
                of ten.
              </li>
              <li>
                When both columns stabilise on the same number, that is the two-sided{" "}
                <span className="font-mono">lim x→a f(x)</span>.
              </li>
              <li>
                When they stabilise on <em>different</em> numbers, you have a jump discontinuity and
                only the one-sided limits exist.
              </li>
              <li>
                When entries blow up, you are looking at a vertical asymptote — try{" "}
                <span className="font-mono">1/x</span> with <span className="font-mono">a = 0</span>.
              </li>
            </ul>

            <div className="mt-6">
              <Link
                to="/calculus/derivatives"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 transition-colors"
              >
                Next: the derivative as a limit →
              </Link>
            </div>
          </section>

          <RelatedTools current="limits" />
        </div>
      </div>
    </>
  );
}
