/**
 * @file AdditionPractice.tsx
 * @description Interactive single-digit addition drill (numbers 1–9).
 *
 * ## Architecture
 * All state lives in {@link AdditionPractice}. Sub-components are pure
 * presentational — they receive props and call callbacks, holding no state of
 * their own.
 *
 * Sub-components defined in this file:
 *   - `Modal`        — reusable modal dialog with backdrop and Escape-to-close
 *   - `StatsBar`     — live score, streak, accuracy
 *   - `ConfigPanel`  — number picker + mixed-order toggle (rendered inside Modal)
 *   - `QuestionCard` — timer, operands, answer input, feedback
 *   - `Leaderboard`  — fastest-times ranking
 *
 * ## Mobile numeric keyboard
 * The answer input uses `type="text"` + `inputMode="numeric"` + `pattern="[0-9]*"`.
 * This reliably shows the numeric keypad on both iOS Safari and Android Chrome.
 * `type="number"` alone shows a full keyboard on iOS.
 */

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import type { ChangeEvent, FormEvent, ReactElement, RefObject } from "react";

import { SeoHead } from "../components/SeoHead";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** The full pool of single-digit numbers the app supports (1–9). */
const ALL_NUMBERS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** How long (ms) to show the correct/wrong feedback before advancing. */
const FEEDBACK_DELAY_MS = 700;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * A single addition question.
 *
 * When `mixedOrder` is off, `a >= b` (larger operand always shown first).
 * When `mixedOrder` is on, `a` and `b` are in a random order.
 */
interface Question {
  /** Left operand. */
  a: number;
  /** Right operand. */
  b: number;
  /** Pre-computed correct answer: `a + b`. */
  answer: number;
}

/**
 * Feedback state for the answer input.
 *
 * - `"idle"`    — waiting for input, neutral styling
 * - `"correct"` — user typed the right answer, green flash then auto-advance
 * - `"wrong"`   — user submitted a wrong answer, red flash then clear input
 */
type AnswerStatus = "idle" | "correct" | "wrong";

/**
 * Fastest correct-answer times, keyed by question label (e.g. `"7+3"`),
 * storing the best elapsed time in milliseconds.
 */
type FastestTimes = Record<string, number>;

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * A drop-in replacement for `useState` that persists the value in
 * `localStorage` under `key`.
 *
 * Reads the stored JSON on first mount (falls back to `initialValue` if
 * nothing is stored or parsing fails). Writes back on every change.
 *
 * @param key - The `localStorage` key to read/write.
 * @param initialValue - Used when no stored value exists yet.
 * @returns The same `[value, setValue]` tuple as `useState`.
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
          typeof value === "function"
            ? (value as (prev: T) => T)(prev)
            : value;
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
 * Generates a random addition question from `included`.
 *
 * Falls back to {@link ALL_NUMBERS} if fewer than two numbers are included
 * (prevents degenerate "5 + 5 only" situations).
 *
 * @param included - Numbers enabled for question generation.
 * @param mixedOrder - When `true`, operands appear in random order (e.g.
 *   "3 + 7" is as likely as "7 + 3"). When `false`, the larger operand is
 *   always shown first.
 * @returns A {@link Question}.
 */
function generateQuestion(
  included: readonly number[],
  mixedOrder: boolean = false
): Question {
  const pool = included.length >= 2 ? included : ALL_NUMBERS;
  const a = pool[Math.floor(Math.random() * pool.length)];
  const b = pool[Math.floor(Math.random() * pool.length)];
  if (mixedOrder) {
    return { a, b, answer: a + b };
  }
  const bigger = Math.max(a, b);
  const smaller = Math.min(a, b);
  return { a: bigger, b: smaller, answer: bigger + smaller };
}

/**
 * Formats a millisecond duration as a readable string.
 *
 * Under 10 s: one decimal place (`"3.4s"`). 10 s or over: whole seconds (`"12s"`).
 *
 * @param ms - Duration in milliseconds.
 * @returns Formatted string with trailing `"s"`.
 */
