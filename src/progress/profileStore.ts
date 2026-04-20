/**
 * @file profileStore.ts
 * @description Single localStorage-backed profile layer used by every
 * practice tool and the `/review` engine.
 *
 * The store exposes a tiny pub/sub API (`subscribe` / `getSnapshot`) so
 * React components can sync via `useSyncExternalStore`, plus imperative
 * helpers for recording attempts, awarding XP, and import/export.
 *
 * Design notes:
 *   - One key on disk: `calul-profile-v1`. Everything else is derived.
 *   - Safe to read on first mount: the profile is lazily created on demand.
 *   - Writes are debounced at the call-site (each `recordAttempt` writes
 *     once); we do not batch here because updates are infrequent.
 */

import type {
  AttemptResult,
  Domain,
  FactId,
  FactProgress,
  Profile,
  XpState,
} from "./types";
import {
  INITIAL_EASE,
  applyGrade,
  gradeFromResult,
  initialProgress,
} from "./scheduler";

/** localStorage key. */
const STORAGE_KEY = "calul-profile-v1";

/** Default daily XP goal (weekly = 7×). */
const DEFAULT_DAILY_GOAL = 50;

/** XP awarded per correct answer (faster answers earn more). */
function xpForAttempt(correct: boolean, ms: number): number {
  if (!correct) return 1;
  if (ms < 2000) return 10;
  if (ms < 4000) return 7;
  if (ms < 8000) return 5;
  return 3;
}

/** `YYYY-MM-DD` in local time. */
function localDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Whole days between two `YYYY-MM-DD` keys (a < b → positive). */
function daysBetween(a: string, b: string): number {
  if (a === b) return 0;
  const [ay, am, ad] = a.split("-").map((n) => parseInt(n, 10));
  const [by, bm, bd] = b.split("-").map((n) => parseInt(n, 10));
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((db - da) / (24 * 60 * 60 * 1000));
}

/** Build an empty profile. */
function freshProfile(): Profile {
  const today = localDateKey();
  const xp: XpState = {
    xp: 0,
    daily: {},
    weeklyGoal: DEFAULT_DAILY_GOAL * 7,
    streak: 0,
    bestStreak: 0,
    lastActive: today,
  };
  return {
    version: 1,
    name: "",
    facts: {},
    xp,
    createdAt: Date.now(),
  };
}

/** Validate+migrate an unknown parsed object into a Profile. */
function sanitise(raw: unknown): Profile {
  if (!raw || typeof raw !== "object") return freshProfile();
  const r = raw as Partial<Profile>;
  const fresh = freshProfile();
  const facts: Record<FactId, FactProgress> = {};
  if (r.facts && typeof r.facts === "object") {
    for (const [k, v] of Object.entries(r.facts)) {
      if (!v || typeof v !== "object") continue;
      const p = v as Partial<FactProgress>;
      facts[k] = {
        attempts: Math.max(0, Number(p.attempts) || 0),
        correct: Math.max(0, Number(p.correct) || 0),
        bestMs:
          typeof p.bestMs === "number" && Number.isFinite(p.bestMs)
            ? p.bestMs
            : undefined,
        lastSeen: Number(p.lastSeen) || Date.now(),
        interval: Number(p.interval) || 0,
        ease: Number(p.ease) || INITIAL_EASE,
        reps: Math.max(0, Number(p.reps) || 0),
        due: Number(p.due) || Date.now(),
        mastery: Math.max(0, Math.min(1, Number(p.mastery) || 0)),
      };
    }
  }
  const xp: XpState = {
    xp: Math.max(0, Number(r.xp?.xp) || 0),
    daily:
      r.xp?.daily && typeof r.xp.daily === "object"
        ? (r.xp.daily as Record<string, number>)
        : {},
    weeklyGoal: Math.max(1, Number(r.xp?.weeklyGoal) || fresh.xp.weeklyGoal),
    streak: Math.max(0, Number(r.xp?.streak) || 0),
    bestStreak: Math.max(0, Number(r.xp?.bestStreak) || 0),
    lastActive:
      typeof r.xp?.lastActive === "string" ? r.xp.lastActive : fresh.xp.lastActive,
  };
  return {
    version: 1,
    name: typeof r.name === "string" ? r.name : "",
    facts,
    xp,
    createdAt: Number(r.createdAt) || Date.now(),
  };
}

/** Read the profile from localStorage; tolerates corrupted data. */
function read(): Profile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return freshProfile();
    return sanitise(JSON.parse(raw));
  } catch {
    return freshProfile();
  }
}

/** Persist to localStorage. */
function write(p: Profile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // quota exceeded or private mode — silently ignore
  }
}

// ---------------------------------------------------------------------------
// Pub/sub state
// ---------------------------------------------------------------------------

