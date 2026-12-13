"use client";

import { CheckCircle2, Circle, Package } from "lucide-react";
import type { AggregatedGameItem } from "@/types/games";

interface ItemRecapSectionProps {
  recapItems: AggregatedGameItem[];
  onToggleItemPrepared: (gameId: number, itemId: number) => Promise<boolean>;
}

export function ItemRecapSection({
  recapItems,
  onToggleItemPrepared,
}: ItemRecapSectionProps) {
  const readyCount = recapItems.filter((item) => item.allPrepared).length;

  if (recapItems.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Belum ada barang yang dibutuhkan dari daftar games.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Rekap barang games" className="space-y-4">
      <div className="flex items-center justify-between px-1 text-xs text-zinc-500 dark:text-zinc-400">
        <span>Total {recapItems.length} jenis barang dari semua games</span>
        <span className="font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
          {readyCount}/{recapItems.length} siap
        </span>
      </div>

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-100 dark:divide-zinc-800/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors">
        {recapItems.map((item) => (
          <div key={item.itemId} className="p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-zinc-700 dark:text-zinc-300 shrink-0">
                  <Package className="w-4 h-4" strokeWidth={1.8} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50 truncate">
                    {item.itemName}
                  </h3>
                  <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
                    Dipakai di {item.usages.length} game
                  </p>
                </div>
              </div>

              <span
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold tabular-nums shrink-0 ${
                  item.allPrepared
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                    : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
                }`}
              >
                {item.totalQuantity} {item.unit}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pl-10">
              {item.usages.map((usage) => (
                <button
                  key={`${usage.gameId}-${item.itemId}`}
                  type="button"
                  onClick={() =>
                    void onToggleItemPrepared(usage.gameId, item.itemId)
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/70 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer"
                >
                  {usage.prepared ? (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2}
                    />
                  ) : (
                    <Circle
                      className="w-3.5 h-3.5 text-zinc-300 dark:text-zinc-600"
                      strokeWidth={1.8}
                    />
                  )}
                  <span
                    className={usage.prepared ? "line-through opacity-60" : ""}
                  >
                    {usage.gameName}
                  </span>
                  <span className="font-semibold tabular-nums">
                    ×{usage.quantity}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
