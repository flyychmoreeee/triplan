"use client";

import { useCallback, useState } from "react";
import {
  createConsumableAction,
  createEquipmentAction,
  deleteConsumableAction,
  deleteEquipmentAction,
  setConsumablePurchasedAction,
  setEquipmentPreparedAction,
  updateConsumableAction,
  updateEquipmentAction,
} from "@/actions/consumable.actions";
import type {
  ConsumableBundle,
  ConsumableEntry,
  ConsumableInput,
  EquipmentEntry,
} from "@/types/consumable";

export function useConsumable(initialData: ConsumableBundle) {
  const [items, setItems] = useState<ConsumableEntry[]>(initialData.items);
  const [equipments, setEquipments] = useState<EquipmentEntry[]>(
    initialData.equipments
  );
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

  // ---- Consumables ----
  const addConsumable = useCallback(
    async (input: ConsumableInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createConsumableAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setItems((prev) => [res.data, ...prev]);
        return true;
      }),
    [runMutation]
  );

  const updateConsumable = useCallback(
    async (id: number, input: ConsumableInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateConsumableAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setItems((prev) => prev.map((i) => (i.id === id ? res.data : i)));
        return true;
      }),
    [runMutation]
  );

  const toggleConsumablePurchased = useCallback(
    async (id: number): Promise<boolean> => {
      const target = items.find((i) => i.id === id);
      if (!target) return false;

      const nextPurchased = !target.purchased;

      // Optimistic toggle
      setItems((prev) =>
        prev.map((i) =>
          i.id === id ? { ...i, purchased: nextPurchased } : i
        )
      );

      const res = await setConsumablePurchasedAction(id, nextPurchased);
      if (!res.ok) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === id ? { ...i, purchased: !nextPurchased } : i
          )
        );
        setError(res.error);
        return false;
      }

      return true;
    },
    [items]
  );

  const deleteConsumable = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteConsumableAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setItems((prev) => prev.filter((i) => i.id !== id));
        return true;
      }),
    [runMutation]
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
        setEquipments((prev) => [res.data, ...prev]);
        return true;
      }),
    [runMutation]
  );

  const updateEquipment = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateEquipmentAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setEquipments((prev) =>
          prev.map((eq) => (eq.id === id ? res.data : eq))
        );
        return true;
      }),
    [runMutation]
  );

  const toggleEquipmentPrepared = useCallback(
    async (id: number): Promise<boolean> => {
      const target = equipments.find((eq) => eq.id === id);
      if (!target) return false;

      const nextPrepared = !target.prepared;

      // Optimistic toggle
      setEquipments((prev) =>
        prev.map((eq) =>
          eq.id === id ? { ...eq, prepared: nextPrepared } : eq
        )
      );

      const res = await setEquipmentPreparedAction(id, nextPrepared);
      if (!res.ok) {
        setEquipments((prev) =>
          prev.map((eq) =>
            eq.id === id ? { ...eq, prepared: !nextPrepared } : eq
          )
        );
        setError(res.error);
        return false;
      }

      return true;
    },
    [equipments]
  );

  const deleteEquipment = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteEquipmentAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setEquipments((prev) => prev.filter((eq) => eq.id !== id));
        return true;
      }),
    [runMutation]
  );

  return {
    items,
    equipments,
    units: initialData.units,
    members: initialData.members,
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
