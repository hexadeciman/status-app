import { useState } from "react";

export type ViewMode = "cards" | "compact";
const STORAGE_KEY = "status:view-mode";

export function useViewMode(initialMode?: ViewMode) {
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (initialMode) return initialMode;
    try {
      return localStorage.getItem(STORAGE_KEY) === "compact" ? "compact" : "cards";
    } catch {
      return "cards";
    }
  });

  function selectViewMode(mode: ViewMode) {
    setViewMode(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // The switch remains usable when browser storage is unavailable.
    }
  }

  return [viewMode, selectViewMode] as const;
}
