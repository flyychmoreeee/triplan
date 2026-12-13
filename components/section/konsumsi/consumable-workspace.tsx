"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type {
  ConsumableEntry,
  ConsumablePageData,
} from "@/lib/consumable-mock";
import {
  ConsumableFormModal,
  type ConsumableFormValues,
} from "./consumable-form-modal";
import { ConsumableListSection } from "./consumable-list-section";
import { ConsumableOverviewSection } from "./consumable-overview-section";

interface ConsumableWorkspaceProps {
  initialData: ConsumablePageData;
}

function createTempId(): string {
  return `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ConsumableWorkspace({ initialData }: ConsumableWorkspaceProps) {
  const [items, setItems] = useState<ConsumableEntry[]>(initialData.items);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ConsumableEntry | null>(null);

  const openAddModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const handleSave = (values: ConsumableFormValues) => {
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
          id: createTempId(),
          ...values,
          picName,
        },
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
            Catat kebutuhan makanan, minuman, snack, dan bumbu selama di villa.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>Tambah Item</span>
        </button>
      </header>

      <ConsumableOverviewSection items={items} />

      <ConsumableListSection
        items={items}
        onTogglePurchased={(id) =>
          setItems((prev) =>
            prev.map((item) =>
              item.id === id ? { ...item, purchased: !item.purchased } : item
            )
          )
        }
        onEdit={(item) => {
          setEditingItem(item);
          setModalOpen(true);
        }}
        onDelete={(id) =>
          setItems((prev) => prev.filter((item) => item.id !== id))
        }
      />

      {/* Floating Action Button untuk HP */}
      <button
        type="button"
        onClick={openAddModal}
        aria-label="Tambah Item Konsumsi"
        className="sm:hidden fixed right-4 bottom-20 z-30 flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" strokeWidth={2.2} />
      </button>

      <ConsumableFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        units={initialData.units}
        members={initialData.members}
        editingItem={editingItem}
        onSubmit={handleSave}
      />
    </div>
  );
}
