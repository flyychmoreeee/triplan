"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { Modal, SearchableSelect } from "@/components/ui";
import {
  detectLinkPlatform,
  getPlatformLabel,
  normalizeLinkUrl,
} from "@/lib/games-utils";
import type {
  GameEntry,
  GameInput,
  GameItemPivot,
  GameLinkPlatform,
} from "@/types/games";
import type { GamePropItem } from "@/types/master-data";

interface DraftLink {
  key: string;
  url: string;
  platform: GameLinkPlatform;
}

interface GameFormModalProps {
  open: boolean;
  onClose: () => void;
  masterItems: GamePropItem[];
  editingGame: GameEntry | null;
  onSubmit: (values: GameInput) => Promise<boolean>;
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function GameFormModal({
  open,
  onClose,
  masterItems,
  editingGame,
  onSubmit,
}: GameFormModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [durationInput, setDurationInput] = useState("30");
  const [submitting, setSubmitting] = useState(false);

  // Links state
  const [links, setLinks] = useState<DraftLink[]>([]);
  const [linkUrlInput, setLinkUrlInput] = useState("");

  // Items pivot state
  const [selectedItems, setSelectedItems] = useState<GameItemPivot[]>([]);
  const [pickerItemId, setPickerItemId] = useState("");
  const [pickerQty, setPickerQty] = useState("1");

  const itemOptions = useMemo(
    () =>
      masterItems.map((item) => ({
        value: String(item.id),
        label: item.name,
        hint: item.unitName,
      })),
    [masterItems]
  );

  useEffect(() => {
    if (!open) return;

    if (editingGame) {
      setName(editingGame.name);
      setDescription(editingGame.description);
      setDurationInput(String(editingGame.durationMinutes));
      setLinks(
        editingGame.links.map((l) => ({
          key: `link-${l.id}`,
          url: l.url,
          platform: l.platform,
        }))
      );
      setSelectedItems(editingGame.items);
    } else {
      setName("");
      setDescription("");
      setDurationInput("30");
      setLinks([]);
      setSelectedItems([]);
    }

    setLinkUrlInput("");
    setPickerItemId(masterItems[0] ? String(masterItems[0].id) : "");
    setPickerQty("1");
  }, [open, editingGame, masterItems]);

  const handleAddLink = () => {
    const normalized = normalizeLinkUrl(linkUrlInput);
    if (!normalized) return;

    setLinks((prev) => {
      if (prev.some((l) => l.url === normalized)) return prev;
      return [
        ...prev,
        {
          key: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          url: normalized,
          platform: detectLinkPlatform(normalized),
        },
      ];
    });
    setLinkUrlInput("");
  };

  const handleAddItem = () => {
    const parsedId = Number(pickerItemId);
    const masterItem = masterItems.find((i) => i.id === parsedId);
    const qty = Math.max(1, Math.floor(Number(pickerQty) || 1));
    if (!masterItem) return;

    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.itemId === masterItem.id);
      if (existing) {
        return prev.map((i) =>
          i.itemId === masterItem.id
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [
        ...prev,
        {
          itemId: masterItem.id,
          itemName: masterItem.name,
          unit: masterItem.unitName,
          quantity: qty,
          prepared: false,
        },
      ];
    });
    setPickerQty("1");
  };

