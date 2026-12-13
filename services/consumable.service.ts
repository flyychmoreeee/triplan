import { db } from "@/src/prisma/db";
import {
  CONSUMABLE_TYPES,
  type ConsumableBundle,
  type ConsumableEntry,
  type ConsumableInput,
  type ConsumableType,
  type EquipmentEntry,
} from "@/types/consumable";

function normalizeConsumableType(raw: string): ConsumableType {
  return (CONSUMABLE_TYPES as readonly string[]).includes(raw)
    ? (raw as ConsumableType)
    : "Lainnya";
}

// ============================================================================
// Bundle Read
// ============================================================================

export async function getConsumableBundle(): Promise<ConsumableBundle> {
  const [consumableRows, equipmentRows, units, members] = await Promise.all([
    db.orm.public.Consumable.select(
      "id",
      "name",
      "type",
      "quantity",
      "unit",
      "unitPrice",
      "totalPrice",
      "store",
      "picId",
      "purchased",
      "note"
    )
      .include("pic", (m) => m.select("id", "name"))
      .orderBy((c) => c.id.desc())
      .all(),
    db.orm.public.Equipment.select("id", "name", "prepared")
      .orderBy((e) => e.id.desc())
      .all(),
    db.orm.public.Unit.select("id", "name")
      .orderBy((u) => u.name.asc())
      .all(),
    db.orm.public.Member.select("id", "name", "atMeetingPoint")
      .orderBy((m) => m.name.asc())
      .all(),
  ]);

  const items: ConsumableEntry[] = consumableRows.map((row) => ({
    id: row.id,
    name: row.name,
    type: normalizeConsumableType(row.type),
    quantity: row.quantity,
    unit: row.unit,
    unitPrice: row.unitPrice,
    totalPrice: row.totalPrice,
    store: row.store ?? null,
    picId: row.picId ?? null,
    picName: row.pic?.name ?? null,
    purchased: row.purchased,
    note: row.note ?? null,
  }));

  return {
    items,
    equipments: equipmentRows,
    units,
    members,
  };
}

// ============================================================================
// Consumables (Makanan & Minuman)
// ============================================================================

export async function createConsumable(
  input: ConsumableInput
): Promise<ConsumableEntry> {
  const created = await db.orm.public.Consumable.select(
    "id",
    "name",
    "type",
    "quantity",
    "unit",
    "unitPrice",
    "totalPrice",
    "store",
    "picId",
    "purchased",
    "note"
  ).create({
    name: input.name,
    type: input.type,
    quantity: input.quantity,
    unit: input.unit,
    unitPrice: input.unitPrice,
    totalPrice: input.totalPrice,
    store: input.store ?? null,
    picId: input.picId ?? null,
    purchased: input.purchased,
    note: input.note ?? null,
  });

  const pic = created.picId
    ? await db.orm.public.Member.select("name").first({ id: created.picId })
    : null;

  return {
    id: created.id,
    name: created.name,
    type: normalizeConsumableType(created.type),
    quantity: created.quantity,
    unit: created.unit,
    unitPrice: created.unitPrice,
    totalPrice: created.totalPrice,
    store: created.store ?? null,
    picId: created.picId ?? null,
    picName: pic?.name ?? null,
    purchased: created.purchased,
    note: created.note ?? null,
  };
}

export async function updateConsumable(
  id: number,
  input: ConsumableInput
): Promise<ConsumableEntry> {
  const updated = await db.orm.public.Consumable.where({ id })
    .select(
      "id",
      "name",
      "type",
      "quantity",
      "unit",
      "unitPrice",
      "totalPrice",
      "store",
      "picId",
      "purchased",
      "note"
    )
    .update({
      name: input.name,
      type: input.type,
      quantity: input.quantity,
      unit: input.unit,
      unitPrice: input.unitPrice,
      totalPrice: input.totalPrice,
      store: input.store ?? null,
      picId: input.picId ?? null,
      purchased: input.purchased,
      note: input.note ?? null,
    });

  if (!updated) {
    throw new Error("Item konsumsi tidak ditemukan.");
  }

  const pic = updated.picId
    ? await db.orm.public.Member.select("name").first({ id: updated.picId })
    : null;

  return {
    id: updated.id,
    name: updated.name,
    type: normalizeConsumableType(updated.type),
    quantity: updated.quantity,
    unit: updated.unit,
    unitPrice: updated.unitPrice,
    totalPrice: updated.totalPrice,
    store: updated.store ?? null,
    picId: updated.picId ?? null,
    picName: pic?.name ?? null,
    purchased: updated.purchased,
    note: updated.note ?? null,
  };
}

export async function setConsumablePurchased(
  id: number,
  purchased: boolean
): Promise<void> {
  const updated = await db.orm.public.Consumable.where({ id })
    .select("id")
    .update({ purchased });

  if (!updated) {
    throw new Error("Item konsumsi tidak ditemukan.");
  }
}

export async function deleteConsumable(id: number): Promise<void> {
  await db.orm.public.Consumable.where({ id }).delete();
}

// ============================================================================
// Equipments (Perlengkapan / Alat Masak)
// ============================================================================

export async function createEquipment(name: string): Promise<EquipmentEntry> {
  return db.orm.public.Equipment.select("id", "name", "prepared").create({
    name,
    prepared: false,
  });
}

export async function updateEquipment(
  id: number,
  name: string
): Promise<EquipmentEntry> {
  const updated = await db.orm.public.Equipment.where({ id })
    .select("id", "name", "prepared")
    .update({ name });

  if (!updated) {
    throw new Error("Perlengkapan tidak ditemukan.");
  }

  return updated;
}

export async function setEquipmentPrepared(
  id: number,
  prepared: boolean
): Promise<void> {
  const updated = await db.orm.public.Equipment.where({ id })
    .select("id")
    .update({ prepared });

  if (!updated) {
    throw new Error("Perlengkapan tidak ditemukan.");
  }
}

export async function deleteEquipment(id: number): Promise<void> {
  await db.orm.public.Equipment.where({ id }).delete();
}
