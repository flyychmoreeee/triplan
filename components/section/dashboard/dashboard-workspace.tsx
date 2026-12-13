"use client";

import { RefreshCw } from "lucide-react";
import { useDashboard } from "@/hooks";
import { FinanceBreakdownSection } from "./finance-breakdown-section";
import { FinanceSummarySection } from "./finance-summary-section";
import { QuickStatsSection } from "./quick-stats-section";
import { TripHeroSection } from "./trip-hero-section";
import { UpcomingRundownSection } from "./upcoming-rundown-section";

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-32 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="h-44 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="h-28 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
        <div className="h-28 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      </div>
      <div className="h-48 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
    </div>
  );
}

export function DashboardWorkspace() {
  const { data, isLoading, isError, refetch } = useDashboard();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gagal memuat data dashboard dari database.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TripHeroSection trip={data.trip} />
      <FinanceSummarySection finance={data.finance} />
      <FinanceBreakdownSection
        incomeBySource={data.incomeBySource}
        expenseByCategory={data.expenseByCategory}
      />
      <UpcomingRundownSection items={data.upcomingRundown} />
      <QuickStatsSection stats={data.stats} />
    </div>
  );
}
