/**
 * @file MePage.tsx
 * @description Unified "your maths" dashboard at `/me`.
 *
 * Shows daily streak, XP, weekly goal progress, topic mastery heatmap,
 * due-today queue, and JSON export/import for backup.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";
import { Link } from "react-router-dom";

import { SeoHead } from "../../components/SeoHead";
import { useProfile } from "../../progress/useProfile";
import {
  exportJson,
  importJson,
  recentDailyXp,
  resetProfile,
  setName,
  setWeeklyGoal,
  todayXp,
  weeklyXp,
} from "../../progress/profileStore";
import {
  HEATMAP_LABELS,
  HEATMAP_TOPICS,
  heatmapTopicFor,
} from "../../progress/topics";
import type { HeatmapTopic } from "../../progress/topics";
import type { FactProgress } from "../../progress/types";

/** XP → colour class for the heatmap cell, based on average mastery. */
function cellColor(mastery: number): string {
  if (mastery <= 0.0001) return "bg-slate-100 dark:bg-slate-800";
  if (mastery < 0.25) return "bg-rose-100 dark:bg-rose-950/40";
  if (mastery < 0.5) return "bg-amber-100 dark:bg-amber-950/40";
  if (mastery < 0.75) return "bg-lime-100 dark:bg-lime-950/40";
  return "bg-emerald-200 dark:bg-emerald-900/60";
}

/** Aggregate fact progress by topic bucket. */
function aggregateByTopic(
  facts: Record<string, FactProgress>
): Record<HeatmapTopic, { count: number; mastery: number; accuracy: number }> {
  const out: Record<HeatmapTopic, { count: number; mastery: number; accuracy: number }> = {
    "add-small": { count: 0, mastery: 0, accuracy: 0 },
    "add-large": { count: 0, mastery: 0, accuracy: 0 },
    "sub-small": { count: 0, mastery: 0, accuracy: 0 },
    "sub-large": { count: 0, mastery: 0, accuracy: 0 },
    "mul-easy": { count: 0, mastery: 0, accuracy: 0 },
    "mul-hard": { count: 0, mastery: 0, accuracy: 0 },
    "div-easy": { count: 0, mastery: 0, accuracy: 0 },
    "div-hard": { count: 0, mastery: 0, accuracy: 0 },
  };
  const sums: Record<HeatmapTopic, { m: number; a: number; c: number; attempts: number }> = {
    "add-small": { m: 0, a: 0, c: 0, attempts: 0 },
    "add-large": { m: 0, a: 0, c: 0, attempts: 0 },
    "sub-small": { m: 0, a: 0, c: 0, attempts: 0 },
    "sub-large": { m: 0, a: 0, c: 0, attempts: 0 },
    "mul-easy": { m: 0, a: 0, c: 0, attempts: 0 },
    "mul-hard": { m: 0, a: 0, c: 0, attempts: 0 },
    "div-easy": { m: 0, a: 0, c: 0, attempts: 0 },
    "div-hard": { m: 0, a: 0, c: 0, attempts: 0 },
  };
  for (const [id, p] of Object.entries(facts)) {
    const bucket = heatmapTopicFor(id);
    if (!bucket) continue;
    sums[bucket].m += p.mastery;
    sums[bucket].c += p.correct;
    sums[bucket].attempts += p.attempts;
    out[bucket].count += 1;
  }
  for (const topic of HEATMAP_TOPICS) {
    const s = sums[topic];
    const c = out[topic].count;
    out[topic].mastery = c === 0 ? 0 : s.m / c;
    out[topic].accuracy = s.attempts === 0 ? 0 : s.c / s.attempts;
  }
  return out;
}

/**
 * Progress dashboard: streak, XP, weekly goal, topic heatmap,
 * due-today list, and backup controls.
 */
