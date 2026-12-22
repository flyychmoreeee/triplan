import type {
  AggregatedGameItem,
  GameEntry,
  GameLinkPlatform,
} from "@/types/games";

export function normalizeLinkUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function detectLinkPlatform(url: string): GameLinkPlatform {
  const lower = url.toLowerCase();
  if (lower.includes("tiktok.com") || lower.includes("tiktok.")) {
    return "tiktok";
  }
  if (lower.includes("instagram.com") || lower.includes("instagr.am")) {
    return "instagram";
  }
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return "youtube";
  }
  return "other";
}

export function normalizePlatform(raw: string): GameLinkPlatform {
  if (raw === "tiktok" || raw === "instagram" || raw === "youtube") {
    return raw;
  }
  return "other";
}

export function getPlatformLabel(platform: GameLinkPlatform): string {
  switch (platform) {
    case "tiktok":
      return "TikTok";
    case "instagram":
      return "Instagram";
    case "youtube":
      return "YouTube";
    default:
      return "Referensi";
  }
}

/**
 * Menggabungkan kebutuhan barang dari seluruh games (pivot GAME_ITEM)
 * untuk ditampilkan pada tab Rekap Barang.
 */
export function aggregateGameItems(games: GameEntry[]): AggregatedGameItem[] {
  const map = new Map<number, AggregatedGameItem>();

  for (const game of games) {
    for (const item of game.items) {
      const existing = map.get(item.itemId);
      const usage = {
        gameId: game.id,
        gameName: game.name,
        quantity: item.quantity,
        prepared: item.prepared,
      };

      if (existing) {
        existing.totalQuantity += item.quantity;
        existing.usages.push(usage);
        existing.allPrepared = existing.allPrepared && item.prepared;
      } else {
        map.set(item.itemId, {
          itemId: item.itemId,
          itemName: item.itemName,
          unit: item.unit,
          totalQuantity: item.quantity,
          allPrepared: item.prepared,
          usages: [usage],
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.itemName.localeCompare(b.itemName, "id")
  );
}
