"use client";

import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { DatePicker } from "@/components/ui";
import type { SaveTripInput, TripInfo } from "@/types/master-data";

interface TripInfoSectionProps {
  trip: TripInfo;
  onSave: (next: SaveTripInput) => Promise<boolean>;
}

const INPUT_CLASS =
  "w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:focus:ring-zinc-100/15 focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors";

export function TripInfoSection({ trip, onSave }: TripInfoSectionProps) {
  const [form, setForm] = useState<SaveTripInput>({
    name: trip.name,
    villaName: trip.villaName,
    address: trip.address,
    startDate: trip.startDate,
    endDate: trip.endDate,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !form.name.trim() ||
      !form.villaName.trim() ||
      !form.startDate ||
      !form.endDate
    ) {
      return;
    }

    setSaving(true);
    const ok = await onSave({
      name: form.name.trim(),
      villaName: form.villaName.trim(),
      address: form.address.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
    });
    setSaving(false);

    if (ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <section
      aria-label="Info liburan"
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors"
    >
      <div className="flex items-start gap-3 mb-5">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-800 dark:text-zinc-200 shrink-0">
          <MapPin className="w-4 h-4" strokeWidth={1.8} />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Info Liburan
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Ditampilkan di Dashboard dan header dokumen PDF Rundown.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="trip-name"
            className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
          >
            Nama Acara
          </label>
          <input
            id="trip-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Contoh: Liburan Akhir Semester XII-A"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="trip-villa"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Nama Villa
            </label>
            <input
              id="trip-villa"
              type="text"
              required
              value={form.villaName}
              onChange={(e) => setForm({ ...form, villaName: e.target.value })}
              placeholder="Contoh: Villa Pinewood Puncak"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="trip-address"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Alamat / Lokasi
            </label>
            <input
              id="trip-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Contoh: Cisarua, Kab. Bogor"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="trip-start"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tanggal Berangkat
            </label>
            <DatePicker
              id="trip-start"
              value={form.startDate}
              onChange={(nextStart) =>
                setForm((prev) => ({
                  ...prev,
                  startDate: nextStart,
                  endDate:
                    prev.endDate && prev.endDate < nextStart
                      ? nextStart
                      : prev.endDate,
                }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="trip-end"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Tanggal Pulang
            </label>
            <DatePicker
              id="trip-end"
              value={form.endDate}
              min={form.startDate}
              onChange={(nextEnd) =>
                setForm((prev) => ({ ...prev, endDate: nextEnd }))
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
              Perubahan disimpan
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            {saving ? "Menyimpan..." : "Simpan Info"}
          </button>
        </div>
      </form>
    </section>
  );
}
