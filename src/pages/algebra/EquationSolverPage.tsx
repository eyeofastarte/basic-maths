/**
 * @file EquationSolverPage.tsx
 * @description `/algebra/solver` — step-by-step equation solver + grapher.
 *
 * The user types any equation of the form `LHS = RHS` in x. We parse both
 * sides and treat the problem as finding roots of `LHS - RHS = 0`. When
 * the expression is a polynomial, we use the symbolic linear/quadratic
 * solvers (with rational-root factoring for higher degree); otherwise we
 * fall back to numerical bisection across [-25, 25].
 */

import { useMemo, useState } from "react";
import type { ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { FunctionPlot } from "../../components/calculus/FunctionPlot";
import { AlgebraBreadcrumb, AlgebraRelated } from "../../components/algebra/ToolChrome";
import { parseExpression, tryCompile } from "../../utils/mathExpression";
import { astToPoly } from "../../utils/algebra";
import {
  degree,
  formatNumber,
  formatPoly,
  rationalRoots,
} from "../../utils/polynomial";
import {
  findRootsNumerical,
  solveLinear,
  solveQuadratic,
} from "../../utils/algebra";

interface SolveResult {
  roots: { value: number; label: string }[];
  steps: string[];
  polyForm: string | null;
  degree: number | null;
  kind: "linear" | "quadratic" | "polynomial" | "numerical" | "trivial" | "none";
}

function splitEquation(src: string): { lhs: string; rhs: string } | null {
  const parts = src.split("=");
  if (parts.length !== 2) return null;
  const lhs = parts[0].trim();
  const rhs = parts[1].trim();
  if (!lhs || !rhs) return null;
  return { lhs, rhs };
}

/** Build the solver pipeline given LHS and RHS text. */
function solve(lhs: string, rhs: string): SolveResult {
  const lhsAst = parseExpression(lhs);
  const rhsAst = parseExpression(rhs);
  const combined = { type: "bin" as const, op: "-" as const, left: lhsAst, right: rhsAst };

  const poly = astToPoly(combined);
  const steps: string[] = [`Bring everything to one side: (${lhs}) − (${rhs}) = 0.`];

  if (poly) {
    const d = degree(poly);
    const polyForm = formatPoly(poly);
    steps.push(`Simplified form: ${polyForm} = 0. Degree ${d}.`);

    if (d === 0) {
      if (Math.abs(poly[0]) < 1e-12) {
        steps.push("All terms cancel — the equation is satisfied by every real number.");
        return { roots: [], steps, polyForm, degree: 0, kind: "trivial" };
      }
      steps.push(`Constant ${formatNumber(poly[0])} ≠ 0 — no solutions.`);
      return { roots: [], steps, polyForm, degree: 0, kind: "none" };
    }
    if (d === 1) {
      const res = solveLinear(poly[1], poly[0]);
      if ("x" in res) {
        return {
          roots: [{ value: res.x, label: formatNumber(res.x) }],
          steps: [...steps, ...res.steps],
          polyForm,
          degree: 1,
          kind: "linear",
        };
      }
      return { roots: [], steps: [...steps, ...res.steps], polyForm, degree: 1, kind: "none" };
    }
    if (d === 2) {
      const res = solveQuadratic(poly[2], poly[1], poly[0]);
      return {
        roots: res.roots.map((r) => ({ value: r, label: formatNumber(r) })),
        steps: [...steps, ...res.steps],
        polyForm,
        degree: 2,
        kind: "quadratic",
      };
    }
    const rr = rationalRoots(poly);
    if (rr.roots.length > 0) {
      steps.push(
        `Try rational roots (factors of the constant ${formatNumber(
          poly[0]
        )} over factors of the leading term ${formatNumber(poly[d])}).`
      );
      steps.push(
        `Found: ${rr.roots.map((r) => (r.den === 1 ? String(r.num) : `${r.num}/${r.den}`)).join(", ")}.`
      );
      if (degree(rr.remaining) >= 1) {
        steps.push(`Remaining factor: ${formatPoly(rr.remaining)}.`);
        const extras = findRootsNumerical((x) => evalPoly(rr.remaining, x));
        if (extras.length > 0) {
          steps.push(
            `Numerical roots of the remainder: ${extras.map(formatNumber).join(", ")}.`
          );
        }
        const roots = [
          ...rr.roots.map((r) => ({ value: r.num / r.den, label: r.den === 1 ? String(r.num) : `${r.num}/${r.den}` })),
          ...extras.map((x) => ({ value: x, label: formatNumber(x) })),
        ];
        return { roots, steps, polyForm, degree: d, kind: "polynomial" };
      }
      return {
        roots: rr.roots.map((r) => ({ value: r.num / r.den, label: r.den === 1 ? String(r.num) : `${r.num}/${r.den}` })),
        steps,
        polyForm,
        degree: d,
        kind: "polynomial",
      };
    }
  }

  // Fallback: numerical bisection on lhs - rhs.
  steps.push("Not a polynomial we can handle symbolically — falling back to a numerical search on [−25, 25].");
  const lhsFn = tryCompile(lhs);
  const rhsFn = tryCompile(rhs);
  if (!lhsFn.ok || !rhsFn.ok) {
    steps.push("Could not compile one side of the equation.");
    return { roots: [], steps, polyForm: null, degree: null, kind: "none" };
  }
  const diff = (x: number): number => lhsFn.fn(x) - rhsFn.fn(x);
  const roots = findRootsNumerical(diff, -25, 25, 10000);
  if (roots.length === 0) {
    steps.push("No sign changes found in the window — there may be no real roots, or they're outside [−25, 25].");
  } else {
    steps.push(`Numerical roots: ${roots.map(formatNumber).join(", ")}.`);
  }
  return {
    roots: roots.map((r) => ({ value: r, label: formatNumber(r) })),
    steps,
    polyForm: null,
    degree: null,
    kind: "numerical",
  };
}

// Imported lazily here because the helper lives in `polynomial.ts`.
function evalPoly(p: number[], x: number): number {
  let acc = 0;
  for (let i = p.length - 1; i >= 0; i--) acc = acc * x + p[i];
  return acc;
}

export function EquationSolverPage(): ReactElement {
  const [source, setSource] = useState<string>("2x^2 - 3x + 1 = 0");

  const parsed = splitEquation(source);
  const lhsOk = parsed ? tryCompile(parsed.lhs).ok : false;
  const rhsOk = parsed ? tryCompile(parsed.rhs).ok : false;

  const result: SolveResult | null = useMemo(() => {
    if (!parsed || !lhsOk || !rhsOk) return null;
    try {
      return solve(parsed.lhs, parsed.rhs);
    } catch {
      return null;
    }
  }, [parsed, lhsOk, rhsOk]);

  const lhsFn = parsed ? tryCompile(parsed.lhs) : { ok: false as const, error: "" };
  const rhsFn = parsed ? tryCompile(parsed.rhs) : { ok: false as const, error: "" };

  const examples = [
    "2x^2 - 3x + 1 = 0",
    "x^3 - 6x^2 + 11x - 6 = 0",
    "3x + 5 = 14",
    "sin(x) = 0.5",
    "x^2 = 2",
  ];

  return (
    <>
      <SeoHead
        title="Equation solver — step-by-step"
        description="Free online equation solver. Type any one-variable equation and get the solution steps plus a graph of each side. Handles linear, quadratic, and polynomial equations."
        path="/algebra/solver"
        keywords="equation solver, step by step equation, algebra solver, quadratic solver"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <AlgebraBreadcrumb current="Equation solver" />

          <header className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Equation solver
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Type an equation. See the steps and the graph.
            </h1>
          </header>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <label htmlFor="eq" className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Equation in x
            </label>
            <input
              id="eq"
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              spellCheck={false}
              autoComplete="off"
              className={[
                "w-full rounded-xl border-2 bg-white px-3 py-2 font-mono text-lg outline-none transition-colors dark:bg-slate-900",
                parsed && lhsOk && rhsOk
                  ? "border-slate-200 focus:border-violet-500 text-slate-900 dark:border-slate-700 dark:text-slate-50 dark:focus:border-violet-400"
                  : "border-rose-300 text-rose-600 dark:border-rose-800/60 dark:text-rose-400",
              ].join(" ")}
            />
            {!parsed ? (
              <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400">
                Use an equals sign once — e.g. 2x + 3 = 11.
              </p>
            ) : !lhsOk ? (
              <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400">
                Left side: {(lhsFn as { ok: false; error: string }).error}
              </p>
            ) : !rhsOk ? (
              <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400">
                Right side: {(rhsFn as { ok: false; error: string }).error}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                Supports polynomials, sin/cos/tan, exp, ln, sqrt — anything the grapher accepts.
              </p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="text-[11px] text-slate-400 dark:text-slate-500 self-center mr-1">Try:</span>
              {examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setSource(ex)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-mono text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 transition-colors dark:border-slate-700/60 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-violet-700/60 dark:hover:bg-violet-950/30 dark:hover:text-violet-300"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {result && parsed && lhsFn.ok && rhsFn.ok ? (
            <>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Graph
                </h2>
                <FunctionPlot
                  xMin={-10}
                  xMax={10}
                  height={300}
                  ariaLabel="Graph of both sides of the equation"
                  curves={[
                    { fn: lhsFn.fn, color: "#7c3aed", width: 2, label: `LHS: ${parsed.lhs}` },
                    { fn: rhsFn.fn, color: "#0ea5e9", width: 2, label: `RHS: ${parsed.rhs}`, dash: "4 4" },
                  ]}
                  markers={result.roots.map((r) => ({
                    x: r.value,
                    y: lhsFn.fn(r.value),
                    color: "#ef4444",
                    label: `x = ${r.label}`,
                  }))}
                  caption={
                    result.roots.length === 0
                      ? "No intersection points found in the window."
                      : `Intersections: ${result.roots.map((r) => `x = ${r.label}`).join(", ")}.`
                  }
                />
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                  Solutions
                </h2>
                {result.kind === "trivial" ? (
                  <p className="text-sm text-emerald-700 dark:text-emerald-300">
                    Every real x satisfies this equation.
                  </p>
                ) : result.kind === "none" || result.roots.length === 0 ? (
                  <p className="text-sm text-rose-600 dark:text-rose-400">
                    No real solutions in the visible range.
                  </p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {result.roots.map((r, i) => (
                      <li
                        key={i}
                        className="rounded-lg bg-violet-50 px-3 py-1.5 text-sm font-mono text-violet-700 dark:bg-violet-950/40 dark:text-violet-300"
                      >
                        x = {r.label}
                      </li>
                    ))}
                  </ul>
                )}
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
          ) : null}

          <AlgebraRelated current="solver" />
        </div>
      </div>
    </>
  );
}
