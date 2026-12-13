import Link from "next/link";
import { ChevronRight, Gamepad2, UtensilsCrossed } from "lucide-react";
import type { QuickStats } from "@/lib/dashboard-mock";

interface QuickStatsSectionProps {
  stats: QuickStats;
}

export function QuickStatsSection({ stats }: QuickStatsSectionProps) {
  return (
    <section
      aria-label="Ringkasan konsumsi dan games"
      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
    >
      <Link
        href="/konsumsi"
        className="group bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-800 dark:text-zinc-200">
            <UtensilsCrossed className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors" />
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Konsumsi
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {stats.totalConsumables}{" "}
            <span className="text-sm font-normal text-zinc-400 dark:text-zinc-500">
              item
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
            {stats.purchasedConsumables} dari {stats.totalConsumables} sudah
            dibeli
          </p>
        </div>
      </Link>

      <Link
        href="/games"
        className="group bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-800 dark:text-zinc-200">
            <Gamepad2 className="w-4 h-4" strokeWidth={1.8} />
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-300 dark:text-zinc-600 group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors" />
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Games
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {stats.totalGames}{" "}
            <span className="text-sm font-normal text-zinc-400 dark:text-zinc-500">
              permainan
            </span>
          </p>
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500 tabular-nums">
            {stats.totalGameItems} jenis barang dibutuhkan
          </p>
        </div>
      </Link>
    </section>
  );
}
