import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { SettingsWorkspace } from "@/components/section/pengaturan";
import { getMasterDataBundle } from "@/services/master-data.service";

export const metadata: Metadata = {
  title: "Pengaturan & Data Master — Triplan",
  description:
    "Kelola info liburan, anggota kelas, barang games, satuan, serta kategori pemasukan dan pengeluaran.",
};

async function SettingsContent() {
  await connection();
  const initialData = await getMasterDataBundle();
  return <SettingsWorkspace initialData={initialData} />;
}

function SettingsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-56 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-20 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="h-48 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
    </div>
  );
}

export default function PengaturanPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
