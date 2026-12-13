"use client";

import { useState } from "react";
import { Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import { Pagination } from "@/components/ui";
import type { MemberItem } from "@/types/master-data";

interface MembersSectionProps {
  members: MemberItem[];
  onAdd: (name: string) => Promise<boolean>;
  onUpdate: (id: number, name: string) => Promise<boolean>;
  onToggleMeetingPoint: (id: number) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
}

const PAGE_SIZE = 5;

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function MembersSection({
  members,
  onAdd,
  onUpdate,
  onToggleMeetingPoint,
  onDelete,
}: MembersSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const presentCount = members.filter((m) => m.atMeetingPoint).length;

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedMembers = filteredMembers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newName.trim() || submitting) return;
    setSubmitting(true);
    const ok = await onAdd(newName.trim());
    setSubmitting(false);
    if (ok) {
      setNewName("");
      setIsAdding(false);
    }
  };

  const startEdit = (member: MemberItem) => {
    setConfirmDeleteId(null);
    setEditingId(member.id);
    setEditName(member.name);
  };

  const handleEditSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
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
      aria-label="Data anggota kelas"
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-800 dark:text-zinc-200 shrink-0">
            <Users className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Anggota Kelas
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 tabular-nums">
                {presentCount}/{members.length} di tikum
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Tandai anggota yang sudah hadir di titik kumpul saat hari-H.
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
          className="flex items-center gap-2 p-3 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800"
        >
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nama anggota kelas *"
            className={INPUT_CLASS}
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
          >
            Simpan
          </button>
        </form>
      )}

      {members.length > PAGE_SIZE && (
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
            placeholder="Cari nama anggota..."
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

      {paginatedMembers.length === 0 ? (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 text-center py-6">
          {searchQuery
            ? "Anggota tidak ditemukan."
            : "Belum ada anggota kelas. Ketuk Tambah untuk mulai mencatat."}
        </p>
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80 -mx-1">
          {paginatedMembers.map((member) => {
            const isEditing = editingId === member.id;
            const isConfirmingDelete = confirmDeleteId === member.id;

            if (isEditing) {
              return (
                <li key={member.id} className="py-2.5 px-1">
                  <form
                    onSubmit={handleEditSubmit}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Nama anggota"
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
                key={member.id}
                className="flex items-center justify-between gap-3 py-3 px-1"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={member.atMeetingPoint}
                  onClick={() => void onToggleMeetingPoint(member.id)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left group cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className={`flex items-center justify-center w-5 h-5 rounded-full border-2 shrink-0 transition-colors ${
                      member.atMeetingPoint
                        ? "border-zinc-950 dark:border-white"
                        : "border-zinc-300 dark:border-zinc-600 group-hover:border-zinc-500 dark:group-hover:border-zinc-400"
                    }`}
                  >
                    {member.atMeetingPoint && (
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-950 dark:bg-white" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium truncate transition-colors ${
                        member.atMeetingPoint
                          ? "text-zinc-950 dark:text-zinc-50"
                          : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {member.name}
                    </p>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        member.atMeetingPoint
                          ? "text-emerald-600 dark:text-emerald-400 font-medium"
                          : "text-zinc-400 dark:text-zinc-500"
                      }`}
                    >
                      {member.atMeetingPoint
                        ? "Sudah di tikum"
                        : "Belum di tikum"}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  {isConfirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => void handleDelete(member.id)}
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
                        onClick={() => startEdit(member)}
                        aria-label={`Ubah ${member.name}`}
                        className="flex items-center justify-center w-9 h-9 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.8} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(member.id)}
                        aria-label={`Hapus ${member.name}`}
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
        totalItems={filteredMembers.length}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />
    </section>
  );
}
