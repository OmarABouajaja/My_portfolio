import { useState, useCallback } from "react";

export type SortMode = "perso" | "date" | "name";
export type SortDirection = "asc" | "desc";

export interface SortState {
  mode: SortMode;
  direction: SortDirection;
}

export const DEFAULT_SORT_DIRECTIONS: Record<SortMode, SortDirection> = {
  perso: "asc",
  date: "desc",
  name: "asc",
};

export interface SortAccessors<T> {
  getOrder?: (item: T) => number | null | undefined;
  getDate?: (item: T) => string | number | Date | null | undefined;
  getName?: (item: T) => string | null | undefined;
  locale?: string;
}

function toTimestamp(val: string | number | Date | null | undefined): number | null {
  if (val === null || val === undefined || val === "") return null;
  if (typeof val === "number") {
    return Number.isFinite(val) ? val : null;
  }
  if (val instanceof Date) {
    const t = val.getTime();
    return Number.isFinite(t) ? t : null;
  }
  const t = Date.parse(val);
  return Number.isFinite(t) ? t : null;
}

export function sortItems<T>(
  items: T[],
  state: SortState,
  accessors: SortAccessors<T>
): T[] {
  const { mode, direction } = state;
  const factor = direction === "asc" ? 1 : -1;
  const copy = [...items];

  copy.sort((a, b) => {
    if (mode === "perso") {
      const oa = accessors.getOrder?.(a) ?? Number.MAX_SAFE_INTEGER;
      const ob = accessors.getOrder?.(b) ?? Number.MAX_SAFE_INTEGER;
      if (oa !== ob) return (oa - ob) * factor;
      return 0;
    }

    if (mode === "date") {
      const da = toTimestamp(accessors.getDate?.(a));
      const db = toTimestamp(accessors.getDate?.(b));
      // Keep missing dates at the end regardless of direction
      if (da === null && db === null) return 0;
      if (da === null) return 1;
      if (db === null) return -1;
      if (da !== db) return (da - db) * factor;
      return 0;
    }

    // mode === "name"
    const na = (accessors.getName?.(a) ?? "").toString().trim();
    const nb = (accessors.getName?.(b) ?? "").toString().trim();
    if (!na && !nb) return 0;
    if (!na) return 1;
    if (!nb) return -1;
    return na.localeCompare(nb, accessors.locale, { sensitivity: "base", numeric: true }) * factor;
  });

  return copy;
}

export function useSectionSort(
  sectionKey: string,
  defaultMode: SortMode = "perso",
  defaultDirection?: SortDirection
): [SortState, (mode: SortMode) => void] {
  const storageKey = `portfolio_sort_${sectionKey}`;

  const [state, setState] = useState<SortState>(() => {
    const fallback: SortState = {
      mode: defaultMode,
      direction: defaultDirection ?? DEFAULT_SORT_DIRECTIONS[defaultMode],
    };
    if (typeof window === "undefined") return fallback;
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw) as Partial<SortState>;
      const validMode =
        parsed.mode === "perso" || parsed.mode === "date" || parsed.mode === "name"
          ? parsed.mode
          : fallback.mode;
      const validDir =
        parsed.direction === "asc" || parsed.direction === "desc"
          ? parsed.direction
          : DEFAULT_SORT_DIRECTIONS[validMode];
      return { mode: validMode, direction: validDir };
    } catch {
      return fallback;
    }
  });

  const selectMode = useCallback(
    (mode: SortMode) => {
      setState((prev) => {
        const next: SortState =
          prev.mode === mode
            ? { mode, direction: prev.direction === "asc" ? "desc" : "asc" }
            : { mode, direction: DEFAULT_SORT_DIRECTIONS[mode] };
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    },
    [storageKey]
  );

  return [state, selectMode];
}
