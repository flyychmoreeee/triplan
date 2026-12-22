export interface GeneratedTeamMember {
  memberId: number;
  memberName: string;
}

export interface GeneratedTeam {
  name: string;
  orderIndex: number;
  members: GeneratedTeamMember[];
}

/**
 * Jumlah kelompok default agar ukuran tiap kelompok seimbang maksimal 5 orang.
 * Contoh: 29 anggota -> 6 kelompok (5 kelompok x 5 orang, 1 kelompok x 4 orang).
 */
export function getDefaultGroupCount(memberCount: number): number {
  if (memberCount <= 1) return 1;
  return Math.max(2, Math.ceil(memberCount / 5));
}

/**
 * Menghitung kapasitas tiap kelompok secara seimbang.
 * Contoh: (29, 6) -> [5, 5, 5, 5, 5, 4].
 */
export function computeGroupCapacities(
  memberCount: number,
  groupCount: number
): number[] {
  if (memberCount <= 0) return [];
  const safeGroups = Math.max(1, Math.min(groupCount, memberCount));
  const base = Math.floor(memberCount / safeGroups);
  const remainder = memberCount % safeGroups;

  return Array.from({ length: safeGroups }, (_, idx) =>
    idx < remainder ? base + 1 : base
  );
}

/**
 * Format ringkasan distribusi kelompok dalam Bahasa Indonesia.
 * Contoh: "5 kelompok × 5 orang, 1 kelompok × 4 orang".
 */
export function formatDistributionSummary(
  memberCount: number,
  groupCount: number
): string {
  if (memberCount <= 0) return "Belum ada anggota";

  const capacities = computeGroupCapacities(memberCount, groupCount);
  const counts = new Map<number, number>();
  for (const size of capacities) {
    counts.set(size, (counts.get(size) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([size, count]) => `${count} kelompok × ${size} orang`)
    .join(", ");
}

/**
 * Fisher-Yates shuffle yang mengembalikan array baru tanpa memutasi input.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Mengacak anggota ke dalam kelompok dengan jumlah anggota seimbang.
 */
export function generateBalancedTeams(
  members: readonly { id: number; name: string }[],
  groupCount: number
): GeneratedTeam[] {
  if (members.length === 0) return [];

  const shuffled = shuffleArray(members);
  const capacities = computeGroupCapacities(shuffled.length, groupCount);

  let cursor = 0;
  return capacities.map((capacity, idx) => {
    const slice = shuffled.slice(cursor, cursor + capacity);
    cursor += capacity;

    return {
      name: `Kelompok ${idx + 1}`,
      orderIndex: idx,
      members: slice.map((m) => ({ memberId: m.id, memberName: m.name })),
    };
  });
}

/**
 * Format teks daftar kelompok siap tempel ke WhatsApp.
 */
export function formatTeamsForShare(
  title: string,
  teams: readonly { name: string; members: readonly { memberName: string }[] }[]
): string {
  const lines: string[] = [`*${title}*`, ""];

  for (const team of teams) {
    lines.push(`*${team.name}* (${team.members.length} orang)`);
    team.members.forEach((member, idx) => {
      lines.push(`${idx + 1}. ${member.memberName}`);
    });
    lines.push("");
  }

  return lines.join("\n").trim();
}
