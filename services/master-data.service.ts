import { db } from "@/src/prisma/db";
import type {
  CategoryItem,
  GamePropItem,
  MasterDataBundle,
  MemberItem,
  SaveTripInput,
  TripInfo,
  UnitItem,
} from "@/types/master-data";

const EMPTY_TRIP: TripInfo = {
  id: null,
  name: "",
  villaName: "",
  address: "",
  startDate: "",
  endDate: "",
};

// ============================================================================
// Bundle Read
// ============================================================================

export async function getMasterDataBundle(): Promise<MasterDataBundle> {
  const [tripRow, memberRows, unitRows, itemRows, fundCatRows, expenseCatRows] =
    await Promise.all([
      db.orm.public.Trip.orderBy((t) => t.id.asc()).first(),
      db.orm.public.Member.select("id", "name", "atMeetingPoint")
        .orderBy((m) => m.id.asc())
        .all(),
      db.orm.public.Unit.select("id", "name")
        .orderBy((u) => u.name.asc())
        .all(),
      db.orm.public.Item.select("id", "name", "unitId")
        .include("unit", (u) => u.select("id", "name"))
        .orderBy((i) => i.id.asc())
        .all(),
      db.orm.public.FundCategory.select("id", "name")
        .orderBy((c) => c.id.asc())
        .all(),
      db.orm.public.ExpenseCategory.select("id", "name")
        .orderBy((c) => c.id.asc())
        .all(),
    ]);

  const trip: TripInfo = tripRow
    ? {
        id: tripRow.id,
        name: tripRow.name,
        villaName: tripRow.villaName,
        address: tripRow.address,
        startDate: tripRow.startDate,
        endDate: tripRow.endDate,
      }
    : EMPTY_TRIP;

  const items: GamePropItem[] = itemRows.map((item) => ({
    id: item.id,
    name: item.name,
    unitId: item.unitId,
    unitName: item.unit?.name ?? "",
  }));

  return {
    trip,
    members: memberRows,
    items,
    units: unitRows,
    fundCategories: fundCatRows,
    expenseCategories: expenseCatRows,
  };
}

// ============================================================================
// Trip Info (Singleton row)
// ============================================================================

export async function saveTrip(input: SaveTripInput): Promise<TripInfo> {
  const existing = await db.orm.public.Trip.select("id")
    .orderBy((t) => t.id.asc())
    .first();

  if (existing) {
    const updated = await db.orm.public.Trip.where({ id: existing.id })
      .select("id", "name", "villaName", "address", "startDate", "endDate")
      .update({
        name: input.name,
        villaName: input.villaName,
        address: input.address,
        startDate: input.startDate,
        endDate: input.endDate,
      });

    if (!updated) {
      throw new Error("Trip tidak ditemukan saat memperbarui.");
    }

    return updated;
  }

  return db.orm.public.Trip.select(
    "id",
    "name",
    "villaName",
    "address",
    "startDate",
    "endDate"
  ).create({
    name: input.name,
    villaName: input.villaName,
    address: input.address,
    startDate: input.startDate,
    endDate: input.endDate,
  });
}

// ============================================================================
// Members
// ============================================================================

export async function createMember(name: string): Promise<MemberItem> {
  return db.orm.public.Member.select("id", "name", "atMeetingPoint").create({
    name,
    atMeetingPoint: false,
  });
}

export async function updateMember(
  id: number,
  name: string
): Promise<MemberItem> {
  const updated = await db.orm.public.Member.where({ id })
    .select("id", "name", "atMeetingPoint")
    .update({ name });

  if (!updated) {
    throw new Error("Anggota tidak ditemukan.");
  }

  return updated;
}

export async function setMemberMeetingPoint(
  id: number,
  atMeetingPoint: boolean
): Promise<MemberItem> {
  const updated = await db.orm.public.Member.where({ id })
    .select("id", "name", "atMeetingPoint")
    .update({ atMeetingPoint });

  if (!updated) {
    throw new Error("Anggota tidak ditemukan.");
  }

  return updated;
}

export async function deleteMember(id: number): Promise<void> {
  await db.orm.public.Member.where({ id }).delete();
}

// ============================================================================
// Units
// ============================================================================

export async function createUnit(name: string): Promise<UnitItem> {
  return db.orm.public.Unit.select("id", "name").create({ name });
}

export async function updateUnit(id: number, name: string): Promise<UnitItem> {
  const updated = await db.orm.public.Unit.where({ id })
    .select("id", "name")
    .update({ name });

  if (!updated) {
    throw new Error("Satuan tidak ditemukan.");
  }

  return updated;
}

export async function deleteUnit(id: number): Promise<void> {
  await db.orm.public.Unit.where({ id }).delete();
}

// ============================================================================
// Items (Barang Games)
// ============================================================================

export async function createItem(
  name: string,
  unitId: number
): Promise<GamePropItem> {
  const created = await db.orm.public.Item.select("id", "name", "unitId").create(
    {
      name,
      unitId,
    }
  );

  const unit = await db.orm.public.Unit.select("name").first({ id: unitId });

  return {
    id: created.id,
    name: created.name,
    unitId: created.unitId,
    unitName: unit?.name ?? "",
  };
}

export async function updateItem(
  id: number,
  name: string,
  unitId: number
): Promise<GamePropItem> {
  const updated = await db.orm.public.Item.where({ id })
    .select("id", "name", "unitId")
    .update({ name, unitId });

  if (!updated) {
    throw new Error("Barang tidak ditemukan.");
  }

  const unit = await db.orm.public.Unit.select("name").first({ id: unitId });

  return {
    id: updated.id,
    name: updated.name,
    unitId: updated.unitId,
    unitName: unit?.name ?? "",
  };
}

export async function deleteItem(id: number): Promise<void> {
  await db.orm.public.Item.where({ id }).delete();
}

// ============================================================================
// Fund Categories
// ============================================================================

export async function createFundCategory(name: string): Promise<CategoryItem> {
  return db.orm.public.FundCategory.select("id", "name").create({ name });
}

export async function updateFundCategory(
  id: number,
  name: string
): Promise<CategoryItem> {
  const updated = await db.orm.public.FundCategory.where({ id })
    .select("id", "name")
    .update({ name });

  if (!updated) {
    throw new Error("Kategori sumber dana tidak ditemukan.");
  }

  return updated;
}

export async function deleteFundCategory(id: number): Promise<void> {
  await db.orm.public.FundCategory.where({ id }).delete();
}

// ============================================================================
// Expense Categories
// ============================================================================

export async function createExpenseCategory(
  name: string
): Promise<CategoryItem> {
  return db.orm.public.ExpenseCategory.select("id", "name").create({ name });
}

export async function updateExpenseCategory(
  id: number,
  name: string
): Promise<CategoryItem> {
  const updated = await db.orm.public.ExpenseCategory.where({ id })
    .select("id", "name")
    .update({ name });

  if (!updated) {
    throw new Error("Kategori pengeluaran tidak ditemukan.");
  }

  return updated;
}

export async function deleteExpenseCategory(id: number): Promise<void> {
  await db.orm.public.ExpenseCategory.where({ id }).delete();
}
