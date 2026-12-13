"use client";

import { useState } from "react";
import { AlertCircle, Plus, RefreshCw, X } from "lucide-react";
import { useFinance } from "@/hooks";
import type {
  ExpenseEntry,
  ExpenseInput,
  FundEntry,
  FundInput,
} from "@/types/finance";
import { ExpenseFormModal } from "./expense-form-modal";
import { ExpenseListSection } from "./expense-list-section";
import { FinanceOverviewSection } from "./finance-overview-section";
import { FundFormModal } from "./fund-form-modal";
import { FundListSection } from "./fund-list-section";

type FinanceTab = "pemasukan" | "pengeluaran";

function FinanceSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-40 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="h-40 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800" />
      <div className="space-y-2.5">
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      </div>
    </div>
  );
}

export function FinanceWorkspace() {
  const [activeTab, setActiveTab] = useState<FinanceTab>("pemasukan");
  const {
    data,
    isLoading,
    isError,
    refetch,
    error,
    clearError,
    addFund,
    updateFund,
    deleteFund,
    addExpense,
    updateExpense,
    toggleExpensePaid,
    deleteExpense,
  } = useFinance();

  const [fundModalOpen, setFundModalOpen] = useState(false);
  const [editingFund, setEditingFund] = useState<FundEntry | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseEntry | null>(
    null
  );

  if (isLoading) {
    return <FinanceSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gagal memuat data keuangan dari database.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  const {
    funds,
    expenses,
    consumableTotal,
    fundCategories,
    expenseCategories,
    members,
  } = data;

  const totalIncome = funds.reduce((sum, f) => sum + f.amount, 0);
  const otherExpenseTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  const openAddModal = () => {
    if (activeTab === "pemasukan") {
      setEditingFund(null);
      setFundModalOpen(true);
    } else {
      setEditingExpense(null);
      setExpenseModalOpen(true);
    }
  };

  const handleSaveFund = async (values: FundInput): Promise<boolean> => {
    if (editingFund) {
      return updateFund(editingFund.id, values);
    }
    return addFund(values);
  };

  const handleSaveExpense = async (values: ExpenseInput): Promise<boolean> => {
    if (editingExpense) {
      return updateExpense(editingExpense.id, values);
    }
    return addExpense(values);
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Keuangan
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Pantau asal dana masuk dan pengeluaran di luar konsumsi.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>
            {activeTab === "pemasukan"
              ? "Tambah Pemasukan"
              : "Tambah Pengeluaran"}
          </span>
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/30 text-red-700 dark:text-red-300 text-xs"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
            <p className="leading-relaxed">{error}</p>
          </div>
          <button
            type="button"
            onClick={clearError}
            aria-label="Tutup pesan galat"
            className="p-0.5 rounded-md hover:bg-red-100 dark:hover:bg-red-500/20 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <FinanceOverviewSection
        totalIncome={totalIncome}
        consumableTotal={consumableTotal}
        otherExpenseTotal={otherExpenseTotal}
      />

      <div
        role="tablist"
        aria-label="Tab keuangan"
        className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "pemasukan"}
          onClick={() => setActiveTab("pemasukan")}
          className={`min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === "pemasukan"
              ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          Pemasukan ({funds.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "pengeluaran"}
          onClick={() => setActiveTab("pengeluaran")}
          className={`min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === "pengeluaran"
              ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          Pengeluaran ({expenses.length})
        </button>
      </div>

      {activeTab === "pemasukan" ? (
        <FundListSection
          funds={funds}
          categories={fundCategories}
          onEdit={(fund) => {
            setEditingFund(fund);
            setFundModalOpen(true);
          }}
          onDelete={deleteFund}
        />
      ) : (
        <ExpenseListSection
          expenses={expenses}
          categories={expenseCategories}
          onTogglePaid={toggleExpensePaid}
          onEdit={(expense) => {
            setEditingExpense(expense);
            setExpenseModalOpen(true);
          }}
          onDelete={deleteExpense}
        />
      )}

      <button
        type="button"
        onClick={openAddModal}
        aria-label={
          activeTab === "pemasukan"
            ? "Tambah Pemasukan"
            : "Tambah Pengeluaran"
        }
        className="sm:hidden fixed right-4 bottom-20 z-30 flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" strokeWidth={2.2} />
      </button>

      <FundFormModal
        open={fundModalOpen}
        onClose={() => setFundModalOpen(false)}
        categories={fundCategories}
        editingFund={editingFund}
        onSubmit={handleSaveFund}
      />

      <ExpenseFormModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        categories={expenseCategories}
        members={members}
        editingExpense={editingExpense}
        onSubmit={handleSaveExpense}
      />
    </div>
  );
}
