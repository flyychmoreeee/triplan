"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createConsumableAction,
  createEquipmentAction,
  deleteConsumableAction,
  deleteEquipmentAction,
  getConsumableBundleAction,
  setConsumablePurchasedAction,
  setEquipmentPreparedAction,
  updateConsumableAction,
  updateEquipmentAction,
} from "@/actions/consumable.actions";
import { queryKeys } from "@/lib/query-keys";
import type { ConsumableBundle, ConsumableInput } from "@/types/consumable";

export function useConsumable() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.consumable,
    queryFn: () => getConsumableBundleAction(),
  });

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

  const updateCache = useCallback(
    (updater: (prev: ConsumableBundle) => ConsumableBundle) => {
      queryClient.setQueryData<ConsumableBundle>(queryKeys.consumable, (prev) =>
        prev ? updater(prev) : prev
      );
    },
    [queryClient]
  );

  const markFinanceAndDashboardStale = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.finance,
      refetchType: "none",
    });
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

  // ---- Consumables ----
  const addConsumable = useCallback(
    async (input: ConsumableInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createConsumableAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, items: [res.data, ...prev.items] }));
        markFinanceAndDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markFinanceAndDashboardStale]
  );

  const updateConsumable = useCallback(
    async (id: number, input: ConsumableInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateConsumableAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          items: prev.items.map((i) => (i.id === id ? res.data : i)),
        }));
        markFinanceAndDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markFinanceAndDashboardStale]
  );

  const toggleConsumablePurchased = useCallback(
    async (id: number): Promise<boolean> => {
      const target = query.data?.items.find((i) => i.id === id);
      if (!target) return false;

      const nextPurchased = !target.purchased;

      updateCache((prev) => ({
        ...prev,
        items: prev.items.map((i) =>
          i.id === id ? { ...i, purchased: nextPurchased } : i
        ),
      }));

      const res = await setConsumablePurchasedAction(id, nextPurchased);
      if (!res.ok) {
        updateCache((prev) => ({
          ...prev,
          items: prev.items.map((i) =>
            i.id === id ? { ...i, purchased: !nextPurchased } : i
          ),
        }));
        setError(res.error);
        return false;
      }

      void queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard,
        refetchType: "none",
      });
      return true;
    },
    [query.data?.items, updateCache, queryClient]
  );

  const deleteConsumable = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteConsumableAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          items: prev.items.filter((i) => i.id !== id),
        }));
        markFinanceAndDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markFinanceAndDashboardStale]
  );

  // ---- Equipments ----
  const addEquipment = useCallback(
    async (name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await createEquipmentAction(name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          equipments: [res.data, ...prev.equipments],
        }));
        return true;
      }),
    [runMutation, updateCache]
  );

  const updateEquipment = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateEquipmentAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          equipments: prev.equipments.map((eq) =>
            eq.id === id ? res.data : eq
          ),
        }));
        return true;
      }),
    [runMutation, updateCache]
  );

  const toggleEquipmentPrepared = useCallback(
    async (id: number): Promise<boolean> => {
      const target = query.data?.equipments.find((eq) => eq.id === id);
      if (!target) return false;

      const nextPrepared = !target.prepared;

      updateCache((prev) => ({
        ...prev,
        equipments: prev.equipments.map((eq) =>
          eq.id === id ? { ...eq, prepared: nextPrepared } : eq
        ),
      }));

      const res = await setEquipmentPreparedAction(id, nextPrepared);
      if (!res.ok) {
        updateCache((prev) => ({
          ...prev,
          equipments: prev.equipments.map((eq) =>
            eq.id === id ? { ...eq, prepared: !nextPrepared } : eq
          ),
        }));
        setError(res.error);
        return false;
      }

      return true;
    },
    [query.data?.equipments, updateCache]
  );

  const deleteEquipment = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteEquipmentAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          equipments: prev.equipments.filter((eq) => eq.id !== id),
        }));
        return true;
      }),
    [runMutation, updateCache]
  );

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isPending,
    error,
    clearError,
    addConsumable,
    updateConsumable,
    toggleConsumablePurchased,
    deleteConsumable,
    addEquipment,
    updateEquipment,
    toggleEquipmentPrepared,
    deleteEquipment,
  };
}
