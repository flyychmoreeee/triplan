import { db } from "@/src/prisma/db";
import type { TripInfo } from "@/types/master-data";
import type {
  RundownBatchMode,
  RundownBundle,
  RundownEntry,
  RundownInput,
} from "@/types/rundown";

const EMPTY_TRIP: TripInfo = {
  id: null,
  name: "Liburan Kelas",
  villaName: "Belum diatur",
  address: "",
  startDate: "",
  endDate: "",
};

// ============================================================================
// Bundle Read
// ============================================================================

export async function getRundownBundle(): Promise<RundownBundle> {
  const [tripRow, rundownRows, members, games] = await Promise.all([
    db.orm.public.Trip.orderBy((t) => t.id.asc()).first(),
    db.orm.public.RundownItem.select(
      "id",
      "date",
      "startTime",
      "endTime",
      "activity",
      "location",
      "picId",
      "gameId",
      "note"
    )
      .include("pic", (m) => m.select("id", "name"))
      .include("game", (g) => g.select("id", "name"))
      .orderBy([(r) => r.date.asc(), (r) => r.startTime.asc(), (r) => r.id.asc()])
      .all(),
    db.orm.public.Member.select("id", "name", "atMeetingPoint")
      .orderBy((m) => m.name.asc())
      .all(),
    db.orm.public.Game.select("id", "name")
      .orderBy((g) => g.name.asc())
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

  const items: RundownEntry[] = rundownRows.map((row) => ({
    id: row.id,
    date: row.date,
    startTime: row.startTime,
    endTime: row.endTime || null,
    activity: row.activity,
    location: row.location ?? null,
    picId: row.picId ?? null,
    picName: row.pic?.name ?? null,
    gameId: row.gameId ?? null,
    gameName: row.game?.name ?? null,
    note: row.note ?? null,
  }));

  return {
    trip,
    items,
    members,
    games,
  };
}

// ============================================================================
// CRUD
// ============================================================================

export async function createRundownItem(
  input: RundownInput
): Promise<RundownEntry> {
  const created = await db.orm.public.RundownItem.select(
    "id",
    "date",
    "startTime",
    "endTime",
    "activity",
    "location",
    "picId",
    "gameId",
    "note"
  ).create({
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime ?? "",
    activity: input.activity,
    location: input.location ?? null,
    picId: input.picId ?? null,
    gameId: input.gameId ?? null,
    note: input.note ?? null,
  });

  const [pic, game] = await Promise.all([
    created.picId
      ? db.orm.public.Member.select("name").first({ id: created.picId })
      : Promise.resolve(null),
    created.gameId
      ? db.orm.public.Game.select("name").first({ id: created.gameId })
      : Promise.resolve(null),
  ]);

  return {
    id: created.id,
    date: created.date,
    startTime: created.startTime,
    endTime: created.endTime || null,
    activity: created.activity,
    location: created.location ?? null,
    picId: created.picId ?? null,
    picName: pic?.name ?? null,
    gameId: created.gameId ?? null,
    gameName: game?.name ?? null,
    note: created.note ?? null,
  };
}

export async function updateRundownItem(
  id: number,
  input: RundownInput
): Promise<RundownEntry> {
  const updated = await db.orm.public.RundownItem.where({ id })
    .select(
      "id",
      "date",
      "startTime",
      "endTime",
      "activity",
      "location",
      "picId",
      "gameId",
      "note"
    )
    .update({
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime ?? "",
      activity: input.activity,
      location: input.location ?? null,
      picId: input.picId ?? null,
      gameId: input.gameId ?? null,
      note: input.note ?? null,
    });

  if (!updated) {
    throw new Error("Kegiatan rundown tidak ditemukan.");
  }

  const [pic, game] = await Promise.all([
    updated.picId
      ? db.orm.public.Member.select("name").first({ id: updated.picId })
      : Promise.resolve(null),
    updated.gameId
      ? db.orm.public.Game.select("name").first({ id: updated.gameId })
      : Promise.resolve(null),
  ]);

  return {
    id: updated.id,
    date: updated.date,
    startTime: updated.startTime,
    endTime: updated.endTime || null,
    activity: updated.activity,
    location: updated.location ?? null,
    picId: updated.picId ?? null,
    picName: pic?.name ?? null,
    gameId: updated.gameId ?? null,
    gameName: game?.name ?? null,
    note: updated.note ?? null,
  };
}

export async function deleteRundownItem(id: number): Promise<void> {
  await db.orm.public.RundownItem.where({ id }).delete();
}

export async function applyRundownBatch(
  mode: RundownBatchMode,
  inputs: RundownInput[]
): Promise<RundownEntry[]> {
  await db.transaction(async (tx) => {
    if (mode === "replace") {
      await tx.orm.public.RundownItem.where((r) => r.id.isNotNull()).deleteAll();
    }

    if (inputs.length > 0) {
      await tx.orm.public.RundownItem.createAndCount(
        inputs.map((input) => ({
          date: input.date,
          startTime: input.startTime,
          endTime: input.endTime ?? "",
          activity: input.activity,
          location: input.location ?? null,
          picId: input.picId ?? null,
          gameId: input.gameId ?? null,
          note: input.note ?? null,
        }))
      );
    }
  });

  const rows = await db.orm.public.RundownItem.select(
    "id",
    "date",
    "startTime",
    "endTime",
    "activity",
    "location",
    "picId",
    "gameId",
    "note"
  )
    .include("pic", (m) => m.select("id", "name"))
    .include("game", (g) => g.select("id", "name"))
    .orderBy([(r) => r.date.asc(), (r) => r.startTime.asc(), (r) => r.id.asc()])
    .all();

  return rows.map((row) => ({
    id: row.id,
    date: row.date,
    startTime: row.startTime,
    endTime: row.endTime || null,
    activity: row.activity,
    location: row.location ?? null,
    picId: row.picId ?? null,
    picName: row.pic?.name ?? null,
    gameId: row.gameId ?? null,
    gameName: row.game?.name ?? null,
    note: row.note ?? null,
  }));
}
