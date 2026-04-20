/**
 * @file SystemsPage.tsx
 * @description `/algebra/systems` — plot two lines, find the intersection,
 * and step through substitution / elimination methods.
 *
 * Users enter two linear equations in x and y of the form
 * `a·x + b·y = c`. We parse via three numeric inputs per line (a, b, c)
 * to keep the UX tight and avoid re-implementing multivariate parsing.
 */

import { useMemo, useState } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { AlgebraBreadcrumb, AlgebraRelated } from "../../components/algebra/ToolChrome";
import { formatNumber } from "../../utils/polynomial";

interface Equation {
  a: number;
  b: number;
  c: number;
}

interface IntersectionResult {
  kind: "point" | "parallel" | "same";
  point?: { x: number; y: number };
  substitution: string[];
  elimination: string[];
}

function solve(e1: Equation, e2: Equation): IntersectionResult {
  const det = e1.a * e2.b - e2.a * e1.b;
  const substitution: string[] = [];
  const elimination: string[] = [];

  substitution.push(
    `Equation 1: ${formatNumber(e1.a)}x + ${formatNumber(e1.b)}y = ${formatNumber(e1.c)}.`
  );
  substitution.push(
    `Equation 2: ${formatNumber(e2.a)}x + ${formatNumber(e2.b)}y = ${formatNumber(e2.c)}.`
  );

  if (Math.abs(det) < 1e-12) {
    if (Math.abs(e1.a * e2.c - e2.a * e1.c) < 1e-9 && Math.abs(e1.b * e2.c - e2.b * e1.c) < 1e-9) {
      substitution.push("The two equations are multiples of each other — infinitely many solutions.");
      return { kind: "same", substitution, elimination: substitution.slice() };
    }
    substitution.push("The lines are parallel — no intersection.");
    return { kind: "parallel", substitution, elimination: substitution.slice() };
  }

  // substitution
  if (Math.abs(e1.b) > 1e-12) {
    substitution.push(
      `From equation 1, solve for y: y = (${formatNumber(e1.c)} − ${formatNumber(e1.a)}x) / ${formatNumber(e1.b)}.`
    );
    substitution.push(
      `Substitute into equation 2: ${formatNumber(e2.a)}x + ${formatNumber(e2.b)} · (${formatNumber(e1.c)} − ${formatNumber(e1.a)}x) / ${formatNumber(e1.b)} = ${formatNumber(e2.c)}.`
    );
  } else if (Math.abs(e1.a) > 1e-12) {
    substitution.push(
      `From equation 1, solve for x: x = (${formatNumber(e1.c)} − ${formatNumber(e1.b)}y) / ${formatNumber(e1.a)}.`
    );
  }

  const x = (e2.b * e1.c - e1.b * e2.c) / det;
  const y = (e1.a * e2.c - e2.a * e1.c) / det;
  substitution.push(`Solve → x = ${formatNumber(x)},  y = ${formatNumber(y)}.`);

  // elimination
  elimination.push(
    `Multiply equation 1 by ${formatNumber(e2.b)} and equation 2 by ${formatNumber(-e1.b)} to cancel y.`
  );
  elimination.push(
    `(${formatNumber(e1.a * e2.b)} − ${formatNumber(e2.a * e1.b)})x = ${formatNumber(e1.c * e2.b - e2.c * e1.b)}.`
  );
  elimination.push(`x = ${formatNumber(x)}.`);
  elimination.push(`Back-substitute: y = ${formatNumber(y)}.`);

  return {
    kind: "point",
    point: { x, y },
    substitution,
    elimination,
  };
}

/** Convert an equation `a·x + b·y = c` to a function `y(x)` (or null if b=0). */
function toFn(e: Equation): ((x: number) => number) | null {
  if (Math.abs(e.b) < 1e-12) return null;
  return (x: number): number => (e.c - e.a * x) / e.b;
}

