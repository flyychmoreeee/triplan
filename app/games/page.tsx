import type { Metadata } from "next";
import { GamesWorkspace } from "@/components/section/games";
import { getMockGamesData } from "@/lib/games-mock";

export const metadata: Metadata = {
  title: "Games — Triplan",
  description:
    "Kelola daftar permainan, link referensi TikTok/IG, anggota, barang yang dibutuhkan, dan rekap barang.",
};

export default function GamesPage() {
  const initialData = getMockGamesData();

  return <GamesWorkspace initialData={initialData} />;
}