function formatTime(ms: number): string {
  const s = ms / 1000;
  return s < 10 ? `${s.toFixed(1)}s` : `${Math.round(s)}s`;
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

/** Gear / settings icon (Heroicons outline). */
function GearIcon(): ReactElement {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// StatsBar
// ---------------------------------------------------------------------------

interface StatsBarProps {
  score: number;
  streak: number;
  accuracy: number;
}

/**
 * Displays the three live session metrics: score, streak, and accuracy.
 *
 * Accuracy is only meaningful after the first attempt — it shows 0% until then.
 */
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
// Modal
// ---------------------------------------------------------------------------

interface ModalProps {
  /** Whether the modal is visible. */
  open: boolean;
  /** Called when the user dismisses the modal (backdrop click or Escape). */
  onClose: () => void;
  /** Accessible title shown in the modal header. */
  title: string;
  /** Modal body content. */
  children: ReactElement | ReactElement[];
}

/**
 * Reusable modal dialog with a semi-transparent backdrop.
 *
 * Behaviour:
 * - Clicking the backdrop closes the modal.
 * - Pressing Escape closes the modal.
 * - Focus is moved to the modal container on open so keyboard users can
 *   immediately interact with the content.
 * - The backdrop uses `aria-hidden` so screen readers only see the dialog.
 *
 * @remarks
 * Renders nothing when `open` is `false`, so callers don't need to
 * conditionally render `<Modal>` themselves.
 */
function Modal({ open, onClose, title, children }: ModalProps): ReactElement | null {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    containerRef.current?.focus();

    function handleKey(e: globalThis.KeyboardEvent): void {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className="relative z-10 w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-violet-100 p-6 outline-none dark:bg-slate-800 dark:border-violet-900/50"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2
            id="modal-title"
            className="text-base font-semibold text-gray-700 uppercase tracking-wide dark:text-gray-200"
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer rounded-lg p-1 -mr-1 focus:outline-none focus:ring-2 focus:ring-violet-400 dark:hover:text-gray-300 dark:focus:ring-violet-500"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ConfigPanel
// ---------------------------------------------------------------------------

interface ConfigPanelProps {
  included: number[];
  mixedOrder: boolean;
  onToggleNumber: (n: number) => void;
  onToggleAll: () => void;
  onToggleMixedOrder: () => void;
}

/**
 * Configuration panel rendered inside a {@link Modal}.
 *
 * Shows a 9-tile number picker (9→1, reverse order so the largest is top-left)
 * and a mixed-order toggle switch. Each number tile is an accessible
 * `<label>` wrapping a visually-hidden `<input type="checkbox">`.
 */
function ConfigPanel({
  included,
  mixedOrder,
  onToggleNumber,
  onToggleAll,
  onToggleMixedOrder,
}: ConfigPanelProps): ReactElement {
  return (
    <div>
      {/* Number picker header */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-600 dark:text-gray-300">Include numbers</p>
        <button
          onClick={onToggleAll}
          className="text-xs text-violet-500 hover:text-violet-700 font-medium transition-colors cursor-pointer dark:text-violet-400 dark:hover:text-violet-300"
        >
          {included.length === ALL_NUMBERS.length ? "Deselect all" : "Select all"}
        </button>
      </div>

      {/* Number tiles */}
      <div className="grid grid-cols-9 gap-2">
        {[...ALL_NUMBERS].reverse().map((n: number) => {
          const checked: boolean = included.includes(n);
          return (
            <label
              key={n}
              className={`flex flex-col items-center justify-center aspect-square rounded-xl cursor-pointer border-2 transition-all duration-150 select-none font-bold text-base ${
                checked
                  ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-200 dark:shadow-violet-900/40"
                  : "bg-white border-gray-200 text-gray-400 hover:border-violet-300 dark:bg-slate-800 dark:border-gray-600 dark:text-gray-500 dark:hover:border-violet-600"
              }`}
            >
              {/* Visually hidden — the styled label acts as the visual control */}
              <input
                type="checkbox"
                className="sr-only"
                checked={checked}
                onChange={() => onToggleNumber(n)}
              />
              {n}
            </label>
          );
        })}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-center dark:text-gray-500">
        {included.length} of 9 numbers selected
      </p>

      {/* Mixed order toggle */}
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Mixed order</p>
          <p className="text-xs text-gray-400 dark:text-gray-500">Show e.g. 3 + 7 as well as 7 + 3</p>
        </div>
        <button
          role="switch"
          aria-checked={mixedOrder}
          onClick={onToggleMixedOrder}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-violet-400 dark:focus:ring-offset-slate-800 ${
            mixedOrder ? "bg-violet-600" : "bg-gray-200 dark:bg-gray-600"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
              mixedOrder ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>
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

/**
 * The main question card: shows the elapsed timer, the addition operands,
 * the answer input, and the correct/wrong feedback messages.
 *
 * ### Input notes
 * - `type="text"` is intentional — `type="number"` shows a full keyboard on
 *   iOS Safari instead of the numeric pad.
 * - `inputMode="numeric"` + `pattern="[0-9]*"` trigger the numeric keypad on
 *   both iOS and Android.
 * - `text-4xl` (36 px) keeps the font above the 16 px iOS auto-zoom threshold.
 * - Non-digit characters are stripped in `onInputChange`.
 */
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
      {/* Live elapsed timer */}
      <div className="flex justify-end mb-2">
        <span className={`text-sm font-mono font-semibold tabular-nums px-2.5 py-0.5 rounded-lg ${timerColor}`}>
          {formatTime(elapsed)}
        </span>
      </div>

      {/* Operands */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
        <span className="text-5xl sm:text-6xl font-bold text-gray-800 dark:text-gray-100">{question.a}</span>
        <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500">+</span>
        <span className="text-5xl sm:text-6xl font-bold text-gray-800 dark:text-gray-100">{question.b}</span>
        <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500">=</span>
        <span className="text-4xl sm:text-5xl font-bold text-violet-300 dark:text-violet-500">?</span>
      </div>

      {/* Answer form — exists solely to capture Enter for wrong-answer submission */}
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
 * Fastest-times leaderboard panel.
 *
 * Shows up to 10 entries sorted fastest first, with gold/silver/bronze medals
 * for the top three. Renders an empty-state prompt when no records exist yet.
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
// AdditionPractice
// ---------------------------------------------------------------------------

/**
 * Addition practice view: stats bar, config modal, question card, leaderboard,
 * and skip control.
 *
 * @returns The practice UI.
 */
export function AdditionPractice(): ReactElement {
  // --- Persisted config -----------------------------------------------------

  /** Numbers enabled for question generation. Always has >= 1 item. */
  const [included, setIncluded] = useLocalStorage<number[]>("included", [
    2, 3, 4, 5, 6, 7, 8, 9,
  ]);

  /** When true, operands appear in random order (e.g. "3 + 7" or "7 + 3"). */
  const [mixedOrder, setMixedOrder] = useLocalStorage<boolean>("mixedOrder", false);

  /** Fastest correct-answer times per question label. */
  const [fastestTimes, setFastestTimes] = useLocalStorage<FastestTimes>("fastestTimes", {});

  // --- Session state --------------------------------------------------------

  const [showConfig, setShowConfig] = useState<boolean>(false);
  const [question, setQuestion] = useState<Question>(() => generateQuestion(ALL_NUMBERS, false));
  const [input, setInput] = useState<string>("");
  const [status, setStatus] = useState<AnswerStatus>("idle");
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [total, setTotal] = useState<number>(0);
  const [elapsed, setElapsed] = useState<number>(0);

  // --- Refs -----------------------------------------------------------------

  const inputRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);

  /** Timestamp when the current question was shown. Ref avoids re-renders. */
  const questionStartTime = useRef<number>(Date.now());

  /**
   * The selection that was active just before "Select all" was triggered.
   * Stored so "Deselect all" can restore it rather than resetting to `[1]`.
   */
  const preSelectAllSnapshot = useRef<number[]>([]);

  // --- Effects --------------------------------------------------------------

  /** Reset timer and re-focus input on each new question or config close. */
  useEffect(() => {
    questionStartTime.current = Date.now();
    setElapsed(0);
    if (!showConfig) inputRef.current?.focus();
  }, [question, showConfig]);

  /** Tick the elapsed timer every 100 ms, but only while idle. */
  useEffect(() => {
    if (status !== "idle") return;
    const id = setInterval(() => {
      setElapsed(Date.now() - questionStartTime.current);
    }, 100);
    return () => clearInterval(id);
  }, [status]);

  // --- Handlers -------------------------------------------------------------

  /**
   * Records `timeTaken` for `label` in `fastestTimes` if it beats the
   * existing record (or no record exists yet).
   */
  function recordTime(label: string, timeTaken: number): void {
    setFastestTimes((prev) => {
      const existing = prev[label];
      return existing === undefined || timeTaken < existing
        ? { ...prev, [label]: timeTaken }
        : prev;
    });
  }

  /**
   * Clears the input and advances to the next question after
   * {@link FEEDBACK_DELAY_MS}.
   */
  function advanceQuestion(): void {
    setTimeout(() => {
      setQuestion(generateQuestion(included, mixedOrder));
      setInput("");
      setStatus("idle");
    }, FEEDBACK_DELAY_MS);
  }

  /**
   * Toggles a number in/out of `included`.
   * Guards against emptying the selection — the last number cannot be removed.
   */
  function toggleNumber(n: number): void {
    setIncluded((prev) =>
      prev.includes(n)
        ? prev.length > 1
          ? prev.filter((x) => x !== n)
          : prev
        : [...prev, n]
    );
  }

  /**
   * Selects all numbers, or restores the previous selection if all are already
   * selected. The pre-"Select all" selection is saved in `preSelectAllSnapshot`
   * so "Deselect all" is a true undo rather than a reset to a hardcoded value.
   */
  function toggleAll(): void {
    setIncluded((prev) => {
      if (prev.length === ALL_NUMBERS.length) {
        const restored = preSelectAllSnapshot.current;
        return restored.length > 0 ? restored : [1];
      }
      preSelectAllSnapshot.current = prev;
      return [...ALL_NUMBERS];
    });
  }

  /**
   * Handles every keystroke in the answer input.
   *
   * Strips non-digits, resets feedback, and auto-advances on a correct answer.
   * Wrong guesses are not penalised here — only on Enter via `handleSubmit`.
   */
  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setStatus("idle");
    setInput(val);

    const guess = parseInt(val, 10);
    if (isNaN(guess) || val === "" || guess !== question.answer) return;

    recordTime(`${question.a}+${question.b}`, Date.now() - questionStartTime.current);
    setStatus("correct");
    setScore((s) => s + 1);
    setStreak((s) => s + 1);
    setTotal((t) => t + 1);
    advanceQuestion();
  }

  /**
   * Handles Enter key submission.
   *
   * Only processes wrong answers — correct answers are caught in
   * `handleInputChange` before they reach here.
   */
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

  /** Skips to a new question. Does not affect score, streak, or total. */
  function handleNext(): void {
    setQuestion(generateQuestion(included, mixedOrder));
    setInput("");
    setStatus("idle");
  }

  // --- Derived values -------------------------------------------------------

  const accuracy: number = total === 0 ? 0 : Math.round((score / total) * 100);

  const leaderboard: LeaderboardEntry[] = useMemo(
    () =>
      Object.entries(fastestTimes)
        .map(([label, ms]) => ({ label, ms }))
        .sort((a, b) => a.ms - b.ms)
        .slice(0, 10),
    [fastestTimes]
  );

  const practiceJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Single-digit addition practice",
    applicationCategory: "EducationalApplication",
    offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" },
    description:
      "Free online drill for addition with numbers 1–9. Instant feedback and configurable number pool.",
  };

  // --- Render ---------------------------------------------------------------

  return (
    <>
      <SeoHead
        title="Addition practice (1–9)"
        description="Free interactive addition drill for numbers 1–9. Configure which digits appear, track score and streak, and get instant feedback—no submit button needed."
        path="/practice"
        keywords="addition practice, single digit addition, maths drill, primary school, free"
        jsonLd={practiceJsonLd}
      />

      <div className="min-h-[calc(100vh-4rem)] bg-linear-to-br from-violet-100 via-purple-50 to-indigo-100 dark:from-violet-950/80 dark:via-slate-900 dark:to-indigo-950 flex flex-col items-center justify-center p-4 sm:p-6 gap-6">

        {/* Header — full width, above both columns */}
        <div className="w-full max-w-4xl text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-violet-700 tracking-tight dark:text-violet-300">
            Math Practice
          </h1>
          <p className="text-gray-500 mt-1 text-sm dark:text-gray-400">Addition — numbers 1 to 9</p>
        </div>

        {/* Two-column row */}
        <div className="w-full max-w-4xl flex flex-col sm:flex-row gap-6 items-stretch">

          {/* Left column: quiz */}
          <div className="w-full sm:flex-1 flex flex-col gap-4">

            <StatsBar score={score} streak={streak} accuracy={accuracy} />

            {/* Config button — opens the modal */}
            <button
              onClick={() => setShowConfig(true)}
              className="w-full py-2.5 rounded-2xl bg-white/70 hover:bg-white border border-violet-100 text-violet-600 text-sm font-medium flex items-center justify-center gap-2 transition-all duration-150 shadow-sm cursor-pointer dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:border-violet-900/50 dark:text-violet-300"
            >
              <GearIcon />
              Configure numbers
            </button>

            {/* Config modal */}
            <Modal
              open={showConfig}
              onClose={() => setShowConfig(false)}
              title="Configure numbers"
            >
              <ConfigPanel
                included={included}
                mixedOrder={mixedOrder}
                onToggleNumber={toggleNumber}
                onToggleAll={toggleAll}
                onToggleMixedOrder={() => setMixedOrder((v) => !v)}
              />
            </Modal>

            <QuestionCard
              question={question}
              input={input}
              status={status}
              elapsed={elapsed}
              inputRef={inputRef}
              onInputChange={handleInputChange}
              onSubmit={handleSubmit}
            />

            {/* Skip button — py-4 gives a 48px+ tap target (Apple HIG minimum 44pt) */}
            <button
              onClick={handleNext}
              className="w-full py-4 rounded-2xl text-violet-500 hover:text-violet-700 hover:bg-violet-50 text-sm font-medium transition-all duration-150 active:scale-95 cursor-pointer dark:text-violet-400 dark:hover:text-violet-300 dark:hover:bg-violet-950/40"
            >
              Skip question →
            </button>

          </div>{/* end left column */}

          <Leaderboard entries={leaderboard} onClear={() => setFastestTimes({})} />

        </div>
      </div>
    </>
  );
}
