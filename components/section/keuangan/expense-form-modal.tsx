"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/ui";
import { formatRupiahInput, parseRupiahInput } from "@/lib/format";
import type { ExpenseEntry } from "@/lib/finance-mock";
import type { CategoryItem, MemberItem } from "@/lib/master-data-mock";

export interface ExpenseFormValues {
  categoryId: string;
  description: string;
  amount: number;
  paidAt: string;
  paid: boolean;
  picId?: string;
  note?: string;
}

interface ExpenseFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  members: MemberItem[];
  editingExpense: ExpenseEntry | null;
  onSubmit: (values: ExpenseFormValues) => void;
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

export function ExpenseFormModal({
  open,
  onClose,
  categories,
  members,
  editingExpense,
  onSubmit,
}: ExpenseFormModalProps) {
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [paidAt, setPaidAt] = useState("");
  const [paid, setPaid] = useState(false);
  const [picId, setPicId] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!open) return;

    if (editingExpense) {
      setCategoryId(editingExpense.categoryId);
      setDescription(editingExpense.description);
      setAmountInput(formatRupiahInput(String(editingExpense.amount)));
      setPaidAt(editingExpense.paidAt);
      setPaid(editingExpense.paid);
      setPicId(editingExpense.picId ?? "");
      setNote(editingExpense.note ?? "");
    } else {
      setCategoryId(categories[0]?.id ?? "");
      setDescription("");
      setAmountInput("");
      setPaidAt(getTodayIso());
      setPaid(false);
      setPicId("");
      setNote("");
    }
  }, [open, editingExpense, categories]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const amount = parseRupiahInput(amountInput);
    if (!categoryId || !description.trim() || amount <= 0 || !paidAt) return;

    onSubmit({
      categoryId,
      description: description.trim(),
      amount,
      paidAt,
      paid,
      picId: picId || undefined,
      note: note.trim() || undefined,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingExpense ? "Ubah Pengeluaran" : "Tambah Pengeluaran"}
      description="Catat pengeluaran di luar konsumsi (sewa villa, transport, dekorasi, dll)."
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
            form="expense-form"
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            {editingExpense ? "Simpan Perubahan" : "Simpan Pengeluaran"}
          </button>
        </div>
      }
    >
      <form id="expense-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="expense-category"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Kategori *
            </label>
            <select
              id="expense-category"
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
              htmlFor="expense-status"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Status Pembayaran *
            </label>
            <select
              id="expense-status"
              value={paid ? "paid" : "unpaid"}
              onChange={(e) => setPaid(e.target.value === "paid")}
              className={INPUT_CLASS}
            >
              <option value="unpaid">Belum dibayar</option>
              <option value="paid">Sudah dibayar</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="expense-desc"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Keterangan *
          </label>
          <input
            id="expense-desc"
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: DP sewa villa 2 malam"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="expense-amount"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Jumlah (Rupiah) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400">
                Rp
              </span>
              <input
                id="expense-amount"
                type="text"
                inputMode="numeric"
                required
                value={amountInput}
                onChange={(e) =>
                  setAmountInput(formatRupiahInput(e.target.value))
                }
                placeholder="1.500.000"
                className={`${INPUT_CLASS} pl-10 tabular-nums`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="expense-date"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tanggal *
            </label>
            <input
              id="expense-date"
              type="date"
              required
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="expense-pic"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Penanggung Jawab / PIC (opsional)
          </label>
          <select
            id="expense-pic"
            value={picId}
            onChange={(e) => setPicId(e.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">— Pilih anggota —</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="expense-note"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Catatan (opsional)
          </label>
          <textarea
            id="expense-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Pelunasan saat check-in"
            className={`${INPUT_CLASS} min-h-[76px] resize-none`}
          />
        </div>
      </form>
    </Modal>
  );
}
