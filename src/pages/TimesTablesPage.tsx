/**
 * @file TimesTablesPage.tsx
 * @description Interactive times tables drill (tables 2–12).
 *
 * Sub-components defined in this file:
 *   - `TablePicker`  — select which tables to practise
 *   - `QuestionCard` — timer, operands, answer input, feedback
 *
 * Shared components (src/components/drill/):
 *   - `StatsBar`     — live score, streak, accuracy
 *   - `Leaderboard`  — fastest-times ranking
 */

import { useState, useEffect, useRef, useMemo } from "react";
import type { ChangeEvent, FormEvent, ReactElement, RefObject } from "react";

import { SeoHead } from "../components/SeoHead";
import { StatsBar } from "../components/drill/StatsBar";
import { Leaderboard } from "../components/drill/Leaderboard";
import type { LeaderboardEntry } from "../components/drill/Leaderboard";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { formatTime } from "../utils/formatTime";
import { getSiteUrl } from "../seo/siteMeta";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** All times tables the app supports (2–12). */
const ALL_TABLES: readonly number[] = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** Multipliers used for each question (1–12). */
const MULTIPLIERS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

/** How long (ms) to show correct/wrong feedback before advancing. */
const FEEDBACK_DELAY_MS = 700;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** A single multiplication question. */
interface Question {
  /** The times table being tested (e.g. 7 in "7 × 4"). */
  table: number;
  /** The multiplier (e.g. 4 in "7 × 4"). */
  multiplier: number;
  /** Pre-computed correct answer. */
  answer: number;
}

/** Feedback state for the answer input. */
type AnswerStatus = "idle" | "correct" | "wrong";

/** Fastest correct-answer times keyed by question label (e.g. `"7×4"`). */
type FastestTimes = Record<string, number>;

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

/**
 * Generates a random multiplication question from `tables`.
 *
 * @param tables - The times tables currently selected.
 * @returns A {@link Question}.
 */
function generateQuestion(tables: readonly number[]): Question {
  const pool = tables.length >= 1 ? tables : ALL_TABLES;
  const table = pool[Math.floor(Math.random() * pool.length)];
  const multiplier = MULTIPLIERS[Math.floor(Math.random() * MULTIPLIERS.length)];
  return { table, multiplier, answer: table * multiplier };
}

// ---------------------------------------------------------------------------
// TablePicker
// ---------------------------------------------------------------------------

interface TablePickerProps {
  selected: number[];
  onToggle: (n: number) => void;
  onSelectAll: () => void;
}

/**
 * Grid of tiles for selecting which times tables to practise.
 *
 * Each tile is an accessible `<label>` wrapping a visually-hidden checkbox.
 */
function TablePicker({ selected, onToggle, onSelectAll }: TablePickerProps): ReactElement {
  const allSelected = selected.length === ALL_TABLES.length;
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:bg-slate-900 dark:border-slate-700/50">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Tables to practise</p>
        <button
          onClick={onSelectAll}
          className="text-xs text-violet-600 hover:text-violet-700 font-medium transition-colors cursor-pointer dark:text-violet-400 dark:hover:text-violet-300"
        >
          {allSelected ? "Deselect all" : "Select all"}
        </button>
      </div>
      <div className="grid grid-cols-11 gap-1.5">
        {ALL_TABLES.map((n) => {
          const checked = selected.includes(n);
          return (
            <label
              key={n}
              className={[
                "flex items-center justify-center aspect-square rounded-lg cursor-pointer border-2 transition-all duration-150 select-none font-bold text-sm",
                checked
                  ? "bg-violet-600 border-violet-600 text-white shadow-sm shadow-violet-200 dark:shadow-violet-900/40"
                  : "bg-white border-slate-200 text-slate-400 hover:border-violet-300 hover:text-violet-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-500 dark:hover:border-violet-600 dark:hover:text-violet-400",
              ].join(" ")}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => onToggle(n)}
              />
              {n}
            </label>
          );
        })}
      </div>
      <p className="text-xs text-slate-400 mt-2.5 text-center dark:text-slate-500">
        {selected.length} of {ALL_TABLES.length} selected
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// QuestionCard
// ---------------------------------------------------------------------------

