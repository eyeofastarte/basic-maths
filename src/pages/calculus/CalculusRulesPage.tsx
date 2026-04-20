/**
 * @file CalculusRulesPage.tsx
 * @description Fast-feedback drill on derivative rules at `/calculus/rules`.
 *
 * The tool presents a function and asks the learner to type its derivative.
 * Because algebraically-equivalent forms should both be accepted (e.g.
 * `2x` ≡ `x + x`), answers are graded by evaluating the typed expression at
 * several test points and comparing to the reference derivative. This is a
 * pragmatic CAS-free way to accept any rearrangement.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

import { SeoHead } from "../../components/SeoHead";
import { compile, tryCompile } from "../../utils/mathExpression";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { StatsBar } from "../../components/drill/StatsBar";
import { getSiteUrl } from "../../seo/siteMeta";
import { ToolBreadcrumb, RelatedTools } from "../../components/calculus/ToolChrome";

/** One problem in the rules drill. */
interface Problem {
  /** Human-readable f(x) shown to the learner. */
  shown: string;
  /** Parseable form of f (used for display parsing only, kept in sync with shown). */
  f: string;
  /** Parseable reference f'(x). */
  fPrime: string;
  /** Rule being practised. */
  rule: "power" | "sum" | "product" | "quotient" | "chain" | "trig" | "exp-log";
  /** A short hint shown when the learner reveals it. */
  hint: string;
  /** Complete worked answer (shown after reveal or wrong). */
  explanation: string;
}

