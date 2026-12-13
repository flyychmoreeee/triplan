import {
  FinanceBreakdownSection,
  FinanceSummarySection,
  QuickStatsSection,
  TripHeroSection,
  UpcomingRundownSection,
} from "@/components/section/dashboard";
import { getMockDashboardData } from "@/lib/dashboard-mock";

export default function DashboardPage() {
  const data = getMockDashboardData();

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
