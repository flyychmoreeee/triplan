import type { Metadata } from "next";
import { SettingsWorkspace } from "@/components/section/pengaturan";
import { getMockMasterData } from "@/lib/master-data-mock";

export const metadata: Metadata = {
  title: "Pengaturan & Data Master — Triplan",
  description:
    "Kelola info liburan, anggota kelas, barang games, serta kategori pemasukan dan pengeluaran.",
};

export default function PengaturanPage() {
  const initialData = getMockMasterData();

  return <SettingsWorkspace initialData={initialData} />;
}
