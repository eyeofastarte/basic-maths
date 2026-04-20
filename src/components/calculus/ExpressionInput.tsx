/**
 * @file ExpressionInput.tsx
 * @description Text input for math expressions with live parse validation.
 *
 * Used across every calculus tool. Parses the typed expression on every
 * keystroke (parsing is cheap) and surfaces the error or a green tick in-line.
 */

import type { ChangeEvent, ReactElement } from "react";

import { tryCompile } from "../../utils/mathExpression";

export interface ExpressionInputProps {
  value: string;
  onChange: (next: string) => void;
  /** Accessible label. */
  label?: string;
  /** Optional short hint shown below the input. */
  hint?: string;
  /** Optional chip of example expressions, clicking one sets the input. */
  examples?: string[];
  /** Prefix rendered to the left of the input (e.g. `f(x) =`). */
  prefix?: string;
  /** Extra class for outer wrapper. */
  className?: string;
  /** Optional id, used to link the label to the input. */
  id?: string;
}

/**
 * Controlled text input for single-variable mathematical expressions. Renders
 * live validation feedback: a red error message (with the parser's message) or
 * a green check when the expression is valid.
 *
 * @param props - See {@link ExpressionInputProps}.
 * @returns The validated input component.
 */
export function ExpressionInput(props: ExpressionInputProps): ReactElement {
  const { value, onChange, label, hint, examples, prefix, className, id } = props;
  const parsed = tryCompile(value);
  const inputId = id ?? "expr-input";

  return (
    <div className={className}>
      {label ? (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
        >
          {label}
        </label>
      ) : null}
      <div
        className={[
          "flex items-center gap-2 rounded-xl border-2 bg-white dark:bg-slate-900 px-3 py-2 transition-colors",
          parsed.ok
            ? "border-slate-200 focus-within:border-violet-500 dark:border-slate-700 dark:focus-within:border-violet-400"
            : "border-rose-300 focus-within:border-rose-500 dark:border-rose-800/70",
        ].join(" ")}
      >
        {prefix ? (
          <span className="text-sm font-mono text-slate-500 dark:text-slate-400 select-none">
            {prefix}
          </span>
        ) : null}
        <input
          id={inputId}
          type="text"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          value={value}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
          className="flex-1 bg-transparent outline-none text-base font-mono text-slate-900 dark:text-slate-50 placeholder:text-slate-400"
          aria-invalid={!parsed.ok}
          aria-describedby={`${inputId}-status`}
        />
        <span
          id={`${inputId}-status`}
          aria-live="polite"
          className="shrink-0 text-xs font-medium"
        >
          {parsed.ok ? (
            <span className="text-emerald-600 dark:text-emerald-400" aria-label="Valid">
              ✓
            </span>
          ) : (
            <span className="text-rose-500 dark:text-rose-400" aria-label="Invalid">
              ✗
            </span>
          )}
        </span>
      </div>
      {!parsed.ok ? (
        <p className="mt-1.5 text-xs text-rose-500 dark:text-rose-400">{parsed.error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">{hint}</p>
      ) : null}

      {examples && examples.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-[11px] text-slate-400 dark:text-slate-500 self-center mr-1">
            Try:
          </span>
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => onChange(ex)}
              className="rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-[11px] font-mono text-slate-600 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 transition-colors dark:border-slate-700/60 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-violet-700/60 dark:hover:bg-violet-950/30 dark:hover:text-violet-300"
            >
              {ex}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
