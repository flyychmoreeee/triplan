"use server";

import { revalidatePath } from "next/cache";
import { formatDbError } from "@/lib/db-error";
import * as masterDataService from "@/services/master-data.service";
import { fail, ok, type ActionResult } from "@/types/action-result";
import type {
  CategoryItem,
  GamePropItem,
  MasterDataBundle,
  MemberItem,
  SaveTripInput,
  TripInfo,
  UnitItem,
} from "@/types/master-data";

export async function getMasterDataBundleAction(): Promise<MasterDataBundle> {
  return masterDataService.getMasterDataBundle();
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function validateRequiredText(value: string, label: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return `${label} wajib diisi.`;
  }
  return null;
}

// ============================================================================
// Trip Info
// ============================================================================

export async function saveTripAction(
  input: SaveTripInput
): Promise<ActionResult<TripInfo>> {
  const name = input.name.trim();
  const villaName = input.villaName.trim();
  const address = input.address.trim();
  const startDate = input.startDate.trim();
  const endDate = input.endDate.trim();

  if (!name) return fail("Nama acara wajib diisi.");
  if (!villaName) return fail("Nama villa wajib diisi.");
  if (!ISO_DATE_RE.test(startDate)) return fail("Tanggal berangkat tidak valid.");
  if (!ISO_DATE_RE.test(endDate)) return fail("Tanggal pulang tidak valid.");
  if (endDate < startDate) {
    return fail("Tanggal pulang tidak boleh sebelum tanggal berangkat.");
  }

  try {
    const trip = await masterDataService.saveTrip({
      name,
      villaName,
      address,
      startDate,
      endDate,
    });
    revalidatePath("/pengaturan");
    revalidatePath("/");
    revalidatePath("/rundown");
    return ok(trip);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menyimpan info liburan." }));
  }
}

// ============================================================================
// Members
// ============================================================================

export async function createMemberAction(
  name: string
): Promise<ActionResult<MemberItem>> {
  const err = validateRequiredText(name, "Nama anggota");
  if (err) return fail(err);

  try {
    const member = await masterDataService.createMember(name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/");
    return ok(member);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menambah anggota." }));
  }
}

export async function updateMemberAction(
  id: number,
  name: string
): Promise<ActionResult<MemberItem>> {
  const err = validateRequiredText(name, "Nama anggota");
  if (err) return fail(err);

  try {
    const member = await masterDataService.updateMember(id, name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/");
    return ok(member);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal memperbarui anggota." }));
  }
}

export async function setMemberMeetingPointAction(
  id: number,
  atMeetingPoint: boolean
): Promise<ActionResult<MemberItem>> {
  try {
    const member = await masterDataService.setMemberMeetingPoint(
      id,
      atMeetingPoint
    );
    revalidatePath("/pengaturan");
    revalidatePath("/");
    return ok(member);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui status kehadiran." })
    );
  }
}

export async function deleteMemberAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await masterDataService.deleteMember(id);
    revalidatePath("/pengaturan");
    revalidatePath("/");
    return ok({ id });
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menghapus anggota." }));
  }
}

// ============================================================================
// Units
// ============================================================================

export async function createUnitAction(
  name: string
): Promise<ActionResult<UnitItem>> {
  const err = validateRequiredText(name, "Nama satuan");
  if (err) return fail(err);

  try {
    const unit = await masterDataService.createUnit(name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/konsumsi");
    revalidatePath("/games");
    return ok(unit);
  } catch (error) {
    return fail(
      formatDbError(error, {
        unique: `Satuan "${name.trim()}" sudah ada.`,
        fallback: "Gagal menambah satuan.",
      })
    );
  }
}

export async function updateUnitAction(
  id: number,
  name: string
): Promise<ActionResult<UnitItem>> {
  const err = validateRequiredText(name, "Nama satuan");
  if (err) return fail(err);

  try {
    const unit = await masterDataService.updateUnit(id, name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/konsumsi");
    revalidatePath("/games");
    return ok(unit);
  } catch (error) {
    return fail(
      formatDbError(error, {
        unique: `Satuan "${name.trim()}" sudah ada.`,
        fallback: "Gagal memperbarui satuan.",
      })
    );
  }
}

export async function deleteUnitAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await masterDataService.deleteUnit(id);
    revalidatePath("/pengaturan");
    revalidatePath("/konsumsi");
    revalidatePath("/games");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, {
        foreignKey: "Satuan tidak dapat dihapus karena masih digunakan oleh barang games.",
        fallback: "Gagal menghapus satuan.",
      })
    );
  }
}

// ============================================================================
// Items (Barang Games)
// ============================================================================

