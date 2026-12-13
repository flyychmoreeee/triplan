"use client";

import { useMemo, useState } from "react";
import { Package, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Pagination, SearchableSelect } from "@/components/ui";
import type { GamePropItem, UnitItem } from "@/types/master-data";

interface ItemsSectionProps {
  items: GamePropItem[];
  units: UnitItem[];
  onAdd: (name: string, unitId: number) => Promise<boolean>;
  onUpdate: (id: number, name: string, unitId: number) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
}

const PAGE_SIZE = 5;

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function ItemsSection({
  items,
  units,
  onAdd,
  onUpdate,
  onDelete,
}: ItemsSectionProps) {
  const defaultUnitId = units[0] ? String(units[0].id) : "";
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newUnitId, setNewUnitId] = useState<string>(defaultUnitId);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editUnitId, setEditUnitId] = useState<string>(defaultUnitId);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const unitOptions = useMemo(
    () => units.map((u) => ({ value: String(u.id), label: u.name })),
    [units]
  );

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = filteredItems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const effectiveNewUnitId = newUnitId || defaultUnitId;

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedUnitId = Number(effectiveNewUnitId);
    if (!newName.trim() || !parsedUnitId || submitting) return;
    setSubmitting(true);
    const ok = await onAdd(newName.trim(), parsedUnitId);
    setSubmitting(false);
    if (ok) {
      setNewName("");
      setNewUnitId(defaultUnitId);
      setIsAdding(false);
    }
  };

  const startEdit = (item: GamePropItem) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditName(item.name);
    setEditUnitId(String(item.unitId));
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsedUnitId = Number(editUnitId || defaultUnitId);
    if (editingId === null || !editName.trim() || !parsedUnitId || submitting) {
      return;
    }
    setSubmitting(true);
    const ok = await onUpdate(editingId, editName.trim(), parsedUnitId);
    setSubmitting(false);
    if (ok) {
      setEditingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (submitting) return;
    setSubmitting(true);
    await onDelete(id);
    setSubmitting(false);
    setConfirmDeleteId(null);
  };

  return (
    <section
      aria-label="Data barang games"
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-800 dark:text-zinc-200 shrink-0">
            <Package className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Barang Games
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 tabular-nums">
                {items.length}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Daftar perlengkapan games (tanpa biaya/harga) untuk dipilih di menu
              Games.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsAdding((prev) => !prev);
            setEditingId(null);
          }}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shrink-0 cursor-pointer"
        >
          {isAdding ? (
            <>
              <X className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Batal</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Tambah</span>
            </>
          )}
        </button>
      </div>

      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="p-4 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 space-y-3"
        >
          {units.length === 0 ? (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Tambahkan minimal 1 data <strong>Satuan</strong> terlebih dahulu
              sebelum mencatat barang games.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nama barang (mis. Gelas plastik) *"
                  className={`${INPUT_CLASS} sm:col-span-2`}
                />
                <SearchableSelect
                  value={effectiveNewUnitId}
                  onChange={setNewUnitId}
                  options={unitOptions}
                  placeholder="Pilih satuan"
                  searchPlaceholder="Cari satuan..."
                  ariaLabel="Satuan barang"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  Simpan Barang
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {items.length > PAGE_SIZE && (
        <div className="relative">
          <Search
            className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.8}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama barang..."
            className="w-full h-10 pl-10 pr-9 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setPage(1);
              }}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {paginatedItems.length === 0 ? (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center py-6">
          {searchQuery
            ? "Barang tidak ditemukan."
            : "Belum ada data barang. Ketuk Tambah untuk mulai mencatat."}
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80 -mx-1">
          {paginatedItems.map((item) => {
            const isEditing = editingId === item.id;
            const isConfirmingDelete = confirmDeleteId === item.id;

            if (isEditing) {
              return (
                <li key={item.id} className="py-3 px-1">
                  <form onSubmit={handleEditSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="Nama barang"
                        className={`${INPUT_CLASS} sm:col-span-2`}
                      />
                      <SearchableSelect
                        value={editUnitId}
                        onChange={setEditUnitId}
                        options={unitOptions}
                        placeholder="Pilih satuan"
                        searchPlaceholder="Cari satuan..."
                        ariaLabel="Satuan barang"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[38px] px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="min-h-[38px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                </li>
              );
            }

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3 px-1"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <p className="text-sm font-medium text-zinc-950 dark:text-zinc-50 truncate">
                    {item.name}
                  </p>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 shrink-0">
                    {item.unitName}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDelete(item.id)}
                        className="min-h-[36px] px-3 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Ubah ${item.name}`}
                        className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Hapus ${item.name}`}
                        className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Pagination
        page={safePage}
        totalItems={filteredItems.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </section>
  );
}
