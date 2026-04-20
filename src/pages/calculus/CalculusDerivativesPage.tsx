/**
 * @file CalculusDerivativesPage.tsx
 * @description Interactive tangent/secant explorer at `/calculus/derivatives`.
 *
 * The learner picks a function f, a base point a, and a step h. The tool draws
 * the secant through (a, f(a)) and (a+h, f(a+h)) and shows the secant slope
 * alongside the true derivative (computed via centred differences). As h → 0,
 * the secant becomes the tangent.
 */

import { useMemo, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../../components/SeoHead";
import { ExpressionInput } from "../../components/calculus/ExpressionInput";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { tryCompile, numericalDerivative } from "../../utils/mathExpression";
import { getSiteUrl } from "../../seo/siteMeta";
import { ToolBreadcrumb, RelatedTools } from "../../components/calculus/ToolChrome";

const CURVE_COLOUR = "#7c3aed";
const SECANT_COLOUR = "#f59e0b";
const TANGENT_COLOUR = "#10b981";

/**
 * Tangent / secant explorer. Dragging `h → 0` shows the derivative arising as
 * a limit of the difference quotient.
 *
 * @returns Derivatives page.
 */
export function CalculusDerivativesPage(): ReactElement {
  const [expr, setExpr] = useState<string>("x^2");
  const [a, setA] = useState<number>(1);
  const [logH, setLogH] = useState<number>(0); // h = 10^logH

  const compiled = useMemo(() => tryCompile(expr), [expr]);
  const h = useMemo(() => Math.pow(10, logH), [logH]);

  const state = useMemo(() => {
    if (!compiled.ok) return null;
    const f = compiled.fn;
    const fa = f(a);
    const fah = f(a + h);
    const secantSlope = (fah - fa) / h;
    const tangentSlope = numericalDerivative(f, a);
    return { f, fa, fah, secantSlope, tangentSlope };
  }, [compiled, a, h]);

  const xMin = a - 4;
  const xMax = a + 4;

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Tangent line explorer",
    url: `${base}/calculus/derivatives`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free tool that shows how the secant line becomes a tangent as h → 0, revealing the derivative as a limit.",
  };

  return (
    <>
      <SeoHead
        title="Tangent line and derivative explorer"
        description="Watch the secant line of f(x) collapse onto the tangent as h → 0. The slope of the tangent is f'(a). A free interactive calculus tool."
        path="/calculus/derivatives"
        keywords="derivative, tangent line, secant slope, difference quotient, first principles, calculus tool"
        jsonLd={jsonLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <ToolBreadcrumb current="Derivatives" />

          <header className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Derivatives
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              The tangent as a limit of secants
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              The secant slope{" "}
              <span className="font-mono">[f(a + h) − f(a)] / h</span> is an <em>approximation</em>{" "}
              of the gradient of the curve. Shrink <span className="font-mono">h</span> toward zero
              and the approximation becomes the derivative <span className="font-mono">f′(a)</span>.
            </p>
          </header>

          {/* Controls */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="grid gap-4">
              <ExpressionInput
                id="deriv-expr"
                value={expr}
                onChange={setExpr}
                prefix="f(x) ="
                label="Function"
                examples={["x^2", "x^3 - 3x", "sin(x)", "exp(x)", "ln(x)", "1/(1+x^2)"]}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="deriv-a"
                    className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    <span>Base point a</span>
                    <span className="font-mono text-violet-600 dark:text-violet-400 normal-case tracking-normal">
                      {a.toFixed(2)}
                    </span>
                  </label>
                  <input
                    id="deriv-a"
                    type="range"
                    min={-5}
                    max={5}
                    step={0.1}
                    value={a}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setA(Number(e.target.value))}
                    className="w-full accent-violet-600"
                  />
                </div>
                <div>
                  <label
                    htmlFor="deriv-h"
                    className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    <span>Step h</span>
                    <span className="font-mono text-violet-600 dark:text-violet-400 normal-case tracking-normal">
                      {h >= 0.001 ? h.toFixed(3) : h.toExponential(2)}
                    </span>
                  </label>
                  <input
                    id="deriv-h"
                    type="range"
                    min={-5}
                    max={0.5}
                    step={0.05}
                    value={logH}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setLogH(Number(e.target.value))}
                    className="w-full accent-violet-600"
                  />
                  <p className="mt-1 text-[11px] text-slate-400 dark:text-slate-500 text-right">
                    log₁₀(h) = {logH.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Slope readouts */}
          {state ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
              <SlopeCard
                label="Secant slope"
                value={state.secantSlope}
                accent="amber"
                subtitle={`[f(${a.toFixed(2)} + h) − f(${a.toFixed(2)})] / h`}
              />
              <SlopeCard
                label="Tangent slope f′(a)"
                value={state.tangentSlope}
                accent="emerald"
                subtitle="lim h→0 of the secant"
              />
              <SlopeCard
                label="Error"
                value={state.secantSlope - state.tangentSlope}
                accent="violet"
                subtitle="secant − tangent"
              />
            </div>
          ) : null}

          {/* Plot */}
          {compiled.ok && state ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-8">
              <FunctionPlot
                curves={[
                  { fn: compiled.fn, color: CURVE_COLOUR, label: "f(x)" },
                ]}
                xMin={xMin}
                xMax={xMax}
                markers={[
                  { x: a, y: state.fa, color: SECANT_COLOUR, label: `(a, f(a))` },
                  { x: a + h, y: state.fah, color: SECANT_COLOUR, label: `(a+h, f(a+h))` },
                ]}
                overlay={(toSx, toSy) => (
                  <g>
                    {/* Secant line, extended across the window */}
                    <line
                      x1={toSx(xMin)}
                      y1={toSy(state.fa + state.secantSlope * (xMin - a))}
                      x2={toSx(xMax)}
                      y2={toSy(state.fa + state.secantSlope * (xMax - a))}
                      stroke={SECANT_COLOUR}
                      strokeWidth={2}
                      strokeDasharray="6 4"
                    />
                    {/* Tangent line */}
                    <line
                      x1={toSx(xMin)}
                      y1={toSy(state.fa + state.tangentSlope * (xMin - a))}
                      x2={toSx(xMax)}
                      y2={toSy(state.fa + state.tangentSlope * (xMax - a))}
                      stroke={TANGENT_COLOUR}
                      strokeWidth={2}
                    />
                  </g>
                )}
                ariaLabel={`Plot of ${expr} with secant and tangent lines at x = ${a.toFixed(2)}`}
                caption={
                  <span>
                    <span className="inline-block h-2 w-4 align-middle" style={{ background: CURVE_COLOUR }} /> f(x){" "}
                    <span className="mx-2">·</span>
                    <span className="inline-block h-2 w-4 align-middle border-t border-dashed" style={{ borderColor: SECANT_COLOUR }} /> secant
                    <span className="mx-2">·</span>
                    <span className="inline-block h-2 w-4 align-middle" style={{ background: TANGENT_COLOUR }} /> tangent
                  </span>
                }
              />
            </div>
          ) : null}

          <section className="max-w-3xl">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
              What to notice
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                With large <span className="font-mono">h</span> (say 1), the secant is clearly not
                the tangent — its slope depends on where the second point lands.
              </li>
              <li>
                Drag <span className="font-mono">h</span> toward zero: the two points merge and the
                secant snaps onto the tangent. The <strong>error</strong> stat goes to zero.
              </li>
              <li>
                Try <span className="font-mono">f(x) = x²</span> at{" "}
                <span className="font-mono">a = 1</span>: the tangent slope is exactly{" "}
                <span className="font-mono">2</span>, confirming{" "}
                <span className="font-mono">d/dx[x²] = 2x</span>.
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/calculus/rules"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 transition-colors"
              >
                Drill the derivative rules →
              </Link>
              <Link
                to="/calculus/grapher"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                See f′(x) everywhere →
              </Link>
            </div>
          </section>

          <RelatedTools current="derivatives" />
        </div>
      </div>
    </>
  );
}

interface SlopeCardProps {
  label: string;
  value: number;
  accent: "amber" | "emerald" | "violet";
  subtitle?: string;
}

/** Coloured stat card used for the secant/tangent/error readouts. */
function SlopeCard({ label, value, accent, subtitle }: SlopeCardProps): ReactElement {
  const colours: Record<SlopeCardProps["accent"], string> = {
    amber: "text-amber-600 dark:text-amber-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    violet: "text-violet-600 dark:text-violet-400",
  };
  const shown = Number.isFinite(value)
    ? Math.abs(value) < 1e-4 && value !== 0
      ? value.toExponential(2)
      : value.toFixed(4)
    : "—";
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
        {label}
      </p>
      <p className={`text-2xl font-bold tabular-nums ${colours[accent]}`}>{shown}</p>
      {subtitle ? (
        <p className="mt-1 text-[11px] font-mono text-slate-400 dark:text-slate-500">{subtitle}</p>
      ) : null}
    </div>
  );
}
