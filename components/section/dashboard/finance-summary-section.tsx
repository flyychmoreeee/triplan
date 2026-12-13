import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { FinanceSummary } from "@/lib/dashboard-mock";

interface FinanceSummarySectionProps {
  finance: FinanceSummary;
}

export function FinanceSummarySection({ finance }: FinanceSummarySectionProps) {
  const totalExpense = finance.consumableExpense + finance.otherExpense;
  const remainingBalance = finance.totalIncome - totalExpense;
  const isNegative = remainingBalance < 0;

  const usagePercent =
    finance.totalIncome > 0
      ? Math.min(100, Math.round((totalExpense / finance.totalIncome) * 100))
      : 0;

  return (
    <section aria-label="Ringkasan keuangan" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-tight text-zinc-950">
          Ringkasan Keuangan
        </h2>
        <Link
          href="/keuangan"
          className="inline-flex items-center gap-0.5 text-xs font-medium text-zinc-500 hover:text-zinc-950 transition-colors"
        >
          <span>Detail keuangan</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Kartu utama: Sisa Dana */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium tracking-wider text-zinc-400">
            Sisa Dana
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
              isNegative
                ? "bg-red-50 text-red-600"
                : "bg-zinc-100 text-zinc-700"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isNegative ? "bg-red-500" : "bg-emerald-500"
              }`}
            />
            {isNegative ? "Dana minus" : "Dana aman"}
          </span>
        </div>

        <p
          className={`mt-2 text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums ${
            isNegative ? "text-red-600" : "text-zinc-950"
          }`}
        >
          {formatRupiah(remainingBalance)}
        </p>

        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Terpakai dari total dana</span>
            <span className="font-medium text-zinc-800 tabular-nums">
              {usagePercent}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                isNegative ? "bg-red-500" : "bg-zinc-900"
              }`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Dua sub-kartu: Pemasukan & Total Pengeluaran */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Total Dana Terkumpul
            </span>
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-zinc-50 border border-zinc-200/70 text-zinc-700">
              <ArrowDownLeft className="w-3.5 h-3.5" strokeWidth={2} />
            </div>
          </div>
          <p className="mt-2.5 text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
            {formatRupiah(finance.totalIncome)}
          </p>
          <p className="mt-1 text-xs text-zinc-400">
            Dari seluruh sumber pemasukan
          </p>
        </div>

        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              Total Pengeluaran
            </span>
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-zinc-50 border border-zinc-200/70 text-zinc-700">
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
            </div>
          </div>
          <p className="mt-2.5 text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
            {formatRupiah(totalExpense)}
          </p>
          <p className="mt-1 text-xs text-zinc-400 tabular-nums">
            Konsumsi {formatRupiah(finance.consumableExpense)} · Lainnya{" "}
            {formatRupiah(finance.otherExpense)}
          </p>
        </div>
      </div>
    </section>
  );
}