const PROBLEMS: readonly Problem[] = [
  {
    shown: "x^3",
    f: "x^3",
    fPrime: "3*x^2",
    rule: "power",
    hint: "Power rule: d/dx[xⁿ] = n·xⁿ⁻¹.",
    explanation: "d/dx[x³] = 3x²",
  },
  {
    shown: "5x^4",
    f: "5*x^4",
    fPrime: "20*x^3",
    rule: "power",
    hint: "Constant multiples survive: (cf)' = c·f'.",
    explanation: "d/dx[5x⁴] = 5·4x³ = 20x³",
  },
  {
    shown: "x^5 + 2x^3 - 7x + 4",
    f: "x^5 + 2*x^3 - 7*x + 4",
    fPrime: "5*x^4 + 6*x^2 - 7",
    rule: "sum",
    hint: "Sum rule: differentiate each term independently.",
    explanation: "5x⁴ + 6x² − 7 (the constant 4 has derivative 0).",
  },
  {
    shown: "sqrt(x)",
    f: "sqrt(x)",
    fPrime: "1/(2*sqrt(x))",
    rule: "power",
    hint: "Write √x as x^(1/2), then use the power rule.",
    explanation: "d/dx[x^(1/2)] = ½ x^(−1/2) = 1 / (2√x)",
  },
  {
    shown: "1/x",
    f: "1/x",
    fPrime: "-1/x^2",
    rule: "power",
    hint: "1/x = x⁻¹, so use the power rule with n = −1.",
    explanation: "d/dx[x⁻¹] = −x⁻² = −1/x²",
  },
  {
    shown: "sin(x)",
    f: "sin(x)",
    fPrime: "cos(x)",
    rule: "trig",
    hint: "Standard trig derivative.",
    explanation: "d/dx[sin x] = cos x",
  },
  {
    shown: "cos(x)",
    f: "cos(x)",
    fPrime: "-sin(x)",
    rule: "trig",
    hint: "Note the minus sign — cosine's derivative is negative sine.",
    explanation: "d/dx[cos x] = −sin x",
  },
  {
    shown: "tan(x)",
    f: "tan(x)",
    fPrime: "1/(cos(x))^2",
    rule: "trig",
    hint: "d/dx[tan x] = sec²x. In our notation that's 1/cos²x.",
    explanation: "d/dx[tan x] = sec²x = 1 / cos²x",
  },
  {
    shown: "e^x",
    f: "exp(x)",
    fPrime: "exp(x)",
    rule: "exp-log",
    hint: "eˣ is its own derivative.",
    explanation: "d/dx[eˣ] = eˣ",
  },
  {
    shown: "ln(x)",
    f: "ln(x)",
    fPrime: "1/x",
    rule: "exp-log",
    hint: "d/dx[ln x] = 1/x.",
    explanation: "d/dx[ln x] = 1/x (for x > 0).",
  },
  {
    shown: "sin(3x)",
    f: "sin(3*x)",
    fPrime: "3*cos(3*x)",
    rule: "chain",
    hint: "Chain rule: differentiate the outer, then multiply by the derivative of the inner.",
    explanation: "d/dx[sin(3x)] = cos(3x) · 3 = 3cos(3x)",
  },
  {
    shown: "(x^2 + 1)^5",
    f: "(x^2 + 1)^5",
    fPrime: "5*(x^2+1)^4*(2*x)",
    rule: "chain",
    hint: "Outer function is u⁵; inner is u = x² + 1.",
    explanation: "5(x² + 1)⁴ · 2x = 10x(x² + 1)⁴",
  },
  {
    shown: "x · sin(x)",
    f: "x*sin(x)",
    fPrime: "sin(x) + x*cos(x)",
    rule: "product",
    hint: "Product rule: (uv)' = u'v + uv'.",
    explanation: "(x)'·sin(x) + x·(sin x)' = sin x + x cos x",
  },
  {
    shown: "x^2 · e^x",
    f: "x^2 * exp(x)",
    fPrime: "2*x*exp(x) + x^2*exp(x)",
    rule: "product",
    hint: "Product rule with u = x² and v = eˣ.",
    explanation: "2x·eˣ + x²·eˣ = eˣ(x² + 2x)",
  },
  {
    shown: "sin(x) / x",
    f: "sin(x)/x",
    fPrime: "(x*cos(x) - sin(x))/x^2",
    rule: "quotient",
    hint: "Quotient rule: (u/v)' = (u'v − uv') / v².",
    explanation: "(cos(x)·x − sin(x)·1) / x² = (x cos x − sin x)/x²",
  },
  {
    shown: "exp(x^2)",
    f: "exp(x^2)",
    fPrime: "2*x*exp(x^2)",
    rule: "chain",
    hint: "Chain rule: d/dx[e^g] = e^g · g'.",
    explanation: "e^(x²) · 2x = 2x · e^(x²)",
  },
  {
    shown: "ln(x^2 + 1)",
    f: "ln(x^2 + 1)",
    fPrime: "2*x/(x^2 + 1)",
    rule: "chain",
    hint: "d/dx[ln g] = g'/g.",
    explanation: "(2x) / (x² + 1)",
  },
  {
    shown: "(2x + 1)^3",
    f: "(2*x + 1)^3",
    fPrime: "6*(2*x+1)^2",
    rule: "chain",
    hint: "Chain rule: outer u³, inner 2x + 1.",
    explanation: "3(2x+1)² · 2 = 6(2x+1)²",
  },
];

const TEST_POINTS = [0.37, 1.11, 2.03, -0.49, -1.23];

/** Returns true if `guess` agrees with `reference` at every test point (with tolerance). */
function answersMatch(
  guess: (x: number) => number,
  reference: (x: number) => number
): boolean {
  let compared = 0;
  for (const x of TEST_POINTS) {
    const a = guess(x);
    const b = reference(x);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    const scale = Math.max(1, Math.abs(b));
    if (Math.abs(a - b) / scale > 1e-4) return false;
    compared++;
  }
  return compared >= 3;
}

/** Picks a random problem index that is not `avoid` (if possible). */
function pickNext(avoid: number | null): number {
  if (PROBLEMS.length <= 1) return 0;
  let next = Math.floor(Math.random() * PROBLEMS.length);
  if (avoid !== null && next === avoid) {
    next = (next + 1) % PROBLEMS.length;
  }
  return next;
}

/** Friendly label for the `rule` field on the problem card. */
const RULE_LABEL: Record<Problem["rule"], string> = {
  power: "Power rule",
  sum: "Sum rule",
  product: "Product rule",
  quotient: "Quotient rule",
  chain: "Chain rule",
  trig: "Trig derivative",
  "exp-log": "Exp / log rule",
};

/**
 * Derivative rules drill. Accepts any algebraic rewrite of the correct answer
 * by evaluating both sides at several test points.
 */
