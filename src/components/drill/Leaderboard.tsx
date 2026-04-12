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

/** Trophy icon. */
function TrophyIcon(): ReactElement {
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
  );
}

/**
 * Fastest-times leaderboard panel.
 *
 * Shows up to 10 entries sorted fastest first, with gold/silver/bronze medals
 * for the top three. Renders an empty-state prompt when no records exist yet.
 */
export function Leaderboard({ entries, onClear }: LeaderboardProps): ReactElement {
  return (
    <div className="w-full sm:w-56 lg:w-64 shrink-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col min-h-0 overflow-hidden dark:bg-slate-900 dark:border-slate-700/50">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400">
            <TrophyIcon />
          </div>
          <h2 className="text-xs font-semibold text-slate-700 uppercase tracking-wider dark:text-slate-300">
            Fastest times
          </h2>
        </div>
        {entries.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-slate-400 hover:text-rose-500 font-medium transition-colors cursor-pointer dark:text-slate-500 dark:hover:text-rose-400"
          >
            Clear
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
          <div className="mb-2 text-2xl" aria-hidden="true">🏁</div>
          <p className="text-xs text-slate-400 leading-relaxed dark:text-slate-500">
            Answer questions correctly<br />to set records!
          </p>
        </div>
      ) : (
        <ol className="space-y-1.5 overflow-y-auto flex-1 min-h-0 pr-0.5">
          {entries.map(({ label, ms }, i) => {
            const MEDALS = ["🥇", "🥈", "🥉"] as const;
            const MEDAL_LABELS = ["Gold", "Silver", "Bronze"] as const;
            const medal = i < 3 ? MEDALS[i] : null;
            const medalLabel = i < 3 ? MEDAL_LABELS[i] : null;

            const rowClass =
              i === 0
                ? "bg-amber-50 border border-amber-200/80 dark:bg-amber-950/30 dark:border-amber-800/50"
                : i === 1
                ? "bg-slate-50 border border-slate-200/60 dark:bg-slate-800/40 dark:border-slate-700/40"
                : i === 2
                ? "bg-orange-50/60 border border-orange-200/60 dark:bg-orange-950/20 dark:border-orange-900/40"
                : "border border-slate-100/80 dark:border-slate-800/40";

            return (
              <li
                key={label}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs ${rowClass}`}
              >
                <span className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
                  <span
                    className="w-5 text-center"
                    aria-hidden={medal !== null}
                  >
                    {medal ? (
                      <>
                        <span aria-hidden="true">{medal}</span>
                        <span className="sr-only">{medalLabel}</span>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-mono dark:text-slate-500">
                        {i + 1}.
                      </span>
                    )}
                  </span>
                  <span className="font-mono font-semibold text-sm text-slate-800 dark:text-slate-100">
                    {label}
                  </span>
                </span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    i === 0
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-violet-600 dark:text-violet-400"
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
