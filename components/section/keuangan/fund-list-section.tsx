"use client";

import { useState } from "react";
import { Calendar, Pencil, Trash2 } from "lucide-react";
import { formatIsoDate, formatRupiah } from "@/lib/format";
import type { FundEntry } from "@/types/finance";
import type { CategoryItem } from "@/types/master-data";

interface FundListSectionProps {
  funds: FundEntry[];
  categories: CategoryItem[];
  onEdit: (fund: FundEntry) => void;
  onDelete: (id: number) => Promise<boolean>;
}

export function FundListSection({
  funds,
  categories,
  onEdit,
  onDelete,
}: FundListSectionProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const sortedFunds = [...funds].sort((a, b) =>
    b.receivedAt.localeCompare(a.receivedAt)
  );

  const filteredFunds =
    selectedCategoryId === "all"
      ? sortedFunds
      : sortedFunds.filter((f) => f.categoryId === selectedCategoryId);

  const subtotalByCategory = categories.map((cat) => ({
    ...cat,
    total: funds
      .filter((f) => f.categoryId === cat.id)
      .reduce((sum, f) => sum + f.amount, 0),
  }));

  const filteredTotal = filteredFunds.reduce((sum, f) => sum + f.amount, 0);

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <section aria-label="Daftar pemasukan" className="space-y-4">
      {/* Filter & subtotal per sumber */}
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
          Semua ({funds.length})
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

      {/* Info subtotal terfilter */}
      <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 px-1">
        <span>Menampilkan {filteredFunds.length} catatan pemasukan</span>
        <span className="font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
          Total: {formatRupiah(filteredTotal)}
        </span>
      </div>

      {/* Card list */}
      {filteredFunds.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Belum ada catatan pemasukan di sumber ini.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredFunds.map((fund) => {
            const isConfirming = confirmDeleteId === fund.id;

            return (
              <article
                key={fund.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                      {fund.categoryName}
                    </span>

                    <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {fund.description}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 dark:text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" strokeWidth={1.8} />
                        {formatIsoDate(fund.receivedAt)}
                      </span>
                      {fund.note && (
                        <span className="text-zinc-500 dark:text-zinc-400">
                          · {fund.note}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                      +{formatRupiah(fund.amount)}
                    </p>

                    <div className="flex items-center justify-end gap-1 mt-2">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingId === fund.id}
                            onClick={() => void handleDelete(fund.id)}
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
                            onClick={() => onEdit(fund)}
                            aria-label={`Ubah ${fund.description}`}
                            className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(fund.id)}
                            aria-label={`Hapus ${fund.description}`}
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
