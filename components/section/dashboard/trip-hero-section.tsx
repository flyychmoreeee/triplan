import Link from "next/link";
import { Calendar, MapPin, SlidersHorizontal } from "lucide-react";
import { formatDateRange } from "@/lib/format";
import type { TripSummary } from "@/types/dashboard";
import { TripCountdownBadge } from "./trip-countdown-badge";

interface TripHeroSectionProps {
  trip: TripSummary;
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function TripHeroSection({ trip }: TripHeroSectionProps) {
  const hasDates = Boolean(trip.startDate && trip.endDate);
  const dateRange =
    trip.startDate && trip.endDate
      ? formatDateRange(parseIsoDate(trip.startDate), parseIsoDate(trip.endDate))
      : "Tanggal belum diatur";

  const locationText = trip.address
    ? `${trip.villaName} · ${trip.address}`
    : trip.villaName;

  return (
    <section
      aria-label="Informasi liburan"
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2">
          {hasDates && trip.startDate && trip.endDate ? (
            <TripCountdownBadge
              startDateIso={trip.startDate}
              endDateIso={trip.endDate}
            />
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
              Info liburan belum diatur
            </span>
          )}

          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            {trip.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0"
                strokeWidth={1.8}
              />
              <span>{locationText}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar
                className="w-4 h-4 text-zinc-400 dark:text-zinc-500 shrink-0"
                strokeWidth={1.8}
              />
              <span>{dateRange}</span>
            </span>
          </div>
        </div>

        <Link
          href="/pengaturan"
          className="inline-flex items-center justify-center gap-1.5 self-start px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Atur Info</span>
        </Link>
      </div>
    </section>
  );
}
