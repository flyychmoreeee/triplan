export interface TripSummary {
  name: string;
  villaName: string;
  address: string;
  startDate: string | null; // YYYY-MM-DD
  endDate: string | null; // YYYY-MM-DD
}

export interface FinanceSummary {
  totalIncome: number;
  consumableExpense: number;
  otherExpense: number;
}

export interface CategoryBreakdownItem {
  id: string;
  label: string;
  amount: number;
}

export interface UpcomingRundownItem {
  id: number;
  dayLabel: string;
  startTime: string;
  endTime: string | null;
  activity: string;
  location: string | null;
  pic: string | null;
}

export interface QuickStats {
  totalConsumables: number;
  purchasedConsumables: number;
  totalGames: number;
  totalGameItems: number;
}

export interface DashboardData {
  trip: TripSummary;
  finance: FinanceSummary;
  incomeBySource: CategoryBreakdownItem[];
  expenseByCategory: CategoryBreakdownItem[];
  upcomingRundown: UpcomingRundownItem[];
  stats: QuickStats;
}
