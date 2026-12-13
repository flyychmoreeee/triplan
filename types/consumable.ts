import type { MemberItem, UnitItem } from "./master-data";

export const CONSUMABLE_TYPES = [
  "Makanan",
  "Minuman",
  "Snack",
  "Bumbu",
  "Lainnya",
] as const;

export type ConsumableType = (typeof CONSUMABLE_TYPES)[number];

export interface ConsumableEntry {
  id: number;
  name: string;
  type: ConsumableType;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  store: string | null;
  picId: number | null;
  picName: string | null;
  purchased: boolean;
  note: string | null;
}

export interface ConsumableInput {
  name: string;
  type: ConsumableType;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  store?: string | null;
  picId?: number | null;
  purchased: boolean;
  note?: string | null;
}

export interface EquipmentEntry {
  id: number;
  name: string;
  prepared: boolean;
}

export interface ConsumableBundle {
  items: ConsumableEntry[];
  equipments: EquipmentEntry[];
  units: UnitItem[];
  members: MemberItem[];
}
