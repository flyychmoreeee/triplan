import { formatRupiah } from "@/lib/format";
import type { ConsumableEntry } from "@/lib/consumable-mock";

interface ConsumableOverviewSectionProps {
  items: ConsumableEntry[];
}

export function ConsumableOverviewSection({
  items,
}: ConsumableOverviewSectionProps) {
  const totalCost = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const purchasedItems = items.filter((item) => item.purchased);
  const purchasedCost = purchasedItems.reduce(
    (sum, item) => sum + item.totalPrice,
    0
  );
  const remainingCost = totalCost - purchasedCost;

  const progressPercent =
    items.length > 0
      ? Math.round((purchasedItems.length / items.length) * 100)
      : 0;

  return (
    <section
      aria-label="Ringkasan konsumsi"
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Total Biaya Konsumsi
          </span>
          <p className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums">
            {formatRupiah(totalCost)}
          </p>
        </div>

        <span className="inline-flex items-center self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 tabular-nums">
          {purchasedItems.length}/{items.length} item sudah dibeli
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span>Progres belanja</span>
          <span className="font-medium text-zinc-800 dark:text-zinc-200 tabular-nums">
            {progressPercent}%
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100 transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Sudah Dibeli
          </p>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
            {formatRupiah(purchasedCost)}
          </p>
        </div>
        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Belum Dibeli
          </p>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
            {formatRupiah(remainingCost)}
          </p>
        </div>
      </div>
    </section>
  );
}
