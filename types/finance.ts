import type { CategoryItem, MemberItem } from "./master-data";

export interface FundEntry {
  id: number;
  categoryId: number;
  categoryName: string;
  description: string;
  amount: number;
  receivedAt: string; // YYYY-MM-DD
  note: string | null;
}

export interface FundInput {
  categoryId: number;
  description: string;
  amount: number;
  receivedAt: string;
  note?: string | null;
}

export interface ExpenseEntry {
  id: number;
  categoryId: number;
  categoryName: string;
  description: string;
  amount: number;
  paidAt: string; // YYYY-MM-DD
  paid: boolean;
  picId: number | null;
  picName: string | null;
  note: string | null;
}

export interface ExpenseInput {
  categoryId: number;
  description: string;
  amount: number;
  paidAt: string;
  paid: boolean;
  picId?: number | null;
  note?: string | null;
}

export interface FinanceBundle {
  funds: FundEntry[];
  expenses: ExpenseEntry[];
  consumableTotal: number;
  fundCategories: CategoryItem[];
  expenseCategories: CategoryItem[];
  members: MemberItem[];
}
