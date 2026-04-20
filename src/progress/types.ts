/**
 * @file types.ts
 * @description Shared progress-system types used across drills and the
 * spaced-repetition review engine.
 *
 * A "fact" is a single atomic piece of knowledge the learner practises
 * (e.g. `add:7+3`, `mul:7×8`, `sub:15-8`, `div:56÷7`). Every drill tags
 * its questions with a fact id and reports the outcome to the shared
 * progress store. The review engine then schedules the next questions
 * across domains from whichever facts are due.
 */

/** Practice domains. */
export type Domain = "add" | "sub" | "mul" | "div";

/**
 * Stable identifier for a single arithmetic fact.
 *
 * Format: `<domain>:<a><op><b>` with canonical operand order.
 * Examples: `add:7+3`, `mul:7×8`, `sub:15-8`, `div:56÷7`.
 */
export type FactId = string;

/**
 * Per-fact mastery record.
 *
 * `interval` and `ease` implement a lightweight SM-2 scheduler:
 * interval is in days, ease floats around 2.5, reps counts successful
 * consecutive reviews. `due` is an absolute timestamp (ms).
 */
export interface FactProgress {
  /** Total number of times this fact has been attempted. */
  attempts: number;
  /** Number of correct attempts. */
  correct: number;
  /** Fastest correct time in milliseconds, if any. */
  bestMs?: number;
  /** Last attempt timestamp (ms since epoch). */
  lastSeen: number;
  /** Current SM-2 interval in days. */
  interval: number;
  /** SM-2 ease factor. */
  ease: number;
  /** Number of consecutive successful reps at the current stage. */
  reps: number;
  /** Absolute timestamp (ms) when this fact is next due. */
  due: number;
  /** Rough mastery score 0..1 (derived from correct/attempts + interval). */
  mastery: number;
}

/**
 * Aggregated XP and streak state. XP is purely motivational; the
 * mastery/due fields are the source of truth for the review engine.
 */
export interface XpState {
  /** Total lifetime XP. */
  xp: number;
  /** Daily XP bucket, keyed by `YYYY-MM-DD` (local date). */
  daily: Record<string, number>;
  /** Weekly goal in XP (daily target × 7). */
  weeklyGoal: number;
  /** Current daily streak. */
  streak: number;
  /** Longest daily streak ever. */
  bestStreak: number;
  /** Last active local date (`YYYY-MM-DD`). */
  lastActive: string;
}

/**
 * Persisted profile state. Lives under a single localStorage key
 * (`calul-profile-v1`) so it can be exported/imported in one JSON blob.
 */
export interface Profile {
  /** Schema version; bumped when shape changes. */
  version: 1;
  /** Arbitrary display name shown on the dashboard. */
  name: string;
  /** Mastery record per fact. */
  facts: Record<FactId, FactProgress>;
  /** XP / streak. */
  xp: XpState;
  /** Timestamp (ms) the profile was created. */
  createdAt: number;
}

/** Grade returned from a review attempt, matching the SM-2 convention. */
export type Grade = 0 | 1 | 2 | 3 | 4 | 5;

/** Result of a single attempt, reported by drills to the store. */
export interface AttemptResult {
  factId: FactId;
  domain: Domain;
  /** Whether the answer was correct on the first try. */
  correct: boolean;
  /** Elapsed milliseconds from question shown to submission. */
  ms: number;
  /** Optional explicit grade override (advanced usage). */
  grade?: Grade;
}
