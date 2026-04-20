/**
 * @file CalculusRiemannPage.tsx
 * @description Riemann sum and integral visualiser at `/calculus/riemann`.
 *
 * The user picks f(x), the interval [a, b], and the number of subintervals n.
 * The tool renders the subdivision with rectangles (or trapezoids) drawn on
 * top of the curve, computes the approximate integral using the chosen rule,
 * and shows the error against a high-accuracy reference (Simpson with 1024
 * subintervals).
 */

import { useMemo, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { ExpressionInput } from "../../components/calculus/ExpressionInput";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { tryCompile } from "../../utils/mathExpression";
import { getSiteUrl } from "../../seo/siteMeta";
import { ToolBreadcrumb, RelatedTools } from "../../components/calculus/ToolChrome";

type Rule = "left" | "right" | "midpoint" | "trapezoid";

interface RuleOption {
  id: Rule;
  label: string;
  description: string;
}

const RULES: RuleOption[] = [
  { id: "left", label: "Left", description: "Use the left endpoint of each subinterval." },
  { id: "right", label: "Right", description: "Use the right endpoint of each subinterval." },
  { id: "midpoint", label: "Midpoint", description: "Sample the centre of each subinterval." },
  { id: "trapezoid", label: "Trapezoid", description: "Connect endpoints with straight segments." },
];

/** Core Riemann sum. */
function riemann(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number,
  rule: Rule
): number {
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i < n; i++) {
    const xL = a + i * h;
    const xR = xL + h;
    switch (rule) {
      case "left":
        s += f(xL);
        break;
      case "right":
        s += f(xR);
        break;
      case "midpoint":
        s += f(xL + h / 2);
        break;
      case "trapezoid":
        s += 0.5 * (f(xL) + f(xR));
        break;
    }
  }
  return s * h;
}

/** Composite Simpson's rule (used as the high-accuracy reference). */
function simpson(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number
): number {
  const evenN = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / evenN;
  let s = f(a) + f(b);
  for (let i = 1; i < evenN; i++) {
    const xi = a + i * h;
    s += (i % 2 === 0 ? 2 : 4) * f(xi);
  }
  return (s * h) / 3;
}

const RECT_COLOURS = {
  fill: "rgba(124, 58, 237, 0.18)",
  stroke: "rgba(124, 58, 237, 0.7)",
  negFill: "rgba(244, 63, 94, 0.15)",
  negStroke: "rgba(244, 63, 94, 0.7)",
};

/**
 * Riemann sum / integral visualiser.
 *
 * @returns Page element.
 */