interface QuestionCardProps {
  question: Question;
  input: string;
  status: AnswerStatus;
  elapsed: number;
  inputRef: RefObject<HTMLInputElement | null>;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

/** The main question card showing the multiplication problem and answer input. */
function QuestionCard({
  question,
  input,
  status,
  elapsed,
  inputRef,
  onInputChange,
  onSubmit,
}: QuestionCardProps): ReactElement {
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
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm dark:bg-slate-900 dark:border-slate-700/50 p-6 sm:p-8 flex-1">
      <div className="flex justify-end mb-4">
        <span className={`text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg transition-colors ${timerClass}`}>
          {formatTime(elapsed)}
        </span>
      </div>

      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-7 rounded-xl bg-slate-50 dark:bg-slate-800/50 py-6 px-4">
        <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">{question.table}</span>
        <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500 leading-none select-none">×</span>
        <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">{question.multiplier}</span>
        <span className="text-3xl sm:text-4xl font-light text-slate-300 dark:text-slate-600 leading-none select-none">=</span>
        <span className="text-5xl sm:text-6xl font-black text-violet-200 dark:text-violet-800 leading-none select-none">?</span>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={input}
          onChange={onInputChange}
          placeholder="?"
          disabled={status === "correct"}
          aria-label="Your answer"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className={[
            "w-full text-center text-4xl font-bold py-5 px-4 rounded-2xl border-2",
            "outline-none transition-all duration-200",
            "focus:ring-4 focus:ring-violet-100 dark:focus:ring-violet-900/40",
            borderColor,
            inputBg,
          ].join(" ")}
        />

        {status === "correct" && (
          <p role="status" className="text-center text-emerald-600 font-semibold text-base dark:text-emerald-400 flex items-center justify-center gap-1.5">
            <span aria-hidden="true">🎉</span>
            <span className="sr-only">Correct!</span>
            Correct!
          </p>
        )}
        {status === "wrong" && (
          <p role="alert" className="text-center text-rose-500 font-semibold text-base dark:text-rose-400 flex items-center justify-center gap-1.5">
            <span aria-hidden="true">✗</span>
            <span className="sr-only">Wrong.</span>
            Try again!
          </p>
        )}
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TimesTablesPage
// ---------------------------------------------------------------------------

/**
 * Times tables practice view: table picker, stats bar, question card,
 * leaderboard, and skip control.
 *
 * @returns The times tables practice UI.
 */
export function TimesTablesPage(): ReactElement {
  const [selectedTables, setSelectedTables] = useLocalStorage<number[]>(
    "tt-selectedTables",
    [...ALL_TABLES],
    (v) => (Array.isArray(v) && (v as number[]).length > 0 ? (v as number[]) : [...ALL_TABLES])
  );
  const [fastestTimes, setFastestTimes] = useLocalStorage<FastestTimes>("tt-fastestTimes", {});

  const [question, setQuestion] = useState<Question>(() => generateQuestion(ALL_TABLES));
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<AnswerStatus>("idle");
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);

  const inputRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);
  const questionStartTime = useRef<number>(Date.now());
  const preSelectAllSnapshot = useRef<number[]>([]);

