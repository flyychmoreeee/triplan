import {
  getMockMasterData,
  type MemberItem,
  type TripInfo,
} from "./master-data-mock";

export interface GameOption {
  id: string;
  name: string;
}

export interface RundownEntry {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime?: string; // HH:mm
  activity: string;
  location?: string;
  picId?: string;
  picName?: string;
  gameId?: string;
  gameName?: string;
  note?: string;
}

export interface RundownPageData {
  trip: TripInfo;
  items: RundownEntry[];
  members: MemberItem[];
  games: GameOption[];
}

export const MOCK_GAME_OPTIONS: GameOption[] = [
  { id: "g1", name: "Estafet Air" },
  { id: "g2", name: "Tebak Gaya Berantai" },
  { id: "g3", name: "Werewolf Malam" },
  { id: "g4", name: "Lomba Masak Cepat" },
  { id: "g5", name: "Tarik Tambang Mini" },
  { id: "g6", name: "Tebak Lagu 2000an" },
];

export function getMockRundownData(): RundownPageData {
  const master = getMockMasterData();

  return {
    trip: master.trip,
    members: master.members,
    games: MOCK_GAME_OPTIONS,
    items: [
      {
        id: "r1",
        date: "2026-12-27",
        startTime: "08:00",
        endTime: "09:00",
        activity: "Kumpul di Titik Kumpul & Absensi",
        location: "Parkiran Sekolah",
        picId: "m1",
        picName: "Budi Santoso",
        note: "Pastikan barang bawaan & konsumsi masuk bagasi",
      },
      {
        id: "r2",
        date: "2026-12-27",
        startTime: "09:00",
        endTime: "12:30",
        activity: "Perjalanan Menuju Villa Pinewood",
        location: "Rute Tol Jagorawi – Puncak",
        picId: "m3",
        picName: "Andi Pratama",
      },
      {
        id: "r3",
        date: "2026-12-27",
        startTime: "13:00",
        endTime: "14:30",
        activity: "Check-in, Makan Siang & Pembagian Kamar",
        location: "Lobi Utama & Ruang Makan",
        picId: "m1",
        picName: "Budi Santoso",
      },
      {
        id: "r4",
        date: "2026-12-27",
        startTime: "16:00",
        endTime: "17:30",
        activity: "Games Sore: Estafet Air & Tarik Tambang",
        location: "Halaman Belakang Villa",
        picId: "m2",
        picName: "Sinta Rahmawati",
        gameId: "g1",
        gameName: "Estafet Air",
        note: "Bawa baju ganti",
      },
      {
        id: "r5",
        date: "2026-12-27",
        startTime: "19:00",
        endTime: "21:30",
        activity: "BBQ, Api Unggun & Akustikan",
        location: "Area Taman Villa",
        picId: "m3",
        picName: "Andi Pratama",
        note: "Siapkan arang dan bumbu olesan sejak pukul 18:00",
      },
      {
        id: "r6",
        date: "2026-12-28",
        startTime: "07:00",
        endTime: "08:30",
        activity: "Sarapan Pagi Bersama",
        location: "Ruang Makan Villa",
        picId: "m6",
        picName: "Dewi Lestari",
      },
      {
        id: "r7",
        date: "2026-12-28",
        startTime: "09:00",
        endTime: "11:00",
        activity: "Games Pagi: Tebak Gaya Berantai",
        location: "Ruang Tengah",
        picId: "m4",
        picName: "Nadia Putri",
        gameId: "g2",
        gameName: "Tebak Gaya Berantai",
      },
      {
        id: "r8",
        date: "2026-12-28",
        startTime: "19:30",
        endTime: "22:00",
        activity: "Malam Keakraban & Werewolf",
        location: "Ruang Keluarga Lt. 2",
        picId: "m5",
        picName: "Raka Wijaya",
        gameId: "g3",
        gameName: "Werewolf Malam",
      },
      {
        id: "r9",
        date: "2026-12-29",
        startTime: "08:00",
        endTime: "10:00",
        activity: "Sarapan, Foto Bersama & Packing",
        location: "Teras Depan Villa",
        picId: "m2",
        picName: "Sinta Rahmawati",
      },
      {
        id: "r10",
        date: "2026-12-29",
        startTime: "11:00",
        endTime: "12:00",
        activity: "Check-out & Persiapan Pulang",
        location: "Lobi Utama Villa",
        picId: "m1",
        picName: "Budi Santoso",
        note: "Cek ulang seluruh kamar agar tidak ada barang tertinggal",
      },
    ],
  };
}
