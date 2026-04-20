/**
 * @file QuadraticLabPage.tsx
 * @description `/algebra/quadratic` — a, b, c sliders with live roots,
 * vertex, discriminant, and completing-the-square rewrite.
 */

import { useMemo, useState } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { AlgebraBreadcrumb, AlgebraRelated } from "../../components/algebra/ToolChrome";
import { solveQuadratic } from "../../utils/algebra";
import { formatNumber } from "../../utils/polynomial";
import { Slider } from "./LinearExplorerPage";

export function QuadraticLabPage(): ReactElement {
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(-3);
  const [c, setC] = useState<number>(2);

  const result = useMemo(() => {
    if (Math.abs(a) < 1e-6) {
      return null;
    }
    return solveQuadratic(a, b, c);
  }, [a, b, c]);

  const f = (x: number): number => a * x * x + b * x + c;

  return (
    <>
      <SeoHead
        title="Quadratic lab — roots, vertex, discriminant"
        description="Free interactive quadratic explorer. Slide a, b, c and watch the parabola, roots, vertex, discriminant, and completing-the-square rewrite update in real time."
        path="/algebra/quadratic"
        keywords="quadratic function, parabola, completing the square, discriminant, vertex form, quadratic formula"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <AlgebraBreadcrumb current="Quadratic" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Quadratic lab
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Drag a, b, c and watch y = ax² + bx + c respond live.
            </p>
          </header>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Slider label={`a = ${formatNumber(a)}`} min={-5} max={5} step={0.1} value={a} onChange={setA} />
              <Slider label={`b = ${formatNumber(b)}`} min={-10} max={10} step={0.1} value={b} onChange={setB} />
              <Slider label={`c = ${formatNumber(c)}`} min={-10} max={10} step={0.1} value={c} onChange={setC} />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <FunctionPlot
              xMin={-10}
              xMax={10}
              height={320}
              ariaLabel="Parabola"
              curves={[{ fn: f, color: "#7c3aed", width: 2 }]}
              markers={
                result
                  ? [
                      ...result.roots.map((r) => ({
                        x: r,
                        y: 0,
                        color: "#ef4444",
                        label: `x = ${formatNumber(r)}`,
                      })),
                      {
                        x: result.vertex.x,
                        y: result.vertex.y,
                        color: "#0ea5e9",
                        label: `vertex (${formatNumber(result.vertex.x)}, ${formatNumber(result.vertex.y)})`,
                      },
                    ]
                  : []
              }
              caption={
                Math.abs(a) < 1e-6
                  ? "a = 0 — this is a straight line, not a parabola."
                  : `y = ${formatNumber(a)}x² + ${formatNumber(b)}x + ${formatNumber(c)}`
              }
            />
          </div>

          {result ? (
            <>
              <div className="grid gap-4 sm:grid-cols-3 mb-6">
                <StatBlock label="Discriminant Δ" value={formatNumber(result.discriminant)} accent={result.discriminant >= 0 ? "emerald" : "rose"} />
                <StatBlock
                  label="Vertex"
                  value={`(${formatNumber(result.vertex.x)}, ${formatNumber(result.vertex.y)})`}
                  accent="violet"
                />
                <StatBlock
                  label="Real roots"
                  value={
                    result.roots.length === 0
                      ? "None"
                      : result.roots.map((r) => formatNumber(r)).join(",  ")
                  }
                  accent={result.roots.length === 0 ? "rose" : "emerald"}
                />
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-2">
                  Completing the square
                </h2>
                <p className="font-mono text-base text-slate-700 dark:text-slate-200">
                  {result.completingSquare}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Steps
                </h2>
                <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-300 font-mono">
                  {result.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            </>
          ) : (
            <p className="text-sm text-rose-600 dark:text-rose-400">
              Set a ≠ 0 to see quadratic analysis.
            </p>
          )}

          <AlgebraRelated current="quadratic" />
        </div>
      </div>
    </>
  );
}

interface StatBlockProps {
  label: string;
  value: string;
  accent: "emerald" | "rose" | "violet";
}

function StatBlock({ label, value, accent }: StatBlockProps): ReactElement {
  const colors: Record<StatBlockProps["accent"], string> = {
    emerald: "text-emerald-600 dark:text-emerald-400",
    rose: "text-rose-500 dark:text-rose-400",
    violet: "text-violet-600 dark:text-violet-400",
  };
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p className={`mt-1 text-xl font-bold font-mono tabular-nums ${colors[accent]}`}>{value}</p>
    </div>
  );
}
