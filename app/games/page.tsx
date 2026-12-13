import type { Metadata } from "next";
import { GamesWorkspace } from "@/components/section/games";

export const metadata: Metadata = {
  title: "Games — Triplan",
  description:
    "Kelola daftar permainan, link referensi TikTok/IG, barang yang dibutuhkan, dan rekap barang.",
};

export default function GamesPage() {
  return <GamesWorkspace />;
}
