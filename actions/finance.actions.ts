"use server";

import { revalidatePath } from "next/cache";
import { formatDbError } from "@/lib/db-error";
import * as financeService from "@/services/finance.service";
import { fail, ok, type ActionResult } from "@/types/action-result";
import type {
  ExpenseEntry,
  ExpenseInput,
  FinanceBundle,
  FundEntry,
  FundInput,
} from "@/types/finance";

export async function getFinanceBundleAction(): Promise<FinanceBundle> {
  return financeService.getFinanceBundle();
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validateFundInput(input: FundInput): string | null {
  if (!Number.isInteger(input.categoryId) || input.categoryId <= 0) {
    return "Sumber dana wajib dipilih.";
  }
  if (!input.description.trim()) {
    return "Keterangan pemasukan wajib diisi.";
  }
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    return "Jumlah pemasukan harus lebih dari Rp 0.";
  }
  if (!ISO_DATE_RE.test(input.receivedAt.trim())) {
    return "Tanggal pemasukan tidak valid.";
  }
  return null;
}

function validateExpenseInput(input: ExpenseInput): string | null {
  if (!Number.isInteger(input.categoryId) || input.categoryId <= 0) {
    return "Kategori pengeluaran wajib dipilih.";
  }
  if (!input.description.trim()) {
    return "Keterangan pengeluaran wajib diisi.";
  }
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    return "Jumlah pengeluaran harus lebih dari Rp 0.";
  }
  if (!ISO_DATE_RE.test(input.paidAt.trim())) {
    return "Tanggal pengeluaran tidak valid.";
  }
  if (
    input.picId !== undefined &&
    input.picId !== null &&
    (!Number.isInteger(input.picId) || input.picId <= 0)
  ) {
    return "PIC tidak valid.";
  }
  return null;
}

// ============================================================================
// Funds (Pemasukan)
// ============================================================================

export async function createFundAction(
  input: FundInput
): Promise<ActionResult<FundEntry>> {
  const err = validateFundInput(input);
  if (err) return fail(err);

  try {
    const fund = await financeService.createFund({
      categoryId: input.categoryId,
      description: input.description.trim(),
      amount: input.amount,
      receivedAt: input.receivedAt.trim(),
      note: input.note?.trim() || null,
    });
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok(fund);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menambah pemasukan." }));
  }
}

export async function updateFundAction(
  id: number,
  input: FundInput
): Promise<ActionResult<FundEntry>> {
  const err = validateFundInput(input);
  if (err) return fail(err);

  try {
    const fund = await financeService.updateFund(id, {
      categoryId: input.categoryId,
      description: input.description.trim(),
      amount: input.amount,
      receivedAt: input.receivedAt.trim(),
      note: input.note?.trim() || null,
    });
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok(fund);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal memperbarui pemasukan." }));
  }
}

export async function deleteFundAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await financeService.deleteFund(id);
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok({ id });
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menghapus pemasukan." }));
  }
}

// ============================================================================
// Expenses (Pengeluaran Lain)
// ============================================================================

export async function createExpenseAction(
  input: ExpenseInput
): Promise<ActionResult<ExpenseEntry>> {
  const err = validateExpenseInput(input);
  if (err) return fail(err);

  try {
    const expense = await financeService.createExpense({
      categoryId: input.categoryId,
      description: input.description.trim(),
      amount: input.amount,
      paidAt: input.paidAt.trim(),
      paid: Boolean(input.paid),
      picId: input.picId ?? null,
      note: input.note?.trim() || null,
    });
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok(expense);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menambah pengeluaran." }));
  }
}

export async function updateExpenseAction(
  id: number,
  input: ExpenseInput
): Promise<ActionResult<ExpenseEntry>> {
  const err = validateExpenseInput(input);
  if (err) return fail(err);

  try {
    const expense = await financeService.updateExpense(id, {
      categoryId: input.categoryId,
      description: input.description.trim(),
      amount: input.amount,
      paidAt: input.paidAt.trim(),
      paid: Boolean(input.paid),
      picId: input.picId ?? null,
      note: input.note?.trim() || null,
    });
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok(expense);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui pengeluaran." })
    );
  }
}

export async function setExpensePaidAction(
  id: number,
  paid: boolean
): Promise<ActionResult<{ id: number; paid: boolean }>> {
  try {
    await financeService.setExpensePaid(id, paid);
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok({ id, paid });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui status pembayaran." })
    );
  }
}

export async function deleteExpenseAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await financeService.deleteExpense(id);
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menghapus pengeluaran." })
    );
  }
}
