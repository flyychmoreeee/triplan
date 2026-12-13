import type { GamePropItem } from "./master-data";

export type GameLinkPlatform = "tiktok" | "instagram" | "youtube" | "other";

export interface GameLinkEntry {
  id: number;
  url: string;
  platform: GameLinkPlatform;
}

export interface GameLinkInput {
  url: string;
  platform: GameLinkPlatform;
}

export interface GameItemPivot {
  itemId: number;
  itemName: string;
  unit: string;
  quantity: number;
  prepared: boolean;
}

export interface GameItemInput {
  itemId: number;
  quantity: number;
  prepared?: boolean;
}

export interface GameEntry {
  id: number;
  name: string;
  description: string;
  durationMinutes: number;
  links: GameLinkEntry[];
  items: GameItemPivot[];
}

export interface GameInput {
  name: string;
  description: string;
  durationMinutes: number;
  links: GameLinkInput[];
  items: GameItemInput[];
}

export interface AggregatedGameItem {
  itemId: number;
  itemName: string;
  unit: string;
  totalQuantity: number;
  allPrepared: boolean;
  usages: {
    gameId: number;
    gameName: string;
    quantity: number;
    prepared: boolean;
  }[];
}

export interface GamesBundle {
  games: GameEntry[];
  masterItems: GamePropItem[];
}
