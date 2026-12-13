import { db } from "@/src/prisma/db";
import type {
  ExpenseEntry,
  ExpenseInput,
  FinanceBundle,
  FundEntry,
  FundInput,
} from "@/types/finance";

// ============================================================================
// Bundle Read
// ============================================================================

export async function getFinanceBundle(): Promise<FinanceBundle> {
  const [
    fundRows,
    expenseRows,
    consumableAgg,
    fundCategories,
    expenseCategories,
    members,
  ] = await Promise.all([
    db.orm.public.Fund.select(
      "id",
      "categoryId",
      "description",
      "amount",
      "receivedAt",
      "note"
    )
      .include("category", (c) => c.select("id", "name"))
      .orderBy([(f) => f.receivedAt.desc(), (f) => f.id.desc()])
      .all(),
    db.orm.public.Expense.select(
      "id",
      "categoryId",
      "description",
      "amount",
      "paidAt",
      "paid",
      "picId",
      "note"
    )
      .include("category", (c) => c.select("id", "name"))
      .include("pic", (m) => m.select("id", "name"))
      .orderBy([(e) => e.paidAt.desc(), (e) => e.id.desc()])
      .all(),
    db.orm.public.Consumable.aggregate((a) => ({
      total: a.sum("totalPrice"),
    })),
    db.orm.public.FundCategory.select("id", "name")
      .orderBy((c) => c.id.asc())
      .all(),
    db.orm.public.ExpenseCategory.select("id", "name")
      .orderBy((c) => c.id.asc())
      .all(),
    db.orm.public.Member.select("id", "name", "atMeetingPoint")
      .orderBy((m) => m.name.asc())
      .all(),
  ]);

  const funds: FundEntry[] = fundRows.map((row) => ({
    id: row.id,
    categoryId: row.categoryId,
    categoryName: row.category?.name ?? "Lainnya",
    description: row.description,
    amount: row.amount,
    receivedAt: row.receivedAt,
    note: row.note ?? null,
  }));

  const expenses: ExpenseEntry[] = expenseRows.map((row) => ({
    id: row.id,
    categoryId: row.categoryId,
    categoryName: row.category?.name ?? "Lainnya",
    description: row.description,
    amount: row.amount,
    paidAt: row.paidAt,
    paid: row.paid,
    picId: row.picId ?? null,
    picName: row.pic?.name ?? null,
    note: row.note ?? null,
  }));

  return {
    funds,
    expenses,
    consumableTotal: consumableAgg.total ?? 0,
    fundCategories,
    expenseCategories,
    members,
  };
}

// ============================================================================
// Funds (Pemasukan)
// ============================================================================

export async function createFund(input: FundInput): Promise<FundEntry> {
  const created = await db.orm.public.Fund.select(
    "id",
    "categoryId",
    "description",
    "amount",
    "receivedAt",
    "note"
  ).create({
    categoryId: input.categoryId,
    description: input.description,
    amount: input.amount,
    receivedAt: input.receivedAt,
    note: input.note ?? null,
  });

  const category = await db.orm.public.FundCategory.select("name").first({
    id: created.categoryId,
  });

  return {
    id: created.id,
    categoryId: created.categoryId,
    categoryName: category?.name ?? "Lainnya",
    description: created.description,
    amount: created.amount,
    receivedAt: created.receivedAt,
    note: created.note ?? null,
  };
}

export async function updateFund(
  id: number,
  input: FundInput
): Promise<FundEntry> {
  const updated = await db.orm.public.Fund.where({ id })
    .select("id", "categoryId", "description", "amount", "receivedAt", "note")
    .update({
      categoryId: input.categoryId,
      description: input.description,
      amount: input.amount,
      receivedAt: input.receivedAt,
      note: input.note ?? null,
    });

  if (!updated) {
    throw new Error("Data pemasukan tidak ditemukan.");
  }

  const category = await db.orm.public.FundCategory.select("name").first({
    id: updated.categoryId,
  });

  return {
    id: updated.id,
    categoryId: updated.categoryId,
    categoryName: category?.name ?? "Lainnya",
    description: updated.description,
    amount: updated.amount,
    receivedAt: updated.receivedAt,
    note: updated.note ?? null,
  };
}

export async function deleteFund(id: number): Promise<void> {
  await db.orm.public.Fund.where({ id }).delete();
}

// ============================================================================
// Expenses (Pengeluaran Lain)
// ============================================================================

export async function createExpense(input: ExpenseInput): Promise<ExpenseEntry> {
  const created = await db.orm.public.Expense.select(
    "id",
    "categoryId",
    "description",
    "amount",
    "paidAt",
    "paid",
    "picId",
    "note"
  ).create({
    categoryId: input.categoryId,
    description: input.description,
    amount: input.amount,
    paidAt: input.paidAt,
    paid: input.paid,
    picId: input.picId ?? null,
    note: input.note ?? null,
  });

  const [category, pic] = await Promise.all([
    db.orm.public.ExpenseCategory.select("name").first({
      id: created.categoryId,
    }),
    created.picId
      ? db.orm.public.Member.select("name").first({ id: created.picId })
      : Promise.resolve(null),
  ]);

  return {
    id: created.id,
    categoryId: created.categoryId,
    categoryName: category?.name ?? "Lainnya",
    description: created.description,
    amount: created.amount,
    paidAt: created.paidAt,
    paid: created.paid,
    picId: created.picId ?? null,
    picName: pic?.name ?? null,
    note: created.note ?? null,
  };
}

export async function updateExpense(
  id: number,
  input: ExpenseInput
): Promise<ExpenseEntry> {
  const updated = await db.orm.public.Expense.where({ id })
    .select(
      "id",
      "categoryId",
      "description",
      "amount",
      "paidAt",
      "paid",
      "picId",
      "note"
    )
    .update({
      categoryId: input.categoryId,
      description: input.description,
      amount: input.amount,
      paidAt: input.paidAt,
      paid: input.paid,
      picId: input.picId ?? null,
      note: input.note ?? null,
    });

  if (!updated) {
    throw new Error("Data pengeluaran tidak ditemukan.");
  }

  const [category, pic] = await Promise.all([
    db.orm.public.ExpenseCategory.select("name").first({
      id: updated.categoryId,
    }),
    updated.picId
      ? db.orm.public.Member.select("name").first({ id: updated.picId })
      : Promise.resolve(null),
  ]);

  return {
    id: updated.id,
    categoryId: updated.categoryId,
    categoryName: category?.name ?? "Lainnya",
    description: updated.description,
    amount: updated.amount,
    paidAt: updated.paidAt,
    paid: updated.paid,
    picId: updated.picId ?? null,
    picName: pic?.name ?? null,
    note: updated.note ?? null,
  };
}

export async function setExpensePaid(
  id: number,
  paid: boolean
): Promise<void> {
  const updated = await db.orm.public.Expense.where({ id })
    .select("id")
    .update({ paid });

  if (!updated) {
    throw new Error("Data pengeluaran tidak ditemukan.");
  }
}

export async function deleteExpense(id: number): Promise<void> {
  await db.orm.public.Expense.where({ id }).delete();
}
