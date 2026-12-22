"use client";

import { useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Gamepad2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  generateRundownAiAction,
  reviseRundownAiAction,
} from "@/actions/rundown.actions";
import { DatePicker, Modal, SearchableSelect } from "@/components/ui";
import { formatDayHeading } from "@/lib/rundown-utils";
import type { TripInfo } from "@/types/master-data";
import type {
  GameOption,
  RundownAiChatMessage,
  RundownAiDraftItem,
  RundownAiDraftPayload,
  RundownAiPace,
  RundownBatchMode,
  RundownInput,
} from "@/types/rundown";

interface RundownAiModalProps {
  open: boolean;
  onClose: () => void;
  trip: TripInfo;
  games: GameOption[];
  membersCount: number;
  existingCount: number;
  onApplyBatch: (
    mode: RundownBatchMode,
    items: RundownInput[]
  ) => Promise<boolean>;
}

const INPUT_CLASS =
  "w-full min-h-[42px] px-3 py-2 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-xs sm:text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

const PACE_OPTIONS: { value: RundownAiPace; label: string; desc: string }[] = [
  { value: "santai", label: "Santai", desc: "Banyak waktu bebas & istirahat" },
  { value: "seimbang", label: "Seimbang", desc: "Pas antara games & santai" },
  { value: "padat", label: "Padat", desc: "Aktivitas & games maksimal" },
];

const QUICK_REVISIONS = [
  "Buat jadwal sore lebih santai",
  "Tambahkan jeda istirahat lebih longgar",
  "Sisipkan sesi foto bersama & tukar kado",
];