  /** Pending advance timeout — cleared on unmount to prevent stale state updates. */
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Pending wrong-answer clear timeout — cleared on unmount. */
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Clear pending timeouts on unmount. */
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) clearTimeout(advanceTimerRef.current);
      if (wrongTimerRef.current !== null) clearTimeout(wrongTimerRef.current);
    };
  }, []);

  useEffect(() => {
    questionStartTime.current = Date.now();
    setElapsed(0);
    inputRef.current?.focus();
  }, [question]);

  useEffect(() => {
    if (status !== "idle") return;
    const id = setInterval(() => {
      setElapsed(Date.now() - questionStartTime.current);
    }, 100);
    return () => clearInterval(id);
  }, [status]);

  function recordTime(label: string, timeTaken: number): void {
    setFastestTimes((prev) => {
      const existing = prev[label];
      return existing === undefined || timeTaken < existing
        ? { ...prev, [label]: timeTaken }
        : prev;
    });
  }

  function advanceQuestion(): void {
    advanceTimerRef.current = setTimeout(() => {
      setQuestion(generateQuestion(selectedTables));
      setInput("");
      setStatus("idle");
    }, FEEDBACK_DELAY_MS);
  }

  function toggleTable(n: number): void {
    setSelectedTables((prev) =>
      prev.includes(n)
        ? prev.length > 1
          ? prev.filter((x) => x !== n)
          : prev
        : [...prev, n]
    );
  }

  function handleSelectAll(): void {
    setSelectedTables((prev) => {
      if (prev.length === ALL_TABLES.length) {
        const restored = preSelectAllSnapshot.current;
        return restored.length > 0 ? restored : [2];
      }
      preSelectAllSnapshot.current = prev;
      return [...ALL_TABLES];
    });
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setStatus("idle");
    setInput(val);

    const guess = parseInt(val, 10);
    if (isNaN(guess) || val === "" || guess !== question.answer) return;

    recordTime(`${question.table}×${question.multiplier}`, Date.now() - questionStartTime.current);
    setStatus("correct");
    setScore((s) => s + 1);
    setStreak((s) => s + 1);
    setTotal((t) => t + 1);
    advanceQuestion();
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    const guess = parseInt(input, 10);
    if (isNaN(guess) || input === "") return;

    if (guess !== question.answer) {
      setStatus("wrong");
      setStreak(0);
      setTotal((t) => t + 1);
      wrongTimerRef.current = setTimeout(() => {
        setInput("");
        setStatus("idle");
        inputRef.current?.focus();
      }, FEEDBACK_DELAY_MS);
    }
  }

  function handleNext(): void {
    setQuestion(generateQuestion(selectedTables));
    setInput("");
    setStatus("idle");
  }

  const accuracy: number = total === 0 ? 0 : Math.round((score / total) * 100);

  const leaderboard: LeaderboardEntry[] = useMemo(
    () =>
      Object.entries(fastestTimes)
        .map(([label, ms]) => ({ label, ms }))
        .sort((a, b) => a.ms - b.ms)
        .slice(0, 10),
    [fastestTimes]
  );

  const base = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Times tables practice game",
    url: `${base}/times-tables`,
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free online times tables game for kids. Practise any table from 2 to 12 with instant feedback and a fastest-times leaderboard.",
  };

  return (
    <>
      <SeoHead
        title="Times tables practice — free online game"
        description="Free times tables game for kids. Pick any table from 2 to 12, answer questions, and beat your fastest times. No sign-up needed."
        path="/times-tables"
        keywords="times table games, times tables games, times tables practice, times tables online, free times tables, multiplication games"
        titleOnly
        jsonLd={jsonLd}
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">

          {/* Page header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight dark:text-slate-50">
              Times Tables Game
            </h1>
            <p className="text-slate-500 mt-1.5 text-sm dark:text-slate-400">
              Pick your tables, then type the answer — no submit button needed
            </p>
          </div>

          {/* Table picker */}
          <div className="mb-5">
            <TablePicker
              selected={selectedTables}
              onToggle={toggleTable}
              onSelectAll={handleSelectAll}
            />
          </div>

          {/* Two-column layout */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">

            <div className="w-full sm:flex-1 flex flex-col gap-4 min-w-0">
              <StatsBar score={score} streak={streak} accuracy={accuracy} />

              <QuestionCard
                question={question}
                input={input}
                status={status}
                elapsed={elapsed}
                inputRef={inputRef}
                onInputChange={handleInputChange}
                onSubmit={handleSubmit}
              />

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
    </>
  );
}
