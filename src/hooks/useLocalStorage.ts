import { useState, useCallback } from "react";

/**
 * A drop-in replacement for `useState` that persists the value in
 * `localStorage` under `key`.
 *
 * Reads the stored JSON on first mount (falls back to `initialValue` if
 * nothing is stored or parsing fails). Writes back on every change.
 *
 * @param key - The `localStorage` key to read/write.
 * @param initialValue - Used when no stored value exists yet.
 * @param validate - Optional guard applied to the parsed value. Return
 *   `initialValue` (or any safe default) when the stored data is corrupted.
 * @returns The same `[value, setValue]` tuple as `useState`.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validate?: (parsed: unknown) => T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return initialValue;
      const parsed: unknown = JSON.parse(item);
      return validate ? validate(parsed) : (parsed as T);
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const next =
          typeof value === "function"
            ? (value as (prev: T) => T)(prev)
            : value;
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Storage quota exceeded or private-browsing restrictions — ignore.
        }
        return next;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
