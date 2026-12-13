"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Modal, SearchableSelect } from "@/components/ui";
import { formatRupiahInput, parseRupiahInput } from "@/lib/format";
import {
  CONSUMABLE_TYPES,
  type ConsumableEntry,
  type ConsumableInput,
  type ConsumableType,
} from "@/types/consumable";
import type { MemberItem, UnitItem } from "@/types/master-data";

interface ConsumableFormModalProps {
  open: boolean;
  onClose: () => void;
  units: UnitItem[];
  members: MemberItem[];
  editingItem: ConsumableEntry | null;
  onSubmit: (values: ConsumableInput) => Promise<boolean>;
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function ConsumableFormModal({
  open,
  onClose,
  units,
  members,
  editingItem,
  onSubmit,
}: ConsumableFormModalProps) {
  const defaultUnit = units[0]?.name ?? "";

  const [name, setName] = useState("");
  const [type, setType] = useState<ConsumableType>("Makanan");
  const [quantityInput, setQuantityInput] = useState("1");
  const [unit, setUnit] = useState(defaultUnit);
  const [unitPriceInput, setUnitPriceInput] = useState("");
  const [totalPriceInput, setTotalPriceInput] = useState("");
  const [store, setStore] = useState("");
  const [picId, setPicId] = useState("");
  const [purchased, setPurchased] = useState(false);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const typeOptions = useMemo(
    () => CONSUMABLE_TYPES.map((t) => ({ value: t, label: t })),
    []
  );
  const statusOptions = useMemo(
    () => [
      { value: "unpurchased", label: "Belum dibeli" },
      { value: "purchased", label: "Sudah dibeli" },
    ],
    []
  );
  const unitOptions = useMemo(
    () => units.map((u) => ({ value: u.name, label: u.name })),
    [units]
  );
  const memberOptions = useMemo(
    () => members.map((m) => ({ value: String(m.id), label: m.name })),
    [members]
  );

  useEffect(() => {
    if (!open) return;

    if (editingItem) {
      setName(editingItem.name);
      setType(editingItem.type);
      setQuantityInput(String(editingItem.quantity));
      setUnit(editingItem.unit);
      setUnitPriceInput(
        editingItem.unitPrice > 0
          ? formatRupiahInput(String(editingItem.unitPrice))
          : ""
      );
      setTotalPriceInput(formatRupiahInput(String(editingItem.totalPrice)));
      setStore(editingItem.store ?? "");
      setPicId(editingItem.picId ? String(editingItem.picId) : "");
      setPurchased(editingItem.purchased);
      setNote(editingItem.note ?? "");
    } else {
      setName("");
      setType("Makanan");
      setQuantityInput("1");
      setUnit(defaultUnit);
      setUnitPriceInput("");
      setTotalPriceInput("");
      setStore("");
      setPicId("");
      setPurchased(false);
      setNote("");
    }
  }, [open, editingItem, defaultUnit]);

  const recalcTotal = (nextQtyStr: string, nextUnitPriceStr: string) => {
    const qty = Number(nextQtyStr.replace(",", "."));
    const unitPrice = parseRupiahInput(nextUnitPriceStr);
    if (qty > 0 && unitPrice > 0) {
      const calculated = Math.round(qty * unitPrice);
      setTotalPriceInput(formatRupiahInput(String(calculated)));
    }
  };

  const handleQuantityChange = (value: string) => {
    setQuantityInput(value);
    recalcTotal(value, unitPriceInput);
  };

  const handleUnitPriceChange = (value: string) => {
    const formatted = formatRupiahInput(value);
    setUnitPriceInput(formatted);
    recalcTotal(quantityInput, formatted);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const quantity = Number(quantityInput.replace(",", "."));
    const unitPrice = parseRupiahInput(unitPriceInput);
    const totalPrice = parseRupiahInput(totalPriceInput);
    const chosenUnit = unit || defaultUnit;

    if (
      !name.trim() ||
      !chosenUnit ||
      Number.isNaN(quantity) ||
      quantity <= 0 ||
      totalPrice < 0 ||
      submitting
    ) {
      return;
    }

    setSubmitting(true);
    const ok = await onSubmit({
      name: name.trim(),
      type,
      quantity,
      unit: chosenUnit,
      unitPrice: unitPrice > 0 ? unitPrice : 0,
      totalPrice,
      store: store.trim() || null,
      picId: picId ? Number(picId) : null,
      purchased,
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
      title={editingItem ? "Ubah Konsumsi" : "Tambah Konsumsi"}
      description="Catat makanan, minuman, snack, atau bumbu untuk di villa."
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
            form="consumable-form"
            disabled={submitting || units.length === 0}
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : editingItem
                ? "Simpan Perubahan"
                : "Simpan Item"}
          </button>
        </div>
      }
    >
      {units.length === 0 ? (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 space-y-2">
          <p>
            Belum ada data <strong>Satuan</strong>. Tambahkan minimal 1 satuan
            terlebih dahulu di Pengaturan.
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
        <form id="consumable-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="cons-name"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Nama Item *
            </label>
            <input
              id="cons-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ayam potong marinasi"
              className={INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="cons-type"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Jenis *
              </label>
              <SearchableSelect
                id="cons-type"
                value={type}
                onChange={(v) => setType(v as ConsumableType)}
                options={typeOptions}
                searchable={false}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cons-status"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Status Belanja *
              </label>
              <SearchableSelect
                id="cons-status"
                value={purchased ? "purchased" : "unpurchased"}
                onChange={(v) => setPurchased(v === "purchased")}
                options={statusOptions}
                searchable={false}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="cons-qty"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Jumlah / Berat *
              </label>
              <input
                id="cons-qty"
                type="number"
                step="any"
                min="0.01"
                required
                value={quantityInput}
                onChange={(e) => handleQuantityChange(e.target.value)}
                placeholder="3"
                className={`${INPUT_CLASS} tabular-nums`}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cons-unit"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Satuan *
              </label>
              <SearchableSelect
                id="cons-unit"
                value={unit}
                onChange={setUnit}
                options={unitOptions}
                placeholder="Pilih satuan"
                searchPlaceholder="Cari satuan..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="cons-unit-price"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Harga Satuan (opsional)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400">
                  Rp
                </span>
                <input
                  id="cons-unit-price"
                  type="text"
                  inputMode="numeric"
                  value={unitPriceInput}
                  onChange={(e) => handleUnitPriceChange(e.target.value)}
                  placeholder="35.000"
                  className={`${INPUT_CLASS} pl-10 tabular-nums`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cons-total-price"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Total Harga *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400">
                  Rp
                </span>
                <input
                  id="cons-total-price"
                  type="text"
                  inputMode="numeric"
                  required
                  value={totalPriceInput}
                  onChange={(e) =>
                    setTotalPriceInput(formatRupiahInput(e.target.value))
                  }
                  placeholder="105.000"
                  className={`${INPUT_CLASS} pl-10 tabular-nums`}
                />
              </div>
              <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                Otomatis dari jumlah × harga satuan, bisa diubah manual.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="cons-store"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Tempat Beli (opsional)
              </label>
              <input
                id="cons-store"
                type="text"
                value={store}
                onChange={(e) => setStore(e.target.value)}
                placeholder="Contoh: Pasar / Indomaret"
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="cons-pic"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Penanggung Jawab (opsional)
              </label>
              <SearchableSelect
                id="cons-pic"
                value={picId}
                onChange={setPicId}
                options={memberOptions}
                placeholder="Pilih anggota..."
                searchPlaceholder="Cari nama anggota..."
                allowEmpty
                emptyLabel="Tanpa PIC"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cons-note"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Catatan (opsional)
            </label>
            <textarea
              id="cons-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Untuk BBQ malam pertama"
              className={`${INPUT_CLASS} min-h-[76px] resize-none`}
            />
          </div>
        </form>
      )}
    </Modal>
  );
}
