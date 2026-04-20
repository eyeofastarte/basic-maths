/**
 * @file ArithmeticDrill.tsx
 * @description Generic arithmetic drill used by the subtraction and division
 * pages (and potentially new modes). Keeps the addition/times-tables pages
 * untouched but shares their look-and-feel.
 *
 * Features:
 *   - Auto-submit on correct keystroke (matching the other drills)
 *   - Timer, score, streak, accuracy via {@link StatsBar}
 *   - Leaderboard for fastest fact times
 *   - Reports every attempt to the shared {@link profileStore}
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement, RefObject } from "react";

import { StatsBar } from "./StatsBar";
import { Leaderboard } from "./Leaderboard";
import type { LeaderboardEntry } from "./Leaderboard";
import { formatTime } from "../../utils/formatTime";
import { recordAttempt, factId } from "../../progress/profileStore";
import type { Domain } from "../../progress/types";
import { useLocalStorage } from "../../hooks/useLocalStorage";

/** How long (ms) to show correct/wrong feedback before advancing. */
const FEEDBACK_DELAY_MS = 700;

/** One problem shown to the learner. */
export interface ArithmeticProblem {
  /** Left operand (displayed as "a"). */
  a: number;
  /** Right operand (displayed as "b"). */
  b: number;
  /** Numeric answer (integer expected). */
  answer: number;
  /** Canonical operand pair used for fact-id generation (for commutative
   * ops we always store the canonical ordering; for division/subtraction
   * the displayed values are the canonical values). */
  factA?: number;
  factB?: number;
}

export interface ArithmeticDrillProps {
  /** Display symbol between operands. */
  operator: string;
  /** Shared domain used for fact ids and progress. */
  domain: Domain;
  /** Generator for a new problem. Must produce integer answers. */
  generate: () => ArithmeticProblem;
  /** Bucket label used by the leaderboard fastest-times localStorage key. */
  storageKey: string;
  /** Slot rendered above the question (e.g. a configuration picker). */
  header?: ReactElement;
  /** Heading for the page. */
  title: string;
  /** Subtitle shown below the heading. */
  subtitle?: string;
}

/** Fastest correct-answer times keyed by question label. */
type FastestTimes = Record<string, number>;

