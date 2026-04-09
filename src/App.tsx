/**
 * @file App.tsx
 * @description Root component for the Basic Maths addition practice app.
 *
 * ## Overview
 * A single-page React app that drills single-digit addition (1–9).
 * Questions are generated randomly from a user-configurable set of numbers.
 * The bigger operand is always shown first. Correct answers are detected
 * automatically as the user types — no submit button required.
 *
 * ## State architecture
 * All state lives in this single component (no context, no external store).
 * If the app grows, consider splitting into:
 *   - `useQuiz` hook  — question generation, score, streak, accuracy
 *   - `useConfig` hook — included numbers, config panel visibility
 *
 * ## Styling
 * Tailwind CSS v4 via `@tailwindcss/vite`. No custom config file is needed;
 * all design tokens are standard Tailwind utilities.
 *
 * ## Docs
 * Run `npm run docs` to generate HTML documentation into `docs/` via TypeDoc.
 *
 * ## Mobile numeric keyboard
 * The answer input uses `type="text"` + `inputMode="numeric"` + `pattern="[0-9]*"`.
 * This is the canonical trick to show the numeric keypad (not the full keyboard)
 * on both iOS Safari and Android Chrome. Using `type="number"` alone shows a
 * full keyboard on iOS. The `pattern` attribute is what triggers the numeric pad
 * on iOS specifically.
 */

import { useState, useEffect, useRef } from "react";
import type { ChangeEvent, FormEvent, ReactElement, RefObject } from "react";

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
 * Invariant: `a >= b` — the larger operand is always displayed first so the
 * child sees the canonical form (e.g. "7 + 3", never "3 + 7").
 */
