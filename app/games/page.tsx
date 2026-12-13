import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { GamesWorkspace } from "@/components/section/games";
import { getGamesBundle } from "@/services/games.service";

export const metadata: Metadata = {
  title: "Games — Triplan",
  description:
    "Kelola daftar permainan, link referensi TikTok/IG, barang yang dibutuhkan, dan rekap barang.",
};

async function GamesContent() {
  await connection();
  const initialData = await getGamesBundle();
  return <GamesWorkspace initialData={initialData} />;
}

function GamesSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="space-y-2">
        <div className="h-7 w-36 rounded-lg bg-zinc-200/80 dark:bg-zinc-800" />
        <div className="h-4 w-72 max-w-full rounded-lg bg-zinc-100 dark:bg-zinc-800/60" />
      </div>
      <div className="h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800" />
      <div className="space-y-3">
        <div className="h-44 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
        <div className="h-44 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800" />
      </div>
    </div>
  );
}

export default function GamesPage() {
  return (
    <Suspense fallback={<GamesSkeleton />}>
      <GamesContent />
    </Suspense>
  );
}
