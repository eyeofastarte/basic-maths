import type { ReactElement } from "react";

export interface StatsBarProps {
  score: number;
  streak: number;
  accuracy: number;
}

/** Star icon for score. */
function StarIcon(): ReactElement {
  return (
    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
    </svg>
  );
}

/** Target / accuracy icon. */
function TargetIcon(): ReactElement {
  return (
    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

/**
 * Displays the three live session metrics as distinct stat tiles: score, streak, and accuracy.
 *
 * Accuracy is only meaningful after the first attempt — it shows 0% until then.
 */
export function StatsBar({ score, streak, accuracy }: StatsBarProps): ReactElement {
  return (
    <div className="grid grid-cols-3 gap-3">
      {/* Score */}
      <div className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-white py-3 px-3 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
        <div className="flex items-center gap-1 text-violet-500 dark:text-violet-400 mb-1">
          <StarIcon />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Score</span>
        </div>
        <p className="text-2xl font-bold text-violet-600 dark:text-violet-400 tabular-nums leading-none">{score}</p>
      </div>

      {/* Streak */}
      <div className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-white py-3 px-3 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
        <div className="flex items-center gap-1 mb-1">
          <span className="text-xs" aria-hidden="true">🔥</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Streak</span>
        </div>
        <p className="text-2xl font-bold text-amber-500 dark:text-amber-400 tabular-nums leading-none">
          <span className="sr-only">streak: </span>
          {streak}
        </p>
      </div>

      {/* Accuracy */}
      <div className="flex flex-col items-center rounded-xl border border-slate-200/80 bg-white py-3 px-3 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
        <div className="flex items-center gap-1 text-emerald-500 dark:text-emerald-400 mb-1">
          <TargetIcon />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">Accuracy</span>
        </div>
        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums leading-none">{accuracy}%</p>
      </div>
    </div>
  );
}
