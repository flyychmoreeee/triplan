"use client";

import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  Circle,
  Clapperboard,
  Clock,
  ExternalLink,
  Link2,
  Package,
  Pencil,
  Trash2,
  Video,
} from "lucide-react";
import { getPlatformLabel } from "@/lib/games-utils";
import type { GameEntry, GameLinkPlatform } from "@/types/games";

interface GameListSectionProps {
  games: GameEntry[];
  onToggleItemPrepared: (gameId: number, itemId: number) => Promise<boolean>;
  onEdit: (game: GameEntry) => void;
  onDelete: (id: number) => Promise<boolean>;
}

function PlatformIcon({ platform }: { platform: GameLinkPlatform }) {
  switch (platform) {
    case "tiktok":
      return <Clapperboard className="w-3 h-3" strokeWidth={2} />;
    case "instagram":
      return <Camera className="w-3 h-3" strokeWidth={2} />;
    case "youtube":
      return <Video className="w-3 h-3" strokeWidth={2} />;
    default:
      return <Link2 className="w-3 h-3" strokeWidth={2} />;
  }
}

export function GameListSection({
  games,
  onToggleItemPrepared,
  onEdit,
  onDelete,
}: GameListSectionProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    setDeletingId(id);
    await onDelete(id);
    setDeletingId(null);
    setConfirmDeleteId(null);
  };

  if (games.length === 0) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Belum ada game yang dicatat. Ketuk tombol + untuk menambah.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Daftar games" className="space-y-3">
      {games.map((game) => {
        const isConfirming = confirmDeleteId === game.id;

        return (
          <article
            key={game.id}
            className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-colors space-y-4"
          >
            {/* Header Kartu */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                    {game.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 tabular-nums">
                    <Clock className="w-3 h-3" strokeWidth={2} />
                    {game.durationMinutes} mnt
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {game.description}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {isConfirming ? (
                  <>
                    <button
                      type="button"
                      disabled={deletingId === game.id}
                      onClick={() => void handleDelete(game.id)}
                      className="min-h-[32px] px-2.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                    >
                      Hapus
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="min-h-[32px] px-2 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      Batal
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(game)}
                      aria-label={`Ubah ${game.name}`}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-950 hover:bg-zinc-100 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(game.id)}
                      aria-label={`Hapus ${game.name}`}
                      className="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Link Referensi */}
            {game.links.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {game.links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/70 dark:border-zinc-700/70 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <PlatformIcon platform={link.platform} />
                    <span>{getPlatformLabel(link.platform)}</span>
                    <ExternalLink
                      className="w-3 h-3 text-zinc-400"
                      strokeWidth={1.8}
                    />
                  </a>
                ))}
              </div>
            )}

            {/* Barang yang Dibutuhkan (Pivot) */}
            <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <Package className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Barang Dibutuhkan ({game.items.length})</span>
              </div>
              {game.items.length === 0 ? (
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  Tidak membutuhkan barang khusus.
                </p>
              ) : (
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {game.items.map((item) => (
                    <li key={item.itemId}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={item.prepared}
                        onClick={() =>
                          void onToggleItemPrepared(game.id, item.itemId)
                        }
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-zinc-50/70 dark:bg-zinc-950/50 border border-zinc-200/60 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors cursor-pointer text-left"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          {item.prepared ? (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                              strokeWidth={2}
                            />
                          ) : (
                            <Circle
                              className="w-4 h-4 text-zinc-300 dark:text-zinc-600 shrink-0"
                              strokeWidth={1.8}
                            />
                          )}
                          <span
                            className={`text-xs font-medium truncate ${
                              item.prepared
                                ? "line-through text-zinc-400 dark:text-zinc-500"
                                : "text-zinc-800 dark:text-zinc-200"
                            }`}
                          >
                            {item.itemName}
                          </span>
                        </span>
                        <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 tabular-nums shrink-0">
                          ×{item.quantity} {item.unit}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
