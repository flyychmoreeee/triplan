"use client";

import { useEffect, useMemo, useState } from "react";
import { DatePicker, Modal, SearchableSelect } from "@/components/ui";
import type { MemberItem } from "@/types/master-data";
import type {
  GameOption,
  RundownEntry,
  RundownInput,
} from "@/types/rundown";

interface RundownFormModalProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  members: MemberItem[];
  games: GameOption[];
  editingItem: RundownEntry | null;
  onSubmit: (values: RundownInput) => Promise<boolean>;
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function RundownFormModal({
  open,
  onClose,
  defaultDate,
  members,
  games,
  editingItem,
  onSubmit,
}: RundownFormModalProps) {
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("");
  const [activity, setActivity] = useState("");
  const [location, setLocation] = useState("");
  const [picId, setPicId] = useState("");
  const [gameId, setGameId] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const memberOptions = useMemo(
    () => members.map((m) => ({ value: String(m.id), label: m.name })),
    [members]
  );
  const gameOptions = useMemo(
    () => games.map((g) => ({ value: String(g.id), label: g.name })),
    [games]
  );

  useEffect(() => {
    if (!open) return;

    if (editingItem) {
      setDate(editingItem.date);
      setStartTime(editingItem.startTime);
      setEndTime(editingItem.endTime ?? "");
      setActivity(editingItem.activity);
      setLocation(editingItem.location ?? "");
      setPicId(editingItem.picId ? String(editingItem.picId) : "");
      setGameId(editingItem.gameId ? String(editingItem.gameId) : "");
      setNote(editingItem.note ?? "");
    } else {
      setDate(defaultDate);
      setStartTime("09:00");
      setEndTime("");
      setActivity("");
      setLocation("");
      setPicId("");
      setGameId("");
      setNote("");
    }
  }, [open, editingItem, defaultDate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!date || !startTime || !activity.trim() || submitting) return;

    setSubmitting(true);
    const ok = await onSubmit({
      date,
      startTime,
      endTime: endTime || null,
      activity: activity.trim(),
      location: location.trim() || null,
      picId: picId ? Number(picId) : null,
      gameId: gameId ? Number(gameId) : null,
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
      title={editingItem ? "Ubah Kegiatan" : "Tambah Kegiatan Rundown"}
      description="Kegiatan akan otomatis diurutkan berdasarkan tanggal dan jam."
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
            form="rundown-form"
            disabled={submitting}
            className="min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting
              ? "Menyimpan..."
              : editingItem
                ? "Simpan Perubahan"
                : "Simpan Kegiatan"}
          </button>
        </div>
      }
    >
      <form id="rundown-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="rd-activity"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Nama Kegiatan *
          </label>
          <input
            id="rd-activity"
            type="text"
            required
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
            placeholder="Contoh: BBQ & Api Unggun"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="rd-date"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tanggal *
            </label>
            <DatePicker id="rd-date" value={date} onChange={setDate} />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rd-start"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Jam Mulai *
            </label>
            <input
              id="rd-start"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="rd-end"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Jam Selesai
            </label>
            <input
              id="rd-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className={`${INPUT_CLASS} tabular-nums`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="rd-location"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Lokasi (opsional)
          </label>
          <input
            id="rd-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Contoh: Halaman belakang villa"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="space-y-1.5">
            <label
              htmlFor="rd-pic"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Penanggung Jawab / PIC
            </label>
            <SearchableSelect
              id="rd-pic"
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
              htmlFor="rd-game"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Game Terkait (opsional)
            </label>
            <SearchableSelect
              id="rd-game"
              value={gameId}
              onChange={setGameId}
              options={gameOptions}
              placeholder="Pilih game..."
              searchPlaceholder="Cari nama game..."
              allowEmpty
              emptyLabel="Tidak ada game"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="rd-note"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Catatan (opsional)
          </label>
          <textarea
            id="rd-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Contoh: Siapkan arang sore hari"
            className={`${INPUT_CLASS} min-h-[76px] resize-none`}
          />
        </div>
      </form>
    </Modal>
  );
}
