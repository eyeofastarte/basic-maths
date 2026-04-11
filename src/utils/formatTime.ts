/**
 * Formats a millisecond duration as a readable string.
 *
 * Under 10 s: one decimal place (`"3.4s"`). 10 s or over: whole seconds (`"12s"`).
 *
 * @param ms - Duration in milliseconds.
 * @returns Formatted string with trailing `"s"`.
 */
export function formatTime(ms: number): string {
  const s = ms / 1000;
  return s < 10 ? `${s.toFixed(1)}s` : `${Math.round(s)}s`;
}
