"use client";

import { useState } from "react";
import { AlertTriangle, Download, Plus } from "lucide-react";
import type { RundownEntry, RundownPageData } from "@/lib/rundown-mock";
import { downloadRundownPdf } from "@/lib/rundown-pdf";
import {
  findConflictingRundownIds,
  groupRundownByDay,
} from "@/lib/rundown-utils";
import { RundownDaySection } from "./rundown-day-section";
import {
  RundownFormModal,
  type RundownFormValues,
} from "./rundown-form-modal";

interface RundownWorkspaceProps {
  initialData: RundownPageData;
}

function createTempId(): string {
  return `r-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function RundownWorkspace({ initialData }: RundownWorkspaceProps) {
  const [items, setItems] = useState<RundownEntry[]>(initialData.items);
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RundownEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const dayGroups = groupRundownByDay(items);
  const conflictIds = findConflictingRundownIds(items);

  const visibleGroups =
    selectedDate === "all"
      ? dayGroups
      : dayGroups.filter((group) => group.date === selectedDate);

  const defaultFormDate =
    selectedDate !== "all" ? selectedDate : initialData.trip.startDate;

  const openAddModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleSave = (values: RundownFormValues) => {
    const picName = values.picId
      ? initialData.members.find((m) => m.id === values.picId)?.name
      : undefined;
    const gameName = values.gameId
      ? initialData.games.find((g) => g.id === values.gameId)?.name
      : undefined;

    if (editingItem) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id
            ? { ...item, ...values, picName, gameName }
            : item
        )
      );
    } else {
      setItems((prev) => [
        ...prev,
        {
          id: createTempId(),
          ...values,
          picName,
          gameName,
        },
      ]);
    }
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      await downloadRundownPdf(initialData.trip, items);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Rundown Acara
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {initialData.trip.villaName} · {dayGroups.length} hari ·{" "}
            {items.length} kegiatan
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting || items.length === 0}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.8} />
            <span>{isExporting ? "Membuat PDF..." : "Unduh PDF"}</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Tambah Kegiatan</span>
          </button>
        </div>
      </header>

      {/* Peringatan jadwal bentrok */}
      {conflictIds.size > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
          <p>
            Terdeteksi{" "}
            <span className="font-semibold">{conflictIds.size} kegiatan</span>{" "}
            dengan jam yang tumpang tindih. Periksa label{" "}
            <span className="font-semibold">Jadwal bentrok</span> di bawah.
          </p>
        </div>
      )}

      {/* Filter Hari */}
      {dayGroups.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setSelectedDate("all")}
            className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              selectedDate === "all"
                ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
            }`}
          >
            Semua Hari
          </button>

          {dayGroups.map((group) => {
            const active = selectedDate === group.date;
            return (
              <button
                key={group.date}
                type="button"
                onClick={() => setSelectedDate(group.date)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
                }`}
              >
                {group.shortLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Daftar Per Hari */}
      {visibleGroups.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Belum ada kegiatan di rundown. Ketuk tombol + untuk menambah.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleGroups.map((group) => (
            <RundownDaySection
              key={group.date}
              group={group}
              conflictIds={conflictIds}
              onEdit={(item) => {
                setEditingItem(item);
                setModalOpen(true);
              }}
              onDelete={(id) =>
                setItems((prev) => prev.filter((item) => item.id !== id))
              }
            />
          ))}
        </div>
      )}

      {/* Floating Action Button untuk HP */}
      <button
        type="button"
        onClick={openAddModal}
        aria-label="Tambah Kegiatan Rundown"
        className="sm:hidden fixed right-4 bottom-20 z-30 flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" strokeWidth={2.2} />
      </button>

      <RundownFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultDate={defaultFormDate}
        members={initialData.members}
        games={initialData.games}
        editingItem={editingItem}
        onSubmit={handleSave}
      />
    </div>
  );
}
