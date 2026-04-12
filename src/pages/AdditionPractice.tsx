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
 *   - `ConfigPanel`  — number picker + mixed-order toggle (rendered inside Modal)
 *   - `QuestionCard` — timer, operands, answer input, feedback
 *
 * Shared components (src/components/drill/):
 *   - `StatsBar`     — live score, streak, accuracy
 *   - `Leaderboard`  — fastest-times ranking
 *
 * ## Mobile numeric keyboard
 * The answer input uses `type="text"` + `inputMode="numeric"` + `pattern="[0-9]*"`.
 * This reliably shows the numeric keypad on both iOS Safari and Android Chrome.
 * `type="number"` alone shows a full keyboard on iOS.
 */

import { useState, useEffect, useRef, useMemo } from "react";
import type { ChangeEvent, FormEvent, ReactElement, RefObject } from "react";

import { SeoHead } from "../components/SeoHead";
import { StatsBar } from "../components/drill/StatsBar";
import { Leaderboard } from "../components/drill/Leaderboard";
import type { LeaderboardEntry } from "../components/drill/Leaderboard";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { formatTime } from "../utils/formatTime";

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

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

/** Gear / settings icon (Heroicons outline). */
function GearIcon(): ReactElement {
  return (
    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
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

/** Selectors for all focusable elements inside a container. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Reusable modal dialog with a semi-transparent backdrop.
 *
 * Behaviour:
 * - Clicking the backdrop closes the modal.
 * - Pressing Escape closes the modal.
 * - Focus is trapped within the dialog while open.
 * - Focus is restored to the element that opened the modal on close.
 * - The backdrop uses `aria-hidden` so screen readers only see the dialog.
 *
 * @remarks
 * Renders nothing when `open` is `false`, so callers don't need to
 * conditionally render `<Modal>` themselves.
 */
function Modal({ open, onClose, title, children }: ModalProps): ReactElement | null {
  const containerRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement;
    containerRef.current?.focus();

    function handleKey(e: globalThis.KeyboardEvent): void {
      if (e.key === "Escape") {
        onClose();
        return;
      }

      if (e.key !== "Tab") return;

      const container = containerRef.current;
      if (!container) return;
      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (openerRef.current instanceof HTMLElement) {
        openerRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm dark:bg-black/60"
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className="relative z-10 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-6 outline-none dark:bg-slate-900 dark:border-slate-700/50 dark:shadow-black/40"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2
            id="modal-title"
            className="text-sm font-semibold text-slate-900 dark:text-slate-50"
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer rounded-lg p-1 -mr-1 focus:outline-none focus:ring-2 focus:ring-violet-400 dark:hover:text-slate-300 dark:focus:ring-violet-500"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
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
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Include numbers</p>
        <button
          onClick={onToggleAll}
          className="text-xs text-violet-600 hover:text-violet-700 font-medium transition-colors cursor-pointer dark:text-violet-400 dark:hover:text-violet-300"
        >
          {included.length === ALL_NUMBERS.length ? "Deselect all" : "Select all"}
        </button>
      </div>

      {/* Number tiles */}
      <div className="grid grid-cols-9 gap-1.5">
        {[...ALL_NUMBERS].reverse().map((n: number) => {
          const checked: boolean = included.includes(n);
          return (
            <label
              key={n}
              className={[
                "flex flex-col items-center justify-center aspect-square rounded-lg cursor-pointer border-2 transition-all duration-150 select-none font-bold text-sm",
                checked
                  ? "bg-violet-600 border-violet-600 text-white shadow-sm shadow-violet-200 dark:shadow-violet-900/40"
                  : "bg-white border-slate-200 text-slate-400 hover:border-violet-300 hover:text-violet-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-500 dark:hover:border-violet-600 dark:hover:text-violet-400",
              ].join(" ")}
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

      <p className="text-xs text-slate-400 mt-2.5 text-center dark:text-slate-500">
        {included.length} of 9 selected
      </p>

      {/* Mixed order toggle */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Mixed order</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Show e.g. 3 + 7 as well as 7 + 3</p>
        </div>
        <button
          role="switch"
          aria-checked={mixedOrder}
          onClick={onToggleMixedOrder}
          className={[
            "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200",
            "focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 dark:focus:ring-violet-400 dark:focus:ring-offset-slate-900",
            mixedOrder ? "bg-violet-600" : "bg-slate-200 dark:bg-slate-700",
          ].join(" ")}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
              mixedOrder ? "translate-x-4" : "translate-x-0"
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
      {/* Timer */}
      <div className="flex justify-end mb-4">
        <span className={`text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg transition-colors ${timerClass}`}>
          {formatTime(elapsed)}
        </span>
      </div>

      {/* Question display area */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 mb-7 rounded-xl bg-slate-50 dark:bg-slate-800/50 py-6 px-4">
        <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">
          {question.a}
        </span>
        <span className="text-3xl sm:text-4xl font-light text-violet-400 dark:text-violet-500 leading-none select-none">
          +
        </span>
        <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-50 tabular-nums leading-none">
          {question.b}
        </span>
        <span className="text-3xl sm:text-4xl font-light text-slate-300 dark:text-slate-600 leading-none select-none">
          =
        </span>
        <span className="text-5xl sm:text-6xl font-black text-violet-200 dark:text-violet-800 leading-none select-none">
          ?
        </span>
      </div>

      {/* Answer form */}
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
  const [included, setIncluded] = useLocalStorage<number[]>(
    "included",
    [2, 3, 4, 5, 6, 7, 8, 9],
    (v) => (Array.isArray(v) && (v as number[]).length > 0 ? (v as number[]) : [2, 3, 4, 5, 6, 7, 8, 9])
  );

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

  /** Pending advance timeout — cleared on unmount to prevent stale state updates. */
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Pending wrong-answer clear timeout — cleared on unmount. */
  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Effects --------------------------------------------------------------

  /** Clear pending timeouts on unmount. */
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) clearTimeout(advanceTimerRef.current);
      if (wrongTimerRef.current !== null) clearTimeout(wrongTimerRef.current);
    };
  }, []);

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
    advanceTimerRef.current = setTimeout(() => {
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
      wrongTimerRef.current = setTimeout(() => {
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

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">

          {/* Page header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight dark:text-slate-50">
              Addition Practice
            </h1>
            <p className="text-slate-500 mt-1.5 text-sm dark:text-slate-400">
              Single-digit addition · numbers 1–9
            </p>
          </div>

          {/* Two-column layout */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">

            {/* Left column: quiz */}
            <div className="w-full sm:flex-1 flex flex-col gap-4 min-w-0">

              <StatsBar score={score} streak={streak} accuracy={accuracy} />

              {/* Config button */}
              <button
                onClick={() => setShowConfig(true)}
                className="w-full py-2.5 rounded-xl border border-slate-200/80 bg-white text-slate-600 text-sm font-medium flex items-center justify-center gap-2 hover:bg-slate-50 hover:border-slate-300 transition-all duration-150 shadow-sm cursor-pointer dark:bg-slate-900 dark:border-slate-700/50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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

              {/* Skip button */}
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
