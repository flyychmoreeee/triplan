import { db } from "@/src/prisma/db";
import type {
  CategoryBreakdownItem,
  DashboardData,
  TripSummary,
  UpcomingRundownItem,
} from "@/types/dashboard";

const DEFAULT_TRIP: TripSummary = {
  name: "Belum ada nama liburan",
  villaName: "Villa belum diatur",
  address: "",
  startDate: null,
  endDate: null,
};

function formatDayLabel(isoDate: string, dayNumber: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(date);
  return `Hari ${dayNumber} · ${formatted}`;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function getDashboardData(): Promise<DashboardData> {
  const [
    tripRow,
    funds,
    expenses,
    consumables,
    rundownRows,
    gamesAgg,
    gameItemRows,
  ] = await Promise.all([
    db.orm.public.Trip.orderBy((t) => t.id.asc()).first(),
    db.orm.public.Fund.select("categoryId", "amount")
      .include("category", (c) => c.select("id", "name"))
      .all(),
    db.orm.public.Expense.select("categoryId", "amount")
      .include("category", (c) => c.select("id", "name"))
      .all(),
    db.orm.public.Consumable.select("totalPrice", "purchased").all(),
    db.orm.public.RundownItem.select(
      "id",
      "date",
      "startTime",
      "endTime",
      "activity",
      "location"
    )
      .include("pic", (m) => m.select("name"))
      .orderBy([(r) => r.date.asc(), (r) => r.startTime.asc(), (r) => r.id.asc()])
      .all(),
    db.orm.public.Game.aggregate((a) => ({ total: a.count() })),
    db.orm.public.GameItem.select("itemId").all(),
  ]);

  // 1. Trip summary
  const trip: TripSummary = tripRow
    ? {
        name: tripRow.name,
        villaName: tripRow.villaName,
        address: tripRow.address,
        startDate: tripRow.startDate,
        endDate: tripRow.endDate,
      }
    : DEFAULT_TRIP;

  // 2. Finance totals & breakdowns
  let totalIncome = 0;
  const incomeMap = new Map<number, { label: string; amount: number }>();
  for (const fund of funds) {
    totalIncome += fund.amount;
    const label = fund.category?.name ?? "Lainnya";
    const existing = incomeMap.get(fund.categoryId);
    if (existing) {
      existing.amount += fund.amount;
    } else {
      incomeMap.set(fund.categoryId, { label, amount: fund.amount });
    }
  }

  const incomeBySource: CategoryBreakdownItem[] = Array.from(
    incomeMap.entries()
  )
    .filter(([, v]) => v.amount > 0)
    .sort((a, b) => b[1].amount - a[1].amount)
    .map(([id, v]) => ({ id: `fund-${id}`, label: v.label, amount: v.amount }));

  let otherExpense = 0;
  const expenseMap = new Map<string, { label: string; amount: number }>();
  for (const exp of expenses) {
    otherExpense += exp.amount;
    const key = `exp-${exp.categoryId}`;
    const label = exp.category?.name ?? "Lainnya";
    const existing = expenseMap.get(key);
    if (existing) {
      existing.amount += exp.amount;
    } else {
      expenseMap.set(key, { label, amount: exp.amount });
    }
  }

  let consumableExpense = 0;
  let purchasedConsumables = 0;
  for (const item of consumables) {
    consumableExpense += item.totalPrice;
    if (item.purchased) purchasedConsumables += 1;
  }

  if (consumableExpense > 0) {
    expenseMap.set("consumable", {
      label: "Konsumsi (Makanan & Minuman)",
      amount: consumableExpense,
    });
  }

  const expenseByCategory: CategoryBreakdownItem[] = Array.from(
    expenseMap.entries()
  )
    .filter(([, v]) => v.amount > 0)
    .sort((a, b) => b[1].amount - a[1].amount)
    .map(([id, v]) => ({ id, label: v.label, amount: v.amount }));

  // 3. Upcoming rundown (up to 4 items, preferring today or future)
  const uniqueDates: string[] = [];
  for (const row of rundownRows) {
    if (uniqueDates[uniqueDates.length - 1] !== row.date) {
      uniqueDates.push(row.date);
    }
  }
  const dayNumberByDate = new Map<string, number>(
    uniqueDates.map((date, idx) => [date, idx + 1])
  );

  const todayIso = getTodayIso();
  const futureRows = rundownRows.filter((r) => r.date >= todayIso);
  const selectedRows = (futureRows.length > 0 ? futureRows : rundownRows).slice(
    0,
    4
  );

  const upcomingRundown: UpcomingRundownItem[] = selectedRows.map((row) => ({
    id: row.id,
    dayLabel: formatDayLabel(row.date, dayNumberByDate.get(row.date) ?? 1),
    startTime: row.startTime,
    endTime: row.endTime || null,
    activity: row.activity,
    location: row.location ?? null,
    pic: row.pic?.name ?? null,
  }));

  // 4. Quick stats
  const distinctGameItemIds = new Set(gameItemRows.map((r) => r.itemId));

  return {
    trip,
    finance: {
      totalIncome,
      consumableExpense,
      otherExpense,
    },
    incomeBySource,
    expenseByCategory,
    upcomingRundown,
    stats: {
      totalConsumables: consumables.length,
      purchasedConsumables,
      totalGames: gamesAgg.total,
      totalGameItems: distinctGameItemIds.size,
    },
  };
}
