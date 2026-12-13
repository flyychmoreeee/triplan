"use server";

import { revalidatePath } from "next/cache";
import { formatDbError } from "@/lib/db-error";
import * as consumableService from "@/services/consumable.service";
import { fail, ok, type ActionResult } from "@/types/action-result";
import {
  CONSUMABLE_TYPES,
  type ConsumableBundle,
  type ConsumableEntry,
  type ConsumableInput,
  type EquipmentEntry,
} from "@/types/consumable";

export async function getConsumableBundleAction(): Promise<ConsumableBundle> {
  return consumableService.getConsumableBundle();
}

function validateConsumableInput(input: ConsumableInput): string | null {
  if (!input.name.trim()) {
    return "Nama item konsumsi wajib diisi.";
  }
  if (!(CONSUMABLE_TYPES as readonly string[]).includes(input.type)) {
    return "Jenis konsumsi tidak valid.";
  }
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
    return "Jumlah / berat harus lebih dari 0.";
  }
  if (!input.unit.trim()) {
    return "Satuan wajib dipilih.";
  }
  if (!Number.isInteger(input.unitPrice) || input.unitPrice < 0) {
    return "Harga satuan tidak valid.";
  }
  if (!Number.isInteger(input.totalPrice) || input.totalPrice < 0) {
    return "Total harga tidak valid.";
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
// Consumables (Makanan & Minuman)
// ============================================================================

export async function createConsumableAction(
  input: ConsumableInput
): Promise<ActionResult<ConsumableEntry>> {
  const err = validateConsumableInput(input);
  if (err) return fail(err);

  try {
    const item = await consumableService.createConsumable({
      name: input.name.trim(),
      type: input.type,
      quantity: input.quantity,
      unit: input.unit.trim(),
      unitPrice: input.unitPrice,
      totalPrice: input.totalPrice,
      store: input.store?.trim() || null,
      picId: input.picId ?? null,
      purchased: Boolean(input.purchased),
      note: input.note?.trim() || null,
    });
    revalidatePath("/konsumsi");
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok(item);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menambah item konsumsi." })
    );
  }
}

export async function updateConsumableAction(
  id: number,
  input: ConsumableInput
): Promise<ActionResult<ConsumableEntry>> {
  const err = validateConsumableInput(input);
  if (err) return fail(err);

  try {
    const item = await consumableService.updateConsumable(id, {
      name: input.name.trim(),
      type: input.type,
      quantity: input.quantity,
      unit: input.unit.trim(),
      unitPrice: input.unitPrice,
      totalPrice: input.totalPrice,
      store: input.store?.trim() || null,
      picId: input.picId ?? null,
      purchased: Boolean(input.purchased),
      note: input.note?.trim() || null,
    });
    revalidatePath("/konsumsi");
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok(item);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui item konsumsi." })
    );
  }
}

export async function setConsumablePurchasedAction(
  id: number,
  purchased: boolean
): Promise<ActionResult<{ id: number; purchased: boolean }>> {
  try {
    await consumableService.setConsumablePurchased(id, purchased);
    revalidatePath("/konsumsi");
    revalidatePath("/");
    return ok({ id, purchased });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui status belanja." })
    );
  }
}

export async function deleteConsumableAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await consumableService.deleteConsumable(id);
    revalidatePath("/konsumsi");
    revalidatePath("/keuangan");
    revalidatePath("/");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menghapus item konsumsi." })
    );
  }
}

// ============================================================================
// Equipments (Perlengkapan / Alat Masak)
// ============================================================================

export async function createEquipmentAction(
  name: string
): Promise<ActionResult<EquipmentEntry>> {
  const trimmed = name.trim();
  if (!trimmed) return fail("Nama perlengkapan wajib diisi.");

  try {
    const equipment = await consumableService.createEquipment(trimmed);
    revalidatePath("/konsumsi");
    return ok(equipment);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menambah perlengkapan." })
    );
  }
}

export async function updateEquipmentAction(
  id: number,
  name: string
): Promise<ActionResult<EquipmentEntry>> {
  const trimmed = name.trim();
  if (!trimmed) return fail("Nama perlengkapan wajib diisi.");

  try {
    const equipment = await consumableService.updateEquipment(id, trimmed);
    revalidatePath("/konsumsi");
    return ok(equipment);
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui perlengkapan." })
    );
  }
}

export async function setEquipmentPreparedAction(
  id: number,
  prepared: boolean
): Promise<ActionResult<{ id: number; prepared: boolean }>> {
  try {
    await consumableService.setEquipmentPrepared(id, prepared);
    revalidatePath("/konsumsi");
    return ok({ id, prepared });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui status persiapan." })
    );
  }
}

export async function deleteEquipmentAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await consumableService.deleteEquipment(id);
    revalidatePath("/konsumsi");
    return ok({ id });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal menghapus perlengkapan." })
    );
  }
}
