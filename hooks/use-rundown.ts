"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  applyRundownBatchAction,
  createRundownItemAction,
  deleteRundownItemAction,
  getRundownBundleAction,
  updateRundownItemAction,
} from "@/actions/rundown.actions";
import { queryKeys } from "@/lib/query-keys";
import type {
  RundownBatchMode,
  RundownBundle,
  RundownInput,
} from "@/types/rundown";

export function useRundown() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.rundown,
    queryFn: () => getRundownBundleAction(),
  });

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

  const updateCache = useCallback(
    (updater: (prev: RundownBundle) => RundownBundle) => {
      queryClient.setQueryData<RundownBundle>(queryKeys.rundown, (prev) =>
        prev ? updater(prev) : prev
      );
    },
    [queryClient]
  );

  const markDashboardStale = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard,
      refetchType: "none",
    });
  }, [queryClient]);

  const runMutation = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setError(null);
    setBusyCount((c) => c + 1);
    try {
      return await fn();
    } finally {
      setBusyCount((c) => Math.max(0, c - 1));
    }
  }, []);

  const addItem = useCallback(
    async (input: RundownInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createRundownItemAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, items: [...prev.items, res.data] }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const updateItem = useCallback(
    async (id: number, input: RundownInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateRundownItemAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          items: prev.items.map((i) => (i.id === id ? res.data : i)),
        }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const deleteItem = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteRundownItemAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          items: prev.items.filter((i) => i.id !== id),
        }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const applyBatch = useCallback(
    async (mode: RundownBatchMode, items: RundownInput[]): Promise<boolean> =>
      runMutation(async () => {
        const res = await applyRundownBatchAction(mode, items);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, items: res.data }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isPending,
    error,
    clearError,
    addItem,
    updateItem,
    deleteItem,
    applyBatch,
  };
}