interface Question {
  /** The larger operand (left side). Always >= `b`. */
  a: number;
  /** The smaller operand (right side). Always <= `a`. */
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
 * Tailwind class strings applied to the answer input depending on {@link AnswerStatus}.
 * Keeping these typed avoids accidental typos when the status logic is extended.
 */
interface InputStyles {
  /** Border colour class. */
  border: string;
  /** Background + text colour classes. */
  bg: string;
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

/**
 * Generates a random addition question using numbers from `included`.
 *
 * Falls back to {@link ALL_NUMBERS} if fewer than two numbers are included
 * (prevents degenerate questions like "5 + 5" being the only possibility).
 *
 * @param included - The subset of numbers the user has enabled in config.
 * @returns A {@link Question} with `a >= b`.
 */
function generateQuestion(included: readonly number[]): Question {
  const pool = included.length >= 2 ? included : ALL_NUMBERS;
  const a = pool[Math.floor(Math.random() * pool.length)];
  const b = pool[Math.floor(Math.random() * pool.length)];
  const bigger = Math.max(a, b);
  const smaller = Math.min(a, b);
  return { a: bigger, b: smaller, answer: bigger + smaller };
}

/**
 * Returns the Tailwind classes for the answer input based on current status.
 *
 * Centralised here so the JSX stays readable and the mapping is easy to update.
 *
 * @param status - Current {@link AnswerStatus}.
 * @returns {@link InputStyles} object with `border` and `bg` class strings.
 */
function getInputStyles(status: AnswerStatus): InputStyles {
  switch (status) {
    case "correct":
      return { border: "border-green-400", bg: "bg-green-50 text-green-700" };
    case "wrong":
      return { border: "border-red-400", bg: "bg-red-50 text-red-700" };
    default:
      return { border: "border-violet-300", bg: "bg-white text-gray-800" };
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * `App` — the root (and only) component of the Basic Maths app.
 *
 * Renders three logical sections:
 * 1. **Stats bar** — live score, streak, and accuracy percentage.
 * 2. **Config panel** — collapsible grid of checkboxes to pick which numbers
 *    appear in questions.
 * 3. **Question card** — the current addition question and answer input.
 *
 * @returns The full-page UI.
 */
export default function App(): ReactElement {
  // --- Config state ---------------------------------------------------------

  /** Numbers currently enabled for question generation. Always has >= 1 item. */
  const [included, setIncluded] = useState<number[]>([...ALL_NUMBERS]);

  /** Whether the config panel is expanded. */
  const [showConfig, setShowConfig] = useState<boolean>(false);

  // --- Quiz state -----------------------------------------------------------

  /** The question currently displayed to the user. */
  const [question, setQuestion] = useState<Question>(() =>
    generateQuestion(ALL_NUMBERS)
  );

  /** Raw string value of the answer input (kept as string to handle partial input). */
  const [input, setInput] = useState<string>("");

  /** Feedback state driving input colours and status messages. */
  const [status, setStatus] = useState<AnswerStatus>("idle");

  /** Number of correct answers in this session. */
  const [score, setScore] = useState<number>(0);

  /** Current consecutive-correct streak. Resets on any wrong answer. */
  const [streak, setStreak] = useState<number>(0);

  /**
   * Total attempts counted (correct + wrong submissions).
   * Correct answers increment on auto-detect; wrong answers increment on Enter.
   */
  const [total, setTotal] = useState<number>(0);

  // --- Refs -----------------------------------------------------------------

  /** Direct ref to the answer <input> so we can programmatically focus it. */
  const inputRef: RefObject<HTMLInputElement | null> = useRef<HTMLInputElement>(null);

  // --- Effects --------------------------------------------------------------

  /**
   * Re-focus the answer input whenever the question changes or the config
   * panel is closed. Keeps the keyboard-only flow smooth.
   */
  useEffect(() => {
    if (!showConfig) inputRef.current?.focus();
  }, [question, showConfig]);

  // --- Handlers -------------------------------------------------------------

  /**
   * Toggles a single number in/out of the `included` set.
   *
   * Enforces the invariant that at least one number is always included —
   * if the user tries to deselect the last remaining number, the call is
   * silently ignored.
   *
   * @param n - The number (1–9) to toggle.
   */
  function toggleNumber(n: number): void {
    setIncluded((prev) =>
      prev.includes(n)
        ? prev.length > 1
          ? prev.filter((x) => x !== n)
          : prev // guard: never allow empty selection
        : [...prev, n]
    );
  }

  /**
   * Selects all numbers when fewer than all are selected, or resets to just
   * `[1]` when all are already selected (acts as a "deselect all" shortcut).
   *
   * Keeping at least one number selected satisfies the same invariant as
   * {@link toggleNumber}.
   */
  function toggleAll(): void {
    setIncluded((prev) =>
      prev.length === ALL_NUMBERS.length ? [1] : [...ALL_NUMBERS]
    );
  }

  /**
   * Handles every keystroke in the answer input.
   *
   * On each change:
   * 1. Strips any non-digit characters (guards against paste or unexpected input
   *    since the field is `type="text"` — digits only are enforced here in JS
   *    rather than relying solely on the `pattern` attribute).
   * 2. Resets status to `"idle"` so stale feedback clears immediately.
   * 3. Parses the current value as an integer.
   * 4. If the parsed value equals the correct answer, marks as `"correct"`,
   *    updates score/streak/total, then schedules an auto-advance after
   *    {@link FEEDBACK_DELAY_MS}.
   *
   * Wrong guesses are NOT penalised here — the user can freely edit their
   * input. Wrong answers are only counted when the form is submitted (Enter).
   *
   * Note: the input uses `type="text"` + `inputMode="numeric"` + `pattern="[0-9]*"`
   * rather than `type="number"` because this combination reliably shows the
   * numeric keypad on iOS Safari, whereas `type="number"` alone does not.
   *
   * @param e - The synthetic change event from the `<input>`.
   */
  function handleInputChange(e: ChangeEvent<HTMLInputElement>): void {
    // Strip anything that isn't a digit — guards against paste of non-numeric text
    const val = e.target.value.replace(/[^0-9]/g, "");
    setStatus("idle");
    setInput(val);

    const guess = parseInt(val, 10);
    if (!isNaN(guess) && val !== "" && guess === question.answer) {
      setStatus("correct");
      setScore((s) => s + 1);
      setStreak((s) => s + 1);
      setTotal((t) => t + 1);
      setTimeout(() => {
        setQuestion(generateQuestion(included));
        setInput("");
        setStatus("idle");
      }, FEEDBACK_DELAY_MS);
    }
  }

  /**
   * Handles form submission (Enter key).
   *
   * Only processes wrong answers here — correct answers are already handled
   * by {@link handleInputChange}. On a wrong submission:
   * - Marks status as `"wrong"`.
   * - Resets the streak.
   * - Increments total attempts.
   * - Clears the input after {@link FEEDBACK_DELAY_MS} and re-focuses.
   *
   * @param e - The synthetic form submit event.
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

  /**
   * Skips the current question and generates a new one without scoring.
   * Does not affect streak or total — it is a neutral navigation action.
   */
  function handleNext(): void {
    setQuestion(generateQuestion(included));
    setInput("");
    setStatus("idle");
  }

  // --- Derived values -------------------------------------------------------

  /**
   * Accuracy as a whole-number percentage (0–100).
   * Returns 0 when no attempts have been made to avoid division by zero.
   */
  const accuracy: number =
    total === 0 ? 0 : Math.round((score / total) * 100);

  const { border: borderColor, bg: inputBg } = getInputStyles(status);

  // --- Render ---------------------------------------------------------------

  return (
    <div className="min-h-screen bg-linear-to-br from-violet-100 via-purple-50 to-indigo-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-sm">

        {/* ── Header ─────────────────────────────────────────────────────── */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-violet-700 tracking-tight">
            Math Practice
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Addition — numbers 1 to 9</p>
        </div>

        {/* ── Stats bar ──────────────────────────────────────────────────── */}
        {/*
          Displays three live session metrics. Accuracy is only meaningful
          after the first attempt — it shows 0% until then.
        */}
        <div className="flex justify-between items-center bg-white/70 backdrop-blur rounded-2xl px-5 py-3 mb-4 shadow-sm border border-violet-100">
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Score</p>
            <p className="text-xl font-bold text-violet-600">{score}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Streak</p>
            <p className="text-xl font-bold text-amber-500">
              {streak > 0 ? `🔥 ${streak}` : streak}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Accuracy</p>
            <p className="text-xl font-bold text-emerald-600">{accuracy}%</p>
          </div>
        </div>

        {/* ── Config toggle button ───────────────────────────────────────── */}
        <button
          onClick={() => setShowConfig((v) => !v)}
          aria-expanded={showConfig}
          aria-controls="config-panel"
          className="w-full mb-4 py-2.5 rounded-2xl bg-white/70 hover:bg-white border border-violet-100 text-violet-600 text-sm font-medium flex items-center justify-center gap-2 transition-all duration-150 shadow-sm"
        >
          {/* Gear icon — rotates 90° when panel is open */}
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${showConfig ? "rotate-90" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {showConfig ? "Hide config" : "Configure numbers"}
        </button>

        {/* ── Config panel ───────────────────────────────────────────────── */}
        {/*
          Numbers are rendered 9→1 (reverse order) so the highest value is
          top-left, matching the intuitive "bigger = more important" layout.

          Each number is a visually styled <label> wrapping a visually-hidden
          <input type="checkbox"> for full accessibility — screen readers
          announce the checked state correctly.
        */}
        {showConfig && (
          <div
            id="config-panel"
            className="bg-white rounded-3xl shadow-lg border border-violet-100 p-6 mb-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                Include numbers
              </h2>
              <button
                onClick={toggleAll}
                className="text-xs text-violet-500 hover:text-violet-700 font-medium transition-colors"
              >
                {included.length === ALL_NUMBERS.length ? "Deselect all" : "Select all"}
              </button>
            </div>

            <div className="grid grid-cols-9 gap-2">
              {[...ALL_NUMBERS].reverse().map((n: number) => {
                const checked: boolean = included.includes(n);
                return (
                  <label
                    key={n}
                    className={`flex flex-col items-center justify-center aspect-square rounded-xl cursor-pointer border-2 transition-all duration-150 select-none font-bold text-base ${
                      checked
                        ? "bg-violet-600 border-violet-600 text-white shadow-md shadow-violet-200"
                        : "bg-white border-gray-200 text-gray-400 hover:border-violet-300"
                    }`}
                  >
                    {/* Visually hidden — the styled label acts as the visual control */}
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={checked}
                      onChange={() => toggleNumber(n)}
                    />
                    {n}
                  </label>
                );
              })}
            </div>

            <p className="text-xs text-gray-400 mt-3 text-center">
              {included.length} of 9 numbers selected
            </p>
          </div>
        )}

        {/* ── Question card ──────────────────────────────────────────────── */}
        <div className="bg-white rounded-3xl shadow-lg border border-violet-100 p-6 sm:p-8">
          {/* Operands — `question.a` is always the larger value */}
          <div className="flex items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <span className="text-5xl sm:text-6xl font-bold text-gray-800">{question.a}</span>
            <span className="text-3xl sm:text-4xl font-light text-violet-400">+</span>
            <span className="text-5xl sm:text-6xl font-bold text-gray-800">{question.b}</span>
            <span className="text-3xl sm:text-4xl font-light text-violet-400">=</span>
            <span className="text-4xl sm:text-5xl font-bold text-violet-300">?</span>
          </div>

          {/*
            The form exists solely to capture Enter key presses for wrong-answer
            submission. Correct answers are detected in handleInputChange and
            never reach handleSubmit.

            INPUT NOTES FOR FUTURE DEVS:
            - type="text" is intentional. type="number" shows a full keyboard on
              iOS Safari instead of the numeric pad.
            - inputMode="numeric" + pattern="[0-9]*" together trigger the numeric
              keypad on both iOS and Android.
            - fontSize must be >= 16px (text-2xl) to prevent iOS Safari from
              auto-zooming the viewport when the input is focused.
            - Non-digit characters are stripped in handleInputChange so the text
              field still only accepts numbers.
          */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              ref={inputRef}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={input}
              onChange={handleInputChange}
              placeholder="?"
              disabled={status === "correct"} // prevent edits during the success flash
              aria-label="Your answer"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              className={[
                "w-full text-center text-4xl font-bold py-5 px-4 rounded-2xl border-2",
                "outline-none transition-all duration-200",
                // text-4xl = 2.25rem = 36px — above the 16px iOS zoom threshold
                "focus:border-violet-500 focus:ring-4 focus:ring-violet-100",
                borderColor,
                inputBg,
              ].join(" ")}
            />

            {status === "correct" && (
              <p
                role="status"
                className="text-center text-green-600 font-semibold text-lg animate-bounce"
              >
                Correct! 🎉
              </p>
            )}
            {status === "wrong" && (
              <p role="alert" className="text-center text-red-500 font-semibold text-lg">
                Try again! ❌
              </p>
            )}
          </form>
        </div>

        {/* ── Skip button ────────────────────────────────────────────────── */}
        {/* Skipping does not affect score, streak, or total. */}
        {/* py-4 gives a 48px+ tap target on mobile (Apple HIG minimum is 44pt) */}
        <button
          onClick={handleNext}
          className="mt-4 w-full py-4 rounded-2xl text-violet-500 hover:text-violet-700 hover:bg-violet-50 text-sm font-medium transition-all duration-150 active:scale-95"
        >
          Skip question →
        </button>

      </div>
    </div>
  );
}
