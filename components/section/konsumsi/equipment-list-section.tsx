"use client";

import { useState } from "react";
import { Pencil, Search, Trash2, X } from "lucide-react";
import { Pagination } from "@/components/ui";
import type { EquipmentEntry } from "@/types/consumable";

interface EquipmentListSectionProps {
  equipments: EquipmentEntry[];
  onTogglePrepared: (id: number) => Promise<boolean>;
  onEdit: (equipment: EquipmentEntry) => void;
  onDelete: (id: number) => Promise<boolean>;
}

type StatusFilter = "all" | "unprepared" | "prepared";

const PAGE_SIZE = 5;

export function EquipmentListSection({
  equipments,
  onTogglePrepared,
  onEdit,
  onDelete,
}: EquipmentListSectionProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const preparedCount = equipments.filter((e) => e.prepared).length;

  const filtered = equipments.filter((item) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "prepared" ? item.prepared : !item.prepared);
    const matchesQuery = item.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <section aria-label="Daftar perlengkapan alat masak" className="space-y-4">
      {/* Filter status + ringkasan siap */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800">
          {(
            [
              { id: "all", label: "Semua" },
              { id: "unprepared", label: "Belum siap" },
              { id: "prepared", label: "Sudah siap" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => {
                setStatusFilter(option.id);
                setPage(1);
              }}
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
          {preparedCount}/{equipments.length} sudah disiapkan
        </span>
      </div>

      {/* Kartu daftar perlengkapan */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-3">
        {equipments.length > PAGE_SIZE && (
          <div className="relative">
            <Search
              className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari alat masak / perlengkapan..."
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {paginated.length === 0 ? (
          <p className="text-sm text-zinc-400 dark:text-zinc-500 text-center py-6">
            {searchQuery
              ? "Perlengkapan tidak ditemukan."
              : "Belum ada perlengkapan yang dicatat."}
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80 -mx-1">
            {paginated.map((item) => {
              const isConfirming = confirmDeleteId === item.id;

              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3 px-1"
                >
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={item.prepared}
                    onClick={() => void onTogglePrepared(item.id)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left group cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex items-center justify-center w-5 h-5 rounded-full border-2 shrink-0 transition-colors ${
                        item.prepared
                          ? "border-zinc-950 dark:border-white"
                          : "border-zinc-300 dark:border-zinc-600 group-hover:border-zinc-500 dark:group-hover:border-zinc-400"
                      }`}
                    >
                      {item.prepared && (
                        <span className="w-2.5 h-2.5 rounded-full bg-zinc-950 dark:bg-white" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate transition-colors ${
                          item.prepared
                            ? "text-zinc-950 dark:text-zinc-50"
                            : "text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {item.name}
                      </p>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          item.prepared
                            ? "text-emerald-600 dark:text-emerald-400 font-medium"
                            : "text-zinc-400 dark:text-zinc-500"
                        }`}
                      >
                        {item.prepared
                          ? "Sudah disiapkan"
                          : "Belum disiapkan"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {isConfirming ? (
                      <>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => void handleDelete(item.id)}
                          className="min-h-[34px] px-3 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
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
                          className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          aria-label={`Hapus ${item.name}`}
                          className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <Pagination
          page={safePage}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>
    </section>
  );
}
