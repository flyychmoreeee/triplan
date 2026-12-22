"use client";

import { useCallback, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  clearGameTeamsAction,
  createGameAction,
  deleteGameAction,
  getGamesBundleAction,
  saveGameTeamsAction,
  setGameItemPreparedAction,
  updateGameAction,
} from "@/actions/games.actions";
import { queryKeys } from "@/lib/query-keys";
import type {
  GameInput,
  GamesBundle,
  SaveGameTeamsInput,
} from "@/types/games";

export function useGames() {
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busyCount, setBusyCount] = useState(0);

  const query = useQuery({
    queryKey: queryKeys.games,
    queryFn: () => getGamesBundleAction(),
  });

  const isPending = busyCount > 0;
  const clearError = useCallback(() => setError(null), []);

  const updateCache = useCallback(
    (updater: (prev: GamesBundle) => GamesBundle) => {
      queryClient.setQueryData<GamesBundle>(queryKeys.games, (prev) =>
        prev ? updater(prev) : prev
      );
    },
    [queryClient]
  );

  const markDependentStale = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: queryKeys.rundown,
      refetchType: "none",
    });
    void queryClient.invalidateQueries({
      queryKey: queryKeys.dashboard,
      refetchType: "none",
    });
  }, [queryClient]);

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
        updateCache((prev) => ({ ...prev, games: [res.data, ...prev.games] }));
        markDependentStale();
        return true;
      }),
    [runMutation, updateCache, markDependentStale]
  );

  const updateGame = useCallback(
    async (id: number, input: GameInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await updateGameAction(id, input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          games: prev.games.map((g) => (g.id === id ? res.data : g)),
        }));
        markDependentStale();
        return true;
      }),
    [runMutation, updateCache, markDependentStale]
  );

  const toggleItemPrepared = useCallback(
    async (gameId: number, itemId: number): Promise<boolean> => {
      const targetGame = query.data?.games.find((g) => g.id === gameId);
      const targetItem = targetGame?.items.find((i) => i.itemId === itemId);
      if (!targetItem) return false;

      const nextPrepared = !targetItem.prepared;

      updateCache((prev) => ({
        ...prev,
        games: prev.games.map((game) =>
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
        ),
      }));

      const res = await setGameItemPreparedAction(gameId, itemId, nextPrepared);
      if (!res.ok) {
        updateCache((prev) => ({
          ...prev,
          games: prev.games.map((game) =>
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
          ),
        }));
        setError(res.error);
        return false;
      }

      return true;
    },
    [query.data?.games, updateCache]
  );

  const deleteGame = useCallback(
    async (id: number): Promise<boolean> =>
      runMutation(async () => {
        const res = await deleteGameAction(id);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          games: prev.games.filter((g) => g.id !== id),
          teams: prev.teams.filter((t) => t.gameId !== id),
        }));
        markDependentStale();
        return true;
      }),
    [runMutation, updateCache, markDependentStale]
  );

  const saveTeams = useCallback(
    async (input: SaveGameTeamsInput): Promise<boolean> =>
      runMutation(async () => {
        const res = await saveGameTeamsAction(input);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          teams: [
            ...prev.teams.filter((t) => t.gameId !== input.gameId),
            ...res.data,
          ],
        }));
        return true;
      }),
    [runMutation, updateCache]
  );

  const clearTeams = useCallback(
    async (gameId: number | null): Promise<boolean> =>
      runMutation(async () => {
        const res = await clearGameTeamsAction(gameId);
        if (!res.ok) {
          setError(res.error);
          return false;
        }
        updateCache((prev) => ({
          ...prev,
          teams: prev.teams.filter((t) => t.gameId !== gameId),
        }));
        return true;
      }),
    [runMutation, updateCache]
  );

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
    isPending,
    error,
    clearError,
    addGame,
    updateGame,
    toggleItemPrepared,
    deleteGame,
    saveTeams,
    clearTeams,
  };
}
