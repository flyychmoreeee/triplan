"use client";

import { useCallback, useState } from "react";
import {
  createGameAction,
  deleteGameAction,
  setGameItemPreparedAction,
  updateGameAction,
} from "@/actions/games.actions";
import type { GameEntry, GameInput, GamesBundle } from "@/types/games";

export function useGames(initialData: GamesBundle) {
  const [games, setGames] = useState<GameEntry[]>(initialData.games);
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

  const runMutation = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setError(null);
    setBusyCount((c) => c + 1);
    try {
      return await fn();
    } finally {
      setBusyCount((c) => Math.max(0, c - 1));
    }
  }, []);

  const addGame = useCallback(
    async (input: GameInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await createGameAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setGames((prev) => [res.data, ...prev]);
        return true;
      }),
    [runMutation]
  );

  const updateGame = useCallback(
    async (id: number, input: GameInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateGameAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setGames((prev) => prev.map((g) => (g.id === id ? res.data : g)));
        return true;
      }),
    [runMutation]
  );

  const toggleItemPrepared = useCallback(
    async (gameId: number, itemId: number): Promise<boolean> => {
      const targetGame = games.find((g) => g.id === gameId);
      const targetItem = targetGame?.items.find((i) => i.itemId === itemId);
      if (!targetItem) return false;

      const nextPrepared = !targetItem.prepared;

      // Optimistic toggle
      setGames((prev) =>
        prev.map((game) =>
          game.id === gameId
            ? {
                ...game,
                items: game.items.map((item) =>
                  item.itemId === itemId
                    ? { ...item, prepared: nextPrepared }
                    : item
                ),
              }
            : game
        )
      );

      const res = await setGameItemPreparedAction(gameId, itemId, nextPrepared);
      if (!res.ok) {
        // Rollback
        setGames((prev) =>
          prev.map((game) =>
            game.id === gameId
              ? {
                  ...game,
                  items: game.items.map((item) =>
                    item.itemId === itemId
                      ? { ...item, prepared: !nextPrepared }
                      : item
                  ),
                }
              : game
          )
        );
        setError(res.error);
        return false;
      }

      return true;
    },
    [games]
  );

  const deleteGame = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteGameAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        setGames((prev) => prev.filter((g) => g.id !== id));
        return true;
      }),
    [runMutation]
  );

  return {
    games,
    masterItems: initialData.masterItems,
    isPending,
    error,
    clearError,
    addGame,
    updateGame,
    toggleItemPrepared,
    deleteGame,
  };
}
