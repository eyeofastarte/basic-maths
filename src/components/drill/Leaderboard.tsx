import type { ReactElement } from "react";

import { formatTime } from "../../utils/formatTime";

export interface LeaderboardEntry {
  label: string;
  ms: number;
}

export interface LeaderboardProps {
  entries: LeaderboardEntry[];
  onClear: () => void;
}

/**
 * Fastest-times leaderboard panel.
 *
 * Shows up to 10 entries sorted fastest first, with gold/silver/bronze medals
 * for the top three. Renders an empty-state prompt when no records exist yet.
 */
export function Leaderboard({ entries, onClear }: LeaderboardProps): ReactElement {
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
            const MEDALS = ["🥇", "🥈", "🥉"] as const;
            const MEDAL_LABELS = ["Gold", "Silver", "Bronze"] as const;
            const medal = i < 3 ? MEDALS[i] : null;
            const medalLabel = i < 3 ? MEDAL_LABELS[i] : null;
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
                  <span className="w-5 text-center text-xs text-gray-400 font-mono dark:text-gray-500" aria-hidden={medal !== null}>
                    {medal ? (
                      <>
                        <span aria-hidden="true">{medal}</span>
                        <span className="sr-only">{medalLabel}</span>
                      </>
                    ) : (
                      `${i + 1}.`
                    )}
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
