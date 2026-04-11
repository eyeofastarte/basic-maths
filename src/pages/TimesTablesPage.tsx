/**
 * @file TimesTablesPage.tsx
 * @description Interactive times tables drill (tables 2–12).
 *
 * Sub-components defined in this file:
 *   - `StatsBar`     — live score, streak, accuracy
 *   - `TablePicker`  — select which tables to practise
 *   - `QuestionCard` — timer, operands, answer input, feedback
 *   - `Leaderboard`  — fastest-times ranking
 */

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import type { ChangeEvent, FormEvent, ReactElement, RefObject } from "react";

import { SeoHead } from "../components/SeoHead";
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
// Hook
// ---------------------------------------------------------------------------

/**
 * `useState` backed by `localStorage`.
 *
 * @param key - The localStorage key.
 * @param initialValue - Fallback when nothing is stored.
 * @returns `[value, setValue]` tuple.
 */
function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item !== null ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const next =
          typeof value === "function" ? (value as (prev: T) => T)(prev) : value;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Storage quota exceeded or private-browsing restrictions — ignore.
        }
        return next;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}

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

/**
 * Formats a millisecond duration as a readable string.
 *
 * @param ms - Duration in milliseconds.
 * @returns Formatted string with trailing `"s"`.
 */
function formatTime(ms: number): string {
  const s = ms / 1000;
  return s < 10 ? `${s.toFixed(1)}s` : `${Math.round(s)}s`;
}

// ---------------------------------------------------------------------------
// StatsBar
// ---------------------------------------------------------------------------

interface StatsBarProps {
  score: number;
  streak: number;
  accuracy: number;
}

/** Displays live score, streak, and accuracy. */
function StatsBar({ score, streak, accuracy }: StatsBarProps): ReactElement {
  return (
    <div className="flex justify-between items-center bg-white/70 backdrop-blur rounded-2xl px-5 py-3 shadow-sm border border-violet-100 dark:bg-slate-800/80 dark:border-violet-900/50">
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wide dark:text-gray-500">Score</p>
        <p className="text-xl font-bold text-violet-600 dark:text-violet-400">{score}</p>
      </div>
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wide dark:text-gray-500">Streak</p>
        <p className="text-xl font-bold text-amber-500">
          {streak > 0 ? `🔥 ${streak}` : streak}
        </p>
      </div>
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wide dark:text-gray-500">Accuracy</p>
        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{accuracy}%</p>
      </div>
    </div>
  );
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
    <div className="bg-white/70 backdrop-blur rounded-2xl border border-violet-100 p-4 shadow-sm dark:bg-slate-800/80 dark:border-violet-900/50">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Tables to practise</p>
        <button
          onClick={onSelectAll}
          className="text-xs text-violet-500 hover:text-violet-700 font-medium transition-colors cursor-pointer dark:text-violet-400 dark:hover:text-violet-300"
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
                "flex items-center justify-center aspect-square rounded-xl cursor-pointer border-2 transition-all duration-150 select-none font-bold text-sm",
                checked
                  ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-200 dark:shadow-violet-900/40"
                  : "bg-white border-gray-200 text-gray-400 hover:border-violet-300 dark:bg-slate-800 dark:border-gray-600 dark:text-gray-500 dark:hover:border-violet-600",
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
      <p className="text-xs text-gray-400 mt-2 text-center dark:text-gray-500">
        {selected.length} of {ALL_TABLES.length} tables selected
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
  const borderColor =
    status === "correct"
      ? "border-green-400 dark:border-green-500"
      : status === "wrong"
      ? "border-red-400 dark:border-red-500"
      : "border-violet-300 dark:border-violet-600";

  const inputBg =
    status === "correct"
      ? "bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300"
      : status === "wrong"
      ? "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300"
      : "bg-white text-gray-800 dark:bg-slate-800 dark:text-gray-100";

  const timerColor =
    status === "correct"
      ? "bg-green-50 text-green-600 dark:bg-green-950/50 dark:text-green-400"
      : elapsed > 10000
      ? "bg-red-50 text-red-400 dark:bg-red-950/50 dark:text-red-300"
      : "bg-violet-50 text-violet-400 dark:bg-violet-950/50 dark:text-violet-300";

  return (
    <div className="bg-white rounded-3xl shadow-lg border border-violet-100 p-6 sm:p-8 flex-1 dark:bg-slate-800/90 dark:border-violet-900/50">
      <div className="flex justify-end mb-2">
        <span className={`text-sm font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg ${timerColor}`}>
          {formatTime(elapsed)}
        </span>
      </div>

      <div className="flex items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <span className="text-5xl sm:text-6xl font-bold text-gray-800 dark:text-gray-100">{question.table}</span>
        <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500">×</span>
        <span className="text-5xl sm:text-6xl font-bold text-gray-800 dark:text-gray-100">{question.multiplier}</span>
        <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500">=</span>
        <span className="text-4xl sm:text-5xl font-bold text-violet-300 dark:text-violet-500">?</span>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
            "focus:border-violet-500 focus:ring-4 focus:ring-violet-100 dark:focus:border-violet-400 dark:focus:ring-violet-900/50",
            borderColor,
            inputBg,
          ].join(" ")}
        />

        {status === "correct" && (
          <p role="status" className="text-center text-green-600 font-semibold text-lg animate-bounce dark:text-green-400">
            Correct! 🎉
          </p>
        )}
        {status === "wrong" && (
          <p role="alert" className="text-center text-red-500 font-semibold text-lg dark:text-red-400">
            Try again! ❌
          </p>
        )}
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Leaderboard
// ---------------------------------------------------------------------------

