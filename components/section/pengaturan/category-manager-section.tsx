"use client";

import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Pencil, Plus, Search, Tag, Trash2, X } from "lucide-react";
import { Pagination } from "@/components/ui";
import type { CategoryItem } from "@/types/master-data";

interface CategoryManagerSectionProps {
  title: string;
  description: string;
  placeholder: string;
  categories: CategoryItem[];
  icon?: LucideIcon;
  onAdd: (name: string) => Promise<boolean>;
  onUpdate: (id: number, name: string) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
}

const PAGE_SIZE = 5;

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function CategoryManagerSection({
  title,
  description,
  placeholder,
  categories,
  icon: Icon = Tag,
  onAdd,
  onUpdate,
  onDelete,
}: CategoryManagerSectionProps) {
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / PAGE_SIZE)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedCategories = filteredCategories.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newName.trim() || submitting) return;
    setSubmitting(true);
    const ok = await onAdd(newName.trim());
    setSubmitting(false);
    if (ok) {
      setNewName("");
    }
  };

  const handleEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (editingId === null || !editName.trim() || submitting) return;
    setSubmitting(true);
    const ok = await onUpdate(editingId, editName.trim());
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
      aria-label={title}
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-4"
    >
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-800 dark:text-zinc-200 shrink-0">
          <Icon className="w-4 h-4" strokeWidth={1.8} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {title}
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 tabular-nums">
              {categories.length}
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            {description}
          </p>
        </div>
      </div>

      <form onSubmit={handleAdd} className="flex items-center gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={placeholder}
          className={INPUT_CLASS}
        />
        <button
          type="submit"
          disabled={submitting}
          aria-label={`Tambah ${title}`}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span className="hidden sm:inline">Tambah</span>
        </button>
      </form>

      {categories.length > PAGE_SIZE && (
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
            placeholder={`Cari ${title.toLowerCase()}...`}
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

      {paginatedCategories.length === 0 ? (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center py-4">
          {searchQuery ? "Data tidak ditemukan." : "Belum ada data."}
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80 -mx-1">
          {paginatedCategories.map((cat) => {
            const isEditing = editingId === cat.id;
            const isConfirmingDelete = confirmDeleteId === cat.id;

            if (isEditing) {
              return (
                <li key={cat.id} className="py-2.5 px-1">
                  <form
                    onSubmit={handleEdit}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className={INPUT_CLASS}
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="min-h-[40px] px-3.5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium disabled:opacity-50 shrink-0 cursor-pointer"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="Batal ubah"
                      className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </form>
                </li>
              );
            }

            return (
              <li
                key={cat.id}
                className="flex items-center justify-between gap-3 py-2.5 px-1"
              >
                <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate">
                  {cat.name}
                </span>

                <div className="flex items-center gap-1 shrink-0">
                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDelete(cat.id)}
                        className="min-h-[34px] px-3 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        Hapus
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(null);
                          setEditingId(cat.id);
                          setEditName(cat.name);
                        }}
                        aria-label={`Ubah ${cat.name}`}
                        className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(cat.id)}
                        aria-label={`Hapus ${cat.name}`}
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
        totalItems={filteredCategories.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </section>
  );
}
