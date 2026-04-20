/**
 * @file useProfile.ts
 * @description React hook wrapping {@link profileStore} via
 * `useSyncExternalStore`.
 */

import { useSyncExternalStore } from "react";
import type { Profile } from "./types";
import { getSnapshot, subscribe } from "./profileStore";

/** Returns the current profile, re-rendering when it changes. */
export function useProfile(): Profile {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
