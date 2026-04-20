/**
 * @file SolveDrillPage.tsx
 * @description `/trigonometry/solve-drill` — a drill that asks the user to
 * list all solutions of a basic trig equation on a given interval. The
 * drill accepts any representation (degrees or radians, with π) by
 * numerically parsing and matching the learner's solution set against
 * the canonical one.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { StatsBar } from "../../components/drill/StatsBar";
import { TrigBreadcrumb, TrigRelated } from "../../components/trigonometry/ToolChrome";
import { tryCompile } from "../../utils/mathExpression";
import { useLocalStorage } from "../../hooks/useLocalStorage";

interface Problem {
  /** Human question prompt. */
  prompt: string;
  /** Canonical set of answers in radians. */
  answers: number[];
  /** Tolerance when comparing (radians). */
  tol: number;
  hint: string;
}

const PI = Math.PI;

const PROBLEMS: readonly Problem[] = [
  { prompt: "sin x = 0 on [0, 2π]", answers: [0, PI, 2 * PI], tol: 0.01, hint: "Sine is zero at 0, π, and 2π." },
  { prompt: "sin x = 1/2 on [0, 2π]", answers: [PI / 6, (5 * PI) / 6], tol: 0.01, hint: "Think 30° and 150°." },
  { prompt: "cos x = 1/2 on [0, 2π]", answers: [PI / 3, (5 * PI) / 3], tol: 0.01, hint: "Cosine is positive in Q1 and Q4." },
  { prompt: "cos x = 0 on [0, 2π]", answers: [PI / 2, (3 * PI) / 2], tol: 0.01, hint: "Cosine is zero at 90° and 270°." },
  { prompt: "tan x = 1 on [0, 2π]", answers: [PI / 4, (5 * PI) / 4], tol: 0.01, hint: "Tangent is 1 when sine = cosine." },
  { prompt: "sin x = -1/2 on [0, 2π]", answers: [(7 * PI) / 6, (11 * PI) / 6], tol: 0.01, hint: "Q3 and Q4 — reflect the 30° solutions." },
  { prompt: "2 sin x - 1 = 0 on [0, 2π]", answers: [PI / 6, (5 * PI) / 6], tol: 0.01, hint: "Rearrange to sin x = 1/2." },
  { prompt: "cos x = √2/2 on [0, 2π]", answers: [PI / 4, (7 * PI) / 4], tol: 0.01, hint: "45° and 315°." },
];

function pickNext(avoid: number | null): number {
  if (PROBLEMS.length <= 1) return 0;
  let n = Math.floor(Math.random() * PROBLEMS.length);
  if (avoid !== null && n === avoid) n = (n + 1) % PROBLEMS.length;
  return n;
}

/** Parse a comma-separated list of answers. Each entry may be an
 * expression in our mini-language (so π is written as `pi`) or a decimal
 * number in radians. Returns null if parsing fails. */
function parseAnswers(src: string): number[] | null {
  if (!src.trim()) return null;
  const entries = src.split(/[,;]|\s+or\s+/i).map((s) => s.trim()).filter(Boolean);
  const out: number[] = [];
  for (const entry of entries) {
    const parsed = tryCompile(entry);
    if (!parsed.ok) return null;
    const v = parsed.fn(0);
    if (!Number.isFinite(v)) return null;
    out.push(v);
  }
  return out;
}

function answersMatch(user: number[], target: number[], tol: number): boolean {
  if (user.length !== target.length) return false;
  const remaining = [...target];
  for (const u of user) {
    const idx = remaining.findIndex((t) => Math.abs(t - u) < tol || Math.abs(t - u - 2 * Math.PI) < tol || Math.abs(t - u + 2 * Math.PI) < tol);
    if (idx === -1) return false;
    remaining.splice(idx, 1);
  }
  return true;
}

function formatAnswer(r: number): string {
  const ratio = r / Math.PI;
  const rounded = Math.round(ratio * 12) / 12;
  if (Math.abs(ratio - rounded) < 1e-3 && Math.abs(rounded) > 1e-9) {
    const [num, den] = toFraction(rounded);
    if (den === 1) return `${num}π`;
    if (num === 1) return `π/${den}`;
    if (num === -1) return `-π/${den}`;
    return `${num}π/${den}`;
  }
  return r.toFixed(4);
}

function toFraction(x: number): [number, number] {
  const sign = x < 0 ? -1 : 1;
  let num = Math.round(Math.abs(x) * 12);
  let den = 12;
  const g = gcd(num, den);
  num /= g;
  den /= g;
  return [sign * num, den];
}
function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a || 1;
}

export function SolveDrillPage(): ReactElement {
  const [index, setIndex] = useState<number>(() => Math.floor(Math.random() * PROBLEMS.length));
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong" | "revealed">("idle");
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [bestStreak, setBestStreak] = useLocalStorage<number>("trig-solve-best", 0);
  const inputRef = useRef<HTMLInputElement>(null);

  const problem = PROBLEMS[index];
  const niceAnswers = useMemo(() => problem.answers.map(formatAnswer).join(", "), [problem]);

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
    const parsed = parseAnswers(input);
    if (!parsed) {
      setStatus("wrong");
      setStreak(0);
      setTotal((t) => t + 1);
      return;
    }
    if (answersMatch(parsed, [...problem.answers], problem.tol)) {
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
        title="Solve trigonometric equations drill"
        description="Free drill to practise solving basic trig equations over [0, 2π]. Enter all solutions using π notation or decimals — the drill accepts both."
        path="/trigonometry/solve-drill"
        keywords="solve trig equations, sin x = 1/2, cos tan x, trig drill"
      />
      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <TrigBreadcrumb current="Solve drill" />
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Solve-for-x drill
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              List every solution, separated by commas. Use `pi` for π. e.g.{" "}
              <span className="font-mono">pi/6, 5pi/6</span>.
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
                Trig equation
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
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-1 font-mono">Solve</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-50 tabular-nums">
                {problem.prompt}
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
                <span className="text-sm font-mono text-slate-500 dark:text-slate-400 select-none">x =</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  aria-label="Your solutions"
                  className="flex-1 bg-transparent outline-none text-lg font-mono"
                  placeholder="pi/6, 5pi/6"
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
                <p className="mt-1 font-mono text-xs">x = {niceAnswers}</p>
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
                <p className="mt-1 font-mono text-xs">x = {niceAnswers}</p>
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

          <TrigRelated current="solve-drill" />
        </div>
      </div>
    </>
  );
}
