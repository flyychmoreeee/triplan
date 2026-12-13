import { Suspense } from "react";
import { connection } from "next/server";
import {
  FinanceBreakdownSection,
  FinanceSummarySection,
  QuickStatsSection,
  TripHeroSection,
  UpcomingRundownSection,
} from "@/components/section/dashboard";
import { getDashboardData } from "@/services/dashboard.service";

async function DashboardContent() {
  await connection();
  const data = await getDashboardData();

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

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
