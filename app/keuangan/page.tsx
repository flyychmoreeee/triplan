import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { FinanceWorkspace } from "@/components/section/keuangan";
import { getFinanceBundle } from "@/services/finance.service";

export const metadata: Metadata = {
  title: "Keuangan — Triplan",
  description:
    "Catat asal dana masuk dan pengeluaran liburan kelas secara terstruktur.",
};

async function FinanceContent() {
  await connection();
  const initialData = await getFinanceBundle();
  return <FinanceWorkspace initialData={initialData} />;
}

function FinanceSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-40 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="h-40 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800" />
      <div className="space-y-2.5">
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      </div>
    </div>
  );
}

export default function KeuanganPage() {
  return (
    <Suspense fallback={<FinanceSkeleton />}>
      <FinanceContent />
    </Suspense>
  );
}
