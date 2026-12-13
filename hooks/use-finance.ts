"use client";

import { useCallback, useState } from "react";
import {
  createExpenseAction,
  createFundAction,
  deleteExpenseAction,
  deleteFundAction,
  setExpensePaidAction,
  updateExpenseAction,
  updateFundAction,
} from "@/actions/finance.actions";
import type {
  ExpenseEntry,
  ExpenseInput,
  FinanceBundle,
  FundEntry,
  FundInput,
} from "@/types/finance";

export function useFinance(initialData: FinanceBundle) {
  const [funds, setFunds] = useState<FundEntry[]>(initialData.funds);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(
    initialData.expenses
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

  // ---- Funds ----
  const addFund = useCallback(
    async (input: FundInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createFundAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setFunds((prev) => [res.data, ...prev]);
        return true;
      }),
    [runMutation]
  );

  const updateFund = useCallback(
    async (id: number, input: FundInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateFundAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setFunds((prev) => prev.map((f) => (f.id === id ? res.data : f)));
        return true;
      }),
    [runMutation]
  );

  const deleteFund = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteFundAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setFunds((prev) => prev.filter((f) => f.id !== id));
        return true;
      }),
    [runMutation]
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
        setExpenses((prev) => [res.data, ...prev]);
        return true;
      }),
    [runMutation]
  );

  const updateExpense = useCallback(
    async (id: number, input: ExpenseInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateExpenseAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setExpenses((prev) => prev.map((e) => (e.id === id ? res.data : e)));
        return true;
      }),
    [runMutation]
  );

  const toggleExpensePaid = useCallback(
    async (id: number): Promise<boolean> => {
      const target = expenses.find((e) => e.id === id);
      if (!target) return false;

      const nextPaid = !target.paid;

      // Optimistic toggle
      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...e, paid: nextPaid } : e))
      );

      const res = await setExpensePaidAction(id, nextPaid);
      if (!res.ok) {
        setExpenses((prev) =>
          prev.map((e) => (e.id === id ? { ...e, paid: !nextPaid } : e))
        );
        setError(res.error);
        return false;
      }

      return true;
    },
    [expenses]
  );

  const deleteExpense = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteExpenseAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setExpenses((prev) => prev.filter((e) => e.id !== id));
        return true;
      }),
    [runMutation]
  );

  return {
    funds,
    expenses,
    consumableTotal: initialData.consumableTotal,
    fundCategories: initialData.fundCategories,
    expenseCategories: initialData.expenseCategories,
    members: initialData.members,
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
