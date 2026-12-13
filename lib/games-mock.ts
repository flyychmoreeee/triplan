import {
  getMockMasterData,
  type GamePropItem,
} from "./master-data-mock";

export type GameLinkPlatform = "tiktok" | "instagram" | "youtube" | "other";

export interface GameLink {
  id: string;
  url: string;
  platform: GameLinkPlatform;
}

export interface GameItemPivot {
  itemId: string;
  itemName: string;
  unit: string;
  quantity: number;
  prepared: boolean;
}

export interface GameEntry {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  links: GameLink[];
  items: GameItemPivot[];
}

export interface AggregatedGameItem {
  itemId: string;
  itemName: string;
  unit: string;
  totalQuantity: number;
  allPrepared: boolean;
  usages: {
    gameId: string;
    gameName: string;
    quantity: number;
    prepared: boolean;
  }[];
}

export interface GamesPageData {
  games: GameEntry[];
  masterItems: GamePropItem[];
}

export function detectLinkPlatform(url: string): GameLinkPlatform {
  const lower = url.toLowerCase();
  if (lower.includes("tiktok.com")) return "tiktok";
  if (lower.includes("instagram.com") || lower.includes("instagr.am")) {
    return "instagram";
  }
  if (lower.includes("youtube.com") || lower.includes("youtu.be")) {
    return "youtube";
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
  const map = new Map<string, AggregatedGameItem>();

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

export function getMockGamesData(): GamesPageData {
  const master = getMockMasterData();

  return {
    masterItems: master.items,
    games: [
      {
        id: "g1",
        name: "Estafet Air Gelas Bocor",
        description:
          "Setiap tim berbaris dan memindahkan air dari ember depan ke ember belakang menggunakan gelas plastik yang dilubangi kecil. Tim dengan air terbanyak menang.",
        durationMinutes: 30,
        links: [
          {
            id: "gl1",
            url: "https://www.tiktok.com/@idegames/video/72819201928",
            platform: "tiktok",
          },
          {
            id: "gl2",
            url: "https://www.instagram.com/reel/C8xYz123AbC/",
            platform: "instagram",
          },
        ],
        items: [
          {
            itemId: "i1",
            itemName: "Gelas plastik",
            unit: "pcs",
            quantity: 10,
            prepared: true,
          },
          {
            itemId: "i2",
            itemName: "Ember kecil",
            unit: "buah",
            quantity: 4,
            prepared: false,
          },
        ],
      },
      {
        id: "g2",
        name: "Tebak Gaya Berantai",
        description:
          "Satu orang memperagakan kata dari kartu tanpa suara ke anggota berikutnya secara estafet. Orang terakhir menebak kata yang dimaksud dalam waktu 60 detik.",
        durationMinutes: 45,
        links: [
          {
            id: "gl3",
            url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            platform: "youtube",
          },
        ],
        items: [
          {
            itemId: "i4",
            itemName: "Kertas HVS / Kartu kata",
            unit: "lembar",
            quantity: 20,
            prepared: true,
          },
          {
            itemId: "i5",
            itemName: "Spidol papan tulis",
            unit: "pcs",
            quantity: 2,
            prepared: true,
          },
        ],
      },
      {
        id: "g3",
        name: "Pindah Gelas Mata Tertutup",
        description:
          "Peserta dengan penutup mata harus memindahkan gelas plastik mengikuti arahan suara dari rekan satu tim melewati jalur tali rafia.",
        durationMinutes: 30,
        links: [
          {
            id: "gl4",
            url: "https://www.tiktok.com/@seruseruan/video/73901122334",
            platform: "tiktok",
          },
        ],
        items: [
          {
            itemId: "i1",
            itemName: "Gelas plastik",
            unit: "pcs",
            quantity: 8,
            prepared: false,
          },
          {
            itemId: "i3",
            itemName: "Tali rafia",
            unit: "roll",
            quantity: 1,
            prepared: true,
          },
          {
            itemId: "i6",
            itemName: "Penutup mata",
            unit: "buah",
            quantity: 4,
            prepared: false,
          },
        ],
      },
    ],
  };
}
