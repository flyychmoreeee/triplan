import { formatRupiah } from "@/lib/format";

interface FinanceOverviewSectionProps {
  totalIncome: number;
  consumableTotal: number;
  otherExpenseTotal: number;
}

export function FinanceOverviewSection({
  totalIncome,
  consumableTotal,
  otherExpenseTotal,
}: FinanceOverviewSectionProps) {
  const totalExpense = consumableTotal + otherExpenseTotal;
  const remaining = totalIncome - totalExpense;
  const isNegative = remaining < 0;

  return (
    <section
      aria-label="Ringkasan saldo keuangan"
      className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Sisa Dana
          </span>
          <p
            className={`mt-1 text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums ${
              isNegative
                ? "text-red-600 dark:text-red-400"
                : "text-zinc-950 dark:text-zinc-50"
            }`}
          >
            {formatRupiah(remaining)}
          </p>
        </div>
        <p className="text-xs text-zinc-400 dark:text-zinc-50">
          Pemasukan − (Konsumsi + Pengeluaran lain)
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Pemasukan
          </p>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums truncate">
            {formatRupiah(totalIncome)}
          </p>
        </div>

        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Pengeluaran Lain
          </p>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums truncate">
            {formatRupiah(otherExpenseTotal)}
          </p>
        </div>

        <div>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Konsumsi
          </p>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums truncate">
            {formatRupiah(consumableTotal)}
          </p>
        </div>
      </div>
    </section>
  );
}
