import {
  getMockMasterData,
  type CategoryItem,
  type MemberItem,
} from "./master-data-mock";

export interface FundEntry {
  id: string;
  categoryId: string;
  categoryName: string;
  description: string;
  amount: number;
  receivedAt: string; // YYYY-MM-DD
  note?: string;
}

export interface ExpenseEntry {
  id: string;
  categoryId: string;
  categoryName: string;
  description: string;
  amount: number;
  paidAt: string; // YYYY-MM-DD
  paid: boolean;
  picId?: string;
  picName?: string;
  note?: string;
}

export interface FinancePageData {
  funds: FundEntry[];
  expenses: ExpenseEntry[];
  consumableTotal: number;
  fundCategories: CategoryItem[];
  expenseCategories: CategoryItem[];
  members: MemberItem[];
}

export function getMockFinanceData(): FinancePageData {
  const master = getMockMasterData();

  return {
    consumableTotal: 1450000,
    fundCategories: master.fundCategories,
    expenseCategories: master.expenseCategories,
    members: master.members,
    funds: [
      {
        id: "f1",
        categoryId: "fc1",
        categoryName: "Uang Kas Kelas",
        description: "Saldo kas semester ganjil",
        amount: 2400000,
        receivedAt: "2026-12-12",
        note: "Diserahkan bendahara kelas",
      },
      {
        id: "f2",
        categoryId: "fc2",
        categoryName: "Iuran Liburan",
        description: "Iuran tahap 1 (18 anak)",
        amount: 1850000,
        receivedAt: "2026-12-10",
      },
      {
        id: "f3",
        categoryId: "fc3",
        categoryName: "Hadiah Lomba",
        description: "Juara 1 lomba kebersihan & mading kelas",
        amount: 750000,
        receivedAt: "2026-12-08",
        note: "Diterima dari wali kelas",
      },
      {
        id: "f4",
        categoryId: "fc5",
        categoryName: "Lainnya",
        description: "Sisa dana acara classmeeting",
        amount: 250000,
        receivedAt: "2026-12-05",
      },
    ],
    expenses: [
      {
        id: "e1",
        categoryId: "ec1",
        categoryName: "Sewa Villa",
        description: "DP Villa Pinewood Puncak (2 malam)",
        amount: 1200000,
        paidAt: "2026-12-11",
        paid: true,
        picId: "m1",
        picName: "Budi Santoso",
        note: "Transfer ke pemilik villa, pelunasan saat check-in",
      },
      {
        id: "e2",
        categoryId: "ec1",
        categoryName: "Sewa Villa",
        description: "Pelunasan sewa villa",
        amount: 800000,
        paidAt: "2026-12-27",
        paid: false,
        picId: "m1",
        picName: "Budi Santoso",
      },
      {
        id: "e3",
        categoryId: "ec2",
        categoryName: "Transportasi",
        description: "Sewa 2 mobil Elf PP",
        amount: 600000,
        paidAt: "2026-12-15",
        paid: false,
        picId: "m3",
        picName: "Andi Pratama",
        note: "Belum termasuk tol & parkir",
      },
      {
        id: "e4",
        categoryId: "ec3",
        categoryName: "Dekorasi",
        description: "Spanduk foto bersama & lampu tumblr",
        amount: 200000,
        paidAt: "2026-12-13",
        paid: true,
        picId: "m2",
        picName: "Sinta Rahmawati",
      },
    ],
  };
}
