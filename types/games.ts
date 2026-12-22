import type { GamePropItem, MemberItem } from "./master-data";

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

export interface GameTeamMemberEntry {
  memberId: number;
  memberName: string;
}

export interface GameTeamEntry {
  id: number;
  gameId: number | null;
  gameName: string | null;
  name: string;
  orderIndex: number;
  members: GameTeamMemberEntry[];
}

export interface GameTeamDraft {
  name: string;
  orderIndex: number;
  memberIds: number[];
}

export interface SaveGameTeamsInput {
  gameId: number | null;
  teams: GameTeamDraft[];
}

export interface GamesBundle {
  games: GameEntry[];
  masterItems: GamePropItem[];
  members: MemberItem[];
  teams: GameTeamEntry[];
}
