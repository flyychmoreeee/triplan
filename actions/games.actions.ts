"use server";

import { revalidatePath } from "next/cache";
import { formatDbError } from "@/lib/db-error";
import { detectLinkPlatform, normalizeLinkUrl } from "@/lib/games-utils";
import * as gamesService from "@/services/games.service";
import { fail, ok, type ActionResult } from "@/types/action-result";
import type { GameEntry, GameInput, GamesBundle } from "@/types/games";

export async function getGamesBundleAction(): Promise<GamesBundle> {
  return gamesService.getGamesBundle();
}

function normalizeAndValidateGameInput(
  input: GameInput
): { error: string } | { value: GameInput } {
  const name = input.name.trim();
  const description = input.description.trim();

  if (!name) return { error: "Nama game wajib diisi." };
  if (!description) return { error: "Deskripsi / cara main wajib diisi." };
  if (!Number.isInteger(input.durationMinutes) || input.durationMinutes <= 0) {
    return { error: "Durasi game harus lebih dari 0 menit." };
  }

  const seenUrls = new Set<string>();
  const links: GameInput["links"] = [];
  for (const l of input.links) {
    const url = normalizeLinkUrl(l.url);
    if (!url || seenUrls.has(url)) continue;
    seenUrls.add(url);
    links.push({ url, platform: detectLinkPlatform(url) });
  }

  // Deduplicate itemIds in case of duplicate rows
  const itemMap = new Map<number, { quantity: number; prepared: boolean }>();
  for (const item of input.items) {
    if (!Number.isInteger(item.itemId) || item.itemId <= 0) {
      return { error: "Barang yang dipilih tidak valid." };
    }
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      return { error: "Jumlah barang harus minimal 1." };
    }
    const existing = itemMap.get(item.itemId);
    if (existing) {
      existing.quantity += item.quantity;
      existing.prepared = existing.prepared && Boolean(item.prepared);
    } else {
      itemMap.set(item.itemId, {
        quantity: item.quantity,
        prepared: Boolean(item.prepared),
      });
    }
  }

  const items = Array.from(itemMap.entries()).map(([itemId, val]) => ({
    itemId,
    quantity: val.quantity,
    prepared: val.prepared,
  }));

  return {
    value: {
      name,
      description,
      durationMinutes: input.durationMinutes,
      links,
      items,
    },
  };
}

export async function createGameAction(
  input: GameInput
): Promise<ActionResult<GameEntry>> {
  const parsed = normalizeAndValidateGameInput(input);
  if ("error" in parsed) return fail(parsed.error);

  try {
    const game = await gamesService.createGame(parsed.value);
    revalidatePath("/games");
    revalidatePath("/rundown");
    revalidatePath("/");
    return ok(game);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menambah game." }));
  }
}

export async function updateGameAction(
  id: number,
  input: GameInput
): Promise<ActionResult<GameEntry>> {
  const parsed = normalizeAndValidateGameInput(input);
  if ("error" in parsed) return fail(parsed.error);

  try {
    const game = await gamesService.updateGame(id, parsed.value);
    revalidatePath("/games");
    revalidatePath("/rundown");
    revalidatePath("/");
    return ok(game);
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal memperbarui game." }));
  }
}

export async function setGameItemPreparedAction(
  gameId: number,
  itemId: number,
  prepared: boolean
): Promise<ActionResult<{ gameId: number; itemId: number; prepared: boolean }>> {
  try {
    await gamesService.setGameItemPrepared(gameId, itemId, prepared);
    revalidatePath("/games");
    return ok({ gameId, itemId, prepared });
  } catch (error) {
    return fail(
      formatDbError(error, { fallback: "Gagal memperbarui status barang game." })
    );
  }
}

export async function deleteGameAction(
  id: number
): Promise<ActionResult<{ id: number }>> {
  try {
    await gamesService.deleteGame(id);
    revalidatePath("/games");
    revalidatePath("/rundown");
    revalidatePath("/");
    return ok({ id });
  } catch (error) {
    return fail(formatDbError(error, { fallback: "Gagal menghapus game." }));
  }
}
