import { formatRupiah } from "@/lib/format";
import type { CategoryBreakdownItem } from "@/lib/dashboard-mock";

interface FinanceBreakdownSectionProps {
  incomeBySource: CategoryBreakdownItem[];
  expenseByCategory: CategoryBreakdownItem[];
}

interface BreakdownCardProps {
  title: string;
  emptyMessage: string;
  items: CategoryBreakdownItem[];
}

function BreakdownCard({ title, emptyMessage, items }: BreakdownCardProps) {
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {title}
        </h3>
        <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500 tabular-nums">
          {formatRupiah(total)}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-zinc-400 dark:text-zinc-500 py-4 text-center">
          {emptyMessage}
        </p>
      ) : (
        <ul className="space-y-3.5">
          {items.map((item) => {
            const percent =
              total > 0 ? Math.round((item.amount / total) * 100) : 0;

            return (
              <li key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300 truncate">
                    {item.label}
                  </span>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                      {formatRupiah(item.amount)}
                    </span>
                    <span className="text-zinc-400 dark:text-zinc-500 w-8 text-right">
                      {percent}%
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-zinc-800 dark:bg-zinc-200"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function FinanceBreakdownSection({
  incomeBySource,
  expenseByCategory,
}: FinanceBreakdownSectionProps) {
  return (
    <section
      aria-label="Rincian pemasukan dan pengeluaran"
      className="grid grid-cols-1 lg:grid-cols-2 gap-3"
    >
      <BreakdownCard
        title="Dana per Sumber"
        emptyMessage="Belum ada catatan pemasukan."
        items={incomeBySource}
      />
      <BreakdownCard
        title="Pengeluaran per Kategori"
        emptyMessage="Belum ada catatan pengeluaran."
        items={expenseByCategory}
      />
    </section>
  );
}
