"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Clock,
  Gamepad2,
  MapPin,
  Pencil,
  Trash2,
  User,
} from "lucide-react";
import type { RundownDayGroup } from "@/lib/rundown-utils";
import type { RundownEntry } from "@/types/rundown";

interface RundownDaySectionProps {
  group: RundownDayGroup;
  conflictIds: Set<number>;
  onEdit: (item: RundownEntry) => void;
  onDelete: (id: number) => Promise<boolean>;
}

export function RundownDaySection({
  group,
  conflictIds,
  onEdit,
  onDelete,
}: RundownDaySectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <section aria-label={group.heading} className="space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {group.heading}
        </h2>
        <span className="text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
          {group.items.length} kegiatan
        </span>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-800/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors">
        {group.items.map((item) => {
          const isConflict = conflictIds.has(item.id);
          const isConfirming = confirmDeleteId === item.id;

          return (
            <article
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-start gap-3 p-4 sm:p-5"
            >
              {/* Kolom Jam */}
              <div className="flex items-center justify-between sm:block sm:w-36 shrink-0">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold tabular-nums border ${
                    isConflict
                      ? "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300"
                      : "bg-zinc-50 border-zinc-200/70 text-zinc-900 dark:bg-zinc-800/80 dark:border-zinc-700/70 dark:text-zinc-100"
                  }`}
                >
                  <Clock className="w-3 h-3 opacity-70" strokeWidth={2} />
                  {item.startTime}
                  {item.endTime ? `–${item.endTime}` : ""}
                </span>

                {/* Aksi di HP (kanan atas sejajar jam) */}
                <div className="flex items-center gap-1 sm:hidden">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                        className="min-h-[30px] px-2.5 rounded-lg bg-red-600 text-white text-xs font-medium disabled:opacity-50 cursor-pointer"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[30px] px-2 rounded-lg text-xs text-zinc-500 cursor-pointer"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        aria-label={`Ubah ${item.activity}`}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Hapus ${item.activity}`}
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Detail Kegiatan */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {item.activity}
                  </h3>
                  {isConflict && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <AlertTriangle className="w-3 h-3" strokeWidth={2} />
                      Jadwal bentrok
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400 dark:text-zinc-500">
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" strokeWidth={1.8} />
                      {item.location}
                    </span>
                  )}
                  {item.picName && (
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5" strokeWidth={1.8} />
                      PIC: {item.picName}
                    </span>
                  )}
                  {item.gameName && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium">
                      <Gamepad2 className="w-3 h-3" strokeWidth={1.8} />
                      {item.gameName}
                    </span>
                  )}
                </div>

                {item.note && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-0.5">
                    {item.note}
                  </p>
                )}
              </div>

              {/* Aksi di Desktop */}
              <div className="hidden sm:flex items-center gap-1 shrink-0">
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
                      aria-label={`Ubah ${item.activity}`}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Hapus ${item.activity}`}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
