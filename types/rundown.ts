import type { MemberItem, TripInfo } from "./master-data";

export interface GameOption {
  id: number;
  name: string;
}

export interface RundownEntry {
  id: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string | null; // HH:mm
  activity: string;
  location: string | null;
  picId: number | null;
  picName: string | null;
  gameId: number | null;
  gameName: string | null;
  note: string | null;
}

export interface RundownInput {
  date: string;
  startTime: string;
  endTime?: string | null;
  activity: string;
  location?: string | null;
  picId?: number | null;
  gameId?: number | null;
  note?: string | null;
}

export interface RundownBundle {
  trip: TripInfo;
  items: RundownEntry[];
  members: MemberItem[];
  games: GameOption[];
}
