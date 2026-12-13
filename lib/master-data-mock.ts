export interface TripInfo {
  name: string;
  villaName: string;
  address: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export interface MemberItem {
  id: string;
  name: string;
  atMeetingPoint: boolean;
}

export interface GamePropItem {
  id: string;
  name: string;
  unit: string;
}

export interface CategoryItem {
  id: string;
  name: string;
}

export type UnitItem = CategoryItem;

export interface MasterDataBundle {
  trip: TripInfo;
  members: MemberItem[];
  items: GamePropItem[];
  units: UnitItem[];
  fundCategories: CategoryItem[];
  expenseCategories: CategoryItem[];
}

export function getMockMasterData(): MasterDataBundle {
  return {
    trip: {
      name: "Ngevilla bareng SIB 1E",
      villaName: "The View Villa",
      address: "Jl. Raya Punten No.67, Punten, Kec. Bumiaji, Kota Batu, Jawa Timur 65338",
      startDate: "2027-02-03",
      endDate: "2027-02-04",
    },
    members: [
      { id: "m1", name: "Budi Santoso", atMeetingPoint: true },
      { id: "m2", name: "Sinta Rahmawati", atMeetingPoint: true },
      { id: "m3", name: "Andi Pratama", atMeetingPoint: true },
      { id: "m4", name: "Nadia Putri", atMeetingPoint: false },
      { id: "m5", name: "Raka Wijaya", atMeetingPoint: false },
      { id: "m6", name: "Dewi Lestari", atMeetingPoint: false },
    ],
    items: [
      { id: "i1", name: "Gelas plastik", unit: "pcs" },
      { id: "i2", name: "Ember kecil", unit: "buah" },
      { id: "i3", name: "Tali rafia", unit: "roll" },
      { id: "i4", name: "Kertas HVS / Kartu kata", unit: "lembar" },
      { id: "i5", name: "Spidol papan tulis", unit: "pcs" },
      { id: "i6", name: "Penutup mata", unit: "buah" },
    ],
    units: [
      { id: "u1", name: "kg" },
      { id: "u2", name: "gram" },
      { id: "u3", name: "liter" },
      { id: "u4", name: "pcs" },
      { id: "u5", name: "buah" },
      { id: "u6", name: "pack" },
      { id: "u7", name: "botol" },
      { id: "u8", name: "dus" },
      { id: "u9", name: "set" },
      { id: "u10", name: "roll" },
      { id: "u11", name: "lembar" },
    ],
    fundCategories: [
      { id: "fc1", name: "Uang Kas Kelas" },
      { id: "fc2", name: "Iuran Liburan" },
      { id: "fc3", name: "Hadiah Lomba" },
      { id: "fc4", name: "Sponsor" },
      { id: "fc5", name: "Lainnya" },
    ],
    expenseCategories: [
      { id: "ec1", name: "Sewa Villa" },
      { id: "ec2", name: "Transportasi" },
      { id: "ec3", name: "Dekorasi" },
      { id: "ec4", name: "Sewa Alat" },
      { id: "ec5", name: "Lainnya" },
    ],
  };
}
