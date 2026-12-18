"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchVocabulary } from "@/lib/api-client";
import type { VocabularyEntry } from "@/types/vocabulary";

const PAGE_SIZE = 24;

interface State {
  /** Which filter combination this data belongs to. */
  key: string;
  items: VocabularyEntry[];
  total: number;
  page: number;
  hasMore: boolean;
  error: string | null;
}

const INITIAL: State = { key: "", items: [], total: 0, page: 0, hasMore: false, error: null };

/** Loads vocabulary from the API with search, letter filter and "load more" pagination. */
export function useVocabulary(query: string, letter: string | null) {
  const [retryKey, setRetryKey] = useState(0);
  const [state, setState] = useState<State>(INITIAL);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  const key = `${query}|${letter ?? ""}|${retryKey}`;
  // Loading is derived: the data on screen belongs to an older filter combination.
  const loading = state.key !== key;

  useEffect(() => {
    const ctrl = new AbortController();
    fetchVocabulary({ q: query, letter: letter ?? undefined, page: 1, pageSize: PAGE_SIZE }, ctrl.signal)
      .then((data) => {
        setState({ key, items: data.items, total: data.total, page: data.page, hasMore: data.hasMore, error: null });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({
          key,
          items: [],
          total: 0,
          page: 0,
          hasMore: false,
          error: err instanceof Error ? err.message : "Could not load vocabulary.",
        });
      });
    return () => ctrl.abort();
  }, [key, query, letter]);

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const data = await fetchVocabulary({
        q: query,
        letter: letter ?? undefined,
        page: state.page + 1,
        pageSize: PAGE_SIZE,
      });
      setState((prev) =>
        prev.key !== key
          ? prev
          : { ...prev, items: [...prev.items, ...data.items], total: data.total, page: data.page, hasMore: data.hasMore },
      );
    } catch (err) {
      setMoreError(err instanceof Error ? err.message : "Could not load more words.");
    } finally {
      setLoadingMore(false);
    }
  }, [query, letter, state.page, key]);

  const retry = useCallback(() => setRetryKey((k) => k + 1), []);

  return {
    items: loading ? [] : state.items,
    total: state.total,
    hasMore: !loading && state.hasMore,
    loading,
    loadingMore,
    error: loading ? null : (state.error ?? moreError),
    loadMore,
    retry,
  };
}
