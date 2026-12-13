"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DatePicker, Modal, SearchableSelect } from "@/components/ui";
import { formatRupiahInput, parseRupiahInput } from "@/lib/format";
import type { ExpenseEntry, ExpenseInput } from "@/types/finance";
import type { CategoryItem, MemberItem } from "@/types/master-data";

interface ExpenseFormModalProps {
  open: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  members: MemberItem[];
  editingExpense: ExpenseEntry | null;
  onSubmit: (values: ExpenseInput) => Promise<boolean>;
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
  const [submitting, setSubmitting] = useState(false);

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: String(c.id), label: c.name })),
    [categories]
  );
  const memberOptions = useMemo(
    () => members.map((m) => ({ value: String(m.id), label: m.name })),
    [members]
  );
  const statusOptions = useMemo(
    () => [
      { value: "unpaid", label: "Belum dibayar" },
      { value: "paid", label: "Sudah dibayar" },
    ],
    []
  );

  useEffect(() => {
    if (!open) return;

    if (editingExpense) {
      setCategoryId(String(editingExpense.categoryId));
      setDescription(editingExpense.description);
      setAmountInput(formatRupiahInput(String(editingExpense.amount)));
      setPaidAt(editingExpense.paidAt);
      setPaid(editingExpense.paid);
      setPicId(editingExpense.picId ? String(editingExpense.picId) : "");
      setNote(editingExpense.note ?? "");
    } else {
      setCategoryId(categories[0] ? String(categories[0].id) : "");
      setDescription("");
      setAmountInput("");
      setPaidAt(getTodayIso());
      setPaid(false);
      setPicId("");
      setNote("");
    }
  }, [open, editingExpense, categories]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedCategoryId = Number(categoryId);
    const amount = parseRupiahInput(amountInput);
    if (
      !parsedCategoryId ||
      !description.trim() ||
      amount <= 0 ||
      !paidAt ||
      submitting
    ) {
      return;
    }

    setSubmitting(true);
    const ok = await onSubmit({
      categoryId: parsedCategoryId,
      description: description.trim(),
      amount,
      paidAt,
      paid,
      picId: picId ? Number(picId) : null,
      note: note.trim() || null,
    });
    setSubmitting(false);

    if (ok) {
      onClose();
    }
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
            disabled={submitting || categories.length === 0}
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : editingExpense
                ? "Simpan Perubahan"
                : "Simpan Pengeluaran"}
          </button>
        </div>
      }
    >
      {categories.length === 0 ? (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 space-y-2">
          <p>
            Belum ada <strong>Kategori Pengeluaran</strong>. Tambahkan minimal 1
            kategori terlebih dahulu di Pengaturan.
          </p>
          <Link
            href="/pengaturan"
            onClick={onClose}
            className="inline-flex items-center font-semibold underline underline-offset-2"
          >
            Buka Pengaturan →
          </Link>
        </div>
      ) : (
        <form id="expense-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="expense-category"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Kategori *
              </label>
              <SearchableSelect
                id="expense-category"
                value={categoryId}
                onChange={setCategoryId}
                options={categoryOptions}
                placeholder="Pilih kategori"
                searchPlaceholder="Cari kategori..."
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="expense-status"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Status Pembayaran *
              </label>
              <SearchableSelect
                id="expense-status"
                value={paid ? "paid" : "unpaid"}
                onChange={(v) => setPaid(v === "paid")}
                options={statusOptions}
                searchable={false}
              />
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
              <DatePicker
                id="expense-date"
                value={paidAt}
                onChange={setPaidAt}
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
            <SearchableSelect
              id="expense-pic"
              value={picId}
              onChange={setPicId}
              options={memberOptions}
              placeholder="Pilih anggota..."
              searchPlaceholder="Cari nama anggota..."
              allowEmpty
              emptyLabel="Tanpa PIC"
            />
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
      )}
    </Modal>
  );
}
