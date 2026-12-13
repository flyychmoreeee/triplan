export interface TripSummary {
  name: string;
  villaName: string;
  address: string;
  startDate: Date;
  endDate: Date;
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
  id: string;
  dayLabel: string;
  startTime: string;
  endTime?: string;
  activity: string;
  location?: string;
  pic?: string;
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

/**
 * Sample data sementara untuk tampilan awal Dashboard sebelum dihubungkan ke Prisma 8.
 * Ganti fungsi ini dengan query database saat model contract.prisma sudah siap.
 */
export function getMockDashboardData(): DashboardData {
  return {
    trip: {
      name: "Ngevilla bareng SIB 1E",
      villaName: "The View Villa",
      address: "Jl. Raya Punten No.67, Punten, Kec. Bumiaji, Kota Batu, Jawa Timur 65338",
      startDate: new Date("2027-02-03"),
      endDate: new Date("2027-02-04"),
    },
    finance: {
      totalIncome: 5250000,
      consumableExpense: 1450000,
      otherExpense: 2800000,
    },
    incomeBySource: [
      { id: "kas", label: "Uang Kas Kelas", amount: 2400000 },
      { id: "iuran", label: "Iuran Liburan", amount: 1850000 },
      { id: "lomba", label: "Hadiah Lomba Kebersihan", amount: 750000 },
      { id: "lainnya", label: "Sisa Dana Acara", amount: 250000 },
    ],
    expenseByCategory: [
      { id: "villa", label: "Sewa Villa", amount: 2000000 },
      { id: "konsumsi", label: "Konsumsi (Makanan & Minuman)", amount: 1450000 },
      { id: "transport", label: "Transportasi", amount: 600000 },
      { id: "dekorasi", label: "Dekorasi & Alat", amount: 200000 },
    ],
    upcomingRundown: [
      {
        id: "r1",
        dayLabel: "Hari 1 · 27 Des",
        startTime: "13:00",
        endTime: "14:30",
        activity: "Check-in & Pembagian Kamar",
        location: "Lobi Utama Villa",
        pic: "Budi",
      },
      {
        id: "r2",
        dayLabel: "Hari 1 · 27 Des",
        startTime: "16:00",
        endTime: "17:30",
        activity: "Games Sore: Estafet Air",
        location: "Halaman Belakang",
        pic: "Sinta",
      },
      {
        id: "r3",
        dayLabel: "Hari 1 · 27 Des",
        startTime: "19:00",
        endTime: "21:30",
        activity: "BBQ & Api Unggun",
        location: "Area Taman Villa",
        pic: "Andi",
      },
    ],
    stats: {
      totalConsumables: 18,
      purchasedConsumables: 7,
      totalGames: 6,
      totalGameItems: 14,
    },
  };
}
