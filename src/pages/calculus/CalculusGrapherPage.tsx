/**
 * @file CalculusGrapherPage.tsx
 * @description Function grapher with derivative overlays at `/calculus/grapher`.
 *
 * Plots up to three functions simultaneously (f, f', f''), each toggleable,
 * together with a crosshair cursor that reads off numeric values. The first
 * and second derivatives are computed from the user's f via centred
 * differences — the student does not need to compute them by hand.
 */

import { useMemo, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { ExpressionInput } from "../../components/calculus/ExpressionInput";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import type { PlotCurve } from "../../components/calculus/FunctionPlot";
import {
  numericalDerivative,
  numericalSecondDerivative,
  tryCompile,
} from "../../utils/mathExpression";
import { getSiteUrl } from "../../seo/siteMeta";
import { ToolBreadcrumb, RelatedTools } from "../../components/calculus/ToolChrome";

const F_COLOUR = "#7c3aed";
const FP_COLOUR = "#f59e0b";
const FPP_COLOUR = "#10b981";

interface Toggles {
  f: boolean;
  fp: boolean;
  fpp: boolean;
}

/**
 * Calculus grapher page: renders f, f′ and f″ side by side with a cursor and
 * zoomable x window.
 */
export function CalculusGrapherPage(): ReactElement {
  const [expr, setExpr] = useState<string>("x^3 - 3x");
  const [xMinStr, setXMinStr] = useState<string>("-3");
  const [xMaxStr, setXMaxStr] = useState<string>("3");
  const [cursorX, setCursorX] = useState<number>(1);
  const [toggles, setToggles] = useState<Toggles>({ f: true, fp: true, fpp: true });

  const compiled = useMemo(() => tryCompile(expr), [expr]);

  const xMin = useMemo(() => {
    const v = Number(xMinStr);
    return Number.isFinite(v) ? v : -5;
  }, [xMinStr]);
  const xMax = useMemo(() => {
    const v = Number(xMaxStr);
    return Number.isFinite(v) ? v : 5;
  }, [xMaxStr]);

  const curves: PlotCurve[] = useMemo(() => {
    if (!compiled.ok) return [];
    const items: PlotCurve[] = [];
    if (toggles.f) {
      items.push({ fn: compiled.fn, color: F_COLOUR, width: 2.5, label: "f(x)" });
    }
    if (toggles.fp) {
      items.push({
        fn: (x) => numericalDerivative(compiled.fn, x),
        color: FP_COLOUR,
        width: 2,
        dash: "6 3",
        label: "f'(x)",
      });
    }
    if (toggles.fpp) {
      items.push({
        fn: (x) => numericalSecondDerivative(compiled.fn, x),
        color: FPP_COLOUR,
        width: 2,
        dash: "2 4",
        label: "f''(x)",
      });
    }
    return items;
  }, [compiled, toggles]);

  const cursorValues = useMemo(() => {
    if (!compiled.ok) return null;
    const f = compiled.fn;
    return {
      f: f(cursorX),
      fp: numericalDerivative(f, cursorX),
      fpp: numericalSecondDerivative(f, cursorX),
    };
  }, [compiled, cursorX]);

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Calculus function grapher",
    url: `${base}/calculus/grapher`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free online grapher that plots any function alongside its first and second derivatives.",
  };

  return (
    <>
      <SeoHead
        title="Calculus function grapher — plot f, f′, f″"
        description="A free online grapher that plots any function f(x) alongside its first and second derivatives. No install, no sign-up."
        path="/calculus/grapher"
        keywords="function grapher, online graphing calculator, derivative grapher, plot derivative"
        jsonLd={jsonLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <ToolBreadcrumb current="Grapher" />

          <header className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Grapher
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Function grapher with derivatives
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Plot any function together with its first and second derivatives. Use the cursor
              slider to read exact numbers — handy for sanity-checking homework or planning your own
              sketch.
            </p>
          </header>

          {/* Function input */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <ExpressionInput
              id="grapher-expr"
              value={expr}
              onChange={setExpr}
              prefix="f(x) ="
              label="Function"
              examples={[
                "x^3 - 3x",
                "sin(x)",
                "x^2 * exp(-x^2)",
                "1/(1+x^2)",
                "ln(x)",
                "cos(x)/x",
              ]}
            />
          </div>

          {/* Window + toggles */}
          <div className="grid gap-4 sm:grid-cols-2 mb-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                x window
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1" htmlFor="xmin">
                    min
                  </label>
                  <input
                    id="xmin"
                    type="number"
                    step="any"
                    value={xMinStr}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setXMinStr(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base font-mono outline-none focus:border-violet-500 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-violet-400"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1" htmlFor="xmax">
                    max
                  </label>
                  <input
                    id="xmax"
                    type="number"
                    step="any"
                    value={xMaxStr}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setXMaxStr(e.target.value)}
                    className="w-full rounded-xl border-2 border-slate-200 bg-white px-3 py-2 text-base font-mono outline-none focus:border-violet-500 transition-colors dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-violet-400"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                Curves
              </h2>
              <div className="flex flex-col gap-2">
                <CurveToggle
                  label="f(x)"
                  color={F_COLOUR}
                  checked={toggles.f}
                  onToggle={() => setToggles((t) => ({ ...t, f: !t.f }))}
                />
                <CurveToggle
                  label="f'(x)"
                  color={FP_COLOUR}
                  dashed
                  checked={toggles.fp}
                  onToggle={() => setToggles((t) => ({ ...t, fp: !t.fp }))}
                />
                <CurveToggle
                  label="f''(x)"
                  color={FPP_COLOUR}
                  dashed
                  checked={toggles.fpp}
                  onToggle={() => setToggles((t) => ({ ...t, fpp: !t.fpp }))}
                />
              </div>
            </div>
          </div>

          {/* Plot + cursor */}
          {compiled.ok && xMax > xMin ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
              <FunctionPlot
                curves={curves}
                xMin={xMin}
                xMax={xMax}
                overlay={(toSx) => (
                  <line
                    x1={toSx(cursorX)}
                    x2={toSx(cursorX)}
                    y1={0}
                    y2={10000}
                    stroke="#94a3b8"
                    strokeWidth={1}
                    strokeDasharray="2 3"
                  />
                )}
                ariaLabel={`Graph of ${expr} with derivative overlays`}
              />

              <div className="mt-4 grid gap-3 sm:grid-cols-[2fr_3fr] items-center">
                <div>
                  <label
                    htmlFor="cursor"
                    className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    <span>Cursor x</span>
                    <span className="font-mono text-violet-600 dark:text-violet-400 normal-case tracking-normal">
                      {cursorX.toFixed(3)}
                    </span>
                  </label>
                  <input
                    id="cursor"
                    type="range"
                    min={xMin}
                    max={xMax}
                    step={(xMax - xMin) / 400}
                    value={cursorX}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setCursorX(Number(e.target.value))}
                    className="w-full accent-violet-600"
                  />
                </div>
                {cursorValues ? (
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                    <Pill label="f(x)" value={cursorValues.f} color={F_COLOUR} />
                    <Pill label="f'(x)" value={cursorValues.fp} color={FP_COLOUR} />
                    <Pill label="f''(x)" value={cursorValues.fpp} color={FPP_COLOUR} />
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          <section className="max-w-3xl">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
              Reading the shapes
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                <strong>f′(x) crosses zero</strong> at turning points of{" "}
                <span className="font-mono">f</span> — maxima and minima.
              </li>
              <li>
                <strong>f″(x) crosses zero</strong> at points of inflection, where the curvature of{" "}
                <span className="font-mono">f</span> changes sign.
              </li>
              <li>
                <strong>f″(x) &gt; 0</strong> ⇒ f is concave up (curves like a cup);{" "}
                <strong>f″(x) &lt; 0</strong> ⇒ concave down.
              </li>
              <li>
                Try <span className="font-mono">x³ − 3x</span>: two turning points, one inflection
                at the origin.
              </li>
            </ul>
          </section>

          <RelatedTools current="grapher" />
        </div>
      </div>
    </>
  );
}

interface CurveToggleProps {
  label: string;
  color: string;
  dashed?: boolean;
  checked: boolean;
  onToggle: () => void;
}

function CurveToggle({ label, color, dashed, checked, onToggle }: CurveToggleProps): ReactElement {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="h-4 w-4 rounded border-slate-300 accent-violet-600"
      />
      <span className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
        <svg width="24" height="6" aria-hidden="true">
          <line
            x1={0}
            y1={3}
            x2={24}
            y2={3}
            stroke={color}
            strokeWidth={2.5}
            strokeDasharray={dashed ? "6 3" : undefined}
          />
        </svg>
        <span className="font-mono">{label}</span>
      </span>
    </label>
  );
}

interface PillProps {
  label: string;
  value: number;
  color: string;
}

function Pill({ label, value, color }: PillProps): ReactElement {
  const shown = Number.isFinite(value)
    ? Math.abs(value) < 1e-4 && value !== 0
      ? value.toExponential(2)
      : value.toFixed(4)
    : "—";
  return (
    <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 py-2 px-3 border border-slate-200/60 dark:border-slate-700/60">
      <p className="text-[10px] uppercase tracking-wider text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p className="text-sm font-semibold tabular-nums" style={{ color }}>
        {shown}
      </p>
    </div>
  );
}
