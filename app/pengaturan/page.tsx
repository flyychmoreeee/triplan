import type { Metadata } from "next";
import { SettingsWorkspace } from "@/components/section/pengaturan";

export const metadata: Metadata = {
  title: "Pengaturan & Data Master — Triplan",
  description:
    "Kelola info liburan, anggota kelas, barang games, satuan, serta kategori pemasukan dan pengeluaran.",
};

export default function PengaturanPage() {
  return <SettingsWorkspace />;
}
