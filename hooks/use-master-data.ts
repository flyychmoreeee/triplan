"use client";

import { useCallback, useState } from "react";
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
  saveTripAction,
  setMemberMeetingPointAction,
  updateExpenseCategoryAction,
  updateFundCategoryAction,
  updateItemAction,
  updateMemberAction,
  updateUnitAction,
} from "@/actions/master-data.actions";
import type { MasterDataBundle, SaveTripInput } from "@/types/master-data";

export function useMasterData(initialData: MasterDataBundle) {
  const [data, setData] = useState<MasterDataBundle>(initialData);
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

  // ---- Trip ----
  const saveTrip = useCallback(
    async (input: SaveTripInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await saveTripAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({ ...prev, trip: res.data }));
        return true;
      }),
    [runMutation]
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
        setData((prev) => ({ ...prev, members: [...prev.members, res.data] }));
        return true;
      }),
    [runMutation]
  );

  const updateMember = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateMemberAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          members: prev.members.map((m) => (m.id === id ? res.data : m)),
        }));
        return true;
      }),
    [runMutation]
  );

  const toggleMemberMeetingPoint = useCallback(
    async (id: number): Promise<boolean> => {
      const target = data.members.find((m) => m.id === id);
      if (!target) return false;

      const nextValue = !target.atMeetingPoint;

      // Optimistic toggle for instant day-H checklist feedback
      setData((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === id ? { ...m, atMeetingPoint: nextValue } : m
        ),
      }));

      const res = await setMemberMeetingPointAction(id, nextValue);
      if (!res.ok) {
        // Rollback on failure
        setData((prev) => ({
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
    [data.members]
  );

  const deleteMember = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteMemberAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          members: prev.members.filter((m) => m.id !== id),
        }));
        return true;
      }),
    [runMutation]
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
        setData((prev) => ({
          ...prev,
          units: [...prev.units, res.data].sort((a, b) =>
            a.name.localeCompare(b.name, "id")
          ),
        }));
        return true;
      }),
    [runMutation]
  );

  const updateUnit = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateUnitAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          units: prev.units
            .map((u) => (u.id === id ? res.data : u))
            .sort((a, b) => a.name.localeCompare(b.name, "id")),
          items: prev.items.map((item) =>
            item.unitId === id ? { ...item, unitName: res.data.name } : item
          ),
        }));
        return true;
      }),
    [runMutation]
  );

  const deleteUnit = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteUnitAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          units: prev.units.filter((u) => u.id !== id),
        }));
        return true;
      }),
    [runMutation]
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
        setData((prev) => ({ ...prev, items: [...prev.items, res.data] }));
        return true;
      }),
    [runMutation]
  );

  const updateItem = useCallback(
    async (id: number, name: string, unitId: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateItemAction(id, name, unitId);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          items: prev.items.map((item) => (item.id === id ? res.data : item)),
        }));
        return true;
      }),
    [runMutation]
  );

  const deleteItem = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteItemAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          items: prev.items.filter((item) => item.id !== id),
        }));
        return true;
      }),
    [runMutation]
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
        setData((prev) => ({
          ...prev,
          fundCategories: [...prev.fundCategories, res.data],
        }));
        return true;
      }),
    [runMutation]
  );

  const updateFundCategory = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateFundCategoryAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          fundCategories: prev.fundCategories.map((c) =>
            c.id === id ? res.data : c
          ),
        }));
        return true;
      }),
    [runMutation]
  );

  const deleteFundCategory = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteFundCategoryAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          fundCategories: prev.fundCategories.filter((c) => c.id !== id),
        }));
        return true;
      }),
    [runMutation]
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
        setData((prev) => ({
          ...prev,
          expenseCategories: [...prev.expenseCategories, res.data],
        }));
        return true;
      }),
    [runMutation]
  );

  const updateExpenseCategory = useCallback(
    async (id: number, name: string): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateExpenseCategoryAction(id, name);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          expenseCategories: prev.expenseCategories.map((c) =>
            c.id === id ? res.data : c
          ),
        }));
        return true;
      }),
    [runMutation]
  );

  const deleteExpenseCategory = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteExpenseCategoryAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setData((prev) => ({
          ...prev,
          expenseCategories: prev.expenseCategories.filter((c) => c.id !== id),
        }));
        return true;
      }),
    [runMutation]
  );

  return {
    data,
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
