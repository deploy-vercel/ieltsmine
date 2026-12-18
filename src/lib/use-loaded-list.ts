"use client";

import { useCallback, useEffect, useState } from "react";

interface State<T> {
  /** Which load attempt this data belongs to. */
  attempt: number | null;
  items: T[];
  error: string | null;
}

/**
 * Loads a list once (and again on `reload`). `fetcher` must be a stable function (declare it at module level).
 * Loading is derived, so no state is set synchronously inside the effect.
 */
export function useLoadedList<T>(fetcher: () => Promise<T[]>, fallbackError: string) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State<T>>({ attempt: null, items: [], error: null });

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((items) => {
        if (!cancelled) setState({ attempt, items, error: null });
      })
      .catch((err: unknown) => {
        if (!cancelled) setState({ attempt, items: [], error: err instanceof Error ? err.message : fallbackError });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, fetcher, fallbackError]);

  const update = useCallback((change: (items: T[]) => T[]) => {
    setState((prev) => ({ ...prev, items: change(prev.items) }));
  }, []);
  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { items: state.items, loading: state.attempt !== attempt, error: state.error, update, reload };
}
