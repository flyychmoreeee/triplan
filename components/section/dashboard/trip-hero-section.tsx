import Link from "next/link";
import { Calendar, MapPin, SlidersHorizontal } from "lucide-react";
import { formatDateRange } from "@/lib/format";
import type { TripSummary } from "@/lib/dashboard-mock";
import { TripCountdownBadge } from "./trip-countdown-badge";

interface TripHeroSectionProps {
  trip: TripSummary;
}

export function TripHeroSection({ trip }: TripHeroSectionProps) {
  const dateRange = formatDateRange(trip.startDate, trip.endDate);

  return (
    <section
      aria-label="Informasi liburan"
      className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-2">
          <TripCountdownBadge
            startDateIso={trip.startDate.toISOString()}
            endDateIso={trip.endDate.toISOString()}
          />

          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">
            {trip.name}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <MapPin
                className="w-4 h-4 text-zinc-400 shrink-0"
                strokeWidth={1.8}
              />
              <span>
                {trip.villaName} · {trip.address}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar
                className="w-4 h-4 text-zinc-400 shrink-0"
                strokeWidth={1.8}
              />
              <span>{dateRange}</span>
            </span>
          </div>
        </div>

        <Link
          href="/pengaturan"
          className="inline-flex items-center justify-center gap-1.5 self-start px-3.5 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-medium text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition-colors shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.8} />
          <span>Atur Info</span>
        </Link>
      </div>
    </section>
  );
}
