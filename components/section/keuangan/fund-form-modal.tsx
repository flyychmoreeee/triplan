"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui";
import { formatRupiahInput, parseRupiahInput } from "@/lib/format";
import type { FundEntry } from "@/lib/finance-mock";
import type { CategoryItem } from "@/lib/master-data-mock";

export interface FundFormValues {
  categoryId: string;
  description: string;
  amount: number;
  receivedAt: string;
  note?: string;
}

interface FundFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  editingFund: FundEntry | null;
  onSubmit: (values: FundFormValues) => void;
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function FundFormModal({
  open,
  onClose,
  categories,
  editingFund,
  onSubmit,
}: FundFormModalProps) {
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [receivedAt, setReceivedAt] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;

    if (editingFund) {
      setCategoryId(editingFund.categoryId);
      setDescription(editingFund.description);
      setAmountInput(formatRupiahInput(String(editingFund.amount)));
      setReceivedAt(editingFund.receivedAt);
      setNote(editingFund.note ?? "");
    } else {
      setCategoryId(categories[0]?.id ?? "");
      setDescription("");
      setAmountInput("");
      setReceivedAt(getTodayIso());
      setNote("");
    }
  }, [open, editingFund, categories]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const amount = parseRupiahInput(amountInput);
    if (!categoryId || !description.trim() || amount <= 0 || !receivedAt) return;

    onSubmit({
      categoryId,
      description: description.trim(),
      amount,
      receivedAt,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingFund ? "Ubah Pemasukan" : "Tambah Pemasukan"}
      description="Catat asal uang yang masuk untuk dana liburan kelas."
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
            form="fund-form"
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            {editingFund ? "Simpan Perubahan" : "Simpan Pemasukan"}
          </button>
        </div>
      }
    >
      <form id="fund-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="fund-category"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Sumber Dana *
          </label>
          <select
            id="fund-category"
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={INPUT_CLASS}
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="fund-desc"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Keterangan *
          </label>
          <input
            id="fund-desc"
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: Juara 1 lomba kebersihan kelas"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="fund-amount"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Jumlah (Rupiah) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400">
                Rp
              </span>
              <input
                id="fund-amount"
                type="text"
                inputMode="numeric"
                required
                value={amountInput}
                onChange={(e) =>
                  setAmountInput(formatRupiahInput(e.target.value))
                }
                placeholder="500.000"
                className={`${INPUT_CLASS} pl-10 tabular-nums`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="fund-date"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tanggal *
            </label>
            <input
              id="fund-date"
              type="date"
              required
              value={receivedAt}
              onChange={(e) => setReceivedAt(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="fund-note"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Catatan (opsional)
          </label>
          <textarea
            id="fund-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Diterima dari wali kelas"
            className={`${INPUT_CLASS} min-h-[76px] resize-none`}
          />
        </div>
      </form>
    </Modal>
  );
}
