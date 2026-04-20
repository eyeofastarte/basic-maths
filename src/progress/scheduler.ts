/**
 * @file scheduler.ts
 * @description Lightweight SM-2 style scheduler used by the shared progress
 * store. Kept small on purpose — the full SM-2 is overkill for arithmetic
 * drills, but the shape (ease factor, interval, reps) maps cleanly onto
 * "facts you mostly know" vs "facts you keep fluffing".
 *
 * Reference: https://en.wikipedia.org/wiki/SuperMemo#Description_of_SM-2
 */

import type { FactProgress, Grade } from "./types";

/** Minimum ease factor — SM-2 convention. */
const MIN_EASE = 1.3;
/** Initial ease factor for new facts. */
export const INITIAL_EASE = 2.5;

/** One day in milliseconds. */
export const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Maps a correct/ms pair into an SM-2 grade 0..5.
 *
 * - Wrong answers always return 2 (a "hard" fail).
 * - Correct answers split on response time:
 *   under 2s → 5 (fluent), under 4s → 4 (solid), otherwise 3 (slow but right).
 *
 * @param correct - Whether the answer was correct first-try.
 * @param ms      - Elapsed time in ms.
 * @returns Grade on the SM-2 scale.
 */
export function gradeFromResult(correct: boolean, ms: number): Grade {
  if (!correct) return 2;
  if (ms < 2000) return 5;
  if (ms < 4000) return 4;
  return 3;
}

/** Initial progress record for a freshly-seen fact. */
export function initialProgress(now: number): FactProgress {
  return {
    attempts: 0,
    correct: 0,
    lastSeen: now,
    interval: 0,
    ease: INITIAL_EASE,
    reps: 0,
    due: now,
    mastery: 0,
  };
}

/**
 * Applies a grade to an existing progress record and returns the updated
 * copy. Pure — does not mutate the input.
 *
 * Grade semantics (SM-2):
 *   < 3 → reset reps, short interval
 *   ≥ 3 → advance reps/interval with ease factor
 *
 * @param prev  - Existing record (may be freshly initialised).
 * @param grade - Grade 0..5.
 * @param now   - Current timestamp (ms).
 */
export function applyGrade(
  prev: FactProgress,
  grade: Grade,
  now: number
): FactProgress {
  const attempts = prev.attempts + 1;
  const correct = prev.correct + (grade >= 3 ? 1 : 0);

  let { interval, ease, reps } = prev;

  if (grade < 3) {
    reps = 0;
    interval = 1;
  } else {
    reps += 1;
    if (reps === 1) interval = 1;
    else if (reps === 2) interval = 3;
    else interval = Math.round(interval * ease);
  }

  ease = Math.max(
    MIN_EASE,
    ease + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02))
  );

  const due = now + interval * DAY_MS;

  const accuracy = attempts === 0 ? 0 : correct / attempts;
  const intervalFactor = Math.min(1, interval / 21);
  const mastery = Math.max(
    0,
    Math.min(1, 0.4 * accuracy + 0.6 * intervalFactor)
  );

  return {
    attempts,
    correct,
    bestMs: prev.bestMs,
    lastSeen: now,
    interval,
    ease,
    reps,
    due,
    mastery,
  };
}

/**
 * Priority score for queue ordering. Higher = more urgent to review.
 *
 * Weaker facts (low mastery) beat stronger ones; overdue facts beat
 * those just barely due. Ties broken by accuracy (lower first).
 */
export function priority(p: FactProgress, now: number): number {
  const overdueDays = Math.max(0, (now - p.due) / DAY_MS);
  const inverseMastery = 1 - p.mastery;
  const accuracy = p.attempts === 0 ? 0 : p.correct / p.attempts;
  return inverseMastery * 2 + overdueDays * 0.5 + (1 - accuracy);
}
