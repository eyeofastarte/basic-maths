/**
 * @file topics.ts
 * @description Thin bucket of fact ids for the mastery heatmap.
 *
 * Groups a fact into one of several curriculum-flavoured topic cells so
 * the `/me` dashboard can show "times tables vs. addition vs. division"
 * at a glance without invoking the full topic guide content tree.
 */

import type { Domain, FactId } from "./types";
import { parseFactId } from "./profileStore";

/** Topic buckets shown on the heatmap. */
export type HeatmapTopic =
  | "add-small" // ≤10 operands
  | "add-large" // >10
  | "sub-small"
  | "sub-large"
  | "mul-easy" // table ≤ 5
  | "mul-hard" // table ≥ 6
  | "div-easy"
  | "div-hard";

export const HEATMAP_TOPICS: readonly HeatmapTopic[] = [
  "add-small",
  "add-large",
  "sub-small",
  "sub-large",
  "mul-easy",
  "mul-hard",
  "div-easy",
  "div-hard",
];

export const HEATMAP_LABELS: Record<HeatmapTopic, string> = {
  "add-small": "Addition ≤ 10",
  "add-large": "Addition > 10",
  "sub-small": "Subtraction ≤ 10",
  "sub-large": "Subtraction > 10",
  "mul-easy": "Times tables 2–5",
  "mul-hard": "Times tables 6–12",
  "div-easy": "Division 2–5",
  "div-hard": "Division 6–12",
};

/** Classify a fact id into a heatmap bucket. Returns `null` if unknown. */
export function heatmapTopicFor(id: FactId): HeatmapTopic | null {
  const parsed = parseFactId(id);
  if (!parsed) return null;
  const { domain, a, b } = parsed;
  return topicFor(domain, a, b);
}

export function topicFor(
  domain: Domain,
  a: number,
  b: number
): HeatmapTopic | null {
  const max = Math.max(Math.abs(a), Math.abs(b));
  switch (domain) {
    case "add":
      return max <= 10 ? "add-small" : "add-large";
    case "sub":
      return max <= 10 ? "sub-small" : "sub-large";
    case "mul":
      return max <= 5 ? "mul-easy" : "mul-hard";
    case "div": {
      const divisor = Math.abs(b);
      return divisor <= 5 ? "div-easy" : "div-hard";
    }
  }
}
