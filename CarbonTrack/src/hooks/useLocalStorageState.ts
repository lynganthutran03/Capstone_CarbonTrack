"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { readStorage, subscribeStorage, writeStorage } from "@/utils/storage";

export function useLocalStorageState<T>(key: string, initial: T) {
  const [fallback] = useState(initial);
  const raw = useSyncExternalStore(
    subscribeStorage,
    () => readStorage(key),
    () => null
  );

  const value = useMemo<T>(() => {
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [raw, fallback]);

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const v = typeof next === "function" ? (next as (p: T) => T)(value) : next;
      writeStorage(key, JSON.stringify(v));
    },
    [key, value]
  );

  return [value, set] as const;
}
