import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ConsumableWorkspace } from "@/components/section/konsumsi";
import { getConsumableBundle } from "@/services/consumable.service";

export const metadata: Metadata = {
  title: "Konsumsi — Triplan",
  description:
    "Catat makanan, minuman, snack, bumbu, serta perlengkapan alat masak secara terstruktur.",
};

async function ConsumableContent() {
  await connection();
  const initialData = await getConsumableBundle();
  return <ConsumableWorkspace initialData={initialData} />;
}

function ConsumableSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-40 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800" />
      <div className="h-44 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      <div className="space-y-2.5">
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
        <div className="h-24 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      </div>
    </div>
  );
}

export default function KonsumsiPage() {
  return (
    <Suspense fallback={<ConsumableSkeleton />}>
      <ConsumableContent />
    </Suspense>
  );
}