export function SystemsPage(): ReactElement {
  const [e1, setE1] = useState<Equation>({ a: 1, b: 1, c: 5 });
  const [e2, setE2] = useState<Equation>({ a: 2, b: -1, c: 1 });
  const [method, setMethod] = useState<"substitution" | "elimination">("substitution");

  const result = useMemo(() => solve(e1, e2), [e1, e2]);
  const f1 = toFn(e1);
  const f2 = toFn(e2);

  const curves: { fn: (x: number) => number; color: string; width: number; label: string; dash?: string }[] = [];
  if (f1) curves.push({ fn: f1, color: "#7c3aed", width: 2, label: "Line 1" });
  if (f2) curves.push({ fn: f2, color: "#0ea5e9", width: 2, label: "Line 2", dash: "4 4" });

  return (
    <>
      <SeoHead
        title="Systems of equations grapher"
        description="Plot two lines, find the intersection, and step through substitution or elimination. Free interactive algebra tool."
        path="/algebra/systems"
        keywords="system of equations, simultaneous equations, substitution method, elimination method, graphing method"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <AlgebraBreadcrumb current="Systems" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Systems of equations
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Enter two linear equations in x and y. See where they meet and how to get there.
            </p>
          </header>

          <div className="grid gap-4 sm:grid-cols-2 mb-6">
            <EquationEditor label="Equation 1" value={e1} onChange={setE1} color="violet" />
            <EquationEditor label="Equation 2" value={e2} onChange={setE2} color="sky" />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <FunctionPlot
              xMin={-10}
              xMax={10}
              height={320}
              ariaLabel="Graph of two lines"
              curves={curves}
              markers={
                result.kind === "point" && result.point
                  ? [
                      {
                        x: result.point.x,
                        y: result.point.y,
                        color: "#ef4444",
                        label: `(${formatNumber(result.point.x)}, ${formatNumber(result.point.y)})`,
                      },
                    ]
                  : []
              }
              caption={
                result.kind === "point"
                  ? `Intersection at (${formatNumber(result.point!.x)}, ${formatNumber(result.point!.y)}).`
                  : result.kind === "parallel"
                  ? "Parallel lines — no solution."
                  : "Same line — infinitely many solutions."
              }
            />
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">Method</h2>
              <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                {(["substitution", "elimination"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={[
                      "px-3 py-1 text-xs font-semibold rounded-md transition-colors",
                      method === m
                        ? "bg-white text-violet-700 shadow-sm dark:bg-slate-900 dark:text-violet-400"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200",
                    ].join(" ")}
                  >
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-300 font-mono">
              {(method === "substitution" ? result.substitution : result.elimination).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>

          <AlgebraRelated current="systems" />
        </div>
      </div>
    </>
  );
}

interface EquationEditorProps {
  label: string;
  value: Equation;
  onChange: (v: Equation) => void;
  color: "violet" | "sky";
}

function EquationEditor({ label, value, onChange, color }: EquationEditorProps): ReactElement {
  const badge =
    color === "violet"
      ? "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300"
      : "bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300";
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-md ${badge}`}>
          {label}
        </span>
      </div>
      <div className="flex items-center gap-1.5 font-mono text-sm text-slate-700 dark:text-slate-200">
        <NumberBox value={value.a} onChange={(n) => onChange({ ...value, a: n })} />
        <span>x +</span>
        <NumberBox value={value.b} onChange={(n) => onChange({ ...value, b: n })} />
        <span>y =</span>
        <NumberBox value={value.c} onChange={(n) => onChange({ ...value, c: n })} />
      </div>
    </div>
  );
}

function NumberBox({ value, onChange }: { value: number; onChange: (v: number) => void }): ReactElement {
  return (
    <input
      type="number"
      step="0.1"
      value={value}
      onChange={(e) => {
        const n = parseFloat(e.target.value);
        onChange(Number.isFinite(n) ? n : 0);
      }}
      className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-sm font-mono text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
    />
  );
}
