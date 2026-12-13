import {
  getMockMasterData,
  type MemberItem,
  type UnitItem,
} from "./master-data-mock";

export const CONSUMABLE_TYPES = [
  "Makanan",
  "Minuman",
  "Snack",
  "Bumbu",
  "Lainnya",
] as const;

export type ConsumableType = (typeof CONSUMABLE_TYPES)[number];

export interface ConsumableEntry {
  id: string;
  name: string;
  type: ConsumableType;
  quantity: number;
  unit: string;
  unitPrice?: number;
  totalPrice: number;
  store?: string;
  picId?: string;
  picName?: string;
  purchased: boolean;
  note?: string;
}

export interface EquipmentEntry {
  id: string;
  name: string;
  prepared: boolean;
}

export interface ConsumablePageData {
  items: ConsumableEntry[];
  equipments: EquipmentEntry[];
  units: UnitItem[];
  members: MemberItem[];
}

export function getMockConsumableData(): ConsumablePageData {
  const master = getMockMasterData();

  return {
    units: master.units,
    members: master.members,
    equipments: [
      { id: "eq1", name: "Wajan teflon besar", prepared: true },
      { id: "eq2", name: "Kompor portable & gas kaleng", prepared: true },
      { id: "eq3", name: "Panggangan BBQ & penjepit", prepared: false },
      { id: "eq4", name: "Pisau dapur & talenan", prepared: true },
      { id: "eq5", name: "Piring, gelas & sendok sekali pakai", prepared: false },
      { id: "eq6", name: "Rice cooker / panci nasi", prepared: false },
      { id: "eq7", name: "Baskom & spatula", prepared: true },
    ],
    items: [
      {
        id: "c1",
        name: "Ayam potong marinasi",
        type: "Makanan",
        quantity: 5,
        unit: "kg",
        unitPrice: 38000,
        totalPrice: 190000,
        store: "Pasar Cisarua",
        picId: "m1",
        picName: "Budi Santoso",
        purchased: false,
        note: "Untuk BBQ malam pertama",
      },
      {
        id: "c2",
        name: "Sosis & bakso bakar",
        type: "Makanan",
        quantity: 6,
        unit: "pack",
        unitPrice: 35000,
        totalPrice: 210000,
        store: "Superindo",
        picId: "m2",
        picName: "Sinta Rahmawati",
        purchased: true,
      },
      {
        id: "c3",
        name: "Beras pulen",
        type: "Makanan",
        quantity: 10,
        unit: "kg",
        unitPrice: 15000,
        totalPrice: 150000,
        store: "Agen Beras",
        picId: "m1",
        picName: "Budi Santoso",
        purchased: true,
      },
      {
        id: "c4",
        name: "Air mineral 600ml",
        type: "Minuman",
        quantity: 4,
        unit: "dus",
        unitPrice: 48000,
        totalPrice: 192000,
        store: "Indomaret",
        picId: "m3",
        picName: "Andi Pratama",
        purchased: true,
      },
      {
        id: "c5",
        name: "Teh botol & minuman soda",
        type: "Minuman",
        quantity: 2,
        unit: "dus",
        unitPrice: 85000,
        totalPrice: 170000,
        store: "Grosir Minuman",
        picId: "m3",
        picName: "Andi Pratama",
        purchased: false,
      },
      {
        id: "c6",
        name: "Keripik, kacang, & wafer",
        type: "Snack",
        quantity: 12,
        unit: "pack",
        unitPrice: 18000,
        totalPrice: 216000,
        store: "Alfamart",
        picId: "m4",
        picName: "Nadia Putri",
        purchased: true,
        note: "Cemilan nonton & games malam",
      },
      {
        id: "c7",
        name: "Bumbu BBQ, kecap, saus, margarin",
        type: "Bumbu",
        quantity: 1,
        unit: "set",
        totalPrice: 142000,
        store: "Superindo",
        picId: "m6",
        picName: "Dewi Lestari",
        purchased: false,
        note: "Paket lengkap bumbu olesan",
      },
      {
        id: "c8",
        name: "Arang batok & alat bakar",
        type: "Lainnya",
        quantity: 3,
        unit: "pack",
        unitPrice: 60000,
        totalPrice: 180000,
        store: "Toko Perlengkapan",
        picId: "m5",
        picName: "Raka Wijaya",
        purchased: false,
      },
    ],
  };
}
