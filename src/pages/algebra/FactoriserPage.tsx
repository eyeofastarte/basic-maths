/**
 * @file FactoriserPage.tsx
 * @description `/algebra/factoriser` — a quick-fire drill that asks the
 * user to factorise quadratics and cubics. Accepts any algebraically-
 * equivalent form by evaluating both the user's answer and the target
 * at several x-values.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { StatsBar } from "../../components/drill/StatsBar";
import { AlgebraBreadcrumb, AlgebraRelated } from "../../components/algebra/ToolChrome";
import { compile, tryCompile } from "../../utils/mathExpression";
import { useLocalStorage } from "../../hooks/useLocalStorage";

interface Problem {
  /** Problem expression as shown. */
  shown: string;
  /** Problem expression in parseable form. */
  expr: string;
  /** One factored form (any equivalent form is accepted). */
  factored: string;
  hint: string;
  level: "quadratic" | "cubic";
}

const PROBLEMS: readonly Problem[] = [
  { shown: "x² − 5x + 6", expr: "x^2 - 5*x + 6", factored: "(x-2)(x-3)", hint: "Two numbers that multiply to 6 and add to −5.", level: "quadratic" },
  { shown: "x² + 7x + 12", expr: "x^2 + 7*x + 12", factored: "(x+3)(x+4)", hint: "Two numbers with product 12 and sum 7.", level: "quadratic" },
  { shown: "x² − 9", expr: "x^2 - 9", factored: "(x-3)(x+3)", hint: "Difference of squares.", level: "quadratic" },
  { shown: "2x² + 7x + 3", expr: "2*x^2 + 7*x + 3", factored: "(2x+1)(x+3)", hint: "Split the middle term: 2·3 = 6 = 1 + 6.", level: "quadratic" },
  { shown: "x² − x − 6", expr: "x^2 - x - 6", factored: "(x-3)(x+2)", hint: "Product −6, sum −1.", level: "quadratic" },
  { shown: "x² + 6x + 9", expr: "x^2 + 6*x + 9", factored: "(x+3)^2", hint: "Perfect square trinomial.", level: "quadratic" },
  { shown: "3x² − 12", expr: "3*x^2 - 12", factored: "3(x-2)(x+2)", hint: "Pull out the common factor 3, then difference of squares.", level: "quadratic" },
  { shown: "x³ − x", expr: "x^3 - x", factored: "x(x-1)(x+1)", hint: "x is a common factor; then difference of squares.", level: "cubic" },
  { shown: "x³ − 6x² + 11x − 6", expr: "x^3 - 6*x^2 + 11*x - 6", factored: "(x-1)(x-2)(x-3)", hint: "Try x = 1 first.", level: "cubic" },
  { shown: "x³ + 8", expr: "x^3 + 8", factored: "(x+2)(x^2 - 2x + 4)", hint: "Sum of cubes: a³ + b³ = (a + b)(a² − ab + b²).", level: "cubic" },
];

const TEST_POINTS = [-2.17, -0.53, 0.91, 1.71, 2.43];

function isEquivalent(a: (x: number) => number, b: (x: number) => number): boolean {
  let compared = 0;
  for (const x of TEST_POINTS) {
    const av = a(x);
    const bv = b(x);
    if (!Number.isFinite(av) || !Number.isFinite(bv)) continue;
    const scale = Math.max(1, Math.abs(bv));
    if (Math.abs(av - bv) / scale > 1e-5) return false;
    compared++;
  }
  return compared >= 3;
}

function pickNext(avoid: number | null): number {
  if (PROBLEMS.length <= 1) return 0;
  let next = Math.floor(Math.random() * PROBLEMS.length);
  if (avoid !== null && next === avoid) next = (next + 1) % PROBLEMS.length;
  return next;
}