export async function createItemAction(
  name: string,
  unitId: number
): Promise<ActionResult<GamePropItem>> {
  const err = validateRequiredText(name, "Nama barang");
  if (err) return fail(err);
  if (!Number.isInteger(unitId) || unitId <= 0) {
    return fail("Satuan wajib dipilih.");
  }

  try {
    const item = await masterDataService.createItem(name.trim(), unitId);
    revalidatePath("/pengaturan");
    revalidatePath("/games");
    return ok(item);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menambah barang." }));
  }
}

export async function updateItemAction(
  id: number,
  name: string,
  unitId: number
): Promise<ActionResult<GamePropItem>> {
  const err = validateRequiredText(name, "Nama barang");
  if (err) return fail(err);
  if (!Number.isInteger(unitId) || unitId <= 0) {
    return fail("Satuan wajib dipilih.");
  }

  try {
    const item = await masterDataService.updateItem(id, name.trim(), unitId);
    revalidatePath("/pengaturan");
    revalidatePath("/games");
    return ok(item);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal memperbarui barang." }));
  }
}

export async function deleteItemAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await masterDataService.deleteItem(id);
    revalidatePath("/pengaturan");
    revalidatePath("/games");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, {
        foreignKey: "Barang tidak dapat dihapus karena masih digunakan di daftar Games.",
        fallback: "Gagal menghapus barang.",
      })
    );
  }
}

// ============================================================================
// Fund Categories
// ============================================================================

export async function createFundCategoryAction(
  name: string
): Promise<ActionResult<CategoryItem>> {
  const err = validateRequiredText(name, "Nama kategori");
  if (err) return fail(err);

  try {
    const category = await masterDataService.createFundCategory(name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/keuangan");
    return ok(category);
  } catch (error) {
    return fail(
      formatDbError(error, {
        unique: `Kategori sumber dana "${name.trim()}" sudah ada.`,
        fallback: "Gagal menambah kategori sumber dana.",
      })
    );
  }
}

export async function updateFundCategoryAction(
  id: number,
  name: string
): Promise<ActionResult<CategoryItem>> {
  const err = validateRequiredText(name, "Nama kategori");
  if (err) return fail(err);

  try {
    const category = await masterDataService.updateFundCategory(id, name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/keuangan");
    return ok(category);
  } catch (error) {
    return fail(
      formatDbError(error, {
        unique: `Kategori sumber dana "${name.trim()}" sudah ada.`,
        fallback: "Gagal memperbarui kategori sumber dana.",
      })
    );
  }
}

export async function deleteFundCategoryAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await masterDataService.deleteFundCategory(id);
    revalidatePath("/pengaturan");
    revalidatePath("/keuangan");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, {
        foreignKey: "Kategori tidak dapat dihapus karena masih digunakan di data Pemasukan.",
        fallback: "Gagal menghapus kategori sumber dana.",
      })
    );
  }
}

// ============================================================================
// Expense Categories
// ============================================================================

export async function createExpenseCategoryAction(
  name: string
): Promise<ActionResult<CategoryItem>> {
  const err = validateRequiredText(name, "Nama kategori");
  if (err) return fail(err);

  try {
    const category = await masterDataService.createExpenseCategory(name.trim());
    revalidatePath("/pengaturan");
    revalidatePath("/keuangan");
    return ok(category);
  } catch (error) {
    return fail(
      formatDbError(error, {
        unique: `Kategori pengeluaran "${name.trim()}" sudah ada.`,
        fallback: "Gagal menambah kategori pengeluaran.",
      })
    );
  }
}

export async function updateExpenseCategoryAction(
  id: number,
  name: string
): Promise<ActionResult<CategoryItem>> {
  const err = validateRequiredText(name, "Nama kategori");
  if (err) return fail(err);

  try {
    const category = await masterDataService.updateExpenseCategory(
      id,
      name.trim()
    );
    revalidatePath("/pengaturan");
    revalidatePath("/keuangan");
    return ok(category);
  } catch (error) {
    return fail(
      formatDbError(error, {
        unique: `Kategori pengeluaran "${name.trim()}" sudah ada.`,
        fallback: "Gagal memperbarui kategori pengeluaran.",
      })
    );
  }
}

export async function deleteExpenseCategoryAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await masterDataService.deleteExpenseCategory(id);
    revalidatePath("/pengaturan");
    revalidatePath("/keuangan");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, {
        foreignKey: "Kategori tidak dapat dihapus karena masih digunakan di data Pengeluaran.",
        fallback: "Gagal menghapus kategori pengeluaran.",
      })
    );
  }
}