  const updateItemQty = (itemId: number, delta: number) => {
    setSelectedItems((prev) =>
      prev
        .map((item) =>
          item.itemId === itemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const durationMinutes = Math.max(1, Math.floor(Number(durationInput) || 0));
    if (
      !name.trim() ||
      !description.trim() ||
      durationMinutes <= 0 ||
      submitting
    ) {
      return;
    }

    const finalLinks = links.map((l) => ({ url: l.url, platform: l.platform }));
    const pendingUrl = normalizeLinkUrl(linkUrlInput);
    if (pendingUrl && !finalLinks.some((l) => l.url === pendingUrl)) {
      finalLinks.push({
        url: pendingUrl,
        platform: detectLinkPlatform(pendingUrl),
      });
    }

    setSubmitting(true);
    const ok = await onSubmit({
      name: name.trim(),
      description: description.trim(),
      durationMinutes,
      links: finalLinks,
      items: selectedItems.map((i) => ({
        itemId: i.itemId,
        quantity: i.quantity,
        prepared: i.prepared,
      })),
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
      title={editingGame ? "Ubah Game" : "Tambah Game"}
      description="Catat cara main, durasi, link referensi, dan barang yang dibutuhkan."
      maxWidthClass="sm:max-w-xl"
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
            form="game-form"
            disabled={submitting}
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : editingGame
                ? "Simpan Perubahan"
                : "Simpan Game"}
          </button>
        </div>
      }
    >
      <form id="game-form" onSubmit={handleSubmit} className="space-y-5">
        {/* Nama & Durasi */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="sm:col-span-2 space-y-1.5">
            <label
              htmlFor="game-name"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Nama Game *
            </label>
            <input
              id="game-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Estafet Air Gelas Bocor"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="game-duration"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Durasi (menit) *
            </label>
            <input
              id="game-duration"
              type="number"
              min="1"
              required
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              placeholder="30"
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        {/* Deskripsi */}
        <div className="space-y-1.5">
          <label
            htmlFor="game-desc"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Deskripsi / Cara Main *
          </label>
          <textarea
            id="game-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan aturan singkat dan cara bermain..."
            className={`${INPUT_CLASS} min-h-[88px] resize-none`}
          />
        </div>

        {/* Link Referensi */}
        <div className="space-y-2">
          <label
            htmlFor="game-link-input"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Link Referensi (TikTok, Instagram, YouTube)
          </label>
          <div className="flex items-center gap-2">
            <input
              id="game-link-input"
              type="text"
              value={linkUrlInput}
              onChange={(e) => setLinkUrlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddLink();
                }
              }}
              placeholder="Tempel link TikTok / IG / YouTube..."
              className={INPUT_CLASS}
            />
            <button
              type="button"
              onClick={handleAddLink}
              aria-label="Tambah link referensi"
              className="inline-flex items-center justify-center min-h-[44px] px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Tersimpan otomatis saat submit, atau tekan + untuk menambah lebih dari satu link.
          </p>

          {links.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {links.map((link) => (
                <li
                  key={link.key}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="px-2 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 font-semibold text-zinc-700 dark:text-zinc-300 shrink-0">
                      {getPlatformLabel(link.platform)}
                    </span>
                    <span className="text-zinc-500 dark:text-zinc-400 truncate">
                      {link.url}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLinks((prev) => prev.filter((l) => l.key !== link.key))
                    }
                    aria-label="Hapus link"
                    className="text-zinc-400 hover:text-red-600 dark:hover:text-red-400 shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Barang yang Dibutuhkan (Pivot GAME_ITEM) */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Barang yang Dibutuhkan
          </span>

          {masterItems.length === 0 ? (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Belum ada master Barang Games.{" "}
              <Link
                href="/pengaturan"
                onClick={onClose}
                className="font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-2"
              >
                Tambah di Pengaturan
              </Link>{" "}
              jika game membutuhkan perlengkapan.
            </p>
          ) : (
            <div className="grid grid-cols-12 gap-2">
              <SearchableSelect
                value={pickerItemId}
                onChange={setPickerItemId}
                options={itemOptions}
                placeholder="Pilih barang..."
                searchPlaceholder="Cari barang..."
                ariaLabel="Pilih barang"
                className="col-span-7"
              />
              <input
                type="number"
                min="1"
                value={pickerQty}
                onChange={(e) => setPickerQty(e.target.value)}
                aria-label="Jumlah barang"
                placeholder="Jml"
                className={`${INPUT_CLASS} col-span-3 tabular-nums`}
              />
              <button
                type="button"
                onClick={handleAddItem}
                aria-label="Tambahkan barang"
                className="col-span-2 inline-flex items-center justify-center min-h-[44px] rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          )}

          {selectedItems.length > 0 && (
            <ul className="space-y-1.5 pt-1">
              {selectedItems.map((item) => (
                <li
                  key={item.itemId}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800 text-xs"
                >
                  <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
                    {item.itemName}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateItemQty(item.itemId, -1)}
                      aria-label={`Kurangi ${item.itemName}`}
                      className="flex items-center justify-center w-7 h-7 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="min-w-[44px] text-center font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                      {item.quantity} {item.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateItemQty(item.itemId, 1)}
                      aria-label={`Tambah ${item.itemName}`}
                      className="flex items-center justify-center w-7 h-7 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </form>
    </Modal>
  );
}
