"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Dices,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Shuffle,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { SearchableSelect } from "@/components/ui";
import {
  computeGroupCapacities,
  formatDistributionSummary,
  formatTeamsForShare,
  generateBalancedTeams,
  getDefaultGroupCount,
  shuffleArray,
} from "@/lib/team-spinner-utils";
import type {
  GameEntry,
  GameTeamEntry,
  SaveGameTeamsInput,
} from "@/types/games";
import type { MemberItem } from "@/types/master-data";
import { SpinWheel } from "./spin-wheel";

interface TeamSpinnerSectionProps {
  members: MemberItem[];
  games: GameEntry[];
  teams: GameTeamEntry[];
  isPending: boolean;
  onSaveTeams: (input: SaveGameTeamsInput) => Promise<boolean>;
  onClearTeams: (gameId: number | null) => Promise<boolean>;
}

interface LiveDraftTeam {
  name: string;
  orderIndex: number;
  capacity: number;
  members: { memberId: number; memberName: string }[];
}

interface LiveDraftState {
  teams: LiveDraftTeam[];
  remaining: MemberItem[];
  lastPick: { memberName: string; teamName: string } | null;
}

const SPIN_ALL_DURATION_MS = 3200;
const SPIN_ONE_DURATION_MS = 2800;

export function TeamSpinnerSection({
  members,
  games,
  teams,
  isPending,
  onSaveTeams,
  onClearTeams,
}: TeamSpinnerSectionProps) {
  const [perGameMode, setPerGameMode] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string>(() =>
    games[0] ? String(games[0].id) : ""
  );
  const [groupCount, setGroupCount] = useState<number>(() =>
    getDefaultGroupCount(members.length)
  );
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinDurationMs, setSpinDurationMs] = useState(SPIN_ALL_DURATION_MS);
  const [liveDraft, setLiveDraft] = useState<LiveDraftState | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isSavingTeams, setIsSavingTeams] = useState(false);

  const spinTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current) clearTimeout(spinTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const gameOptions = useMemo(
    () =>
      games.map((g) => {
        const count = teams.filter((t) => t.gameId === g.id).length;
        return {
          value: String(g.id),
          label: g.name,
          hint: count > 0 ? `${count} kelompok` : "Belum ada",
        };
      }),
    [games, teams]
  );

  // Pastikan selectedGameId selalu valid bila daftar games berubah
  const activeGame = useMemo(() => {
    if (!perGameMode || games.length === 0) return null;
    const parsedId = Number(selectedGameId);
    return games.find((g) => g.id === parsedId) ?? games[0] ?? null;
  }, [perGameMode, games, selectedGameId]);

  const activeGameId = perGameMode ? (activeGame?.id ?? null) : null;
  const isScopeReady = !perGameMode || activeGame !== null;

  const maxGroups = Math.max(2, members.length);
  const safeGroupCount =
    members.length < 2 ? 1 : Math.min(Math.max(2, groupCount), maxGroups);

  const distributionSummary = useMemo(
    () => formatDistributionSummary(members.length, safeGroupCount),
    [members.length, safeGroupCount]
  );

  const activeSavedTeams = useMemo(
    () =>
      teams
        .filter((t) => t.gameId === activeGameId)
        .sort((a, b) => a.orderIndex - b.orderIndex || a.id - b.id),
    [teams, activeGameId]
  );

  const otherGamesWithTeams = useMemo(() => {
    if (!perGameMode) return [];
    const grouped = new Map<
      number,
      { gameId: number; gameName: string; teams: GameTeamEntry[] }
    >();

    for (const team of teams) {
      if (team.gameId === null || team.gameId === activeGameId) continue;
      const existing = grouped.get(team.gameId);
      if (existing) {
        existing.teams.push(team);
      } else {
        const fallbackName =
          games.find((g) => g.id === team.gameId)?.name ??
          team.gameName ??
          "Game";
        grouped.set(team.gameId, {
          gameId: team.gameId,
          gameName: fallbackName,
          teams: [team],
        });
      }
    }

    return Array.from(grouped.values()).map((entry) => ({
      ...entry,
      teams: entry.teams.sort(
        (a, b) => a.orderIndex - b.orderIndex || a.id - b.id
      ),
    }));
  }, [perGameMode, teams, activeGameId, games]);

  const activeTitle = perGameMode
    ? activeGame
      ? `Kelompok — ${activeGame.name}`
      : "Kelompok per Game"
    : "Kelompok — Semua Games";

  const wheelSegments = useMemo(() => {
    const source = liveDraft ? liveDraft.remaining : members;
    return source.map((m) => ({ id: m.id, label: m.name }));
  }, [liveDraft, members]);

  const cancelLiveDraft = useCallback(() => {
    if (spinTimerRef.current) {
      clearTimeout(spinTimerRef.current);
      spinTimerRef.current = null;
    }
    setIsSpinning(false);
    setLiveDraft(null);
  }, []);

  const handleTogglePerGameMode = (checked: boolean) => {
    cancelLiveDraft();
    setConfirmClear(false);
    setPerGameMode(checked);
    if (checked && !selectedGameId && games[0]) {
      setSelectedGameId(String(games[0].id));
    }
  };

  const handleSelectGame = (value: string) => {
    cancelLiveDraft();
    setConfirmClear(false);
    setSelectedGameId(value);
  };

  const handleChangeGroupCount = (next: number) => {
    if (isSpinning || liveDraft) return;
    setGroupCount(Math.min(maxGroups, Math.max(2, next)));
  };

  const persistGeneratedTeams = useCallback(
    async (
      targetGameId: number | null,
      drafts: { name: string; orderIndex: number; memberIds: number[] }[]
    ) => {
      setIsSavingTeams(true);
      try {
        await onSaveTeams({ gameId: targetGameId, teams: drafts });
      } finally {
        setIsSavingTeams(false);
      }
    },
    [onSaveTeams]
  );

  // Flow 1: Putar & Acak Semua (langsung simpan)
  const handleSpinAll = useCallback(() => {
    if (
      isSpinning ||
      isPending ||
      isSavingTeams ||
      liveDraft ||
      !isScopeReady ||
      members.length < 2
    ) {
      return;
    }

    const targetGameId = activeGameId;
    const targetGroups = safeGroupCount;
    const extraTurns = 360 * 5 + Math.floor(Math.random() * 360);

    setConfirmClear(false);
    setSpinDurationMs(SPIN_ALL_DURATION_MS);
    setIsSpinning(true);
    setWheelRotation((prev) => prev + extraTurns);

    spinTimerRef.current = setTimeout(() => {
      spinTimerRef.current = null;
      const generated = generateBalancedTeams(members, targetGroups);
      setIsSavingTeams(true);
      setIsSpinning(false);
      void persistGeneratedTeams(
        targetGameId,
        generated.map((t) => ({
          name: t.name,
          orderIndex: t.orderIndex,
          memberIds: t.members.map((m) => m.memberId),
        }))
      );
    }, SPIN_ALL_DURATION_MS);
  }, [
    isSpinning,
    isPending,
    isSavingTeams,
    liveDraft,
    isScopeReady,
    members,
    activeGameId,
    safeGroupCount,
    persistGeneratedTeams,
  ]);

  // Flow 2: Spin 1 per 1 (draft langsung hingga semua masuk kelompok)
  const spinOneFromDraft = useCallback(
    (draft: LiveDraftState) => {
      if (draft.remaining.length === 0 || !isScopeReady) return;

      const targetGameId = activeGameId;
      const remaining = draft.remaining;
      const winnerIndex = Math.floor(Math.random() * remaining.length);
      const winner = remaining[winnerIndex];

      // Cari kelompok pertama yang belum penuh
      const targetTeamIdx = draft.teams.findIndex(
        (t) => t.members.length < t.capacity
      );
      if (targetTeamIdx === -1) return;

      const sliceAngle = 360 / remaining.length;
      const sliceCenter = (winnerIndex + 0.5) * sliceAngle;
      const jitter = (Math.random() - 0.5) * sliceAngle * 0.55;

      setSpinDurationMs(SPIN_ONE_DURATION_MS);
      setIsSpinning(true);
      setWheelRotation((prev) => {
        const currentMod = ((prev % 360) + 360) % 360;
        const targetMod = ((360 - sliceCenter) % 360 + 360) % 360;
        const delta = (targetMod - currentMod + 360) % 360;
        return prev + 360 * 5 + delta + jitter;
      });

      spinTimerRef.current = setTimeout(() => {
        spinTimerRef.current = null;
        const nextTeams = draft.teams.map((t, idx) =>
          idx === targetTeamIdx
            ? {
                ...t,
                members: [
                  ...t.members,
                  { memberId: winner.id, memberName: winner.name },
                ],
              }
            : t
        );
        const nextRemaining = remaining.filter((_, idx) => idx !== winnerIndex);
        setIsSpinning(false);

        if (nextRemaining.length === 0) {
          setIsSavingTeams(true);
          setLiveDraft(null);
          void persistGeneratedTeams(
            targetGameId,
            nextTeams.map((t) => ({
              name: t.name,
              orderIndex: t.orderIndex,
              memberIds: t.members.map((m) => m.memberId),
            }))
          );
        } else {
          setLiveDraft({
            teams: nextTeams,
            remaining: nextRemaining,
            lastPick: {
              memberName: winner.name,
              teamName: draft.teams[targetTeamIdx].name,
            },
          });
        }
      }, SPIN_ONE_DURATION_MS);
    },
    [isScopeReady, activeGameId, persistGeneratedTeams]
  );

  const handleStartOrSpinOne = useCallback(() => {
    if (isSpinning || isPending || !isScopeReady || members.length < 2) return;

    setConfirmClear(false);
    if (liveDraft) {
      spinOneFromDraft(liveDraft);
      return;
    }

    const capacities = computeGroupCapacities(members.length, safeGroupCount);
    const initialDraft: LiveDraftState = {
      teams: capacities.map((capacity, idx) => ({
        name: `Kelompok ${idx + 1}`,
        orderIndex: idx,
        capacity,
        members: [],
      })),
      remaining: [...members],
      lastPick: null,
    };
    setLiveDraft(initialDraft);
    spinOneFromDraft(initialDraft);
  }, [
    isSpinning,
    isPending,
    isScopeReady,
    members,
    liveDraft,
    safeGroupCount,
    spinOneFromDraft,
  ]);

  const handleFinishDraftAndSave = useCallback(async () => {
    if (!liveDraft || isSpinning || isPending || isSavingTeams || !isScopeReady) {
      return;
    }

    const shuffled = shuffleArray(liveDraft.remaining);
    let cursor = 0;

    const completed = liveDraft.teams.map((team) => {
      const needed = Math.max(0, team.capacity - team.members.length);
      const added = shuffled.slice(cursor, cursor + needed).map((m) => ({
        memberId: m.id,
        memberName: m.name,
      }));
      cursor += needed;
      return {
        name: team.name,
        orderIndex: team.orderIndex,
        memberIds: [...team.members, ...added].map((m) => m.memberId),
      };
    });

    setIsSavingTeams(true);
    try {
      const ok = await onSaveTeams({ gameId: activeGameId, teams: completed });
      if (ok) {
        setLiveDraft(null);
      }
    } finally {
      setIsSavingTeams(false);
    }
  }, [
    liveDraft,
    isSpinning,
    isPending,
    isSavingTeams,
    isScopeReady,
    activeGameId,
    onSaveTeams,
  ]);

  const handleCopyTeams = async (
    key: string,
    title: string,
    teamList: GameTeamEntry[]
  ) => {
    try {
      const text = formatTeamsForShare(title, teamList);
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Abaikan jika browser memblokir clipboard API
    }
  };

  const handleClearActiveTeams = async () => {
    if (isClearing || isPending) return;
    setIsClearing(true);
    await onClearTeams(activeGameId);
    setIsClearing(false);
    setConfirmClear(false);
  };

  const totalMembersInActive = activeSavedTeams.reduce(
    (sum, t) => sum + t.members.length,
    0
  );

  // Empty state: anggota kurang dari 2
  if (members.length < 2) {
    return (
      <section className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-8 text-center space-y-3">
        <div className="mx-auto flex items-center justify-center w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
          <Users className="w-6 h-6" strokeWidth={1.8} />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Anggota Belum Cukup
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
            Tambahkan minimal 2 anggota kelas di menu Pengaturan agar bisa
            mengacak kelompok games.
          </p>
        </div>
        <Link
          href="/pengaturan"
          className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
        >
          Kelola Anggota
        </Link>
      </section>
    );
  }

  return (
    <section aria-label="Spinner kelompok games" className="space-y-6">
      {/* Panel Konfigurasi + Roda Spinner */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Kiri: Roda Spinner */}
          <div className="lg:col-span-6 space-y-3">
            <SpinWheel
              segments={wheelSegments}
              rotation={wheelRotation}
              isSpinning={isSpinning}
              spinDurationMs={spinDurationMs}
              centerLabel={isSavingTeams ? "..." : liveDraft ? "NEXT" : "SPIN"}
              onCenterClick={
                liveDraft ? handleStartOrSpinOne : handleSpinAll
              }
              disabled={!isScopeReady || isPending || isSavingTeams}
            />

            {isSavingTeams && (
              <div className="flex justify-center">
                <p
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200"
                >
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                  <span>Menyimpan hasil undian ke database...</span>
                </p>
              </div>
            )}

            {liveDraft && (
              <div className="text-center space-y-1.5">
                {liveDraft.lastPick ? (
                  <p className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
                    <span>
                      <strong>{liveDraft.lastPick.memberName}</strong> masuk ke{" "}
                      <strong>{liveDraft.lastPick.teamName}</strong>
                    </span>
                  </p>
                ) : null}
                <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                  Mode Spin 1 per 1 · Tersisa {liveDraft.remaining.length}{" "}
                  anggota di roda
                </p>
              </div>
            )}
          </div>

          {/* Kanan: Kontrol Skema & Kelompok */}
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                Spinner Pembagian Kelompok
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 tabular-nums">
                {members.length} anggota kelas aktif · pembagian otomatis
                seimbang.
              </p>
            </div>

            {/* Checkbox Skema */}
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/80 dark:border-zinc-800 cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
              <input
                type="checkbox"
                checked={perGameMode}
                disabled={isSpinning || isSavingTeams}
                onChange={(e) => handleTogglePerGameMode(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded accent-zinc-950 dark:accent-white cursor-pointer shrink-0"
              />
              <span className="space-y-0.5">
                <span className="block text-xs sm:text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  Buat kelompok berbeda untuk tiap games
                </span>
                <span className="block text-[11px] sm:text-xs text-zinc-500 dark:text-zinc-400">
                  {perGameMode
                    ? "Setiap game memiliki tabel kelompok sendiri."
                    : "Cukup generate 1 kali dan dipakai untuk semua games."}
                </span>
              </span>
            </label>

            {/* Dropdown pilih game (hanya saat perGameMode aktif) */}
            {perGameMode && (
              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Pilih Game
                </span>
                {games.length === 0 ? (
                  <p className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-200">
                    Belum ada game yang ditambahkan. Tambahkan game dulu di tab{" "}
                    <strong>Daftar Games</strong>.
                  </p>
                ) : (
                  <div
                    className={
                      isSpinning ? "pointer-events-none opacity-60" : undefined
                    }
                  >
                    <SearchableSelect
                      value={activeGame ? String(activeGame.id) : ""}
                      onChange={handleSelectGame}
                      options={gameOptions}
                      placeholder="Pilih game..."
                      searchPlaceholder="Cari nama game..."
                      ariaLabel="Pilih game untuk pembagian kelompok"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Jumlah Kelompok Stepper */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Jumlah Kelompok
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isSpinning || Boolean(liveDraft) || safeGroupCount <= 2}
                    onClick={() => handleChangeGroupCount(safeGroupCount - 1)}
                    aria-label="Kurangi jumlah kelompok"
                    className="flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[36px] text-center text-sm font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                    {safeGroupCount}
                  </span>
                  <button
                    type="button"
                    disabled={
                      isSpinning ||
                      Boolean(liveDraft) ||
                      safeGroupCount >= maxGroups
                    }
                    onClick={() => handleChangeGroupCount(safeGroupCount + 1)}
                    aria-label="Tambah jumlah kelompok"
                    className="flex items-center justify-center w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800 text-xs">
                <span className="text-zinc-500 dark:text-zinc-400">
                  Distribusi:
                </span>
                <span className="font-medium text-zinc-800 dark:text-zinc-200 tabular-nums">
                  {distributionSummary}
                </span>
              </div>
            </div>

            {/* Tombol Aksi Spin */}
            {liveDraft ? (
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={isSpinning || isPending || isSavingTeams || !isScopeReady}
                  onClick={handleStartOrSpinOne}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs sm:text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Dices className="w-4 h-4" strokeWidth={2} />
                  <span>{isSpinning ? "Memutar..." : "Spin 1 Nama"}</span>
                </button>
                <button
                  type="button"
                  disabled={isSpinning || isPending || isSavingTeams || !isScopeReady}
                  onClick={() => void handleFinishDraftAndSave()}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSavingTeams ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                  ) : (
                    <Shuffle className="w-3.5 h-3.5" strokeWidth={2} />
                  )}
                  <span>
                    {isSavingTeams ? "Menyimpan..." : "Acak Sisanya & Simpan"}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSavingTeams}
                  onClick={cancelLiveDraft}
                  aria-label="Batalkan mode spin 1 per 1"
                  className="inline-flex items-center justify-center gap-1 min-h-[44px] px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span className="sm:hidden">Batal</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={isSpinning || isPending || isSavingTeams || !isScopeReady}
                  onClick={handleSpinAll}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs sm:text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {isSavingTeams ? (
                    <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
                  ) : (
                    <Shuffle className="w-4 h-4" strokeWidth={2} />
                  )}
                  <span>
                    {isSavingTeams
                      ? "Menyimpan..."
                      : isSpinning
                        ? "Memutar..."
                        : activeSavedTeams.length > 0
                          ? "Acak Ulang Semua"
                          : "Putar & Acak Semua"}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSpinning || isPending || isSavingTeams || !isScopeReady}
                  onClick={handleStartOrSpinOne}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-50 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Dices className="w-4 h-4" strokeWidth={1.9} />
                  <span>Spin 1 per 1</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Live Draft Board saat mode Spin 1 per 1 aktif */}
      {liveDraft && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Draft Sementara — {activeTitle}
            </h3>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Belum tersimpan
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {liveDraft.teams.map((team) => {
              const isFull = team.members.length >= team.capacity;
              return (
                <div
                  key={team.orderIndex}
                  className={`bg-white dark:bg-zinc-900 border rounded-2xl p-4 space-y-2.5 transition-colors ${
                    isFull
                      ? "border-emerald-300/80 dark:border-emerald-500/40"
                      : "border-zinc-200/80 dark:border-zinc-800"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                      {team.name}
                    </h4>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium tabular-nums ${
                        isFull
                          ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300"
                      }`}
                    >
                      {team.members.length}/{team.capacity}
                    </span>
                  </div>
                  {team.members.length === 0 ? (
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 py-2">
                      Menunggu undian...
                    </p>
                  ) : (
                    <ol className="space-y-1">
                      {team.members.map((member, idx) => (
                        <li
                          key={member.memberId}
                          className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300"
                        >
                          <span className="w-4 text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0">
                            {idx + 1}.
                          </span>
                          <span className="truncate font-medium">
                            {member.memberName}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Hasil Kelompok Tersimpan (Scope Aktif) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
              {activeTitle}
            </h3>
            {isSavingTeams ? (
              <p
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5"
              >
                <Loader2 className="w-3 h-3 animate-spin" strokeWidth={2} />
                <span>Menyimpan pembagian kelompok ke database...</span>
              </p>
            ) : (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                {activeSavedTeams.length > 0
                  ? `${activeSavedTeams.length} kelompok · ${totalMembersInActive} anggota tersimpan`
                  : "Belum ada kelompok tersimpan untuk pilihan ini"}
              </p>
            )}
          </div>

          {!isSavingTeams && activeSavedTeams.length > 0 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  void handleCopyTeams(
                    `active-${activeGameId ?? "all"}`,
                    activeTitle,
                    activeSavedTeams
                  )
                }
                className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                {copiedKey === `active-${activeGameId ?? "all"}` ? (
                  <>
                    <Check
                      className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={2}
                    />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.8} />
                    <span>Salin Teks</span>
                  </>
                )}
              </button>

              {confirmClear ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={isClearing || isPending}
                    onClick={() => void handleClearActiveTeams()}
                    className="min-h-[34px] px-2.5 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="min-h-[34px] px-2 rounded-lg text-xs font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  aria-label="Hapus tabel kelompok ini"
                  className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>
              )}
            </div>
          )}
        </div>

        {isSavingTeams ? (
          <div
            aria-label="Memuat hasil pembagian kelompok"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {Array.from({ length: safeGroupCount }).map((_, cardIdx) => {
              const skeletonRows =
                computeGroupCapacities(members.length, safeGroupCount)[
                  cardIdx
                ] ?? 4;
              return (
                <div
                  key={cardIdx}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-2.5 animate-pulse"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-100 dark:border-zinc-800/80">
                    <div className="h-4 w-24 rounded-md bg-zinc-200/80 dark:bg-zinc-800" />
                    <div className="h-5 w-14 rounded-full bg-zinc-100 dark:bg-zinc-800/80" />
                  </div>
                  <div className="space-y-2 pt-0.5">
                    {Array.from({ length: skeletonRows }).map((__, rowIdx) => (
                      <div key={rowIdx} className="flex items-center gap-2">
                        <div className="h-3.5 w-4 rounded bg-zinc-100 dark:bg-zinc-800/70 shrink-0" />
                        <div
                          className={`h-3.5 rounded bg-zinc-200/70 dark:bg-zinc-800 ${
                            rowIdx % 2 === 0 ? "w-3/4" : "w-3/5"
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : activeSavedTeams.length === 0 ? (
          <div className="bg-white dark:bg-zinc-900 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 text-center">
            <RotateCcw
              className="w-5 h-5 text-zinc-300 dark:text-zinc-600 mx-auto mb-2"
              strokeWidth={1.8}
            />
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Tekan <strong>Putar & Acak Semua</strong> atau{" "}
              <strong>Spin 1 per 1</strong> untuk membuat pembagian kelompok.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeSavedTeams.map((team) => (
              <article
                key={team.id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-100 dark:border-zinc-800/80">
                  <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                    {team.name}
                  </h4>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 tabular-nums">
                    {team.members.length} orang
                  </span>
                </div>
                <ol className="space-y-1.5">
                  {team.members.map((member, idx) => (
                    <li
                      key={member.memberId}
                      className="flex items-center gap-2 text-xs sm:text-[13px] text-zinc-700 dark:text-zinc-300"
                    >
                      <span className="w-4 text-zinc-400 dark:text-zinc-500 tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span className="truncate font-medium">
                        {member.memberName}
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Ringkasan Tabel Kelompok Game Lainnya (khusus mode tiap games berbeda) */}
      {perGameMode && otherGamesWithTeams.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-zinc-200/70 dark:border-zinc-800">
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
            Tabel Kelompok Game Lainnya ({otherGamesWithTeams.length})
          </h3>
          <div className="space-y-3">
            {otherGamesWithTeams.map((group) => {
              const total = group.teams.reduce(
                (sum, t) => sum + t.members.length,
                0
              );
              const groupCopyKey = `other-${group.gameId}`;

              return (
                <div
                  key={group.gameId}
                  className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                        {group.gameName}
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {group.teams.length} kelompok · {total} anggota
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyTeams(
                            groupCopyKey,
                            `Kelompok — ${group.gameName}`,
                            group.teams
                          )
                        }
                        className="inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 cursor-pointer"
                      >
                        {copiedKey === groupCopyKey ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {copiedKey === groupCopyKey ? "Tersalin" : "Salin"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectGame(String(group.gameId))}
                        className="min-h-[32px] px-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer"
                      >
                        Pilih
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {group.teams.map((team) => (
                      <div
                        key={team.id}
                        className="rounded-xl bg-zinc-50/70 dark:bg-zinc-950/60 border border-zinc-200/60 dark:border-zinc-800 p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          <span>{team.name}</span>
                          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 tabular-nums">
                            {team.members.length}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {team.members.map((m) => m.memberName).join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