export function CalculusRulesPage(): ReactElement {
  const [index, setIndex] = useState<number>(() => Math.floor(Math.random() * PROBLEMS.length));
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong" | "revealed">("idle");
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [bestStreak, setBestStreak] = useLocalStorage<number>("calc-rules-best", 0);

  const inputRef = useRef<HTMLInputElement>(null);

  const problem = PROBLEMS[index];

  const referenceFn = useMemo(() => compile(problem.fPrime), [problem]);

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
    const correct = answersMatch(parsed.fn, referenceFn);
    if (correct) {
      setStatus("correct");
      setScore((s) => s + 1);
      setStreak((s) => {
        const next = s + 1;
        if (next > bestStreak) setBestStreak(next);
        return next;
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

  const accuracy: number = total === 0 ? 0 : Math.round((score / total) * 100);

  const statusColor =
    status === "correct"
      ? "border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-200"
      : status === "wrong"
      ? "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-500 dark:bg-rose-950/40 dark:text-rose-200"
      : status === "revealed"
      ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-200"
      : "border-slate-200 bg-white text-slate-800 focus-within:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus-within:border-violet-400";

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Derivative rules quiz",
    url: `${base}/calculus/rules`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free calculus quiz on the power, product, quotient, and chain rules. Rearranged answers are graded as equivalent.",
  };

  return (
    <>
      <SeoHead
        title="Derivative rules drill — free calculus quiz"
        description="Practise the power, product, quotient, chain, and trig derivative rules. Answers are graded by numerical equivalence, so any valid rearrangement counts."
        path="/calculus/rules"
        keywords="derivative rules, chain rule quiz, product rule, calculus quiz, differentiation practice"
        jsonLd={jsonLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
          <ToolBreadcrumb current="Rules drill" />

          <header className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Differentiation drill
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Derivative rules quiz
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Type any algebraically-equivalent form of <span className="font-mono">f′(x)</span>.
              The quiz checks numerical equivalence, so <span className="font-mono">2x</span>,{" "}
              <span className="font-mono">x + x</span>, and{" "}
              <span className="font-mono">2(x)</span> all count.
            </p>
          </header>

          <div className="mb-5">
            <StatsBar score={score} streak={streak} accuracy={accuracy} />
            <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 text-center">
              Best streak: <span className="font-semibold text-violet-600 dark:text-violet-400 tabular-nums">{bestStreak}</span>
            </p>
          </div>

          {/* Problem card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 mb-3">
              <span className="text-xs font-medium text-violet-600 dark:text-violet-400 uppercase tracking-wider">
                {RULE_LABEL[problem.rule]}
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
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-1 font-mono">f(x) =</p>
              <p className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-slate-50 tabular-nums">
                {problem.shown}
              </p>
              <p className="mt-3 text-xs text-slate-400 dark:text-slate-500 font-mono">
                Find f′(x)
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div
                className={[
                  "flex items-center gap-2 rounded-xl border-2 px-3 py-2 transition-colors",
                  statusColor,
                ].join(" ")}
              >
                <span className="text-sm font-mono text-slate-500 dark:text-slate-400 select-none">
                  f′(x) =
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={handleInputChange}
                  spellCheck={false}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  aria-label="Your answer for f prime of x"
                  className="flex-1 bg-transparent outline-none text-lg font-mono"
                  placeholder="Your derivative here…"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 transition-colors"
                >
                  Check answer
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

            {/* Feedback */}
            {status === "correct" ? (
              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-200">
                <p className="font-semibold">Correct!</p>
                <p className="mt-1 font-mono text-xs">{problem.explanation}</p>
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
                <p className="mt-1 font-mono text-xs">{problem.explanation}</p>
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

          <section className="mt-8 rounded-2xl bg-white border border-slate-200/80 p-5 dark:bg-slate-900 dark:border-slate-700/50">
            <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">
              How answers are graded
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your expression and the reference answer are evaluated at five hidden test points. If
              they agree to within a small tolerance at every point, your answer is accepted. This
              means simplifications, re-expansions, and sign-equivalent forms all pass.
            </p>
          </section>

          <RelatedTools current="rules" />
        </div>
      </div>
    </>
  );
}
