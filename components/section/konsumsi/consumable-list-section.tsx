"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Pencil,
  Store,
  Trash2,
  User,
} from "lucide-react";
import { formatRupiah } from "@/lib/format";
import {
  CONSUMABLE_TYPES,
  type ConsumableEntry,
  type ConsumableType,
} from "@/types/consumable";

interface ConsumableListSectionProps {
  items: ConsumableEntry[];
  onTogglePurchased: (id: number) => Promise<boolean>;
  onEdit: (item: ConsumableEntry) => void;
  onDelete: (id: number) => Promise<boolean>;
}

type StatusFilter = "all" | "unpurchased" | "purchased";

export function ConsumableListSection({
  items,
  onTogglePurchased,
  onEdit,
  onDelete,
}: ConsumableListSectionProps) {
  const [selectedType, setSelectedType] = useState<ConsumableType | "all">(
    "all"
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const filteredItems = items.filter((item) => {
    const matchesType = selectedType === "all" || item.type === selectedType;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "purchased" ? item.purchased : !item.purchased);
    return matchesType && matchesStatus;
  });

  const subtotalByType = CONSUMABLE_TYPES.map((type) => ({
    type,
    total: items
      .filter((item) => item.type === type)
      .reduce((sum, item) => sum + item.totalPrice, 0),
  }));

  const filteredTotal = filteredItems.reduce(
    (sum, item) => sum + item.totalPrice,
    0
  );

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <section aria-label="Daftar konsumsi" className="space-y-4">
      {/* Filter per jenis + subtotal */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        <button
          type="button"
          onClick={() => setSelectedType("all")}
          className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
            selectedType === "all"
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
              : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
          }`}
        >
          Semua ({items.length})
        </button>

        {subtotalByType.map(({ type, total }) => {
          const active = selectedType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
              }`}
            >
              {type}
              {total > 0 && (
                <span className="ml-1.5 opacity-70 tabular-nums">
                  · {formatRupiah(total)}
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
              { id: "unpurchased", label: "Belum dibeli" },
              { id: "purchased", label: "Sudah dibeli" },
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
          Subtotal: {formatRupiah(filteredTotal)}
        </span>
      </div>

      {/* Daftar kartu */}
      {filteredItems.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Belum ada item konsumsi yang sesuai filter.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredItems.map((item) => {
            const isConfirming = confirmDeleteId === item.id;

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Checklist sekali ketuk */}
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={item.purchased}
                      aria-label={`Tandai ${item.name} ${
                        item.purchased ? "belum dibeli" : "sudah dibeli"
                      }`}
                      onClick={() => void onTogglePurchased(item.id)}
                      className="mt-0.5 shrink-0 text-zinc-300 hover:text-zinc-600 dark:text-zinc-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                    >
                      {item.purchased ? (
                        <CheckCircle2
                          className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                          strokeWidth={2}
                        />
                      ) : (
                        <Circle className="w-5 h-5" strokeWidth={1.8} />
                      )}
                    </button>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          {item.type}
                        </span>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-50 dark:bg-zinc-800/70 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-700 dark:text-zinc-300 tabular-nums">
                          {item.quantity} {item.unit}
                        </span>
                      </div>

                      <h3
                        className={`text-sm font-semibold transition-colors ${
                          item.purchased
                            ? "line-through text-zinc-400 dark:text-zinc-500"
                            : "text-zinc-950 dark:text-zinc-50"
                        }`}
                      >
                        {item.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 dark:text-zinc-500">
                        {item.unitPrice > 0 && (
                          <span className="tabular-nums">
                            {formatRupiah(item.unitPrice)} / {item.unit}
                          </span>
                        )}
                        {item.store && (
                          <span className="inline-flex items-center gap-1">
                            <Store className="w-3.5 h-3.5" strokeWidth={1.8} />
                            {item.store}
                          </span>
                        )}
                        {item.picName && (
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5" strokeWidth={1.8} />
                            PIC: {item.picName}
                          </span>
                        )}
                      </div>

                      {item.note && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-0.5">
                          {item.note}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                      {formatRupiah(item.totalPrice)}
                    </p>

                    <div className="flex items-center justify-end gap-1 mt-2">
                      {isConfirming ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingId === item.id}
                            onClick={() => void handleDelete(item.id)}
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
                            onClick={() => onEdit(item)}
                            aria-label={`Ubah ${item.name}`}
                            className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Hapus ${item.name}`}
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