let current: Profile = typeof localStorage === "undefined" ? freshProfile() : read();
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((fn) => fn());
}

function update(fn: (p: Profile) => Profile): void {
  current = fn(current);
  write(current);
  notify();
}

// ---------------------------------------------------------------------------
// Fact id helpers
// ---------------------------------------------------------------------------

/** Build a canonical fact id. Addition/multiplication are commutative so
 * we sort the operands for a stable key. */
export function factId(domain: Domain, a: number, b: number): FactId {
  switch (domain) {
    case "add": {
      const [x, y] = a >= b ? [a, b] : [b, a];
      return `add:${x}+${y}`;
    }
    case "mul": {
      const [x, y] = a >= b ? [a, b] : [b, a];
      return `mul:${x}×${y}`;
    }
    case "sub":
      return `sub:${a}-${b}`;
    case "div":
      return `div:${a}÷${b}`;
  }
}

/** Parse a fact id back into `{domain, a, b}`, or `null`. */
export function parseFactId(
  id: FactId
): { domain: Domain; a: number; b: number } | null {
  const colon = id.indexOf(":");
  if (colon < 0) return null;
  const domain = id.slice(0, colon) as Domain;
  const rest = id.slice(colon + 1);
  const match = rest.match(/^(-?\d+)([+\-×÷])(-?\d+)$/);
  if (!match) return null;
  const a = parseInt(match[1], 10);
  const b = parseInt(match[3], 10);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return { domain, a, b };
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Subscribe to profile changes. Returns an unsubscribe function. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Current profile snapshot (referentially stable between updates). */
export function getSnapshot(): Profile {
  return current;
}

/** Replace the profile (used by import). Round-trips through sanitise. */
export function replaceProfile(next: unknown): void {
  update(() => sanitise(next));
}

/** Reset to a brand-new profile. */
export function resetProfile(): void {
  update(() => freshProfile());
}

/** Update display name. */
export function setName(name: string): void {
  update((p) => ({ ...p, name }));
}

/** Update weekly XP goal (multiple of 7 recommended). */
export function setWeeklyGoal(weeklyGoal: number): void {
  update((p) => ({
    ...p,
    xp: { ...p.xp, weeklyGoal: Math.max(7, Math.round(weeklyGoal)) },
  }));
}

/**
 * Records a single attempt at a fact, updating both the fact's schedule
 * and the user's XP/streak.
 */
export function recordAttempt(r: AttemptResult): void {
  const now = Date.now();
  update((p) => {
    const prev = p.facts[r.factId] ?? initialProgress(now);
    const grade = r.grade ?? gradeFromResult(r.correct, r.ms);
    const next = applyGrade(prev, grade, now);
    if (r.correct && (next.bestMs === undefined || r.ms < next.bestMs)) {
      next.bestMs = r.ms;
    }
    const xpDelta = xpForAttempt(r.correct, r.ms);
    const today = localDateKey();
    const lastActive = p.xp.lastActive;
    const gap = daysBetween(lastActive, today);
    let streak = p.xp.streak;
    if (gap === 0) {
      // same day — keep streak
    } else if (gap === 1) {
      streak = streak + 1;
    } else {
      streak = 1;
    }
    const bestStreak = Math.max(p.xp.bestStreak, streak);
    const daily = { ...p.xp.daily, [today]: (p.xp.daily[today] ?? 0) + xpDelta };
    return {
      ...p,
      facts: { ...p.facts, [r.factId]: next },
      xp: {
        ...p.xp,
        xp: p.xp.xp + xpDelta,
        daily,
        streak,
        bestStreak,
        lastActive: today,
      },
    };
  });
}

/** Returns the last N days of XP totals (ordered oldest → newest). */
export function recentDailyXp(
  days: number = 7,
  daily: Record<string, number> = current.xp.daily
): { date: string; xp: number }[] {
  const out: { date: string; xp: number }[] = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = localDateKey(d);
    out.push({ date: key, xp: daily[key] ?? 0 });
  }
  return out;
}

/** Today's XP, ignoring future days. */
export function todayXp(p: Profile = current): number {
  return p.xp.daily[localDateKey()] ?? 0;
}

/** Weekly XP (last 7 days rolling). */
export function weeklyXp(p: Profile = current): number {
  return recentDailyXp(7, p.xp.daily).reduce((s, d) => s + d.xp, 0);
}

/** Serialise the profile as a JSON string. */
export function exportJson(): string {
  return JSON.stringify(current, null, 2);
}

/** Parse+replace. Returns `null` on success, error message on failure. */
export function importJson(src: string): string | null {
  try {
    replaceProfile(JSON.parse(src));
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : "Invalid JSON";
  }
}

export { localDateKey };
