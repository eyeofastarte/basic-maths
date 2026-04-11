import type { ReactElement } from "react";

export interface StatsBarProps {
  score: number;
  streak: number;
  accuracy: number;
}

/**
 * Displays the three live session metrics: score, streak, and accuracy.
 *
 * Accuracy is only meaningful after the first attempt — it shows 0% until then.
 */
export function StatsBar({ score, streak, accuracy }: StatsBarProps): ReactElement {
  return (
    <div className="flex justify-between items-center bg-white/70 backdrop-blur rounded-2xl px-5 py-3 shadow-sm border border-violet-100 dark:bg-slate-800/80 dark:border-violet-900/50">
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wide dark:text-gray-500">Score</p>
        <p className="text-xl font-bold text-violet-600 dark:text-violet-400">{score}</p>
      </div>
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wide dark:text-gray-500">Streak</p>
        <p className="text-xl font-bold text-amber-500">
          {streak > 0 ? (
            <>
              <span aria-hidden="true">🔥</span>
              <span className="sr-only">streak: </span>
              {streak}
            </>
          ) : (
            streak
          )}
        </p>
      </div>
      <div className="text-center">
        <p className="text-xs text-gray-400 uppercase tracking-wide dark:text-gray-500">Accuracy</p>
        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{accuracy}%</p>
      </div>
    </div>
  );
}
