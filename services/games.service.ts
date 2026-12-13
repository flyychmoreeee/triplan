import { normalizePlatform } from "@/lib/games-utils";
import { db } from "@/src/prisma/db";
import type {
  GameEntry,
  GameInput,
  GameItemPivot,
  GameLinkEntry,
  GamesBundle,
} from "@/types/games";
import type { GamePropItem } from "@/types/master-data";

async function loadGameById(id: number): Promise<GameEntry> {
  const row = await db.orm.public.Game.select(
    "id",
    "name",
    "description",
    "durationMinutes"
  )
    .include("links", (l) =>
      l.select("id", "url", "platform").orderBy((x) => x.id.asc())
    )
    .include("items", (gi) =>
      gi
        .select("itemId", "quantity", "prepared")
        .include("item", (i) =>
          i.select("id", "name").include("unit", (u) => u.select("name"))
        )
    )
    .where({ id })
    .first();

  if (!row) {
    throw new Error("Data game tidak ditemukan.");
  }

  const links: GameLinkEntry[] = row.links.map((l) => ({
    id: l.id,
    url: l.url,
    platform: normalizePlatform(l.platform),
  }));

  const items: GameItemPivot[] = row.items.map((gi) => ({
    itemId: gi.itemId,
    itemName: gi.item?.name ?? "",
    unit: gi.item?.unit?.name ?? "",
    quantity: gi.quantity,
    prepared: gi.prepared,
  }));

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    durationMinutes: row.durationMinutes,
    links,
    items,
  };
}

// ============================================================================
// Bundle Read
// ============================================================================

export async function getGamesBundle(): Promise<GamesBundle> {
  const [gameRows, masterItemRows] = await Promise.all([
    db.orm.public.Game.select("id", "name", "description", "durationMinutes")
      .include("links", (l) =>
        l.select("id", "url", "platform").orderBy((x) => x.id.asc())
      )
      .include("items", (gi) =>
        gi
          .select("itemId", "quantity", "prepared")
          .include("item", (i) =>
            i.select("id", "name").include("unit", (u) => u.select("name"))
          )
      )
      .orderBy((g) => g.id.desc())
      .all(),
    db.orm.public.Item.select("id", "name", "unitId")
      .include("unit", (u) => u.select("id", "name"))
      .orderBy((i) => i.name.asc())
      .all(),
  ]);

  const games: GameEntry[] = gameRows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    durationMinutes: row.durationMinutes,
    links: row.links.map((l) => ({
      id: l.id,
      url: l.url,
      platform: normalizePlatform(l.platform),
    })),
    items: row.items.map((gi) => ({
      itemId: gi.itemId,
      itemName: gi.item?.name ?? "",
      unit: gi.item?.unit?.name ?? "",
      quantity: gi.quantity,
      prepared: gi.prepared,
    })),
  }));

  const masterItems: GamePropItem[] = masterItemRows.map((row) => ({
    id: row.id,
    name: row.name,
    unitId: row.unitId,
    unitName: row.unit?.name ?? "",
  }));

  return {
    games,
    masterItems,
  };
}

// ============================================================================
// CRUD (Transactional for Game + Links + GameItems pivot)
// ============================================================================

export async function createGame(input: GameInput): Promise<GameEntry> {
  const gameId = await db.transaction(async (tx) => {
    const created = await tx.orm.public.Game.select("id").create({
      name: input.name,
      description: input.description,
      durationMinutes: input.durationMinutes,
    });

    for (const link of input.links) {
      await tx.orm.public.GameLink.create({
        gameId: created.id,
        url: link.url,
        platform: link.platform,
      });
    }

    for (const item of input.items) {
      await tx.orm.public.GameItem.create({
        gameId: created.id,
        itemId: item.itemId,
        quantity: item.quantity,
        prepared: Boolean(item.prepared),
      });
    }

    return created.id;
  });

  return loadGameById(gameId);
}

export async function updateGame(
  id: number,
  input: GameInput
): Promise<GameEntry> {
  await db.transaction(async (tx) => {
    const updated = await tx.orm.public.Game.where({ id })
      .select("id")
      .update({
        name: input.name,
        description: input.description,
        durationMinutes: input.durationMinutes,
      });

    if (!updated) {
      throw new Error("Data game tidak ditemukan.");
    }

    await tx.orm.public.GameLink.where({ gameId: id }).deleteAll();
    for (const link of input.links) {
      await tx.orm.public.GameLink.create({
        gameId: id,
        url: link.url,
        platform: link.platform,
      });
    }

    await tx.orm.public.GameItem.where({ gameId: id }).deleteAll();
    for (const item of input.items) {
      await tx.orm.public.GameItem.create({
        gameId: id,
        itemId: item.itemId,
        quantity: item.quantity,
        prepared: Boolean(item.prepared),
      });
    }
  });

  return loadGameById(id);
}

export async function setGameItemPrepared(
  gameId: number,
  itemId: number,
  prepared: boolean
): Promise<void> {
  const updated = await db.orm.public.GameItem.where({ gameId, itemId })
    .select("gameId")
    .update({ prepared });

  if (!updated) {
    throw new Error("Data barang game tidak ditemukan.");
  }
}

export async function deleteGame(id: number): Promise<void> {
  await db.orm.public.Game.where({ id }).delete();
}
