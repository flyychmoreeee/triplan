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

export type RundownAiPace = "santai" | "seimbang" | "padat";

export type RundownBatchMode = "append" | "replace";

export interface RundownAiDraftPayload {
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string | null; // HH:mm
  activity: string;
  location: string | null;
  gameId: number | null;
  note: string | null;
}

export interface RundownAiDraftItem extends RundownAiDraftPayload {
  key: string;
}

export interface RundownAiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface GenerateRundownAiInput {
  departureTime: string;
  checkoutTime: string;
  pace: RundownAiPace;
  notes: string;
}

export interface ReviseRundownAiInput {
  currentDraft: RundownAiDraftPayload[];
  history: RundownAiChatMessage[];
  instruction: string;
}

export interface RundownAiResponse {
  reply: string;
  items: RundownAiDraftPayload[];
}
