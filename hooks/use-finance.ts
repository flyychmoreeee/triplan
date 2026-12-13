"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createExpenseAction,
  createFundAction,
  deleteExpenseAction,
  deleteFundAction,
  getFinanceBundleAction,
  setExpensePaidAction,
  updateExpenseAction,
  updateFundAction,
} from "@/actions/finance.actions";
import { queryKeys } from "@/lib/query-keys";
import type { ExpenseInput, FinanceBundle, FundInput } from "@/types/finance";

export function useFinance() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.finance,
    queryFn: () => getFinanceBundleAction(),
  });

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

  const updateCache = useCallback(
    (updater: (prev: FinanceBundle) => FinanceBundle) => {
      queryClient.setQueryData<FinanceBundle>(queryKeys.finance, (prev) =>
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

  // ---- Funds ----
  const addFund = useCallback(
    async (input: FundInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createFundAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({ ...prev, funds: [res.data, ...prev.funds] }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const updateFund = useCallback(
    async (id: number, input: FundInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateFundAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          funds: prev.funds.map((f) => (f.id === id ? res.data : f)),
        }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const deleteFund = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteFundAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          funds: prev.funds.filter((f) => f.id !== id),
        }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  // ---- Expenses ----
  const addExpense = useCallback(
    async (input: ExpenseInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createExpenseAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          expenses: [res.data, ...prev.expenses],
        }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const updateExpense = useCallback(
    async (id: number, input: ExpenseInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateExpenseAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          expenses: prev.expenses.map((e) => (e.id === id ? res.data : e)),
        }));
        markDashboardStale();
        return true;
      }),
    [runMutation, updateCache, markDashboardStale]
  );

  const toggleExpensePaid = useCallback(
    async (id: number): Promise<boolean> => {
      const target = query.data?.expenses.find((e) => e.id === id);
      if (!target) return false;

      const nextPaid = !target.paid;

      updateCache((prev) => ({
        ...prev,
        expenses: prev.expenses.map((e) =>
          e.id === id ? { ...e, paid: nextPaid } : e
        ),
      }));

      const res = await setExpensePaidAction(id, nextPaid);
      if (!res.ok) {
        updateCache((prev) => ({
          ...prev,
          expenses: prev.expenses.map((e) =>
            e.id === id ? { ...e, paid: !nextPaid } : e
          ),
        }));
        setError(res.error);
        return false;
      }

      return true;
    },
    [query.data?.expenses, updateCache]
  );

  const deleteExpense = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteExpenseAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          expenses: prev.expenses.filter((e) => e.id !== id),
        }));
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
    addFund,
    updateFund,
    deleteFund,
    addExpense,
    updateExpense,
    toggleExpensePaid,
    deleteExpense,
  };
}
