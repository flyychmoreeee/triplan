"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createExpenseCategoryAction,
  createFundCategoryAction,
  createItemAction,
  createMemberAction,
  createUnitAction,
  deleteExpenseCategoryAction,
  deleteFundCategoryAction,
  deleteItemAction,
  deleteMemberAction,
  deleteUnitAction,
  getMasterDataBundleAction,
  saveTripAction,
  setMemberMeetingPointAction,
  updateExpenseCategoryAction,
  updateFundCategoryAction,
  updateItemAction,
  updateMemberAction,
  updateUnitAction,
} from "@/actions/master-data.actions";
import { queryKeys } from "@/lib/query-keys";
import type { MasterDataBundle, SaveTripInput } from "@/types/master-data";

export function useMasterData() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.masterData,
    queryFn: () => getMasterDataBundleAction(),
  });

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

  const updateCache = useCallback(
    (updater: (prev: MasterDataBundle) => MasterDataBundle) => {
      queryClient.setQueryData<MasterDataBundle>(
        queryKeys.masterData,
        (prev) => (prev ? updater(prev) : prev)
      );
    },
    [queryClient]
  );

  const markStale = useCallback(
    (keys: readonly (readonly string[])[]) => {
      for (const queryKey of keys) {
        void queryClient.invalidateQueries({ queryKey, refetchType: "none" });
      }
    },
    [queryClient]
  );

  const runMutation = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setError(null);
    setBusyCount((c) => c + 1);
    try {
      return await fn();
    } finally {
      setBusyCount((c) => Math.max(0, c - 1));
    }
  }, []);

  // ---- Trip ----
  const saveTrip = useCallback(
    async (input: SaveTripInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await saveTripAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, trip: res.data }));
        markStale([queryKeys.dashboard, queryKeys.rundown]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  // ---- Members ----
  const addMember = useCallback(
    async (name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await createMemberAction(name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, members: [...prev.members, res.data] }));
        markStale([
          queryKeys.finance,
          queryKeys.consumable,
          queryKeys.rundown,
          queryKeys.games,
        ]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const updateMember = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateMemberAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          members: prev.members.map((m) => (m.id === id ? res.data : m)),
        }));
        markStale([
          queryKeys.dashboard,
          queryKeys.finance,
          queryKeys.consumable,
          queryKeys.rundown,
          queryKeys.games,
        ]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const toggleMemberMeetingPoint = useCallback(
    async (id: number): Promise<boolean> => {
      const target = query.data?.members.find((m) => m.id === id);
      if (!target) return false;

      const nextValue = !target.atMeetingPoint;

      updateCache((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === id ? { ...m, atMeetingPoint: nextValue } : m
        ),
      }));

      const res = await setMemberMeetingPointAction(id, nextValue);
      if (!res.ok) {
        updateCache((prev) => ({
          ...prev,
          members: prev.members.map((m) =>
            m.id === id ? { ...m, atMeetingPoint: !nextValue } : m
          ),
        }));
        setError(res.error);
        return false;
      }

      return true;
    },
    [query.data?.members, updateCache]
  );

  const deleteMember = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteMemberAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          members: prev.members.filter((m) => m.id !== id),
        }));
        markStale([
          queryKeys.dashboard,
          queryKeys.finance,
          queryKeys.consumable,
          queryKeys.rundown,
          queryKeys.games,
        ]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  // ---- Units ----
  const addUnit = useCallback(
    async (name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await createUnitAction(name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          units: [...prev.units, res.data].sort((a, b) =>
            a.name.localeCompare(b.name, "id")
          ),
        }));
        markStale([queryKeys.consumable, queryKeys.games]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const updateUnit = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateUnitAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          units: prev.units
            .map((u) => (u.id === id ? res.data : u))
            .sort((a, b) => a.name.localeCompare(b.name, "id")),
          items: prev.items.map((item) =>
            item.unitId === id ? { ...item, unitName: res.data.name } : item
          ),
        }));
        markStale([queryKeys.consumable, queryKeys.games]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const deleteUnit = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteUnitAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          units: prev.units.filter((u) => u.id !== id),
        }));
        markStale([queryKeys.consumable, queryKeys.games]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  // ---- Items ----
  const addItem = useCallback(
    async (name: string, unitId: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await createItemAction(name, unitId);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, items: [...prev.items, res.data] }));
        markStale([queryKeys.games]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const updateItem = useCallback(
    async (id: number, name: string, unitId: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateItemAction(id, name, unitId);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          items: prev.items.map((item) => (item.id === id ? res.data : item)),
        }));
        markStale([queryKeys.games]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const deleteItem = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteItemAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          items: prev.items.filter((item) => item.id !== id),
        }));
        markStale([queryKeys.games]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  // ---- Fund Categories ----
  const addFundCategory = useCallback(
    async (name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await createFundCategoryAction(name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          fundCategories: [...prev.fundCategories, res.data],
        }));
        markStale([queryKeys.finance]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const updateFundCategory = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateFundCategoryAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          fundCategories: prev.fundCategories.map((c) =>
            c.id === id ? res.data : c
          ),
        }));
        markStale([queryKeys.finance, queryKeys.dashboard]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const deleteFundCategory = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteFundCategoryAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          fundCategories: prev.fundCategories.filter((c) => c.id !== id),
        }));
        markStale([queryKeys.finance]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  // ---- Expense Categories ----
  const addExpenseCategory = useCallback(
    async (name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await createExpenseCategoryAction(name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          expenseCategories: [...prev.expenseCategories, res.data],
        }));
        markStale([queryKeys.finance]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const updateExpenseCategory = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateExpenseCategoryAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          expenseCategories: prev.expenseCategories.map((c) =>
            c.id === id ? res.data : c
          ),
        }));
        markStale([queryKeys.finance, queryKeys.dashboard]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  const deleteExpenseCategory = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteExpenseCategoryAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          expenseCategories: prev.expenseCategories.filter((c) => c.id !== id),
        }));
        markStale([queryKeys.finance]);
        return true;
      }),
    [runMutation, updateCache, markStale]
  );

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isPending,
    error,
    clearError,
    saveTrip,
    addMember,
    updateMember,
    toggleMemberMeetingPoint,
    deleteMember,
    addUnit,
    updateUnit,
    deleteUnit,
    addItem,
    updateItem,
    deleteItem,
    addFundCategory,
    updateFundCategory,
    deleteFundCategory,
    addExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory,
  };
}
