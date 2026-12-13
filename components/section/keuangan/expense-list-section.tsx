"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  User,
} from "lucide-react";
import { formatIsoDate, formatRupiah } from "@/lib/format";
import type { ExpenseEntry } from "@/types/finance";
import type { CategoryItem } from "@/types/master-data";

interface ExpenseListSectionProps {
  expenses: ExpenseEntry[];
  categories: CategoryItem[];
  onTogglePaid: (id: number) => Promise<boolean>;
  onEdit: (expense: ExpenseEntry) => void;
  onDelete: (id: number) => Promise<boolean>;
}

type StatusFilter = "all" | "paid" | "unpaid";

export function ExpenseListSection({
  expenses,
  categories,
  onTogglePaid,
  onEdit,
  onDelete,
}: ExpenseListSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const sortedExpenses = [...expenses].sort((a, b) =>
    b.paidAt.localeCompare(a.paidAt)
  );

  const filteredExpenses = sortedExpenses.filter((item) => {
    const matchesCategory =
      selectedCategoryId === "all" || item.categoryId === selectedCategoryId;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "paid" ? item.paid : !item.paid);
    return matchesCategory && matchesStatus;
  });

  const subtotalByCategory = categories.map((cat) => ({
    ...cat,
    total: expenses
      .filter((e) => e.categoryId === cat.id)
      .reduce((sum, e) => sum + e.amount, 0),
  }));

  const filteredTotal = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <section aria-label="Daftar pengeluaran" className="space-y-4">
      {/* Filter kategori */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        <button
          type="button"
          onClick={() => setSelectedCategoryId("all")}
          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            selectedCategoryId === "all"
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
              : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
          }`}
        >
          Semua ({expenses.length})
        </button>

        {subtotalByCategory.map((cat) => {
          const active = selectedCategoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
              }`}
            >
              {cat.name}
              {cat.total > 0 && (
                <span className="ml-1.5 opacity-70 tabular-nums">
                  · {formatRupiah(cat.total)}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filter status + subtotal */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
          {(
            [
              { id: "all", label: "Semua" },
              { id: "unpaid", label: "Belum dibayar" },
              { id: "paid", label: "Sudah dibayar" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setStatusFilter(option.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                statusFilter === option.id
                  ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
          Total: {formatRupiah(filteredTotal)}
        </span>
      </div>

      {/* Card list */}
      {filteredExpenses.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Belum ada catatan pengeluaran yang sesuai filter.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredExpenses.map((expense) => {
            const isConfirming = confirmDeleteId === expense.id;

            return (
              <article
                key={expense.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                        {expense.categoryName}
                      </span>

                      <button
                        type="button"
                        onClick={() => void onTogglePaid(expense.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          expense.paid
                            ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                            : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
                        }`}
                      >
                        {expense.paid ? (
                          <CheckCircle2 className="w-3 h-3" strokeWidth={2} />
                        ) : (
                          <Circle className="w-3 h-3" strokeWidth={2} />
                        )}
                        <span>
                          {expense.paid ? "Sudah dibayar" : "Belum dibayar"}
                        </span>
                      </button>
                    </div>

                    <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {expense.description}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 dark:text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.8} />
                        {formatIsoDate(expense.paidAt)}
                      </span>
                      {expense.picName && (
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5" strokeWidth={1.8} />
                          PIC: {expense.picName}
                        </span>
                      )}
                    </div>

                    {expense.note && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-0.5">
                        {expense.note}
                      </p>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                      -{formatRupiah(expense.amount)}
                    </p>

                    <div className="flex items-center justify-end gap-1 mt-2">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingId === expense.id}
                            onClick={() => void handleDelete(expense.id)}
                            className="min-h-[32px] px-2.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[32px] px-2 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            Batal
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEdit(expense)}
                            aria-label={`Ubah ${expense.description}`}
                            className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(expense.id)}
                            aria-label={`Hapus ${expense.description}`}
                            className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
