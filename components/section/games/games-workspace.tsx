"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  aggregateGameItems,
  type GameEntry,
  type GamesPageData,
} from "@/lib/games-mock";
import { GameFormModal, type GameFormValues } from "./game-form-modal";
import { GameListSection } from "./game-list-section";
import { ItemRecapSection } from "./item-recap-section";

interface GamesWorkspaceProps {
  initialData: GamesPageData;
}

type GamesTab = "games" | "rekap";

function createTempId(): string {
  return `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function GamesWorkspace({ initialData }: GamesWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<GamesTab>("games");
  const [games, setGames] = useState<GameEntry[]>(initialData.games);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<GameEntry | null>(null);

  const recapItems = aggregateGameItems(games);
  const totalDuration = games.reduce((sum, g) => sum + g.durationMinutes, 0);

  const openAddModal = () => {
    setEditingGame(null);
    setModalOpen(true);
  };

  const handleSave = (values: GameFormValues) => {
    if (editingGame) {
      setGames((prev) =>
        prev.map((g) =>
          g.id === editingGame.id
            ? {
                ...g,
                name: values.name,
                description: values.description,
                durationMinutes: values.durationMinutes,
                links: values.links,
                items: values.items,
              }
            : g
        )
      );
    } else {
      setGames((prev) => [
        {
          id: createTempId(),
          name: values.name,
          description: values.description,
          durationMinutes: values.durationMinutes,
          links: values.links,
          items: values.items,
        },
        ...prev,
      ]);
    }
  };

  const handleToggleItemPrepared = (gameId: string, itemId: string) => {
    setGames((prev) =>
      prev.map((game) =>
        game.id === gameId
          ? {
              ...game,
              items: game.items.map((item) =>
                item.itemId === itemId
                  ? { ...item, prepared: !item.prepared }
                  : item
              ),
            }
          : game
      )
    );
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

      {/* Tab Switcher: Daftar Games / Rekap Barang */}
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
          onToggleItemPrepared={handleToggleItemPrepared}
          onEdit={(game) => {
            setEditingGame(game);
            setModalOpen(true);
          }}
          onDelete={(id) =>
            setGames((prev) => prev.filter((item) => item.id !== id))
          }
        />
      ) : (
        <ItemRecapSection
          recapItems={recapItems}
          onToggleItemPrepared={handleToggleItemPrepared}
        />
      )}

      {/* Floating Action Button untuk HP */}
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
        masterItems={initialData.masterItems}
        editingGame={editingGame}
        onSubmit={handleSave}
      />
    </div>
  );
}
