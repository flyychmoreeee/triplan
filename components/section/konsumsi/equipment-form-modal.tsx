"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui";
import type { EquipmentEntry } from "@/types/consumable";

interface EquipmentFormModalProps {
  open: boolean;
  onClose: () => void;
  editingEquipment: EquipmentEntry | null;
  onSubmit: (name: string) => Promise<boolean>;
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function EquipmentFormModal({
  open,
  onClose,
  editingEquipment,
  onSubmit,
}: EquipmentFormModalProps) {
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(editingEquipment ? editingEquipment.name : "");
  }, [open, editingEquipment]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || submitting) return;

    setSubmitting(true);
    const ok = await onSubmit(name.trim());
    setSubmitting(false);

    if (ok) {
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingEquipment ? "Ubah Perlengkapan" : "Tambah Perlengkapan"}
      description="Catat alat masak atau keperluan dapur yang perlu dibawa ke villa."
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            form="equipment-form"
            disabled={submitting}
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : editingEquipment
                ? "Simpan Perubahan"
                : "Simpan Perlengkapan"}
          </button>
        </div>
      }
    >
      <form id="equipment-form" onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1.5">
          <label
            htmlFor="eq-name"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Nama Perlengkapan *
          </label>
          <input
            id="eq-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Wajan, Kompor portable, Pisau"
            className={INPUT_CLASS}
          />
        </div>
      </form>
    </Modal>
  );
}
