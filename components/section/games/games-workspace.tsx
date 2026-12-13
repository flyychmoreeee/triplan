"use client";

import { useState } from "react";
import { AlertCircle, Plus, RefreshCw, X } from "lucide-react";
import { useGames } from "@/hooks";
import { aggregateGameItems } from "@/lib/games-utils";
import type { GameEntry, GameInput } from "@/types/games";
import { GameFormModal } from "./game-form-modal";
import { GameListSection } from "./game-list-section";
import { ItemRecapSection } from "./item-recap-section";

type GamesTab = "games" | "rekap";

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

export function GamesWorkspace() {
  const [activeTab, setActiveTab] = useState<GamesTab>("games");
  const {
    data,
    isLoading,
    isError,
    refetch,
    error,
    clearError,
    addGame,
    updateGame,
    toggleItemPrepared,
    deleteGame,
  } = useGames();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameEntry | null>(null);

  if (isLoading) {
    return <GamesSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Gagal memuat data games dari database.
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Coba Lagi</span>
        </button>
      </div>
    );
  }

  const { games, masterItems } = data;
  const recapItems = aggregateGameItems(games);
  const totalDuration = games.reduce((sum, g) => sum + g.durationMinutes, 0);

  const openAddModal = () => {
    setEditingGame(null);
    setModalOpen(true);
  };

  const handleSave = async (values: GameInput): Promise<boolean> => {
    if (editingGame) {
      return updateGame(editingGame.id, values);
    }
    return addGame(values);
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Games
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5 tabular-nums">
            {games.length} permainan · {totalDuration} menit total ·{" "}
            {recapItems.length} jenis barang
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="hidden sm:inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>Tambah Game</span>
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200/80 dark:border-red-500/30 text-red-700 dark:text-red-300 text-xs"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.8} />
            <p className="leading-relaxed">{error}</p>
          </div>
          <button
            type="button"
            onClick={clearError}
            aria-label="Tutup pesan galat"
            className="p-0.5 rounded-md hover:bg-red-100 dark:hover:bg-red-500/20 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Tab games"
        className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "games"}
          onClick={() => setActiveTab("games")}
          className={`min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === "games"
              ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          Daftar Games ({games.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "rekap"}
          onClick={() => setActiveTab("rekap")}
          className={`min-h-[42px] rounded-xl text-sm font-medium transition-all cursor-pointer ${
            activeTab === "rekap"
              ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-xs"
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          }`}
        >
          Rekap Barang ({recapItems.length})
        </button>
      </div>

      {activeTab === "games" ? (
        <GameListSection
          games={games}
          onToggleItemPrepared={toggleItemPrepared}
          onEdit={(game) => {
            setEditingGame(game);
            setModalOpen(true);
          }}
          onDelete={deleteGame}
        />
      ) : (
        <ItemRecapSection
          recapItems={recapItems}
          onToggleItemPrepared={toggleItemPrepared}
        />
      )}

      <button
        type="button"
        onClick={openAddModal}
        aria-label="Tambah Game"
        className="sm:hidden fixed right-4 bottom-20 z-30 flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <Plus className="w-6 h-6" strokeWidth={2.2} />
      </button>

      <GameFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        masterItems={masterItems}
        editingGame={editingGame}
        onSubmit={handleSave}
      />
    </div>
  );
}
