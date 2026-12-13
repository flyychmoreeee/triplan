"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type {
  ConsumableEntry,
  ConsumablePageData,
  EquipmentEntry,
} from "@/lib/consumable-mock";
import {
  ConsumableFormModal,
  type ConsumableFormValues,
} from "./consumable-form-modal";
import { ConsumableListSection } from "./consumable-list-section";
import { ConsumableOverviewSection } from "./consumable-overview-section";
import { EquipmentFormModal } from "./equipment-form-modal";
import { EquipmentListSection } from "./equipment-list-section";

interface ConsumableWorkspaceProps {
  initialData: ConsumablePageData;
}

type ConsumableTab = "konsumsi" | "perlengkapan";

function createTempId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ConsumableWorkspace({ initialData }: ConsumableWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<ConsumableTab>("konsumsi");
  const [items, setItems] = useState<ConsumableEntry[]>(initialData.items);
  const [equipments, setEquipments] = useState<EquipmentEntry[]>(
    initialData.equipments
  );

  const [consumableModalOpen, setConsumableModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ConsumableEntry | null>(null);

  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] =
    useState<EquipmentEntry | null>(null);

  const openAddModal = () => {
    if (activeTab === "konsumsi") {
      setEditingItem(null);
      setConsumableModalOpen(true);
    } else {
      setEditingEquipment(null);
      setEquipmentModalOpen(true);
    }
  };

  const handleSaveConsumable = (values: ConsumableFormValues) => {
    const picName = values.picId
      ? initialData.members.find((m) => m.id === values.picId)?.name
      : undefined;

    if (editingItem) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingItem.id ? { ...item, ...values, picName } : item
        )
      );
    } else {
      setItems((prev) => [
        {
          id: createTempId("c"),
          ...values,
          picName,
        },
        ...prev,
      ]);
    }
  };

  const handleSaveEquipment = (name: string) => {
    if (editingEquipment) {
      setEquipments((prev) =>
        prev.map((eq) => (eq.id === editingEquipment.id ? { ...eq, name } : eq))
      );
    } else {
      setEquipments((prev) => [
        { id: createTempId("eq"), name, prepared: false },
        ...prev,
      ]);
    }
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

      {/* Tab Switcher: Makanan & Minuman / Perlengkapan */}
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
            onTogglePurchased={(id) =>
              setItems((prev) =>
                prev.map((item) =>
                  item.id === id
                    ? { ...item, purchased: !item.purchased }
                    : item
                )
              )
            }
            onEdit={(item) => {
              setEditingItem(item);
              setConsumableModalOpen(true);
            }}
            onDelete={(id) =>
              setItems((prev) => prev.filter((item) => item.id !== id))
            }
          />
        </div>
      ) : (
        <EquipmentListSection
          equipments={equipments}
          onTogglePrepared={(id) =>
            setEquipments((prev) =>
              prev.map((eq) =>
                eq.id === id ? { ...eq, prepared: !eq.prepared } : eq
              )
            )
          }
          onEdit={(eq) => {
            setEditingEquipment(eq);
            setEquipmentModalOpen(true);
          }}
          onDelete={(id) =>
            setEquipments((prev) => prev.filter((eq) => eq.id !== id))
          }
        />
      )}

      {/* Floating Action Button untuk HP */}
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
        units={initialData.units}
        members={initialData.members}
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
