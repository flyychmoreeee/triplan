"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type {
  ExpenseEntry,
  FinancePageData,
  FundEntry,
} from "@/lib/finance-mock";
import {
  ExpenseFormModal,
  type ExpenseFormValues,
} from "./expense-form-modal";
import { ExpenseListSection } from "./expense-list-section";
import { FinanceOverviewSection } from "./finance-overview-section";
import { FundFormModal, type FundFormValues } from "./fund-form-modal";
import { FundListSection } from "./fund-list-section";

interface FinanceWorkspaceProps {
  initialData: FinancePageData;
}

type FinanceTab = "pemasukan" | "pengeluaran";

function createTempId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function FinanceWorkspace({ initialData }: FinanceWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<FinanceTab>("pemasukan");
  const [funds, setFunds] = useState<FundEntry[]>(initialData.funds);
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(
    initialData.expenses
  );

  const [fundModalOpen, setFundModalOpen] = useState(false);
  const [editingFund, setEditingFund] = useState<FundEntry | null>(null);

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseEntry | null>(
    null
  );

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

  const handleSaveFund = (values: FundFormValues) => {
    const categoryName =
      initialData.fundCategories.find((c) => c.id === values.categoryId)
        ?.name ?? "Lainnya";

    if (editingFund) {
      setFunds((prev) =>
        prev.map((item) =>
          item.id === editingFund.id
            ? { ...item, ...values, categoryName }
            : item
        )
      );
    } else {
      setFunds((prev) => [
        {
          id: createTempId("f"),
          ...values,
          categoryName,
        },
        ...prev,
      ]);
    }
  };

  const handleSaveExpense = (values: ExpenseFormValues) => {
    const categoryName =
      initialData.expenseCategories.find((c) => c.id === values.categoryId)
        ?.name ?? "Lainnya";
    const picName = values.picId
      ? initialData.members.find((m) => m.id === values.picId)?.name
      : undefined;

    if (editingExpense) {
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === editingExpense.id
            ? { ...item, ...values, categoryName, picName }
            : item
        )
      );
    } else {
      setExpenses((prev) => [
        {
          id: createTempId("e"),
          ...values,
          categoryName,
          picName,
        },
        ...prev,
      ]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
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

      {/* Ringkasan Saldo */}
      <FinanceOverviewSection
        totalIncome={totalIncome}
        consumableTotal={initialData.consumableTotal}
        otherExpenseTotal={otherExpenseTotal}
      />

      {/* Tab Switcher: Pemasukan / Pengeluaran */}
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

      {/* Konten Tab */}
      {activeTab === "pemasukan" ? (
        <FundListSection
          funds={funds}
          categories={initialData.fundCategories}
          onEdit={(fund) => {
            setEditingFund(fund);
            setFundModalOpen(true);
          }}
          onDelete={(id) =>
            setFunds((prev) => prev.filter((item) => item.id !== id))
          }
        />
      ) : (
        <ExpenseListSection
          expenses={expenses}
          categories={initialData.expenseCategories}
          onTogglePaid={(id) =>
            setExpenses((prev) =>
              prev.map((item) =>
                item.id === id ? { ...item, paid: !item.paid } : item
              )
            )
          }
          onEdit={(expense) => {
            setEditingExpense(expense);
            setExpenseModalOpen(true);
          }}
          onDelete={(id) =>
            setExpenses((prev) => prev.filter((item) => item.id !== id))
          }
        />
      )}

      {/* Floating Action Button untuk HP */}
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

      {/* Reusable Modals */}
      <FundFormModal
        open={fundModalOpen}
        onClose={() => setFundModalOpen(false)}
        categories={initialData.fundCategories}
        editingFund={editingFund}
        onSubmit={handleSaveFund}
      />

      <ExpenseFormModal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        categories={initialData.expenseCategories}
        members={initialData.members}
        editingExpense={editingExpense}
        onSubmit={handleSaveExpense}
      />
    </div>
  );
}
