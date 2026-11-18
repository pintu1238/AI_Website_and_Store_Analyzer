"use client";

import { useCallback, useEffect, useState } from "react";

import type { ItemViewMode } from "@/components/audit/ChecklistPanel";

const STORAGE_KEY = "signalcart-item-view-mode";

function readMode(storageKey: string, fallback: ItemViewMode): ItemViewMode {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === "cards" || raw === "list") return raw;
  } catch {
    /* ignore quota / private mode */
  }
  return fallback;
}

function writeMode(storageKey: string, mode: ItemViewMode) {
  try {
    window.localStorage.setItem(storageKey, mode);
  } catch {
    /* ignore */
  }
}

/** List vs cards toggle — survives full page refresh. Pass a storageKey to keep two toggles independent. */
export function usePersistedItemViewMode(
  fallback: ItemViewMode = "list",
  storageKey: string = STORAGE_KEY,
): [ItemViewMode, (mode: ItemViewMode) => void] {
  const [mode, setMode] = useState<ItemViewMode>(fallback);

  useEffect(() => {
    setMode(readMode(storageKey, fallback));
  }, [fallback, storageKey]);

  const setPersisted = useCallback((next: ItemViewMode) => {
    setMode(next);
    writeMode(storageKey, next);
  }, [storageKey]);

  return [mode, setPersisted];
}