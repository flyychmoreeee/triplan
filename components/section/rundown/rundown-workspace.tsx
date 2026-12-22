"use client";

import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Download,
  Plus,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { useRundown } from "@/hooks";
import { downloadRundownPdf } from "@/lib/rundown-pdf";
import {
  findConflictingRundownIds,
  groupRundownByDay,
} from "@/lib/rundown-utils";
import type { RundownEntry, RundownInput } from "@/types/rundown";
import { RundownAiModal } from "./rundown-ai-modal";
import { RundownDaySection } from "./rundown-day-section";
import { RundownFormModal } from "./rundown-form-modal";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function RundownSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
    </div>
  );
}

export function RundownWorkspace() {
  const {
    data,
    isLoading,
    isError,
    refetch,
    error,
    clearError,
    addItem,
    updateItem,
    deleteItem,
    applyBatch,
  } = useRundown();

  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RundownEntry | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  if (isLoading) {
    return <RundownSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gagal memuat data rundown dari database.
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

  const { trip, items, members, games } = data;
  const dayGroups = groupRundownByDay(items);
  const conflictIds = findConflictingRundownIds(items);

  const visibleGroups =
    selectedDate === "all"
      ? dayGroups
      : dayGroups.filter((group) => group.date === selectedDate);

  const defaultFormDate =
    selectedDate !== "all" ? selectedDate : trip.startDate || getTodayIso();

  const openAddModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleSave = async (values: RundownInput): Promise<boolean> => {
    if (editingItem) {
      return updateItem(editingItem.id, values);
    }
    return addItem(values);
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      await downloadRundownPdf(trip, items);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Rundown Acara
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            {trip.villaName} · {dayGroups.length} hari · {items.length} kegiatan
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAiModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.8} />
            <span>Susun AI</span>
          </button>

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
              onDelete={deleteItem}
            />
          ))}
        </div>
      )}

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
        members={members}
        games={games}
        editingItem={editingItem}
        onSubmit={handleSave}
      />

      <RundownAiModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        trip={trip}
        games={games}
        membersCount={members.length}
        existingCount={items.length}
        onApplyBatch={applyBatch}
      />
    </div>
  );
}