export function CalculusRiemannPage(): ReactElement {
  const [expr, setExpr] = useState<string>("sin(x) + 1");
  const [aStr, setAStr] = useState<string>("0");
  const [bStr, setBStr] = useState<string>("3.14159265");
  const [n, setN] = useState<number>(8);
  const [rule, setRule] = useState<Rule>("midpoint");

  const compiled = useMemo(() => tryCompile(expr), [expr]);
  const a = useMemo(() => {
    const v = Number(aStr);
    return Number.isFinite(v) ? v : 0;
  }, [aStr]);
  const b = useMemo(() => {
    const v = Number(bStr);
    return Number.isFinite(v) ? v : 1;
  }, [bStr]);

  const computed = useMemo(() => {
    if (!compiled.ok || a === b) return null;
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    const sign = a < b ? 1 : -1;
    const approx = sign * riemann(compiled.fn, lo, hi, n, rule);
    const truth = sign * simpson(compiled.fn, lo, hi, 1024);
    const error = approx - truth;
    return { approx, truth, error, lo, hi };
  }, [compiled, a, b, n, rule]);

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Riemann sum visualiser",
    url: `${base}/calculus/riemann`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free interactive Riemann sum tool. Compare left, right, midpoint, and trapezoidal rules as n → ∞.",
  };

  return (
    <>
      <SeoHead
        title="Riemann sum visualiser — area under a curve"
        description="See Riemann sums converge to the exact integral. Compare left, right, midpoint, and trapezoidal rules with live error. A free calculus tool."
        path="/calculus/riemann"
        keywords="Riemann sum, trapezoidal rule, midpoint rule, integration, area under curve, calculus tool"
        jsonLd={jsonLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <ToolBreadcrumb current="Riemann sums" />

          <header className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Integration
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Riemann sums: area under a curve
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Slice <span className="font-mono">[a, b]</span> into <span className="font-mono">n</span>{" "}
              subintervals and add up rectangle (or trapezoid) areas. As{" "}
              <span className="font-mono">n → ∞</span> the sum converges to the definite integral{" "}
              <span className="font-mono">∫ₐᵇ f(x) dx</span>.
            </p>
          </header>

          {/* Controls */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <ExpressionInput
              id="riemann-expr"
              value={expr}
              onChange={setExpr}
              prefix="f(x) ="
              label="Function"
              examples={["sin(x) + 1", "x^2", "x^3 - 3x + 2", "exp(-x^2)", "1/(1+x^2)", "sqrt(1 - x^2)"]}
            />

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <NumberInput
                id="riemann-a"
                label="Lower limit a"
                value={aStr}
                onChange={setAStr}
              />
              <NumberInput
                id="riemann-b"
                label="Upper limit b"
                value={bStr}
                onChange={setBStr}
              />
              <div>
                <label
                  htmlFor="riemann-n"
                  className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  <span>Subintervals n</span>
                  <span className="font-mono text-violet-600 dark:text-violet-400 normal-case tracking-normal">
                    {n}
                  </span>
                </label>
                <input
                  id="riemann-n"
                  type="range"
                  min={1}
                  max={200}
                  step={1}
                  value={n}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setN(Number(e.target.value))}
                  className="w-full accent-violet-600"
                />
              </div>
            </div>

            {/* Rule toggle */}
            <fieldset className="mt-4">
              <legend className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Rule
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {RULES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRule(r.id)}
                    aria-pressed={rule === r.id}
                    className={[
                      "rounded-lg border-2 px-3 py-2 text-sm font-medium transition-all",
                      rule === r.id
                        ? "border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-500 dark:bg-violet-950/50 dark:text-violet-200"
                        : "border-slate-200 bg-white text-slate-600 hover:border-violet-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-violet-700/60",
                    ].join(" ")}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                {RULES.find((r) => r.id === rule)?.description}
              </p>
            </fieldset>
          </div>

          {/* Readouts */}
          {computed ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <StatCard
                label={`${ruleName(rule)} sum`}
                value={computed.approx}
                hint={`n = ${n}`}
                color="text-violet-600 dark:text-violet-400"
              />
              <StatCard
                label="Reference ∫ₐᵇ f dx"
                value={computed.truth}
                hint="Simpson, n = 1024"
                color="text-emerald-600 dark:text-emerald-400"
              />
              <StatCard
                label="Error"
                value={computed.error}
                hint="sum − reference"
                color="text-rose-600 dark:text-rose-400"
              />
            </div>
          ) : null}

          {/* Plot with rectangles */}
          {compiled.ok && computed ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-8">
              <FunctionPlot
                curves={[
                  { fn: compiled.fn, color: "#7c3aed", label: "f(x)", width: 2.5 },
                ]}
                xMin={computed.lo - 0.3 * (computed.hi - computed.lo)}
                xMax={computed.hi + 0.3 * (computed.hi - computed.lo)}
                overlay={(toSx, toSy) => (
                  <g>
                    {/* Vertical lines at a and b */}
                    <line
                      x1={toSx(computed.lo)}
                      x2={toSx(computed.lo)}
                      y1={0}
                      y2={10000}
                      stroke="#64748b"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                    />
                    <line
                      x1={toSx(computed.hi)}
                      x2={toSx(computed.hi)}
                      y1={0}
                      y2={10000}
                      stroke="#64748b"
                      strokeWidth={1.2}
                      strokeDasharray="4 4"
                    />

                    {/* Rectangles / trapezoids */}
                    {renderSubdivisions(
                      compiled.fn,
                      computed.lo,
                      computed.hi,
                      n,
                      rule,
                      toSx,
                      toSy
                    )}
                  </g>
                )}
                ariaLabel={`Graph of ${expr} with ${n} ${rule} subdivisions between ${computed.lo.toFixed(
                  2
                )} and ${computed.hi.toFixed(2)}`}
                caption={`Using ${ruleName(rule)} rule with n = ${n} subintervals.`}
              />
            </div>
          ) : null}

          {/* Convergence table */}
          {compiled.ok && computed ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-8">
              <div className="px-5 py-3 border-b border-slate-200/80 dark:border-slate-700/60 bg-slate-50/60 dark:bg-slate-900/60">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Convergence as n increases
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50/60 dark:bg-slate-900/60 text-xs uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold">n</th>
                      <th className="px-4 py-2 text-left font-semibold">Left</th>
                      <th className="px-4 py-2 text-left font-semibold">Right</th>
                      <th className="px-4 py-2 text-left font-semibold">Midpoint</th>
                      <th className="px-4 py-2 text-left font-semibold">Trapezoid</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-slate-700 dark:text-slate-200">
                    {[4, 8, 16, 32, 64, 128].map((rows) => (
                      <tr key={rows} className="border-t border-slate-100 dark:border-slate-800">
                        <td className="px-4 py-2 text-slate-400 dark:text-slate-500">{rows}</td>
                        {(["left", "right", "midpoint", "trapezoid"] as Rule[]).map((r) => (
                          <td key={r} className="px-4 py-2">
                            {fmtN(
                              (a < b ? 1 : -1) *
                                riemann(compiled.fn, computed.lo, computed.hi, rows, r)
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr className="border-t-2 border-violet-200 bg-violet-50/40 dark:border-violet-800/60 dark:bg-violet-950/20">
                      <td className="px-4 py-2 text-violet-700 dark:text-violet-300 font-semibold">
                        ref
                      </td>
                      <td className="px-4 py-2 text-emerald-600 dark:text-emerald-400" colSpan={4}>
                        Integral ≈ {fmtN(computed.truth)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {/* Theory aside */}
          <section className="max-w-3xl">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
              Which rule converges fastest?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              For smooth functions, left and right sums carry an error that shrinks like{" "}
              <span className="font-mono">O(1/n)</span>. Midpoint and trapezoidal rules use more
              symmetric information and improve to <span className="font-mono">O(1/n²)</span>.
              Compare their errors above — the midpoint column usually wins by a margin.
            </p>
          </section>

          <RelatedTools current="riemann" />
        </div>
      </div>
    </>
  );
}

function ruleName(rule: Rule): string {
  switch (rule) {
    case "left":
      return "Left";
    case "right":
      return "Right";
    case "midpoint":
      return "Midpoint";
    case "trapezoid":
      return "Trapezoidal";
  }
}

function fmtN(v: number): string {
  if (!Number.isFinite(v)) return "—";
  return v.toFixed(6);
}

interface NumberInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}

function NumberInput({ id, label, value, onChange }: NumberInputProps): ReactElement {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
      >
        {label}
      </label>
      <input
        id={id}
        type="number"
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base font-mono text-slate-900 outline-none focus:border-violet-500 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-violet-400"
      />
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  hint: string;
  color: string;
}

function StatCard({ label, value, hint, color }: StatCardProps): ReactElement {
  const shown = Number.isFinite(value)
    ? Math.abs(value) < 1e-4 && value !== 0
      ? value.toExponential(2)
      : value.toFixed(6)
    : "—";
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
        {label}
      </p>
      <p className={`text-2xl font-bold tabular-nums ${color}`}>{shown}</p>
      <p className="mt-1 text-[11px] font-mono text-slate-400 dark:text-slate-500">{hint}</p>
    </div>
  );
}

/** Render the shaded rectangles or trapezoids inside the plot overlay. */
function renderSubdivisions(
  f: (x: number) => number,
  lo: number,
  hi: number,
  n: number,
  rule: Rule,
  toSx: (x: number) => number,
  toSy: (y: number) => number
): ReactElement[] {
  const h = (hi - lo) / n;
  const out: ReactElement[] = [];
  const y0px = toSy(0);
  for (let i = 0; i < n; i++) {
    const xL = lo + i * h;
    const xR = xL + h;
    if (rule === "trapezoid") {
      const yL = f(xL);
      const yR = f(xR);
      if (!Number.isFinite(yL) || !Number.isFinite(yR)) continue;
      const positive = yL + yR >= 0;
      const pts = [
        [toSx(xL), y0px],
        [toSx(xL), toSy(yL)],
        [toSx(xR), toSy(yR)],
        [toSx(xR), y0px],
      ];
      out.push(
        <polygon
          key={i}
          points={pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ")}
          fill={positive ? RECT_COLOURS.fill : RECT_COLOURS.negFill}
          stroke={positive ? RECT_COLOURS.stroke : RECT_COLOURS.negStroke}
          strokeWidth={1}
        />
      );
      continue;
    }
    const sampleX =
      rule === "left" ? xL : rule === "right" ? xR : (xL + xR) / 2;
    const yv = f(sampleX);
    if (!Number.isFinite(yv)) continue;
    const positive = yv >= 0;
    const x1 = toSx(xL);
    const x2 = toSx(xR);
    const yTop = toSy(yv);
    const yBottom = y0px;
    const y = Math.min(yTop, yBottom);
    const height = Math.abs(yBottom - yTop);
    const width = x2 - x1;
    out.push(
      <rect
        key={i}
        x={x1}
        y={y}
        width={width}
        height={height}
        fill={positive ? RECT_COLOURS.fill : RECT_COLOURS.negFill}
        stroke={positive ? RECT_COLOURS.stroke : RECT_COLOURS.negStroke}
        strokeWidth={1}
      />
    );
  }
  return out;
}
