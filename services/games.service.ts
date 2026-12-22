import { normalizePlatform } from "@/lib/games-utils";
import { db } from "@/src/prisma/db";
import type {
  GameEntry,
  GameInput,
  GameItemPivot,
  GameLinkEntry,
  GamesBundle,
  GameTeamEntry,
  SaveGameTeamsInput,
} from "@/types/games";
import type { GamePropItem, MemberItem } from "@/types/master-data";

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

function mapTeamRow(row: {
  id: number;
  gameId: number | null;
  game: { id: number; name: string } | null;
  name: string;
  orderIndex: number;
  members: { memberId: number; member: { id: number; name: string } | null }[];
}): GameTeamEntry {
  return {
    id: row.id,
    gameId: row.gameId ?? null,
    gameName: row.game?.name ?? null,
    name: row.name,
    orderIndex: row.orderIndex,
    members: row.members
      .map((tm) => ({
        memberId: tm.memberId,
        memberName: tm.member?.name ?? "",
      }))
      .sort((a, b) => a.memberName.localeCompare(b.memberName, "id")),
  };
}

async function loadTeamsByGameId(
  gameId: number | null
): Promise<GameTeamEntry[]> {
  const baseQuery = db.orm.public.GameTeam.select(
    "id",
    "gameId",
    "name",
    "orderIndex"
  )
    .include("game", (g) => g.select("id", "name"))
    .include("members", (tm) =>
      tm.select("memberId").include("member", (m) => m.select("id", "name"))
    );

  const filtered =
    gameId === null
      ? baseQuery.where((t) => t.gameId.isNull())
      : baseQuery.where({ gameId });

  const rows = await filtered
    .orderBy([(t) => t.orderIndex.asc(), (t) => t.id.asc()])
    .all();

  return rows.map(mapTeamRow);
}

// ============================================================================
// Bundle Read
// ============================================================================

export async function getGamesBundle(): Promise<GamesBundle> {
  const [gameRows, masterItemRows, memberRows, teamRows] = await Promise.all([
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
    db.orm.public.Member.select("id", "name", "atMeetingPoint")
      .orderBy((m) => m.name.asc())
      .all(),
    db.orm.public.GameTeam.select("id", "gameId", "name", "orderIndex")
      .include("game", (g) => g.select("id", "name"))
      .include("members", (tm) =>
        tm.select("memberId").include("member", (m) => m.select("id", "name"))
      )
      .orderBy([(t) => t.orderIndex.asc(), (t) => t.id.asc()])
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

  const members: MemberItem[] = memberRows.map((row) => ({
    id: row.id,
    name: row.name,
    atMeetingPoint: row.atMeetingPoint,
  }));

  const teams: GameTeamEntry[] = teamRows.map(mapTeamRow);

  return {
    games,
    masterItems,
    members,
    teams,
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

// ============================================================================
// Team Spinner (GameTeam & GameTeamMember)
// ============================================================================

export async function saveGameTeams(
  input: SaveGameTeamsInput
): Promise<GameTeamEntry[]> {
  await db.transaction(async (tx) => {
    if (input.gameId === null) {
      await tx.orm.public.GameTeam.where((t) => t.gameId.isNull()).deleteAll();
    } else {
      await tx.orm.public.GameTeam.where({ gameId: input.gameId }).deleteAll();
    }

    const createdTeams = await tx.orm.public.GameTeam.select(
      "id",
      "orderIndex"
    ).createAll(
      input.teams.map((team) => ({
        gameId: input.gameId,
        name: team.name,
        orderIndex: team.orderIndex,
      }))
    );

    const teamIdByOrder = new Map<number, number>();
    for (const created of createdTeams) {
      teamIdByOrder.set(created.orderIndex, created.id);
    }

    const memberRows: { teamId: number; memberId: number }[] = [];
    for (const team of input.teams) {
      const teamId = teamIdByOrder.get(team.orderIndex);
      if (teamId === undefined) continue;
      for (const memberId of team.memberIds) {
        memberRows.push({ teamId, memberId });
      }
    }

    if (memberRows.length > 0) {
      await tx.orm.public.GameTeamMember.createAndCount(memberRows);
    }
  });

  return loadTeamsByGameId(input.gameId);
}

export async function clearGameTeams(gameId: number | null): Promise<void> {
  if (gameId === null) {
    await db.orm.public.GameTeam.where((t) => t.gameId.isNull()).deleteAll();
  } else {
    await db.orm.public.GameTeam.where({ gameId }).deleteAll();
  }
}
