"use client";

import { useState } from "react";
import { AlertCircle, RefreshCw, Scale, X } from "lucide-react";
import { useMasterData } from "@/hooks";
import { CategoryManagerSection } from "./category-manager-section";
import { ItemsSection } from "./items-section";
import { MembersSection } from "./members-section";
import { TripInfoSection } from "./trip-info-section";

type SettingsTab = "all" | "trip" | "members" | "items" | "units" | "categories";

const TABS: readonly { id: SettingsTab; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "trip", label: "Info Liburan" },
  { id: "members", label: "Anggota" },
  { id: "items", label: "Barang" },
  { id: "units", label: "Satuan" },
  { id: "categories", label: "Kategori" },
] as const;

function SettingsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-20 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="h-48 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
    </div>
  );
}

export function SettingsWorkspace() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("all");
  const {
    data,
    isLoading,
    isError,
    refetch,
    error,
    clearError,
    saveTrip,
    addMember,
    updateMember,
    toggleMemberMeetingPoint,
    deleteMember,
    addUnit,
    updateUnit,
    deleteUnit,
    addItem,
    updateItem,
    deleteItem,
    addFundCategory,
    updateFundCategory,
    deleteFundCategory,
    addExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory,
  } = useMasterData();

  if (isLoading) {
    return <SettingsSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gagal memuat data pengaturan dari database.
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

  const showSection = (tab: Exclude<SettingsTab, "all">) =>
    activeTab === "all" || activeTab === tab;

  return (
    <div className="space-y-6">
      <header className="space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Pengaturan & Data Master
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Kelola informasi liburan, anggota kelas, barang games, satuan, dan
            kategori keuangan.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter bagian pengaturan"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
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

      <div className="space-y-4">
        {showSection("trip") && (
          <TripInfoSection trip={data.trip} onSave={saveTrip} />
        )}

        {showSection("members") && (
          <MembersSection
            members={data.members}
            onAdd={addMember}
            onUpdate={updateMember}
            onToggleMeetingPoint={toggleMemberMeetingPoint}
            onDelete={deleteMember}
          />
        )}

        {showSection("items") && (
          <ItemsSection
            items={data.items}
            units={data.units}
            onAdd={addItem}
            onUpdate={updateItem}
            onDelete={deleteItem}
          />
        )}

        {showSection("units") && (
          <CategoryManagerSection
            title="Satuan"
            description="Pilihan satuan untuk Konsumsi (makanan & minuman) dan Barang Games."
            placeholder="Tambah satuan (mis. ikat, kotak, galon)"
            icon={Scale}
            categories={data.units}
            onAdd={addUnit}
            onUpdate={updateUnit}
            onDelete={deleteUnit}
          />
        )}

        {showSection("categories") && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CategoryManagerSection
              title="Kategori Sumber Dana"
              description="Pilihan sumber uang pada tab Pemasukan."
              placeholder="Tambah sumber (mis. Donatur)"
              categories={data.fundCategories}
              onAdd={addFundCategory}
              onUpdate={updateFundCategory}
              onDelete={deleteFundCategory}
            />

            <CategoryManagerSection
              title="Kategori Pengeluaran"
              description="Pilihan kategori pada tab Pengeluaran."
              placeholder="Tambah kategori (mis. Dokumentasi)"
              categories={data.expenseCategories}
              onAdd={addExpenseCategory}
              onUpdate={updateExpenseCategory}
              onDelete={deleteExpenseCategory}
            />
          </div>
        )}
      </div>
    </div>
  );
}
