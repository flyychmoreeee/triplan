"use client";

import { useState } from "react";
import { AlertCircle, Plus, RefreshCw, X } from "lucide-react";
import { useConsumable } from "@/hooks";
import type {
  ConsumableEntry,
  ConsumableInput,
  EquipmentEntry,
} from "@/types/consumable";
import { ConsumableFormModal } from "./consumable-form-modal";
import { ConsumableListSection } from "./consumable-list-section";
import { ConsumableOverviewSection } from "./consumable-overview-section";
import { EquipmentFormModal } from "./equipment-form-modal";
import { EquipmentListSection } from "./equipment-list-section";

type ConsumableTab = "konsumsi" | "perlengkapan";

function ConsumableSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-40 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800" />
      <div className="h-44 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="space-y-2.5">
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      </div>
    </div>
  );
}

export function ConsumableWorkspace() {
  const [activeTab, setActiveTab] = useState<ConsumableTab>("konsumsi");
  const {
    data,
    isLoading,
    isError,
    refetch,
    error,
    clearError,
    addConsumable,
    updateConsumable,
    toggleConsumablePurchased,
    deleteConsumable,
    addEquipment,
    updateEquipment,
    toggleEquipmentPrepared,
    deleteEquipment,
  } = useConsumable();

  const [consumableModalOpen, setConsumableModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ConsumableEntry | null>(null);

  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] =
    useState<EquipmentEntry | null>(null);

  if (isLoading) {
    return <ConsumableSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gagal memuat data konsumsi dari database.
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

  const { items, equipments, units, members } = data;

  const openAddModal = () => {
    if (activeTab === "konsumsi") {
      setEditingItem(null);
      setConsumableModalOpen(true);
    } else {
      setEditingEquipment(null);
      setEquipmentModalOpen(true);
    }
  };

  const handleSaveConsumable = async (
    values: ConsumableInput
  ): Promise<boolean> => {
    if (editingItem) {
      return updateConsumable(editingItem.id, values);
    }
    return addConsumable(values);
  };

  const handleSaveEquipment = async (name: string): Promise<boolean> => {
    if (editingEquipment) {
      return updateEquipment(editingEquipment.id, name);
    }
    return addEquipment(name);
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Konsumsi
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Catat makanan, minuman, serta checklist perlengkapan alat masak.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>
            {activeTab === "konsumsi" ? "Tambah Item" : "Tambah Perlengkapan"}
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

      <div
        role="tablist"
        aria-label="Tab konsumsi"
        className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "konsumsi"}
          onClick={() => setActiveTab("konsumsi")}
          className={`min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === "konsumsi"
              ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          Makanan & Minuman ({items.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "perlengkapan"}
          onClick={() => setActiveTab("perlengkapan")}
          className={`min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === "perlengkapan"
              ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          Perlengkapan ({equipments.length})
        </button>
      </div>

      {activeTab === "konsumsi" ? (
        <div className="space-y-6">
          <ConsumableOverviewSection items={items} />

          <ConsumableListSection
            items={items}
            onTogglePurchased={toggleConsumablePurchased}
            onEdit={(item) => {
              setEditingItem(item);
              setConsumableModalOpen(true);
            }}
            onDelete={deleteConsumable}
          />
        </div>
      ) : (
        <EquipmentListSection
          equipments={equipments}
          onTogglePrepared={toggleEquipmentPrepared}
          onEdit={(eq) => {
            setEditingEquipment(eq);
            setEquipmentModalOpen(true);
          }}
          onDelete={deleteEquipment}
        />
      )}

      <button
        type="button"
        onClick={openAddModal}
        aria-label={
          activeTab === "konsumsi"
            ? "Tambah Item Konsumsi"
            : "Tambah Perlengkapan"
        }
        className="sm:hidden fixed right-4 bottom-20 z-30 flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" strokeWidth={2.2} />
      </button>

      <ConsumableFormModal
        open={consumableModalOpen}
        onClose={() => setConsumableModalOpen(false)}
        units={units}
        members={members}
        editingItem={editingItem}
        onSubmit={handleSaveConsumable}
      />

      <EquipmentFormModal
        open={equipmentModalOpen}
        onClose={() => setEquipmentModalOpen(false)}
        editingEquipment={editingEquipment}
        onSubmit={handleSaveEquipment}
      />
    </div>
  );
}