export function MePage(): ReactElement {
  const profile = useProfile();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [goalDraft, setGoalDraft] = useState<string>(String(profile.xp.weeklyGoal));

  const today = todayXp(profile);
  const week = weeklyXp(profile);
  const xpDays = useMemo(() => recentDailyXp(7, profile.xp.daily), [profile.xp.daily]);
  const maxDay = Math.max(1, ...xpDays.map((d) => d.xp));
  const agg = useMemo(() => aggregateByTopic(profile.facts), [profile.facts]);

  const factEntries = useMemo(
    () => Object.entries(profile.facts).map(([id, p]) => ({ id, ...p })),
    [profile.facts]
  );
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);
  const dueNow = useMemo(
    () => factEntries.filter((f) => f.due <= now).sort((a, b) => a.due - b.due),
    [factEntries, now]
  );
  const masteredCount = factEntries.filter((f) => f.mastery >= 0.75).length;
  const totalFacts = factEntries.length;

  function handleExport(): void {
    const blob = new Blob([exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `calul-profile-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick(): void {
    fileRef.current?.click();
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const err = importJson(text);
    setImportError(err);
    e.target.value = "";
  }

  function handleReset(): void {
    if (confirm("Reset all progress? This cannot be undone.")) {
      resetProfile();
      setImportError(null);
    }
  }

  function commitGoal(): void {
    const n = parseInt(goalDraft, 10);
    if (Number.isFinite(n) && n > 0) setWeeklyGoal(n);
    else setGoalDraft(String(profile.xp.weeklyGoal));
  }

  const weeklyPct = Math.min(100, Math.round((week / profile.xp.weeklyGoal) * 100));

  return (
    <>
      <SeoHead
        title="Your maths — progress dashboard"
        description="Track your addition, subtraction, times tables, and division mastery. Daily streak, weekly XP goal, topic heatmap, and JSON export — all stored locally in your browser."
        path="/me"
        keywords="maths progress, practice dashboard, streak, XP, mastery, review"
      />

      <div className="bg-slate-50 dark:bg-slate-950 min-h-[calc(100vh-3.5rem)]">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600 dark:text-violet-400 mb-1.5">
              Your maths
            </p>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              {profile.name ? `${profile.name}'s dashboard` : "Progress dashboard"}
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">
              Every fact you practise across addition, subtraction, times tables, and division
              feeds into one shared mastery map. No account needed — progress lives in your
              browser. Back it up with Export / Import.
            </p>
          </header>

          {/* Top stats */}
          <div className="grid gap-4 sm:grid-cols-4 mb-8">
            <StatCard label="Streak" value={`${profile.xp.streak}d`} sub={`Best ${profile.xp.bestStreak}d`} accent="amber" />
            <StatCard label="Total XP" value={profile.xp.xp.toLocaleString()} sub={`Today ${today}`} accent="violet" />
            <StatCard label="Facts tracked" value={String(totalFacts)} sub={`${masteredCount} mastered`} accent="emerald" />
            <StatCard label="Due now" value={String(dueNow.length)} sub={dueNow.length === 0 ? "All caught up" : "Review ready"} accent="rose" />
          </div>

          {/* Weekly XP goal */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Weekly goal
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {week.toLocaleString()} / {profile.xp.weeklyGoal.toLocaleString()} XP ·{" "}
                  {weeklyPct}%
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="goal" className="text-xs text-slate-500 dark:text-slate-400">
                  Set goal
                </label>
                <input
                  id="goal"
                  type="number"
                  min={7}
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  onBlur={commitGoal}
                  className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-violet-500 to-indigo-500"
                style={{ width: `${weeklyPct}%` }}
              />
            </div>
            <div className="mt-5 grid grid-cols-7 gap-2">
              {xpDays.map((d) => (
                <div key={d.date} className="flex flex-col items-center gap-1">
                  <div className="relative w-full h-20 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-end justify-center overflow-hidden">
                    <div
                      className="w-full bg-linear-to-t from-violet-500 to-indigo-500"
                      style={{ height: `${(d.xp / maxDay) * 100}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
                    {d.date.slice(5)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                    {d.xp}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Heatmap */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
            <div className="flex items-baseline justify-between gap-3 mb-3">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Topic mastery
              </h2>
              <Link
                to="/review"
                className="text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300"
              >
                Start daily review →
              </Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {HEATMAP_TOPICS.map((topic) => {
                const a = agg[topic];
                const pct = Math.round(a.mastery * 100);
                return (
                  <div
                    key={topic}
                    className={[
                      "rounded-xl p-3 border border-slate-200/60 dark:border-slate-700/50 transition-colors",
                      cellColor(a.mastery),
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-800 dark:text-slate-100">
                        {HEATMAP_LABELS[topic]}
                      </span>
                      <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {pct}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {a.count} facts seen · {(a.accuracy * 100).toFixed(0)}% accuracy
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Due now queue */}
          {dueNow.length > 0 ? (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900 mb-6">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
                Due now ({dueNow.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {dueNow.slice(0, 40).map((f) => (
                  <span
                    key={f.id}
                    className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] font-mono text-slate-700 dark:text-slate-300"
                    title={`${f.correct}/${f.attempts} correct`}
                  >
                    {f.id.replace(/^[^:]+:/, "")}
                  </span>
                ))}
                {dueNow.length > 40 ? (
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 self-center">
                    +{dueNow.length - 40} more
                  </span>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* Settings + backup */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50 mb-3">
              Profile
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 mb-4">
              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Display name
                </label>
                <input
                  id="name"
                  type="text"
                  value={profile.name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700 transition-colors"
              >
                Export JSON
              </button>
              <button
                type="button"
                onClick={handleImportClick}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                Import JSON
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/40 transition-colors"
              >
                Reset all
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleFile}
              />
            </div>
            {importError ? (
              <p className="mt-3 text-xs text-rose-500 dark:text-rose-400">
                Import failed: {importError}
              </p>
            ) : null}
          </section>
        </div>
      </div>
    </>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  accent: "violet" | "amber" | "emerald" | "rose";
}

function StatCard({ label, value, sub, accent }: StatCardProps): ReactElement {
  const colors: Record<StatCardProps["accent"], string> = {
    violet: "text-violet-600 dark:text-violet-400",
    amber: "text-amber-500 dark:text-amber-400",
    emerald: "text-emerald-600 dark:text-emerald-400",
    rose: "text-rose-500 dark:text-rose-400",
  };
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700/50 dark:bg-slate-900">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
        {label}
      </p>
      <p className={`mt-1 text-3xl font-bold tabular-nums leading-none ${colors[accent]}`}>
        {value}
      </p>
      {sub ? (
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{sub}</p>
      ) : null}
    </div>
  );
}
