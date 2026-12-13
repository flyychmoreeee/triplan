import Link from "next/link";
import { ChevronRight, Clock, MapPin, User } from "lucide-react";
import type { UpcomingRundownItem } from "@/lib/dashboard-mock";

interface UpcomingRundownSectionProps {
  items: UpcomingRundownItem[];
}

export function UpcomingRundownSection({ items }: UpcomingRundownSectionProps) {
  return (
    <section aria-label="Jadwal berikutnya" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight text-zinc-950">
          Jadwal Berikutnya
        </h2>
        <Link
          href="/rundown"
          className="inline-flex items-center gap-0.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors"
        >
          <span>Lihat semua</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="bg-white border border-zinc-200/80 rounded-2xl divide-y divide-zinc-100 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        {items.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-sm text-zinc-500">Belum ada jadwal rundown.</p>
            <Link
              href="/rundown"
              className="inline-block mt-2 text-xs font-medium text-zinc-950 underline underline-offset-4"
            >
              Tambah kegiatan pertama
            </Link>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 sm:px-5"
            >
              <div className="flex items-center gap-2 sm:w-40 shrink-0">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-50 border border-zinc-200/70 text-xs font-semibold text-zinc-900 tabular-nums">
                  <Clock className="w-3 h-3 text-zinc-400" strokeWidth={2} />
                  {item.startTime}
                  {item.endTime ? `–${item.endTime}` : ""}
                </span>
                <span className="text-[11px] text-zinc-400 sm:hidden">
                  {item.dayLabel}
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-medium text-zinc-950 truncate">
                  {item.activity}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                  <span className="hidden sm:inline">{item.dayLabel}</span>
                  {item.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" strokeWidth={1.8} />
                      {item.location}
                    </span>
                  )}
                  {item.pic && (
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3 h-3" strokeWidth={1.8} />
                      PIC: {item.pic}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