interface LeaderboardEntry {
  label: string;
  ms: number;
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  onClear: () => void;
}

/**
 * Fastest-times leaderboard, sorted fastest first.
 * Shows up to 10 entries with gold/silver/bronze medals for the top three.
 */
function Leaderboard({ entries, onClear }: LeaderboardProps): ReactElement {
  return (
    <div className="w-full sm:flex-1 bg-white rounded-3xl shadow-lg border border-violet-100 p-6 flex flex-col min-h-0 overflow-hidden dark:bg-slate-800/90 dark:border-violet-900/50">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide dark:text-gray-400">
          Fastest times
        </h2>
        {entries.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-gray-400 hover:text-red-400 font-medium transition-colors cursor-pointer dark:text-gray-500 dark:hover:text-red-400"
          >
            Clear
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8 dark:text-gray-500">
          Answer questions correctly to set records!
        </p>
      ) : (
        <ol className="space-y-2 overflow-y-auto flex-1 min-h-0 pr-1">
          {entries.map(({ label, ms }, i) => {
            const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : null;
            return (
              <li
                key={label}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm ${
                  i === 0
                    ? "bg-amber-50 border border-amber-200 dark:bg-amber-950/40 dark:border-amber-800"
                    : "bg-gray-50 border border-gray-100 dark:bg-slate-900/50 dark:border-gray-700"
                }`}
              >
                <span className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200">
                  <span className="w-5 text-center text-xs text-gray-400 font-mono dark:text-gray-500">
                    {medal ?? `${i + 1}.`}
                  </span>
                  <span className="font-mono text-base text-gray-800 dark:text-gray-100">{label}</span>
                </span>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    i === 0 ? "text-amber-600 dark:text-amber-400" : "text-violet-500 dark:text-violet-400"
                  }`}
                >
                  {formatTime(ms)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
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
    [...ALL_TABLES]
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
    setTimeout(() => {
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
      setTimeout(() => {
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

      <div className="min-h-[calc(100vh-4rem)] bg-linear-to-br from-violet-100 via-purple-50 to-indigo-100 dark:from-violet-950/80 dark:via-slate-900 dark:to-indigo-950 flex flex-col items-center justify-center p-4 sm:p-6 gap-6">

        <div className="w-full max-w-4xl text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-violet-700 tracking-tight dark:text-violet-300">
            Times Tables Game
          </h1>
          <p className="text-gray-500 mt-1 text-sm dark:text-gray-400">
            Pick your tables below, then type the answer — no submit button needed
          </p>
        </div>

        <div className="w-full max-w-4xl">
          <TablePicker
            selected={selectedTables}
            onToggle={toggleTable}
            onSelectAll={handleSelectAll}
          />
        </div>

        <div className="w-full max-w-4xl flex flex-col sm:flex-row gap-6 items-stretch">

          <div className="w-full sm:flex-1 flex flex-col gap-4">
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
              className="w-full py-4 rounded-2xl text-violet-500 hover:text-violet-700 hover:bg-violet-50 text-sm font-medium transition-all duration-150 active:scale-95 cursor-pointer dark:text-violet-400 dark:hover:text-violet-300 dark:hover:bg-violet-950/40"
            >
              Skip question →
            </button>
          </div>

          <Leaderboard entries={leaderboard} onClear={() => setFastestTimes({})} />

        </div>
      </div>
    </>
  );
}