function createDraftKey(idx: number): string {
  return `ai-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

function toDraftItems(items: RundownAiDraftPayload[]): RundownAiDraftItem[] {
  return items.map((item, idx) => ({
    ...item,
    key: createDraftKey(idx),
  }));
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function RundownAiModal({
  open,
  onClose,
  trip,
  games,
  membersCount,
  existingCount,
  onApplyBatch,
}: RundownAiModalProps) {
  const [step, setStep] = useState<"form" | "preview">("form");

  // Stage 1: Brief form state
  const [departureTime, setDepartureTime] = useState("07:00");
  const [checkoutTime, setCheckoutTime] = useState("12:00");
  const [pace, setPace] = useState<RundownAiPace>("seimbang");
  const [notes, setNotes] = useState("");

  // Stage 2: Preview + Manual Edit + Revision Chat state
  const [draftItems, setDraftItems] = useState<RundownAiDraftItem[]>([]);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<RundownAiChatMessage[]>([]);
  const [revisionInput, setRevisionInput] = useState("");
  const [applyMode, setApplyMode] = useState<RundownBatchMode>(() =>
    existingCount > 0 ? "append" : "replace"
  );

  // Async states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRevising, setIsRevising] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const gameNameById = useMemo(
    () => new Map(games.map((g) => [g.id, g.name])),
    [games]
  );

  const gameSelectOptions = useMemo(
    () => [
      { value: "", label: "Tidak ada game terkait" },
      ...games.map((g) => ({ value: String(g.id), label: g.name })),
    ],
    [games]
  );

  const groupedDraft = useMemo(() => {
    const sorted = [...draftItems].sort((a, b) => {
      const d = a.date.localeCompare(b.date);
      if (d !== 0) return d;
      return a.startTime.localeCompare(b.startTime);
    });

    const map = new Map<string, RundownAiDraftItem[]>();
    for (const item of sorted) {
      const list = map.get(item.date);
      if (list) list.push(item);
      else map.set(item.date, [item]);
    }

    return Array.from(map.entries()).map(([date, items], idx) => ({
      date,
      heading: formatDayHeading(date, idx + 1),
      items,
    }));
  }, [draftItems]);

  const handleClose = () => {
    if (isGenerating || isRevising || isApplying) return;
    onClose();
  };

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isGenerating) return;

    setError(null);
    setIsGenerating(true);
    const res = await generateRundownAiAction({
      departureTime,
      checkoutTime,
      pace,
      notes,
    });
    setIsGenerating(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setDraftItems(toDraftItems(res.data.items));
    setEditingKey(null);
    setChatHistory([{ role: "assistant", content: res.data.reply }]);
    setApplyMode(existingCount > 0 ? "append" : "replace");
    setStep("preview");
  };

  const handleRevise = async (customInstruction?: string) => {
    const instruction = (customInstruction ?? revisionInput).trim();
    if (!instruction || isRevising || draftItems.length === 0) return;

    setError(null);
    setEditingKey(null);
    setIsRevising(true);

    const payloadDraft: RundownAiDraftPayload[] = draftItems.map(
      ({ key: _key, ...rest }) => rest
    );

    const res = await reviseRundownAiAction({
      currentDraft: payloadDraft,
      history: chatHistory,
      instruction,
    });
    setIsRevising(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setDraftItems(toDraftItems(res.data.items));
    setChatHistory((prev) => [
      ...prev,
      { role: "user", content: instruction },
      { role: "assistant", content: res.data.reply },
    ]);
    setRevisionInput("");
    setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  const updateDraftItem = (
    key: string,
    patch: Partial<Omit<RundownAiDraftItem, "key">>
  ) => {
    setDraftItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, ...patch } : item))
    );
  };

  const removeDraftItem = (key: string) => {
    setDraftItems((prev) => prev.filter((item) => item.key !== key));
    if (editingKey === key) setEditingKey(null);
  };

  const addBlankDraftItem = () => {
    const defaultDate =
      draftItems[draftItems.length - 1]?.date ||
      trip.startDate ||
      getTodayIso();
    const newItem: RundownAiDraftItem = {
      key: createDraftKey(draftItems.length),
      date: defaultDate,
      startTime: "12:00",
      endTime: "13:00",
      activity: "Kegiatan Baru",
      location: null,
      gameId: null,
      note: null,
    };
    setDraftItems((prev) => [...prev, newItem]);
    setEditingKey(newItem.key);
  };

  const handleApply = async () => {
    if (isApplying || isRevising || draftItems.length === 0) return;

    // Validasi ringan sebelum kirim ke server
    for (const item of draftItems) {
      if (!item.activity.trim()) {
        setError("Pastikan semua nama kegiatan pada draft sudah terisi.");
        setEditingKey(item.key);
        return;
      }
      if (item.endTime && item.endTime <= item.startTime) {
        setError(
          `Jam selesai untuk "${item.activity}" harus setelah jam mulai.`
        );
        setEditingKey(item.key);
        return;
      }
    }

    setError(null);
    setIsApplying(true);
    const modeToUse: RundownBatchMode =
      existingCount > 0 ? applyMode : "replace";
    const ok = await onApplyBatch(
      modeToUse,
      draftItems.map((item) => ({
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime || null,
        activity: item.activity.trim(),
        location: item.location?.trim() || null,
        picId: null,
        gameId: item.gameId ?? null,
        note: item.note?.trim() || null,
      }))
    );
    setIsApplying(false);

    if (ok) {
      setStep("form");
      setDraftItems([]);
      setChatHistory([]);
      setRevisionInput("");
      setEditingKey(null);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={
        step === "form"
          ? "Susun Rundown dengan AI"
          : "Preview & Revisi Draft Rundown"
      }
      description={
        step === "form"
          ? "AI otomatis membaca data trip, daftar games, konsumsi, dan jumlah anggota kelas."
          : "Edit manual tiap baris atau minta AI merevisi lewat kolom chat di bawah sebelum diterapkan."
      }
      maxWidthClass="sm:max-w-3xl"
      footer={
        step === "form" ? (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleClose}
              className="min-h-[42px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              form="rundown-ai-form"
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                  <span>AI sedang menyusun...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" strokeWidth={2} />
                  <span>Buat Draft Rundown</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <button
              type="button"
              disabled={isRevising || isApplying}
              onClick={() => {
                setError(null);
                setStep("form");
              }}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ubah Brief</span>
            </button>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {existingCount > 0 && (
                <div
                  role="radiogroup"
                  aria-label="Mode penerapan rundown"
                  className="inline-flex p-0.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/70 dark:border-zinc-700"
                >
                  <button
                    type="button"
                    disabled={isApplying}
                    onClick={() => setApplyMode("append")}
                    className={`min-h-[34px] px-3 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      applyMode === "append"
                        ? "bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    Tambahkan
                  </button>
                  <button
                    type="button"
                    disabled={isApplying}
                    onClick={() => setApplyMode("replace")}
                    className={`min-h-[34px] px-3 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                      applyMode === "replace"
                        ? "bg-white dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50 shadow-xs"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    Ganti Semua
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={isRevising || isApplying || draftItems.length === 0}
                onClick={() => void handleApply()}
                className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
              >
                {isApplying ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                    <span>Terapkan ({draftItems.length})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )
      }
    >
      <div className="space-y-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/30 text-red-700 dark:text-red-300 text-xs"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        {step === "form" ? (
          <form
            id="rundown-ai-form"
            onSubmit={handleGenerate}
            className="space-y-4"
          >
            {/* Ringkasan konteks database */}
            <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/70 border border-zinc-200/70 dark:border-zinc-800 space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                Konteks Otomatis dari Database
              </p>
              <div className="flex flex-wrap gap-1.5 text-xs text-zinc-700 dark:text-zinc-300">
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                  {trip.startDate && trip.endDate
                    ? `${trip.startDate} s.d. ${trip.endDate}`
                    : "Tanggal trip belum diatur (pakai 2 hari default)"}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                  {games.length} games
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 tabular-nums">
                  {membersCount} anggota
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
                  + Data konsumsi & villa
                </span>
              </div>
            </div>

            {/* Jam berangkat & check-out */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="ai-departure"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Jam Kumpul / Berangkat
                </label>
                <input
                  id="ai-departure"
                  type="time"
                  value={departureTime}
                  onChange={(e) => setDepartureTime(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ai-checkout"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Jam Check-out / Pulang
                </label>
                <input
                  id="ai-checkout"
                  type="time"
                  value={checkoutTime}
                  onChange={(e) => setCheckoutTime(e.target.value)}
                  className={`${INPUT_CLASS} tabular-nums`}
                />
              </div>
            </div>

            {/* Gaya acara */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Gaya Acara
              </span>
              <div className="grid grid-cols-3 gap-2">
                {PACE_OPTIONS.map((opt) => {
                  const active = pace === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPace(opt.value)}
                      className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white"
                          : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {opt.label}
                      </span>
                      <span
                        className={`block text-[10px] mt-0.5 leading-snug ${
                          active
                            ? "text-zinc-300 dark:text-zinc-600"
                            : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        {opt.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Catatan tambahan */}
            <div className="space-y-1.5">
              <label
                htmlFor="ai-notes"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Catatan & Permintaan Tambahan (Opsional)
              </label>
              <textarea
                id="ai-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Perjalanan 2 jam, malam ada makrab & bakar-bakar BBQ, sisakan waktu bebas sore untuk berenang dan foto-foto..."
                className={`${INPUT_CLASS} min-h-[88px] resize-none`}
              />
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Preview Draft Rundown */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 tabular-nums">
                  Draft Jadwal ({draftItems.length} kegiatan)
                </p>
                <button
                  type="button"
                  disabled={isRevising || isApplying}
                  onClick={addBlankDraftItem}
                  className="inline-flex items-center gap-1 min-h-[30px] px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Baris</span>
                </button>
              </div>

              {isRevising ? (
                <div className="space-y-2.5 animate-pulse">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>AI sedang merevisi draft rundown...</span>
                  </div>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-14 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
                    />
                  ))}
                </div>
              ) : groupedDraft.length === 0 ? (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center py-6 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800">
                  Draft kosong. Klik <strong>Tambah Baris</strong> atau kembali
                  ubah brief.
                </p>
              ) : (
                <div className="space-y-4 max-h-[42vh] overflow-y-auto pr-1">
                  {groupedDraft.map((group) => (
                    <div key={group.date} className="space-y-1.5">
                      <h4 className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 sticky top-0 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xs py-1 z-10">
                        {group.heading}
                      </h4>

                      <div className="space-y-1.5">
                        {group.items.map((item) => {
                          const isEditing = editingKey === item.key;
                          const linkedGameName = item.gameId
                            ? gameNameById.get(item.gameId)
                            : null;

                          if (isEditing) {
                            return (
                              <div
                                key={item.key}
                                className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 space-y-2.5"
                              >
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                  <DatePicker
                                    value={item.date}
                                    onChange={(val) =>
                                      updateDraftItem(item.key, { date: val })
                                    }
                                    ariaLabel="Tanggal kegiatan"
                                  />
                                  <input
                                    type="time"
                                    value={item.startTime}
                                    onChange={(e) =>
                                      updateDraftItem(item.key, {
                                        startTime: e.target.value,
                                      })
                                    }
                                    aria-label="Jam mulai"
                                    className={`${INPUT_CLASS} tabular-nums`}
                                  />
                                  <input
                                    type="time"
                                    value={item.endTime ?? ""}
                                    onChange={(e) =>
                                      updateDraftItem(item.key, {
                                        endTime: e.target.value || null,
                                      })
                                    }
                                    aria-label="Jam selesai"
                                    className={`${INPUT_CLASS} tabular-nums`}
                                  />
                                </div>

                                <input
                                  type="text"
                                  value={item.activity}
                                  onChange={(e) =>
                                    updateDraftItem(item.key, {
                                      activity: e.target.value,
                                    })
                                  }
                                  placeholder="Nama kegiatan"
                                  className={INPUT_CLASS}
                                />

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <input
                                    type="text"
                                    value={item.location ?? ""}
                                    onChange={(e) =>
                                      updateDraftItem(item.key, {
                                        location: e.target.value || null,
                                      })
                                    }
                                    placeholder="Lokasi (opsional)"
                                    className={INPUT_CLASS}
                                  />
                                  <SearchableSelect
                                    value={
                                      item.gameId ? String(item.gameId) : ""
                                    }
                                    onChange={(val) =>
                                      updateDraftItem(item.key, {
                                        gameId: val ? Number(val) : null,
                                      })
                                    }
                                    options={gameSelectOptions}
                                    placeholder="Game terkait..."
                                    searchPlaceholder="Cari game..."
                                    ariaLabel="Game terkait"
                                  />
                                </div>

                                <input
                                  type="text"
                                  value={item.note ?? ""}
                                  onChange={(e) =>
                                    updateDraftItem(item.key, {
                                      note: e.target.value || null,
                                    })
                                  }
                                  placeholder="Catatan singkat (opsional)"
                                  className={INPUT_CLASS}
                                />

                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingKey(null)}
                                    className="inline-flex items-center gap-1 min-h-[32px] px-3 rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Selesai</span>
                                  </button>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={item.key}
                              className="flex items-start justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
                            >
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 px-2 py-0.5 rounded-md tabular-nums">
                                    {item.startTime}
                                    {item.endTime ? ` – ${item.endTime}` : ""}
                                  </span>
                                  <span className="text-xs sm:text-sm font-medium text-zinc-950 dark:text-zinc-50">
                                    {item.activity}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                                  {item.location && (
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {item.location}
                                    </span>
                                  )}
                                  {linkedGameName && (
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium">
                                      <Gamepad2 className="w-3 h-3" />
                                      {linkedGameName}
                                    </span>
                                  )}
                                  {item.note && (
                                    <span className="truncate max-w-full">
                                      · {item.note}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setEditingKey(item.key)}
                                  aria-label={`Ubah ${item.activity}`}
                                  className="flex items-center justify-center w-7 h-7 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-200/60 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeDraftItem(item.key)}
                                  aria-label={`Hapus ${item.activity}`}
                                  className="flex items-center justify-center w-7 h-7 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Chat Revisi dengan AI */}
            <div className="pt-3 border-t border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Chat Revisi dengan AI</span>
              </div>

              {chatHistory.length > 0 && (
                <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                  {chatHistory.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`text-xs px-3 py-2 rounded-xl leading-relaxed ${
                        msg.role === "user"
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 ml-8"
                          : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-200 mr-6"
                      }`}
                    >
                      {msg.content}
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
              )}

              {/* Saran cepat */}
              <div className="flex flex-wrap gap-1.5">
                {QUICK_REVISIONS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={isRevising || isApplying}
                    onClick={() => void handleRevise(chip)}
                    className="px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-700 text-[11px] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Input chat revisi */}
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={revisionInput}
                  disabled={isRevising || isApplying}
                  onChange={(e) => setRevisionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleRevise();
                    }
                  }}
                  placeholder="Misal: jam 13:00–16:00 terlalu padat, bikin lebih santai..."
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  disabled={
                    isRevising || isApplying || !revisionInput.trim()
                  }
                  onClick={() => void handleRevise()}
                  aria-label="Kirim instruksi revisi ke AI"
                  className="inline-flex items-center justify-center min-h-[42px] px-3.5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
                >
                  {isRevising ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
