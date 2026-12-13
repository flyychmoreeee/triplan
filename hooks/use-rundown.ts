"use client";

import { useCallback, useState } from "react";
import {
  createRundownItemAction,
  deleteRundownItemAction,
  updateRundownItemAction,
} from "@/actions/rundown.actions";
import type {
  RundownBundle,
  RundownEntry,
  RundownInput,
} from "@/types/rundown";

export function useRundown(initialData: RundownBundle) {
  const [items, setItems] = useState<RundownEntry[]>(initialData.items);
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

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
        setItems((prev) => [...prev, res.data]);
        return true;
      }),
    [runMutation]
  );

  const updateItem = useCallback(
    async (id: number, input: RundownInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateRundownItemAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setItems((prev) => prev.map((i) => (i.id === id ? res.data : i)));
        return true;
      }),
    [runMutation]
  );

  const deleteItem = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteRundownItemAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setItems((prev) => prev.filter((i) => i.id !== id));
        return true;
      }),
    [runMutation]
  );

  return {
    trip: initialData.trip,
    items,
    members: initialData.members,
    games: initialData.games,
    isPending,
    error,
    clearError,
    addItem,
    updateItem,
    deleteItem,
  };
}