export function FactoriserPage(): ReactElement {
  const [index, setIndex] = useState<number>(() => Math.floor(Math.random() * PROBLEMS.length));
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong" | "revealed">("idle");
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [bestStreak, setBestStreak] = useLocalStorage<number>("alg-factoriser-best", 0);
  const inputRef = useRef<HTMLInputElement>(null);

  const problem = PROBLEMS[index];
  const reference = useMemo(() => compile(problem.expr), [problem]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [index]);

  function next(): void {
    setIndex((i) => pickNext(i));
    setInput("");
    setStatus("idle");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const parsed = tryCompile(input);
    if (!parsed.ok) {
      setStatus("wrong");
      setStreak(0);
      setTotal((t) => t + 1);
      return;
    }
    if (isEquivalent(parsed.fn, reference)) {
      setStatus("correct");
      setScore((s) => s + 1);
      setStreak((s) => {
        const n = s + 1;
        if (n > bestStreak) setBestStreak(n);
        return n;
      });
      setTotal((t) => t + 1);
    } else {
      setStatus("wrong");
      setStreak(0);
      setTotal((t) => t + 1);
    }
  }

  function handleReveal(): void {
    setStatus("revealed");
    setStreak(0);
    setTotal((t) => t + 1);
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    setInput(e.target.value);
    if (status !== "idle") setStatus("idle");
  }

  const accuracy = total === 0 ? 0 : Math.round((score / total) * 100);

  return (
    <>
      <SeoHead
        title="Factoriser drill — polynomial factoring practice"
        description="Free drill for factoring quadratics and cubics. Any algebraically-equivalent answer is accepted. Great for exam practice."
        path="/algebra/factoriser"
        keywords="factorise, factoring polynomials, factoring drill, quadratic factoring, cubic factoring"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <AlgebraBreadcrumb current="Factoriser drill" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Polynomial factoriser drill
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Type any equivalent factored form — rearrangements are accepted.
            </p>
          </header>

          <div className="mb-5">
            <StatsBar score={score} streak={streak} accuracy={accuracy} />
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 text-center">
              Best streak:{" "}
              <span className="font-semibold text-violet-600 dark:text-violet-400 tabular-nums">
                {bestStreak}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className="text-xs font-medium text-violet-600 dark:text-violet-400 uppercase tracking-wider">
                {problem.level === "quadratic" ? "Quadratic" : "Cubic"}
              </span>
              <button
                type="button"
                onClick={handleReveal}
                className="text-xs font-medium text-slate-400 hover:text-violet-600 transition-colors dark:text-slate-500 dark:hover:text-violet-400"
              >
                Show answer
              </button>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 py-6 px-4 mb-4 text-center">
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-1 font-mono">Factorise</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 tabular-nums">
                {problem.shown}
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div
                className={[
                  "flex items-center gap-2 rounded-xl border-2 px-3 py-2 transition-colors",
                  status === "correct"
                    ? "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200"
                    : status === "wrong"
                    ? "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-200"
                    : status === "revealed"
                    ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-200"
                    : "border-slate-200 bg-white text-slate-800 focus-within:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50",
                ].join(" ")}
              >
                <span className="text-sm font-mono text-slate-500 dark:text-slate-400 select-none">=</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  spellCheck={false}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  aria-label="Factored form"
                  className="flex-1 bg-transparent outline-none text-lg font-mono"
                  placeholder="(x-1)(x-2)"
                />
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 transition-colors"
                >
                  Check
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="rounded-xl border border-slate-200/80 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors dark:border-slate-700/80 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Skip →
                </button>
              </div>
            </form>

            {status === "correct" ? (
              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-200">
                <p className="font-semibold">Correct!</p>
                <p className="mt-1 font-mono text-xs">{problem.factored}</p>
                <button
                  type="button"
                  onClick={next}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 dark:text-emerald-300 dark:hover:text-emerald-100"
                >
                  Next question →
                </button>
              </div>
            ) : null}
            {status === "wrong" ? (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-800 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-200">
                <p className="font-semibold">Not quite.</p>
                <p className="mt-1 text-xs">{problem.hint}</p>
              </div>
            ) : null}
            {status === "revealed" ? (
              <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:border-amber-800/60 dark:text-amber-100">
                <p className="font-semibold">Answer</p>
                <p className="mt-1 font-mono text-xs">{problem.factored}</p>
                <button
                  type="button"
                  onClick={next}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-900 dark:text-amber-300 dark:hover:text-amber-100"
                >
                  Next question →
                </button>
              </div>
            ) : null}
          </div>

          <AlgebraRelated current="factoriser" />
        </div>
      </div>
    </>
  );
}