export function ArithmeticDrill(props: ArithmeticDrillProps): ReactElement {
  const { operator, domain, generate, storageKey, header, title, subtitle } = props;

  const [fastestTimes, setFastestTimes] = useLocalStorage<FastestTimes>(
    `${storageKey}-fastestTimes`,
    {}
  );

  const [problem, setProblem] = useState<ArithmeticProblem>(() => generate());
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);
  /** Whether a wrong answer has been recorded for the current problem. Keeps
   * "accuracy" sensible when the learner retries. */
  const [wrongLogged, setWrongLogged] = useState<boolean>(false);

  const inputRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);
  const questionStartTime = useRef<number>(0);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) clearTimeout(advanceTimerRef.current);
      if (wrongTimerRef.current !== null) clearTimeout(wrongTimerRef.current);
    };
  }, []);

  useEffect(() => {
    questionStartTime.current = Date.now();
    setElapsed(0);
    setWrongLogged(false);
    inputRef.current?.focus();
  }, [problem]);

  useEffect(() => {
    if (status !== "idle") return;
    const id = setInterval(() => {
      setElapsed(Date.now() - questionStartTime.current);
    }, 100);
    return () => clearInterval(id);
  }, [status]);

  const label = `${problem.a}${operator}${problem.b}`;

  function recordTime(timeTaken: number): void {
    setFastestTimes((prev) => {
      const existing = prev[label];
      return existing === undefined || timeTaken < existing
        ? { ...prev, [label]: timeTaken }
        : prev;
    });
  }

  function advance(): void {
    advanceTimerRef.current = setTimeout(() => {
      setProblem(generate());
      setInput("");
      setStatus("idle");
    }, FEEDBACK_DELAY_MS);
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    const val = e.target.value.replace(/[^0-9-]/g, "");
    setStatus("idle");
    setInput(val);
    const guess = parseInt(val, 10);
    if (isNaN(guess) || val === "" || val === "-" || guess !== problem.answer) return;

    const ms = Date.now() - questionStartTime.current;
    recordTime(ms);
    setStatus("correct");
    setScore((s) => s + 1);
    setStreak((s) => s + 1);
    setTotal((t) => t + 1);
    recordAttempt({
      factId: factId(domain, problem.factA ?? problem.a, problem.factB ?? problem.b),
      domain,
      correct: !wrongLogged,
      ms,
    });
    advance();
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const guess = parseInt(input, 10);
    if (isNaN(guess) || input === "" || input === "-") return;
    if (guess !== problem.answer) {
      setStatus("wrong");
      setStreak(0);
      setTotal((t) => t + 1);
      if (!wrongLogged) {
        setWrongLogged(true);
        recordAttempt({
          factId: factId(domain, problem.factA ?? problem.a, problem.factB ?? problem.b),
          domain,
          correct: false,
          ms: Date.now() - questionStartTime.current,
        });
      }
      wrongTimerRef.current = setTimeout(() => {
        setInput("");
        setStatus("idle");
        inputRef.current?.focus();
      }, FEEDBACK_DELAY_MS);
    }
  }

  function handleNext(): void {
    setProblem(generate());
    setInput("");
    setStatus("idle");
  }

  const accuracy: number = total === 0 ? 0 : Math.round((score / total) * 100);

  const leaderboard: LeaderboardEntry[] = useMemo(
    () =>
      Object.entries(fastestTimes)
        .map(([l, ms]) => ({ label: l, ms }))
        .sort((a, b) => a.ms - b.ms)
        .slice(0, 10),
    [fastestTimes]
  );

  const timerClass =
    status === "correct"
      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
      : elapsed > 10000
      ? "bg-rose-50 text-rose-500 dark:bg-rose-950/40 dark:text-rose-400"
      : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400";

  const borderColor =
    status === "correct"
      ? "border-emerald-400 dark:border-emerald-500"
      : status === "wrong"
      ? "border-rose-400 dark:border-rose-500"
      : "border-slate-200 focus:border-violet-500 dark:border-slate-700 dark:focus:border-violet-400";

  const inputBg =
    status === "correct"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
      : status === "wrong"
      ? "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
      : "bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-50";

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8 text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight dark:text-slate-50">
            {title}
          </h1>
          {subtitle ? (
            <p className="text-slate-500 mt-1.5 text-sm dark:text-slate-400">{subtitle}</p>
          ) : null}
        </div>

        {header ? <div className="mb-5">{header}</div> : null}

        <div className="flex flex-col sm:flex-row gap-5 items-start">
          <div className="w-full sm:flex-1 flex flex-col gap-4 min-w-0">
            <StatsBar score={score} streak={streak} accuracy={accuracy} />

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm dark:bg-slate-900 dark:border-slate-700/50 p-6 sm:p-8 flex-1">
              <div className="flex justify-end mb-4">
                <span className={`text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg transition-colors ${timerClass}`}>
                  {formatTime(elapsed)}
                </span>
              </div>

              <div className="flex items-center justify-center gap-2 sm:gap-3 mb-7 rounded-xl bg-slate-50 dark:bg-slate-800/50 py-6 px-4">
                <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">
                  {problem.a}
                </span>
                <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500 leading-none select-none">
                  {operator}
                </span>
                <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">
                  {problem.b}
                </span>
                <span className="text-3xl sm:text-4xl font-light text-slate-300 dark:text-slate-600 leading-none select-none">
                  =
                </span>
                <span className="text-5xl sm:text-6xl font-black text-violet-200 dark:text-violet-800 leading-none select-none">
                  ?
                </span>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9-]*"
                  value={input}
                  onChange={handleInputChange}
                  placeholder="?"
                  aria-label="Your answer"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className={[
                    "w-full text-center text-4xl font-bold py-5 px-4 rounded-2xl border-2",
                    "outline-none transition-all duration-200",
                    borderColor,
                    inputBg,
                  ].join(" ")}
                />
              </form>
            </div>

            <button
              onClick={handleNext}
              className="w-full py-3.5 rounded-xl text-slate-400 hover:text-violet-600 hover:bg-violet-50 text-sm font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer dark:text-slate-500 dark:hover:text-violet-400 dark:hover:bg-violet-950/30"
            >
              Skip question →
            </button>
          </div>

          <Leaderboard entries={leaderboard} onClear={() => setFastestTimes({})} />
        </div>
      </div>
    </div>
  );
}
