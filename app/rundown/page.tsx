import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { RundownWorkspace } from "@/components/section/rundown";
import { getRundownBundle } from "@/services/rundown.service";

export const metadata: Metadata = {
  title: "Rundown Acara — Triplan",
  description:
    "Susun jadwal liburan kelas per hari dan unduh sebagai dokumen PDF.",
};

async function RundownContent() {
  await connection();
  const initialData = await getRundownBundle();
  return <RundownWorkspace initialData={initialData} />;
}

function RundownSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 rounded-xl bg-zinc-100 dark:bg-zinc-800/70"
          />
        ))}
      </div>
      <div className="h-64 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
    </div>
  );
}

export default function RundownPage() {
  return (
    <Suspense fallback={<RundownSkeleton />}>
      <RundownContent />
    </Suspense>
  );
}
